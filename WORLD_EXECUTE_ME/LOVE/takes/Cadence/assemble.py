"""Remux the complete film. --base keeps the Iris opening for comparison."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import tempfile

import av

HERE = Path(__file__).resolve().parent
IRIS = HERE.parent / "Iris/LOVE-Iris.mp4"
TRANSIT = HERE.parent / "Transit/Transit-shot.mp4"
FPS, RATE, TICKS = 60, 44100, 256
TB = Fraction(1, FPS * TICKS)
IN, OUT, DEMO_START, FRAMES = 810, 1357, 1791, 4449
SAMPLES = FRAMES * RATE // FPS


def parse_base():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", action="store_true", help="use the original Iris opening")
    return parser.parse_args().base


def output(base):
    return HERE / ("LOVE-Transit.mp4" if base else "LOVE-Cadence.mp4")


def segments(base):
    """Absolute [start, end) frame numbers, one closed-GOP source per edit."""
    if not base:
        cache = HERE / "cache"
        cuts = json.loads((cache / "cuts.json").read_text(encoding="utf-8-sig"))
        if (not cuts or cuts[0] != 0 or cuts[-1] != IN
                or any(type(x) is not int for x in cuts)
                or any(a >= b for a, b in zip(cuts, cuts[1:]))):
            raise ValueError(f"Expected strictly increasing cuts from 0 to {IN}, got {cuts}")
        for first, stop in zip(cuts, cuts[1:]):
            yield first, stop, cache / f"{first}.mp4"
    yield IN, OUT, TRANSIT


def replacements(base, template):
    packets = {}
    for first, stop, path in segments(base):
        with av.open(str(path)) as src:
            video = src.streams.video[0]
            n = stop - first
            if (video.time_base != TB or video.frames != n or video.average_rate != FPS
                    or video.codec_context.extradata != template.codec_context.extradata):
                raise ValueError(f"Incompatible H.264 stream or wrong length in {path}")
            seen = set()
            for p in src.demux(video):
                if p.dts is None:
                    continue
                j = len(seen)
                if j == 0 and not (p.is_keyframe and p.pts == 0):
                    raise ValueError(f"Not a keyframe at start of {path}")
                if p.dts != (j - 2) * TICKS or p.duration != TICKS or p.pts in seen:
                    raise ValueError(f"Unexpected timestamps in {path}, packet {j}")
                seen.add(p.pts)
                p.pts += first * TICKS
                p.dts += first * TICKS
                packets[first + j] = p
            if seen != set(range(0, n * TICKS, TICKS)):
                raise ValueError(f"Missing or shifted frame in {path}")
    return packets


def assemble(base):
    dest = output(base)
    options = {"movflags": "+faststart", "movie_timescale": str(RATE)}
    # Windows can preserve a private temporary directory's ACL across a move.
    # Stage beside the final MP4 so it inherits the project's normal access.
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix=f".{dest.stem}-",
                                     suffix=".mp4", delete=False) as tmp:
        pending = Path(tmp.name)
    try:
        with av.open(str(IRIS)) as src:
            video, audio = src.streams.video[0], src.streams.audio[0]
            if video.frames != FRAMES or video.time_base != TB or audio.duration != SAMPLES:
                raise ValueError("Unexpected Iris stream duration or time base")
            patch = replacements(base, video)
            with av.open(str(pending), "w", options=options) as dst:
                dst.metadata.update(title="LOVE | " + ("TRANSIT" if base else "CADENCE"),
                                    artist=src.metadata.get("artist", "Music by Mili"))
                v, a = [dst.add_stream_from_template(s) for s in (video, audio)]
                n = 0
                for p in src.demux(video, audio):
                    if p.dts is None:
                        continue
                    if p.stream.type == "video":
                        if n in (0, IN, OUT, DEMO_START) and not (p.is_keyframe and p.pts == n * TICKS):
                            raise ValueError(f"Missing keyframe in Iris at {n}")
                        # Decode order is not display order for H.264 B-frames.
                        p = patch.pop(n, p)
                        if p.dts != (n - 2) * TICKS or p.duration != TICKS:
                            raise ValueError(f"Decode timestamp mismatch at {n}")
                        p.stream = v
                        n += 1
                    else:
                        # Keep the negative AAC priming packet. The last MP4 duration
                        # already excludes padding, so do not trim twice via side data.
                        if p.pts + p.duration == audio.duration:
                            last = av.Packet(bytes(p))
                            last.pts, last.dts = p.pts, p.dts
                            last.duration, last.time_base = p.duration, p.time_base
                            p = last
                        p.stream = a
                    dst.mux(p)
                if n != FRAMES or patch:
                    raise ValueError("Incomplete video assembly")
        pending.replace(dest)
    finally:
        pending.unlink(missing_ok=True)
    print(dest.name, FRAMES, dest.stat().st_size)


if __name__ == "__main__":
    assemble(parse_base())
