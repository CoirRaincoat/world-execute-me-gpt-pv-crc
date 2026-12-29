"""Use the approved Sin-Linger frames and keep the complete Flow soundtrack."""
from pathlib import Path
import av

HERE = Path(__file__).resolve().parent
MASTER = HERE.parent / "Flow" / "LOVE-Flow.mp4"
SIN = HERE.parent / "SinLinger" / "Sin-Linger.mp4"
FINAL = HERE / "LOVE-Flow-Linger.mp4"
IN, OUT, N = 443, 665, 2658


def assemble():
    with av.open(str(MASTER)) as master, av.open(str(SIN)) as clip:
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
            output.metadata.update({"title": "LOVE | FLOW + LINGER", "artist": master.metadata["artist"]})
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


if __name__ == "__main__":
    assemble()
