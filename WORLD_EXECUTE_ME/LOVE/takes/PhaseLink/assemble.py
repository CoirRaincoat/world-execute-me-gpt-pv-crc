"""Replace only the two transition ranges. Retain approved prediction and audio packets."""
from pathlib import Path
import av
HERE = Path(__file__).resolve().parent
MASTER = HERE.parent / "FallingGrid" / "LOVE-Falling-Grid.mp4"
FINAL = HERE / "LOVE-Phase-Link.mp4"
EXCERPT = HERE / "Phase-Link-focus.mp4"
N = 2658
RANGES = [(401,473),(618,695)]
SHOTS = [HERE / "studies" / f"link-{a}.mp4" for a,b in RANGES]

def assemble():
    with av.open(str(MASTER)) as master:
        src, sound = master.streams.video[0], master.streams.audio[0]
        assert src.frames == N
        step = int(1 / (src.time_base * 60))
        replacement = {}
        for (lo,hi),file in zip(RANGES,SHOTS):
            with av.open(str(file)) as clip:
                shot=clip.streams.video[0]
                assert src.time_base == shot.time_base and src.average_rate == shot.average_rate == 60
                assert src.codec_context.extradata == shot.codec_context.extradata
                frames = [p for p in clip.demux(shot) if p.dts is not None]
                assert len(frames)==hi-lo and frames[0].is_keyframe
                assert sorted(p.pts for p in frames) == [i * step for i in range(hi-lo)]
                for j,p in enumerate(frames,lo):
                    p.pts += lo*step
                    p.dts += lo*step
                    replacement[j]=p
        with av.open(str(FINAL), "w", options={"movflags": "+faststart"}) as output:
            video=output.add_stream_from_template(src)
            audio=output.add_stream_from_template(sound)
            output.metadata.update({"title":"LOVE | PHASE LINK", "artist":master.metadata["artist"]})
            i=0
            for p in master.demux(src,sound):
                if p.dts is None:
                    continue
                if p.stream.type=="video":
                    for a,b in RANGES:
                        if i in (a,b):
                            assert p.is_keyframe and p.pts==step*i
                        assert (a*step<=p.pts<b*step)==(a<=i<b)
                    if i in replacement:
                        assert replacement[i].dts==p.dts
                        p=replacement[i]
                    p.stream=video
                    i+=1
                else:
                    p.stream=audio
                output.mux(p)
            assert i==N
    print(FINAL, FINAL.stat().st_size)

def focus(source, dest):
    # Start and end at existing keyframes, including the ring release and first epsilon window.
    from imageio_ffmpeg import get_ffmpeg_exe
    import subprocess
    start, end = 342, 725
    silent = HERE / 'studies' / 'excerpt-video.mp4'
    cmd = [get_ffmpeg_exe(), "-nostdin", "-hide_banner", "-loglevel", "error", "-y"]
    subprocess.run(cmd + ["-ss", str(start/60), "-i", str(source), "-map", "0:v:0",
        "-frames:v", str(end-start), "-c:v", "copy", str(silent)], check=True)
    samples = (end-start)*735
    subprocess.run(cmd + ["-i", str(silent), "-ss", str(start/60), "-t", str((end-start)/60), "-i", str(source),
        "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-bsf:a", rf"setts=duration=min(DURATION\,{samples}-PTS)",
        "-movflags", "+faststart", "-metadata", "title=LOVE | PHASE LINK excerpt", str(dest)], check=True)


if __name__ == "__main__":
    assemble()
    focus(MASTER, HERE / "studies" / "before.mp4")
    focus(FINAL, EXCERPT)
