"""Check every frame, video packet and audio sample against the approved sources.

Use --base for LOVE-Transit.mp4 and no arguments for LOVE-Legato.mp4.
"""
from fractions import Fraction
from hashlib import sha256
import json
import subprocess

import av
from imageio_ffmpeg import get_ffmpeg_exe

from assemble import (DEMO_START, FPS, FRAMES, HERE, IN, IRIS, OUT, RATE,
                      SAMPLES, TB, TICKS, output, parse_base, segments)


def digest(path):
    h = sha256()
    with path.open("rb") as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def original_demo():
    # Keep checking against the 44.3 s original even after renaming the master.
    reference = json.loads((IRIS.parent / "verification.json").read_text(encoding="utf-8"))
    for path in HERE.parents[1].glob("*.mp4"):
        if path.stat().st_size == 132087189 and digest(path) == reference["original_sha256"]:
            return path
    raise FileNotFoundError("Original 44.3 s LOVE-Demo.mp4 not found in LOVE/")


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


def audio_packets(path):
    with av.open(str(path)) as src:
        assert len(src.streams.audio) == 1
        a = src.streams.audio[0]
        c = a.codec_context
        assert (c.name, c.sample_rate, c.channels) == ("aac", RATE, 2)
        assert a.start_time == 0 and a.duration == SAMPLES and a.time_base == Fraction(1, RATE)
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


def decode(path):
    with av.open(str(path)) as src:
        codec = src.streams.video[0].codec_context
        codec.thread_type = "AUTO"
        codec.options = {"err_detect": "explode"}
        n = 0
        for frame in src.decode(video=0):
            assert not frame.is_corrupt and frame.pts * frame.time_base == Fraction(n, FPS), n
            assert (frame.width, frame.height) == (1920, 1080)
            n += 1
        assert n == FRAMES


def verify(base):
    if not __debug__:
        raise RuntimeError("Run without -O so all verification checks remain active")
    dest = output(base)
    demo = original_demo()
    result = video_packets(dest, FRAMES)
    previous = video_packets(IRIS, FRAMES)
    cadence = HERE.parent / 'Cadence' / 'LOVE-Cadence.mp4'
    prior = video_packets(cadence, FRAMES)
    assert result[IN:] == prior[IN:]
    assert audio_packets(dest) == audio_packets(cadence)
    edits = list(segments(base))
    for start, stop, path in edits:
        assert result[start:stop] == video_packets(path, stop - start, start), path
    if base:
        assert result[:IN] == previous[:IN]
    assert result[OUT:] == previous[OUT:]
    assert result[DEMO_START:] == video_packets(demo, FRAMES - DEMO_START, DEMO_START)
    joins = sorted({0, IN, OUT, DEMO_START} | {start for start, _, _ in edits})
    for i in joins:
        assert result[i][:2] == ((i - 2) * TICKS, True), i

    aac = audio_packets(dest)
    assert aac == audio_packets(IRIS)
    pcm = audio_pcm(dest)
    assert len(pcm) == SAMPLES * 2 * 4 and pcm == audio_pcm(IRIS)
    with dest.open("rb") as f:
        header = f.read(256)
        assert b"moov" in header and b"mdat" not in header
    decode(dest)

    report = dict(
        output=dest.name, bytes=dest.stat().st_size, sha256=digest(dest),
        fps=FPS, frames=FRAMES, seconds=FRAMES / FPS, resolution=[1920, 1080],
        video_time_base=str(TB), decoded=True, continuous_timestamps=True, faststart=True,
        keyframe_joins=joins, opening_source=IRIS.name if base else "cache/cuts.json",
        opening_packets=IN, opening_packets_identical_to_source=True,
        cadence_video_packets_unchanged_from_810=FRAMES-IN,
        cadence_audio_unchanged=True,
        transit_range=[IN, OUT], transit_packets_identical=OUT - IN,
        iris_tail_range=[OUT, FRAMES], iris_tail_packets_identical=FRAMES - OUT,
        original_demo=demo.name, original_demo_sha256=digest(demo),
        original_demo_range=[DEMO_START, FRAMES], original_demo_packets_identical=FRAMES - DEMO_START,
        changed_video_packets_vs_iris=sum(a[2] != b[2] for a, b in zip(previous, result)),
        audio_source=IRIS.name, aac_packets=len(aac), audio_packets_identical=True,
        decoded_audio_identical=True, sample_rate=RATE, samples_per_channel=SAMPLES,
        stereo_f32le_sha256=sha256(pcm).hexdigest()
    )
    name = "verification-base.json" if base else "verification.json"
    content = json.dumps(report, indent=2)
    (HERE / name).write_text(content + "\n", encoding="utf-8")
    print(content)


if __name__ == "__main__":
    verify(parse_base())
