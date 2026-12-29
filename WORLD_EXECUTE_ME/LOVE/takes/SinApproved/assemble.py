"""Join the approved sine footage to the official cut without recompression."""
from pathlib import Path
import av
HERE = Path(__file__).resolve().parent
MASTER = HERE.parent / "LimitZoom" / "LOVE-Limit-Zoom.mp4"
TAKE = HERE.parent / "PhaseEase" / "LOVE-Phase-Ease.mp4"
FINAL = HERE / "LOVE-Sin-Approved.mp4"
EXCERPT = HERE / "Sin-focus.mp4"
LIMIT = HERE / "Limit-focus.mp4"
N = 2658
RANGES = [(371,473), (618,695)]

def assemble():
    with av.open(str(MASTER)) as master, av.open(str(TAKE)) as take:
        src, sound = master.streams.video[0], master.streams.audio[0]
        shot = take.streams.video[0]
        assert src.frames == N == shot.frames
        assert src.time_base == shot.time_base and src.average_rate == shot.average_rate == 60
        assert src.codec_context.extradata == shot.codec_context.extradata
        step = int(1 / (src.time_base * 60))
        replacement = {}
        for j,p in enumerate(take.demux(shot)):
            if p.dts is None:
                continue
            for lo,hi in RANGES:
                if j in (lo,hi):
                    assert p.is_keyframe and p.pts==step*j
                assert (lo*step<=p.pts<hi*step)==(lo<=j<hi)
                if lo<=j<hi:
                    replacement[j]=p
            if j>=RANGES[-1][1]:
                break
        assert len(replacement)==sum(b-a for a,b in RANGES)
        with av.open(str(FINAL), "w", options={"movflags": "+faststart"}) as output:
            video=output.add_stream_from_template(src)
            audio=output.add_stream_from_template(sound)
            output.metadata.update({"title":"LOVE | DEMO", "artist":master.metadata["artist"]})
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

def focus(source, dest, start, end):
    from imageio_ffmpeg import get_ffmpeg_exe
    import subprocess
    silent = HERE / 'studies' / 'excerpt-video.mp4'
    cmd = [get_ffmpeg_exe(), "-nostdin", "-hide_banner", "-loglevel", "error", "-y"]
    subprocess.run(cmd + ["-ss", str(start/60), "-i", str(source), "-map", "0:v:0",
        "-frames:v", str(end-start), "-c:v", "copy", str(silent)], check=True)
    samples = (end-start)*735
    subprocess.run(cmd + ["-i", str(silent), "-ss", str(start/60), "-t", str((end-start)/60), "-i", str(source),
        "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-bsf:a", rf"setts=duration=min(DURATION\,{samples}-PTS)",
        "-movflags", "+faststart", "-metadata", "title=LOVE | DEMO excerpt", str(dest)], check=True)


if __name__=="__main__":
    assemble()
    focus(MASTER, HERE / "studies" / "before.mp4", 342, 725)
    focus(FINAL, EXCERPT, 342, 725)
    focus(FINAL, LIMIT, 648, 945)
