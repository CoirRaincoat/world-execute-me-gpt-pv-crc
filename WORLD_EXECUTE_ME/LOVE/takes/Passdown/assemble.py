"""Run from Passdown with the project venv: python -B assemble.py."""
from fractions import Fraction
from pathlib import Path
import hashlib
import json
import runpy

import av
import numpy as np

HERE = Path(__file__).resolve().parent
BASE = runpy.run_path(str(HERE.parent / 'Refract' / 'assemble.py'))
FIRST, INPOINT, MUSIC, SAMPLES, signal = (BASE[k] for k in ('FIRST', 'INPOINT', 'MUSIC', 'SAMPLES', 'signal'))

SOURCE = HERE.parent / 'Driftfall' / 'LOVE-Driftfall.mp4'
CACHE = HERE / 'cache'
OUTPUT = HERE / 'LOVE-Passdown.mp4'
TEMP = HERE / 'Passdown-batch.mp4'
FPS = 60
COUNT = 1006
TB = Fraction(1, 15360)
STEP = 256
EDITS = [(45, 82), (270, 354), (480, 585), (760, 832)]
JOINS = sorted({frame for interval in EDITS for frame in interval if frame < COUNT})
PRESERVED = [(prev[1], nxt[0]) for prev, nxt in zip([(0, 0), *EDITS], [*EDITS, (COUNT, COUNT)])
             if prev[1] < nxt[0]]
KEEP = {i for lo, hi in PRESERVED for i in range(lo, hi)}


def replacements(dst, extra, cuts):
    """Use decode order for remuxing. Validate presentation order per GOP."""
    assert all(0 <= lo < hi <= COUNT for lo, hi in cuts)
    assert [i for lo, hi in cuts for i in range(lo, hi)] == [
        i for lo, hi in EDITS for i in range(lo, hi)
    ], cuts
    result = {}
    for start, end in cuts:
        with av.open(str(CACHE / f'{start}.mp4')) as segment:
            video = segment.streams.video[0]
            assert video.time_base == TB and video.frames == end-start
            assert video.average_rate == FPS and video.codec_context.extradata == extra, start
            seen = set()
            for packet in segment.demux(video):
                if packet.dts is None:
                    continue
                if not seen:
                    assert packet.is_keyframe and packet.pts == 0, start
                assert packet.dts == (len(seen)-2)*STEP and packet.duration == STEP, start
                result[start + len(seen)] = packet
                seen.add(packet.pts)
                packet.pts += start*STEP
                packet.dts += start*STEP
                packet.stream = dst
            assert seen == set(range(0, STEP*(end-start), STEP)), start
    assert set(result) == set(range(COUNT)) - KEEP
    return result


