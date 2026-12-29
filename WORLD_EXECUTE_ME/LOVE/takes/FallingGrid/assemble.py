"""Insert the construction shot at closed GOP boundaries into GrayBoard."""
from pathlib import Path
import av

HERE = Path(__file__).resolve().parent
MASTER = HERE.parent / "GrayBoard" / "LOVE-Gray-Board.mp4"
SHOT = HERE / "studies" / "board.mp4"
FINAL = HERE / "LOVE-Falling-Grid.mp4"
EXCERPT = HERE / "Falling-Grid-focus.mp4"
IN, OUT, N = 1494, 1564, 2658


def assemble():
    with av.open(str(MASTER)) as master, av.open(str(SHOT)) as clip:
        src, sound = master.streams.video[0], master.streams.audio[0]
        shot = clip.streams.video[0]
        assert src.frames == N and shot.frames == OUT - IN
        assert src.time_base == shot.time_base and src.average_rate == shot.average_rate == 60
        assert src.codec_context.extradata == shot.codec_context.extradata
        step = int(1 / (src.time_base * 60))
        replacement = [p for p in clip.demux(shot) if p.dts is not None]
        assert len(replacement) == OUT - IN and replacement[0].is_keyframe
        assert sorted(p.pts for p in replacement) == [i * step for i in range(OUT - IN)]
        with av.open(str(FINAL), "w", options={"movflags": "+faststart"}) as output:
            video = output.add_stream_from_template(src)
            audio = output.add_stream_from_template(sound)
            output.metadata.update({"title": "LOVE | FALLING GRID", "artist": master.metadata["artist"]})
            i = 0
            for packet in master.demux(src, sound):
                if packet.dts is None:
                    continue
                if packet.stream.type == "video":
                    if i in (IN, OUT):
                        assert packet.is_keyframe and packet.pts == step * i
                    assert (IN * step <= packet.pts < OUT * step) == (IN <= i < OUT)
                    if IN <= i < OUT:
                        new = replacement[i - IN]
                        new.pts += IN * step
                        new.dts += IN * step
                        assert new.dts == packet.dts
                        packet = new
                    packet.stream = video
                    i += 1
                else:
                    packet.stream = audio
                output.mux(packet)
            assert i == N
    print(FINAL, FINAL.stat().st_size)


def focus(source, dest):
    # Start and end at existing keyframes, including the departing wheel and the pendant reveal.
    from imageio_ffmpeg import get_ffmpeg_exe
    import subprocess
    start, end = 1464, 1772
    silent = HERE / 'studies' / 'excerpt-video.mp4'
    cmd = [get_ffmpeg_exe(), "-nostdin", "-hide_banner", "-loglevel", "error", "-y"]
    subprocess.run(cmd + ["-ss", str(start/60), "-i", str(source), "-map", "0:v:0",
        "-frames:v", str(end-start), "-c:v", "copy", str(silent)], check=True)
    samples = (end-start)*735
    subprocess.run(cmd + ["-i", str(silent), "-ss", str(start/60), "-t", str((end-start)/60), "-i", str(source),
        "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-bsf:a", rf"setts=duration=min(DURATION\,{samples}-PTS)",
        "-movflags", "+faststart", "-metadata", "title=LOVE | FALLING GRID excerpt", str(dest)], check=True)


if __name__ == "__main__":
    assemble()
    focus(MASTER, HERE / "studies" / "before.mp4")
    focus(FINAL, EXCERPT)
