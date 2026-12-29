"""Verify the standalone excerpt against Iris and all eight encoded sections."""
from hashlib import sha256
from fractions import Fraction
from imageio_ffmpeg import get_ffmpeg_exe
import av
import json
import math
import numpy as np
import subprocess
from excerpt import BASE, CUTS, DURATION, FPS, FRAMES, HERE, OUT, SHOT, SHOT_START, SHOT_END, TB, TICKS, segments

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

def aac(path):
    with av.open(str(path)) as f:
        a = f.streams.audio[0]
        assert a.start_time == 0 and a.duration*a.time_base == DURATION
        assert a.time_base == Fraction(1, 44100) and a.codec_context.name == 'aac'
        return [(p.pts, p.dts, p.duration, sha256(bytes(p)).digest()) for p in f.demux(a) if p.dts is not None]

def main():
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
                948,960,975,989,1000,1012,1023,1034,1044,1054,1066,1078,1090,1104,1116,1125,1126,1137,1156,1179]
    joins = [f+i for f in CUTS for i in (-2,-1,0,1)]
    panel(SHOT, 'sequence', [f-SHOT_START for f in sequence])
    panel(SHOT, 'joins', [f-SHOT_START for f in joins])
    result = dict(source=BASE.name, output=SHOT.name, bytes=SHOT.stat().st_size, fps=FPS, frames=FRAMES,
                  seconds=float(DURATION), absolute_range=[SHOT_START,SHOT_END], replaced=[CUTS[0], CUTS[-1]],
                  preserved=preserved, preserved_packets=sum(end-start for start,end in preserved),
                  replacement_packets=CUTS[-1]-CUTS[0], aac_packets=len(after), audio_packets_identical=True,
                  decoded_audio_identical=True, faststart=True, decoded=True, sha256=sha256(SHOT.read_bytes()).hexdigest(),
                  sequence_frames=sequence, join_frames=joins)
    (HERE/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if not k.endswith('_frames')},indent=2))

if __name__ == '__main__':
    main()
