"""Measure the supplied recording and match the approved demo, without writing audio."""
from pathlib import Path
import hashlib
import json
import subprocess
import numpy as np
from scipy.signal import correlate, find_peaks
from imageio_ffmpeg import get_ffmpeg_exe

HERE = Path(__file__).resolve().parent
LOVE = HERE.parents[2]
FILM = LOVE.parent / 'film'
SOURCE = FILM / 'assets/song.mp3'
DEMO = LOVE / 'LOVE-Demo.mp4'
M = json.loads((FILM / 'src/dynamics.json').read_text(encoding='utf8'))
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == M['sha256']
FPS, SR = 60, 44100
F = SR // FPS
PHASE, PERIOD = M['phase'], 60 / M['bpm']
DEMO_BEAT = 64


def decode(path, length):
    cmd = [get_ffmpeg_exe(), '-nostdin', '-v', 'error', '-i', str(path), '-t', str(length),
           '-vn', '-ar', str(SR), '-ac', '1', '-f', 'f32le', 'pipe:1']
    return np.frombuffer(subprocess.check_output(cmd), dtype='<f4')


def align(x, y):
    rows = []
    for t in [0, 10, 30, 40]:
        ref = y[t * SR:(t+4) * SR]
        a, b = max(0, t + 25) * SR, (t + 39) * SR
        j = int(np.argmax(correlate(x[a:b], ref, mode='valid', method='fft'))) + a
        r = float(np.corrcoef(x[j:j+len(ref)], ref)[0,1])
        rows.append(dict(demo_sec=t, offset_samples=j-t*SR, correlation=round(r,7)))
    assert len({r['offset_samples'] for r in rows}) == 1
    offset = rows[0]['offset_samples']
    assert abs(offset - round((PHASE + DEMO_BEAT * PERIOD) * SR)) <= 1
    start = round(offset / F)
    return dict(source_sha256=M['sha256'], sample_rate=SR, fps=FPS, beat_origin=PHASE,
                bpm=M['bpm'], demo_beat=DEMO_BEAT, offset_samples=offset,
                offset_seconds=offset/SR, first_demo_frame=start,
                rounding_samples=start*F-offset, matches=rows)


def measure(x):
    hop, width = 88, 2048
    window = np.hanning(width).astype(np.float32)
    bands = [(30, 180), (220, 4000), (4800, 14000)]
    bins = np.fft.rfftfreq(width, 1/SR)
    inds = [np.flatnonzero((bins >= a) & (bins < b)) for a,b in bands]
    stack = np.lib.stride_tricks.sliding_window_view(np.pad(x, width//2), width)[::hop]
    times = np.arange(len(stack))*hop/SR
    buf = []
    for i in range(0,len(stack),512):
        z = np.abs(np.fft.rfft(window*stack[max(0,i-7):i+512], axis=1))
        delta = np.maximum(0, np.sqrt(z) - np.sqrt(np.roll(z,7,axis=0)))
        if i == 0:
            delta[:7] = 0
        else:
            delta = delta[7:]
        buf.append(np.stack([delta[:,ind].mean(1) for ind in inds],axis=1))
    env = np.vstack(buf)
    env = env / np.maximum(1e-7, np.percentile(env,99,axis=0))
    mix = env @ np.array([0.4,0.34,0.26])
    peaks, _ = find_peaks(mix, distance=round(.075*SR/hop), height=.14, prominence=.08)
    def row(i):
        return [round(float(times[i]),4),round(float(times[i])*FPS),round(float(mix[i]),3)] + [round(float(v),3) for v in env[i]]
    grid = []
    for k in range(129):
        beat = k * 0.5
        nominal = PHASE + beat * PERIOD
        ixs = np.flatnonzero(np.abs(times - nominal) <= .048)
        i = ixs[np.argmax(mix[ixs])]
        grid.append([beat,round(nominal,5),round(nominal*FPS),*row(i)])
    return dict(grid_columns=['beat','nominal_s','nominal_f','peak_s','peak_f','strength','low','mid','high'],
                grid=grid, transient_columns=['peak_s','peak_f','strength','low','mid','high'],
                transients=[row(i) for i in peaks])


if __name__ == '__main__':
    source = decode(SOURCE, 81)
    match = align(source, decode(DEMO, 44))
    data = measure(source[:31*SR])
    print(match)
    for item in data['grid']:
        print(' '.join(str(v) for v in item))
    (HERE / 'cues.json').write_text(json.dumps({**match, **data},separators=(',',':')),encoding='utf8')
