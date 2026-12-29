"""Extend Weave with untouched Iris packets and one continuous Iris AAC track."""
from fractions import Fraction

import av

from excerpt import (BASE, CUTS, IRIS, JOIN, MOV_OPTIONS, RATE, SAMPLES, SHOT_END,
                     SHOT_START, TB, TICKS, WEAVE)


def prepare():
    from verify import verify_base

    temp = BASE.with_suffix('.pending.mp4')
    start, stop = SHOT_START * SAMPLES, SHOT_END * SAMPLES
    with av.open(str(IRIS)) as src, av.open(str(WEAVE)) as old:
        video, audio = src.streams.video[0], src.streams.audio[0]
        weave = old.streams.video[0]
        assert weave.frames == JOIN - SHOT_START
        assert weave.time_base == video.time_base == TB
        assert weave.codec_context.extradata == video.codec_context.extradata
        assert audio.time_base == Fraction(1, RATE)
        lead = (p for p in old.demux(weave) if p.dts is not None)
        with av.open(str(temp), 'w', options=MOV_OPTIONS) as dst:
            v, a = [dst.add_stream_from_template(s) for s in (video, audio)]
            for p in src.demux(video, audio):
                if p.dts is None:
                    continue
                if p.stream.type == 'video':
                    # With two frames of reorder delay, the decode slot of
                    # each closed GOP starts two frames ahead of presentation.
                    slot = p.dts // TICKS + 2
                    if slot in (SHOT_START, JOIN, CUTS[-1], SHOT_END):
                        assert p.is_keyframe and p.pts == slot * TICKS
                    if not SHOT_START <= slot < SHOT_END:
                        continue
                    if slot < JOIN:
                        p = next(lead)
                    else:
                        p.pts -= SHOT_START * TICKS
                        p.dts -= SHOT_START * TICKS
                    assert p.dts == (slot - SHOT_START - 2) * TICKS
                    p.stream = v
                else:
                    # Match the two preroll packets in Weave. Only the last
                    # packet's presentation duration is clipped.
                    if p.pts + p.duration <= start - 2048 or p.pts >= stop:
                        continue
                    p.duration = min(p.duration, stop - p.pts)
                    p.pts -= start
                    p.dts -= start
                    p.stream = a
                dst.mux(p)
            assert next(lead, None) is None
    result = verify_base(temp)
    temp.replace(BASE)
    return result


if __name__ == '__main__':
    import json
    print(json.dumps(prepare(), indent=2))
