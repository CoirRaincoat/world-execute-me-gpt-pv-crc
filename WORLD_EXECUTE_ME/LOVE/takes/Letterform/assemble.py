"""Replace only the two vocal passages in Inlay, keeping the continuous audio."""
from fractions import Fraction
import json
from pathlib import Path
import tempfile

import av

HERE = Path(__file__).resolve().parent
BASE = HERE.parent / 'Inlay' / 'LOVE-Inlay.mp4'
OUTPUT = HERE / 'LOVE-Letterform.mp4'
FPS, RATE, TICKS = 60, 44100, 256
TB = Fraction(1, FPS * TICKS)
FRAMES = 4449
CUTS = [[0,320],[320,536],[536,904],[1766,2000],[2000,2216],[2216,2439],[2439,2666],[2666,2883],[2883,3105],[3105,3355],[3355,3532],[3532,3769],[3769,3990],[3990,4228],[4228,4449]]
EDITS = [(0, 904), (1766, FRAMES)]
KEPT = [(904, 1766)]
SOURCE_JOINS = {0, 904, 1766}
SAMPLES = FRAMES * RATE // FPS
OPTIONS = {'movflags': '+faststart', 'movie_timescale': str(RATE)}


def segments():
    cache = HERE / 'cache'
    cuts = json.loads((cache / 'cuts.json').read_text(encoding='utf-8-sig'))
    if cuts != CUTS or any(type(k) is not int for pair in cuts for k in pair):
        raise ValueError(f'Unexpected cut list {cuts}')
    for start, stop in cuts:
        yield start, stop, cache / f'{start}.mp4'


def replacements(template):
    packets = {}
    for first, stop, path in segments():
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


def assemble():
    dest = OUTPUT
    # Windows can preserve a private temporary directory's ACL across a move.
    # Stage beside the final MP4 so it inherits the project's normal access.
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix=f".{dest.stem}-",
                                     suffix=".mp4", delete=False) as tmp:
        pending = Path(tmp.name)
    try:
        with av.open(str(BASE)) as src:
            video, audio = src.streams.video[0], src.streams.audio[0]
            if video.frames != FRAMES or video.time_base != TB or audio.duration != SAMPLES:
                raise ValueError("Unexpected Inlay stream duration or time base")
            patch = replacements(video)
            with av.open(str(pending), "w", options=OPTIONS) as dst:
                dst.metadata.update(title="LOVE | LIGATURE",
                                    artist=src.metadata.get("artist", "Music by Mili"))
                v, a = [dst.add_stream_from_template(s) for s in (video, audio)]
                n = 0
                for p in src.demux(video, audio):
                    if p.dts is None:
                        continue
                    if p.stream.type == "video":
                        if n in SOURCE_JOINS and not (p.is_keyframe and p.pts == n * TICKS):
                            raise ValueError(f"Missing keyframe in Inlay at {n}")
                        # Decode order is not display order for H.264 B-frames.
                        replace = any(lo <= n < hi for lo, hi in EDITS)
                        if replace != (n in patch) or replace != any(
                                lo * TICKS <= p.pts < hi * TICKS for lo, hi in EDITS):
                            raise ValueError(f"Packet crosses a splice boundary at {n}")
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
    assemble()
