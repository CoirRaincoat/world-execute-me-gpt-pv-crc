"""Verify the source extension, preserved handles and all rendered sections."""
from hashlib import sha256
from fractions import Fraction
from imageio_ffmpeg import get_ffmpeg_exe
import av
import json
import math
import numpy as np
import subprocess
from excerpt import (BASE, CUTS, DURATION, FPS, FRAMES, HERE, IRIS, JOIN, RATE,
                     SAMPLES, SHOT, SHOT_START, SHOT_END, TB, TICKS, WEAVE, segments)

def run(*args):
    return subprocess.check_output([get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-nostdin', *map(str, args)])

def audio(path):
    data = run('-xerror', '-i', path, '-vn', '-ac', '2', '-ar', '44100', '-f', 'f32le', '-')
    return np.frombuffer(data, dtype='<f4').reshape(-1, 2)

def panel(path, name, frames, w=360, cols=4):
    # ffmpeg's n is zero-based in the short clip.
    (HERE/'studies').mkdir(exist_ok=True)
    vf = 'select=' + '+'.join('eq(n\\,%d)' % f for f in frames)
    vf += f',scale={w}:-2:flags=lanczos,tile={cols}x{math.ceil(len(frames)/cols)}'
    run('-y', '-i', path, '-an', '-vf', vf, '-frames:v', '1', '-q:v', '2', HERE/'studies'/(name+'.jpg'))

def packets(path, n=FRAMES, *, rendered=False):
    with av.open(str(path)) as f:
        v = f.streams.video[0]
        c = v.codec_context
        assert v.time_base == TB
        expected = Fraction(n, FPS)
        if rendered:
            # FFmpeg's cache MP4s use a 1000 Hz edit list. A 56-frame section
            # can report 933 ms (14331 ticks) for 14336 ticks of media.
            # Verify the unedited track, then check the exact sample timeline
            # used by assemble.py. Neither final excerpt gets this allowance.
            with av.open(str(path), options={'ignore_editlist': '1'}) as raw:
                media = raw.streams.video[0]
                assert media.time_base == TB and media.duration == n*TICKS
            rounded = round(Fraction(round(expected*1000), 1000)/TB)
            assert v.duration in (n*TICKS, rounded), (path, v.duration, n*TICKS, rounded)
        else:
            assert v.duration*v.time_base == expected
        assert v.frames == n and v.average_rate == FPS and v.start_time == 0
        assert (c.name, c.width, c.height, c.pix_fmt) == ('h264', 1920, 1080, 'yuv420p')
        result = {}
        for p in f.demux(v):
            if p.dts is None:
                continue
            assert p.duration == TICKS and p.pts % TICKS == 0
            assert p.dts == (len(result)-2)*TICKS and 0 <= p.pts < n*TICKS
            result[p.pts // TICKS] = (p.dts, p.is_keyframe, sha256(bytes(p)).digest())
        assert len(result) == n
        return [result[i] for i in range(n)]

def aac(path, duration=DURATION):
    with av.open(str(path)) as f:
        a = f.streams.audio[0]
        assert a.start_time == 0 and a.duration*a.time_base == duration
        assert a.time_base == Fraction(1, RATE) and a.codec_context.name == 'aac'
        return [(p.pts, p.dts, p.duration, sha256(bytes(p)).digest()) for p in f.demux(a) if p.dts is not None]

def verify_base(path=BASE):
    n = JOIN - SHOT_START
    with av.open(str(IRIS)) as src:
        count = src.streams.video[0].frames
    assert count > SHOT_END
    video = packets(path)
    assert video[:n] == packets(WEAVE, n)
    tail = packets(IRIS, count)[JOIN:SHOT_END]
    assert video[n:] == [(d - SHOT_START*TICKS, key, sig) for d, key, sig in tail]
    assert all(video[i-SHOT_START][1] for i in [SHOT_START, *CUTS])

    start, stop = SHOT_START*SAMPLES, SHOT_END*SAMPLES
    track = aac(path)
    source = aac(IRIS, Fraction(count, FPS))
    assert track == [(p-start, d-start, min(length, stop-p), sig)
                     for p, d, length, sig in source if p+length > start-2048 and p < stop]
    old = aac(WEAVE, Fraction(n, FPS))
    # The last Weave packet ended 28 samples early at the old out-point.
    assert old == [(p, d, min(length, n*SAMPLES-p), sig)
                   for p, d, length, sig in track if p < n*SAMPLES]
    pcm, original = audio(path), audio(IRIS)
    assert len(pcm) == FRAMES*SAMPLES
    assert np.array_equal(pcm[:n*SAMPLES], audio(WEAVE))
    # The AAC decoder may seed noise substitution differently after a seek.
    # Check both the entire waveform and the best lag around the join and end.
    residual = float(np.max(np.abs(pcm-original[start:stop])))
    assert residual < 1.e-4, residual
    offsets = {}
    for frame in (SHOT_START, JOIN-15, CUTS[-1]-15, SHOT_END-30):
        i = (frame-SHOT_START)*SAMPLES
        chunk = pcm[i:i+30*SAMPLES]
        errors = [np.mean((chunk-original[start+i+lag:start+i+lag+len(chunk)])**2)
                  for lag in range(-12, 13)]
        offsets[str(frame)] = int(np.argmin(errors))-12
    assert not any(offsets.values()), offsets
    with path.open('rb') as fp:
        assert b'moov' in fp.read(256)
    run('-xerror', '-i', path, '-f', 'null', '-')
    return dict(video_sources=[WEAVE.name, IRIS.name], video_packets=[n, len(tail)],
                join_frame=JOIN, aac_source=IRIS.name, aac_packets=len(track),
                aac_payloads_identical=True, weave_aac_packets=len(old),
                weave_pcm_identical=True, samples_per_channel=len(pcm),
                iris_peak_abs_error=residual, iris_lag_samples_by_frame=offsets)

def main():
    extended = verify_base()
    prev, out = packets(BASE), packets(SHOT)
    preserved = [[SHOT_START, CUTS[0]], [CUTS[-1], SHOT_END]]
    for start, end in preserved:
        group = slice(start-SHOT_START, end-SHOT_START)
        assert prev[group] == out[group]
    for start, end, path in segments():
        offset = start - SHOT_START
        encoded = packets(path, end-start, rendered=True)
        assert [(d+offset*TICKS, key, sig) for d,key,sig in encoded] == out[offset:end-SHOT_START]
    before, after = aac(BASE), aac(SHOT)
    assert before and before == after
    assert np.array_equal(audio(BASE), audio(SHOT))
    with SHOT.open('rb') as fp:
        assert b'moov' in fp.read(256)
    run('-xerror', '-i', SHOT, '-f', 'null', '-')
    sequence = [840,860,875,889,895,900,903,904,906,908,911,915,919,924,930,938,
                948,960,975,989,1000,1012,1023,1034,1044,1054,1066,1078,1090,1104,1116,1125,1126,1137,1156,1179,
                1180,1195,1210,1225,1240,1255,1270,1285,1299,1300,1330,1356]
    joins = [f+i for f in CUTS for i in (-2,-1,0,1)]
    panel(SHOT, 'sequence', [f-SHOT_START for f in sequence])
    panel(SHOT, 'joins', [f-SHOT_START for f in joins])
    result = dict(source=BASE.name, output=SHOT.name, bytes=SHOT.stat().st_size, fps=FPS, frames=FRAMES,
                  seconds=float(DURATION), absolute_range=[SHOT_START,SHOT_END], replaced=[CUTS[0], CUTS[-1]],
                  preserved=preserved, preserved_packets=sum(end-start for start,end in preserved),
                  replacement_packets=CUTS[-1]-CUTS[0], aac_packets=len(after), audio_packets_identical=True,
                  decoded_audio_identical=True, faststart=True, decoded=True, sha256=sha256(SHOT.read_bytes()).hexdigest(),
                  extension=extended, sequence_frames=sequence, join_frames=joins)
    (HERE/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if not k.endswith('_frames')},indent=2))

if __name__ == '__main__':
    main()
