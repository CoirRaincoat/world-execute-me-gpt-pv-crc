"""Check the exported Sin preview against Flow's audio and contact timing."""
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

ROOT = Path(__file__).resolve().parent
PREVIEW = 'Sin-Steady.mp4'
SOURCE = '../Flow/LOVE-Flow.mp4'
START, END, FPS = 443, 664, 60
COUNT = END - START + 1
RATE = 16000


def check(condition, detail):
    if not condition:
        raise ValueError(detail)


def ffmpeg(*args):
    result = subprocess.run(
        [get_ffmpeg_exe(), '-hide_banner', '-nostdin', '-xerror', '-threads', '3', *args],
        cwd=ROOT, capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors='replace')[-1500:])
    return result


def contacts():
    script = """
    const {run,samples}=require('./timing.cjs'), flow=require('../Flow/timing.cjs')
    console.log(JSON.stringify(samples.map(([hit,dt,n],i)=>{
        const frame=hit+n, target=run(hit)+dt
        return {hit,dt,frame,phase:run(frame),
            same_sample:JSON.stringify([hit,dt,n])===JSON.stringify(flow.samples[i]),
            phase_change:Math.abs(run(frame)-flow.run(frame)),
            difference:Math.abs(run(frame)-target),
            crossing:run(frame-1)<target && target<run(frame+1)}
    })))
    """
    rows = json.loads(subprocess.check_output(['node', '-e', script], cwd=ROOT))
    check([c['frame'] for c in rows] == [526, 554, 610], rows)
    for c in rows:
        check(c['same_sample'] and c['crossing'] and
              max(c['difference'], c['phase_change']) < 1e-10, c)
        c['local_frame'] = c['frame'] - START
        c['local_seconds'] = round(c['local_frame'] / FPS, 6)
    return rows


def video(path):
    # Decode every video and audio frame, retaining presentation timestamps.
    out = ffmpeg('-i', path, '-map', '0:v:0', '-map', '0:a:0',
                 '-vf', 'showinfo=checksum=0', '-fps_mode', 'passthrough', '-f', 'null', '-')
    log = out.stderr.decode(errors='replace')
    v = next(line for line in log.splitlines() if 'Video: ' in line)
    a = next(line for line in log.splitlines() if 'Audio: ' in line)
    check('1920x1080' in v and 'h264' in v and 'yuv420p' in v and 'aac' in a, (v, a))
    pts = [int(t) for t in re.findall(r'n:\s*\d+\s+pts:\s*(-?\d+)\s+pts_time', log)]
    tb = re.search(r'config in time_base: (\d+)/(\d+)', log)
    check(tb and len(pts) == COUNT, f'{len(pts)} frames, expected {COUNT}')
    check(all(t * int(tb[1]) * FPS == i * int(tb[2]) for i, t in enumerate(pts)),
          'Video timestamps must start at zero and advance by exactly 1/60 s')
    data = (ROOT / path).read_bytes()
    return dict(file=path, bytes=len(data), frames=len(pts), fps=FPS, seconds=COUNT / FPS,
                size='1920x1080', video='h264', pixel_format='yuv420p', audio='aac',
                uniform_pts=True, faststart=data.index(b'moov') < data.index(b'mdat'))


def mono(path, start=0):
    # Align PCM to the file timeline, including a possible offset of the AAC track.
    out = ffmpeg('-loglevel', 'error', '-i', path, '-map', '0:a:0',
                 '-af', f'aresample={RATE}:first_pts=0,atrim=start={start / FPS}:duration={COUNT / FPS}',
                 '-ac', '1', '-f', 'f32le', 'pipe:1')
    return np.frombuffer(out.stdout, dtype='<f4')


def sync(path):
    ref, test = mono(SOURCE, START), mono(path)
    count = round(COUNT * RATE / FPS)
    check(min(len(test), len(ref)) >= count - 16, (len(test), len(ref)))
    # Leave room to detect a slip in either direction and exclude AAC edges.
    pad = RATE // 10
    middle = test[pad:count - pad]
    peak = int(np.argmax(np.correlate(ref, middle, mode='valid')))
    offset = peak - pad
    score = float(np.corrcoef(ref[peak:peak + len(middle)], middle)[0, 1])
    check(abs(offset) <= 16 and score >= 0.99, f'Audio offset {offset} samples, r={score}')
    return dict(source=SOURCE, source_frames=[START, END], audio_offset_samples_16k=offset,
                audio_offset_ms=1000 * offset / RATE, audio_correlation=round(score, 8))


if __name__ == '__main__':
    report = {**video(PREVIEW), **sync(PREVIEW), 'interceptions': contacts()}
    text = json.dumps(report, indent=2, allow_nan=False)
    (ROOT / 'verification.json').write_text(text + '\n', encoding='utf-8')
    print(text)
