"""Independently compare the published Palm11 and Palm10 MP4s with PyAV."""
from fractions import Fraction
from itertools import zip_longest
import json
from pathlib import Path

import av
import numpy as np

HERE = Path(__file__).resolve().parent
OLD = HERE.parent / "Palm10" / "LOVE-Palm10.mp4"
NEW = HERE / "LOVE-Palm11.mp4"
OFFSET, COUNT, FPS = 151, 790, 60
GOP_START = 396
BEGIN, END = 402 - OFFSET, 792 - OFFSET
PROBES = (460, 500, 556, 595, 640, 680, 730)


def audio(path):
    with av.open(str(path)) as src:
        stream = src.streams.audio[0]
        codec = stream.codec_context
        header = (codec.name, codec.sample_rate, codec.layout.name, codec.extradata,
                  stream.time_base, stream.start_time, stream.duration)
        # Include pre-roll, final padding and both skip-samples side data blocks.
        packets = [(p.pts, p.dts, p.duration,
                    tuple((d.data_type, bytes(d)) for d in p.iter_sidedata()), bytes(p))
                   for p in src.demux(stream) if p.size]
        return header, packets


def compare(reference=OLD, candidate=NEW):
    ah, a = audio(reference)
    bh, b = audio(candidate)
    report = {
        "reference": reference.name, "candidate": candidate.name,
        "clip_frame_0_local_f": OFFSET, "edit_clip_frames_inclusive": [BEGIN, END - 1],
        "aac_packets": [len(a), len(b)],
        "aac_payloads_identical": len(a) == len(b) and all(x[-1] == y[-1] for x, y in zip(a, b)),
        "aac_timing_and_config_identical": ah == bh and len(a) == len(b)
        and all(x[:-1] == y[:-1] for x, y in zip(a, b)),
    }
    errors = []
    if not (ah[:2] == ("aac", 44100) and ah[-2] == 0 and ah[-1] * ah[-3] == Fraction(COUNT, FPS)
            and a and report["aac_payloads_identical"] and report["aac_timing_and_config_identical"]):
        errors.append("AAC packets, configuration or timing differ")

    with av.open(str(reference)) as old, av.open(str(candidate)) as new:
        streams = (old.streams.video[0], new.streams.video[0])
        for stream in streams:
            codec = stream.codec_context
            codec.thread_count = 3
            if not (codec.name == "h264" and codec.format.name == "yuv420p"
                    and (codec.width, codec.height) == (1920, 1080)
                    and stream.average_rate == FPS and stream.start_time == 0
                    and stream.duration * stream.time_base == Fraction(COUNT, FPS)):
                errors.append("Unexpected video format or duration")
        report["duration_seconds"] = [float(s.duration * s.time_base) for s in streams]
        counts, bad_pts, probes = [0, 0], [], {}
        head, tail, changed, outside = 0, 0, 0, []
        # The closed GOP starts six frames before the first visible edit.
        # Earlier samples must decode exactly. The last edit runs to the end.
        boundary = {}
        for i, pair in enumerate(zip_longest(old.decode(video=0), new.decode(video=0))):
            f = i + OFFSET
            for j, frame in enumerate(pair):
                if frame is not None:
                    counts[j] += 1
                    if frame.pts is None or frame.pts * frame.time_base != Fraction(i, FPS):
                        bad_pts.append([j, i])
            if None in pair:
                continue
            x, y = (frame.to_ndarray() for frame in pair)
            equal = np.array_equal(x, y)  # all Y, U and V samples, excluding row padding
            if BEGIN <= i < END:
                changed += int(not equal)
                if f in PROBES:
                    diff = np.abs(x[:1080].astype(np.int16) - y[:1080])
                    probes[f] = round(float(diff.mean()), 5)
                continue
            if equal:
                head += int(i < BEGIN)
                tail += int(i >= END)
            elif GOP_START <= f < OFFSET + BEGIN:
                diff = np.abs(x.astype(np.int16) - y)
                boundary[f] = round(float(diff.mean()), 6)
                if diff.mean() > 1 or np.count_nonzero(diff > 16) > .003 * diff.size:
                    outside.append(i)
            else:
                outside.append(i)
    if counts != [COUNT, COUNT] or bad_pts:
        errors.append("Expected exactly 790 presentation timestamps at 60 fps in both files")
    if tail != COUNT - END:
        errors.append("The original ASCII sequence changed")
    if outside:
        errors.append("Decoded picture changed outside the allowed edit and GOP tolerance")
    if not all(probes.get(f, 0) > .5 for f in PROBES):
        errors.append("Expected visible luma changes at all core probes")
    report.update(decoded_frames=counts, fps=FPS, bad_pts_stream_and_clip_frame=bad_pts,
                  exact_head_frames=head, head_frames=BEGIN, exact_tail_frames=tail,
                  tail_frames=COUNT - END, boundary_yuv_mae_by_local_f=boundary,
                  unexpected_clip_frames=outside, changed_edit_frames=changed,
                  core_luma_mae_by_local_f=probes, errors=errors, passed=not errors)
    return report


if __name__ == "__main__":
    result = compare()
    content = json.dumps(result, indent=2)
    (HERE / "comparison.json").write_text(content + "\n", encoding="utf-8")
    print(content)
    raise SystemExit(0 if result["passed"] else 1)
