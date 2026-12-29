"""Match every Phrase video packet to Accent or its freshly encoded segment."""
from fractions import Fraction
from hashlib import sha256
import json
import subprocess

import av
from imageio_ffmpeg import get_ffmpeg_exe

from assemble import BASE, OUTPUT, FPS, FRAMES, HERE, EDITS, KEPT, RATE, SAMPLES, TB, TICKS, segments


def digest(path):
    h = sha256()
    with path.open("rb") as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def video_packets(path, frames, offset=0):
    """Compare in display order, retaining the original decode order for B-frames."""
    with av.open(str(path)) as src:
        assert len(src.streams.video) == 1
        v = src.streams.video[0]
        c = v.codec_context
        assert (c.name, c.width, c.height, c.pix_fmt) == ("h264", 1920, 1080, "yuv420p")
        assert v.start_time == 0 and v.average_rate == FPS and v.frames == frames, path
        assert v.time_base == TB and v.duration == frames * TICKS, path
        data = {}
        for p in src.demux(v):
            if p.dts is None:
                continue
            assert p.dts == (len(data) - 2) * TICKS and p.duration == TICKS, path
            assert p.pts % TICKS == 0 and 0 <= p.pts < frames * TICKS, path
            i = p.pts // TICKS
            assert i not in data, (path, i)
            data[i] = (p.dts + offset * TICKS, p.is_keyframe, sha256(bytes(p)).digest())
        assert len(data) == frames and data[0][1], path
        return [data[i] for i in range(frames)]


def audio_packets(path, samples=SAMPLES):
    with av.open(str(path)) as src:
        assert len(src.streams.audio) == 1
        a = src.streams.audio[0]
        c = a.codec_context
        assert (c.name, c.sample_rate, c.channels) == ("aac", RATE, 2)
        assert a.start_time == 0 and a.duration == samples and a.time_base == Fraction(1, RATE)
        packets = [
            (p.pts, p.dts, p.duration, sha256(bytes(p)).digest(),
             [(d.data_type, bytes(d)) for d in p.iter_sidedata()])
            for p in src.demux(a) if p.dts is not None
        ]
        assert len(packets) == a.frames
        return packets


def audio_pcm(path):
    return subprocess.check_output([
        get_ffmpeg_exe(), "-v", "error", "-xerror", "-nostdin", "-i", str(path),
        "-map", "0:a:0", "-f", "f32le", "-"
    ])


def decode(path, count=FRAMES, size=(1920, 1080)):
    with av.open(str(path)) as src:
        codec = src.streams.video[0].codec_context
        codec.thread_type = "AUTO"
        codec.options = {"err_detect": "explode"}
        n = 0
        for frame in src.decode(video=0):
            assert not frame.is_corrupt and frame.pts * frame.time_base == Fraction(n, FPS), n
            assert (frame.width, frame.height) == size
            n += 1
        assert n == count


def verify():
    if not __debug__:
        raise RuntimeError("Run without -O so checks remain active")
    result, prior = (video_packets(p, FRAMES) for p in (OUTPUT, BASE))
    for start, stop in KEPT:
        assert result[start:stop] == prior[start:stop], (start, stop)
    edits = list(segments())
    assert [i for a, b, _ in edits for i in range(a, b)] == [
        i for a, b in EDITS for i in range(a, b)]
    assert sorted(i for a, b in KEPT + EDITS for i in range(a, b)) == list(range(FRAMES))
    for start, stop, path in edits:
        assert result[start:stop] == video_packets(path, stop - start, start)
    joins = sorted({n for start, stop, _ in edits for n in (start, stop)})
    for i in joins:
        assert result[i][:2] == ((i - 2) * TICKS, True), i
    aac = audio_packets(OUTPUT)
    assert aac == audio_packets(BASE)
    assert aac[0][:3] == (-1024, -1024, 1024)
    assert any(kind == "skip_samples" and int.from_bytes(data[:4], "little") == 1024
               for kind, data in aac[0][4])
    pcm = audio_pcm(OUTPUT)
    assert len(pcm) == SAMPLES * 2 * 4 and pcm == audio_pcm(BASE)
    with OUTPUT.open("rb") as src:
        header = src.read(256)
        assert b"moov" in header and b"mdat" not in header
    decode(OUTPUT)
    report = dict(
        output=OUTPUT.name, source=BASE.name, source_sha256=digest(BASE),
        bytes=OUTPUT.stat().st_size, sha256=digest(OUTPUT),
        fps=FPS, frames=FRAMES, seconds=FRAMES / FPS, resolution=[1920, 1080],
        video_time_base=str(TB), decoded=True, continuous_timestamps=True, faststart=True,
        keyframe_joins=joins, edited_ranges_half_open=EDITS,
        rendered_segments=[[a, b] for a, b, _ in edits],
        rendered_packets=sum(b - a for a, b, _ in edits),
        preserved_ranges_half_open=KEPT,
        preserved_packets_identical=sum(b - a for a, b in KEPT),
        split_packets_identical=KEPT[1][1] - KEPT[1][0],
        changed_video_packets=sum(a != b for a, b in zip(result, prior)),
        aac_priming_samples=-aac[0][0], aac_packets=len(aac), audio_packets_identical=True, decoded_audio_identical=True,
        sample_rate=RATE, samples_per_channel=SAMPLES, stereo_f32le_sha256=sha256(pcm).hexdigest()
    )
    content = json.dumps(report, indent=2)
    (HERE / "verification.json").write_text(content + "\n", encoding="utf-8")
    print(content)


if __name__ == "__main__":
    verify()