def mux(cuts):
    options = {'movflags': '+faststart', 'movie_timescale': '44100'}
    with av.open(str(SOURCE)) as src, av.open(str(TEMP), 'w', options=options) as dst:
        v, a = src.streams.video[0], src.streams.audio[0]
        assert v.time_base == TB and v.frames == COUNT and a.duration == SAMPLES
        dst.metadata.update(title='LOVE | Passdown · 72.15 - 88.92')
        out_v, out_a = [dst.add_stream_from_template(s) for s in (v, a)]
        replace = replacements(out_v, v.codec_context.extradata, cuts)
        n = 0
        for p in src.demux(v, a):
            if p.dts is None:
                continue
            if p.stream.type == 'video':
                if n in JOINS:
                    assert p.is_keyframe and p.pts == n*STEP, n
                assert (n in KEEP) == (p.pts//STEP in KEEP), n
                p = replace.get(n, p)
                assert p.dts == (n-2)*STEP and p.duration == STEP
                p.stream = out_v
                n += 1
            else:
                # MP4 already clips the last AAC packet to the original duration.
                # Preserve the payload and avoid applying the padding tag twice.
                if p.pts + p.duration == a.duration:
                    tail = av.Packet(bytes(p))
                    tail.pts, tail.dts, tail.duration, tail.time_base = p.pts, p.dts, p.duration, p.time_base
                    p = tail
                p.stream = out_a
            dst.mux(p)
        assert n == COUNT


def track_hashes(path):
    audio, video = [], {}
    with av.open(str(path)) as src:
        v, a = src.streams.video[0], src.streams.audio[0]
        assert v.time_base == TB and a.time_base == Fraction(1, 44100)
        for p in src.demux(v, a):
            if p.pts is None:
                continue
            stamp = p.pts, p.dts, p.duration, hashlib.sha256(bytes(p)).digest()
            if p.stream.type == 'audio':
                audio.append(stamp)
            elif p.pts//STEP in KEEP:
                video[p.pts//STEP] = stamp
    assert set(video) == KEEP and len(audio) == 724
    return audio, video


def verify(cuts):
    audio, video = track_hashes(SOURCE)
    assert track_hashes(TEMP) == (audio, video), 'Original packets or timestamps changed'
    delta, last = {}, None
    with av.open(str(TEMP)) as src:
        v, a = src.streams.video[0], src.streams.audio[0]
        assert (v.codec_context.width, v.codec_context.height, v.frames, v.average_rate, v.codec_context.format.name, v.name) == (
            1920, 1080, COUNT, FPS, 'yuv420p', 'h264')
        assert (a.name, a.codec_context.channels, a.codec_context.sample_rate, a.duration) == (
            'aac', 2, 44100, SAMPLES)
        v.codec_context.thread_count = 4
        for i, frame in enumerate(src.decode(v)):
            assert frame.pts * frame.time_base * FPS == i
            small = frame.reformat(256, 144, format='gray').to_ndarray().astype('f')
            assert small.std() > 3, i
            if last is not None:
                delta[i] = round(float(np.abs(small-last).mean()), 3)
            last = small
        assert len(delta) == COUNT-1
    sound = signal(TEMP)[:SAMPLES]
    original = signal(MUSIC)[INPOINT:INPOINT+SAMPLES]
    assert len(sound) == len(original) == SAMPLES
    corr = {}
    for f in (1, 120, 314, 535, 757, 896, 976):
        i = max(1500, f*735-5150)
        x, y = sound[i:i+11025], original[i:i+11025]
        peak = int(np.argmax(np.fft.irfft(np.fft.rfft(x, 32768)*np.fft.rfft(y, 32768).conjugate())))
        lag = (peak+16384) % 32768-16384
        corr[f] = [round(float(np.corrcoef(x, y)[0, 1]), 5), lag]
        assert abs(lag) <= 1 and corr[f][0] > .965, corr
    data = TEMP.read_bytes()
    assert 0 < data.find(b'moov') < data.find(b'mdat')
    return dict(source=SOURCE.name, output=OUTPUT.name, frames=COUNT, fps=FPS,
                start_frame=FIRST, end_frame_exclusive=FIRST+COUNT, duration=COUNT/FPS,
                format='1920x1080 H.264 yuv420p faststart AAC stereo 44100',
                faststart=True, edited_intervals_half_open=EDITS, preserved_intervals_half_open=PRESERVED,
                matching_original_packets=len(video), identical_audio_packets=len(audio),
                samples=SAMPLES, music_in_sample=INPOINT, audio_corr_lag=corr,
                adjacent_luma_near_join={j: {i: delta[i] for i in range(j-5, j+7)}
                                         for j in sorted(set(JOINS) | {lo for lo, _ in cuts})},
                highest_luma_change_frames=dict(sorted(delta.items(), key=lambda t: -t[1])[:12]),
                bytes=len(data), sha256=hashlib.sha256(data).hexdigest())


if __name__ == '__main__':
    cuts = json.loads((CACHE / 'cuts.json').read_text(encoding='utf-8-sig'))
    mux(cuts)
    report = verify(cuts)
    TEMP.replace(OUTPUT)
    data = json.dumps(report, indent=2)
    (HERE / 'verification.json').write_text(data, encoding='utf8')
    print(data)
