"""Decode the published preview and make labelled contact sheets (n=0 at 2.000 s)."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess

import av
import numpy as np

from assemble import FIRST, FPS, HERE, LEAD, OUT, START, STEP, check_audio, relay


def verify_output():
    report = json.loads((HERE / 'verification.json').read_text(encoding='utf-8'))
    with OUT.open('rb') as src:
        assert hashlib.file_digest(src, 'sha256').hexdigest() == report['sha256']
    end = report['new_frames']
    assert report['start_frame'] == FIRST and report['frames'] == LEAD + end
    with av.open(str(OUT)) as src:
        v = src.streams.video[0]
        assert (v.frames, v.start_time, v.average_rate) == (LEAD + end, 0, FPS)
        assert v.duration == v.frames * STEP
        v.codec_context.thread_type = 'AUTO'
        v.codec_context.thread_count = 4
        prev = None
        deltas = {}
        total = 0
        for k, frame in enumerate(src.decode(v)):
            assert frame.pts * frame.time_base * FPS == k
            p = frame.planes[0]
            y = np.frombuffer(p, np.uint8).reshape(-1, p.line_size)[:1080:8, :1920:8].astype('f')
            assert y.std() >= 2, k
            if prev is not None:
                deltas[k - LEAD] = round(float(np.abs(y - prev).mean()), 3)
            total += 1
            prev = y
    assert total == LEAD + end
    assert deltas[0] == report['luma_delta_at_joins'][str(START)]
    samples, checks = check_audio(OUT, START + end,
                                  [FIRST + 15, START, START + 220, START + 442,
                                   START + 664, START + end - 56, START + end - 16])
    print(total, 'frames,', samples, 'samples/channel;', len(checks), 'zero-lag checks')
    print('Seam luma deltas (n=-3..+3):', [deltas[n] for n in range(-3, 4)])
    print('Peak changes (n, Y):', sorted(deltas.items(), key=lambda kv: -kv[1])[:8])
    return end


def sheets(source, end, folder):
    frames = {
        'proof': [-120, -64, -1, 0, 48, 98, 154, 218, 270, 355, 417, 469,
                  528, 595, 645, 688, 755, 822, 886, end - 1],
        'joins': [-8, -4, -2, -1, 0, 1, 3, 6, 418, 430, 442, 454,
                  655, 672, 688, 705, 855, 873, 886, end - 2],
    }
    folder.mkdir(exist_ok=True, parents=True)
    # Keep the clock and shot frame number outside the picture area.
    filters = [f'[0:v]split={len(frames)}' + ''.join(f'[{key}]' for key in frames)]
    outputs = []
    for name, numbers in frames.items():
        assert sorted(set(numbers)) == numbers and -LEAD <= numbers[0] < numbers[-1] < end
        select = '+'.join(f'eq(n,{n + LEAD})' for n in numbers)
        label = (r'%{eif\:floor(t)\:d}.%{eif\:round((t-floor(t))*1000)\:d\:3}s'
                 rf'    n=%{{eif\:round(t*{FPS})-{LEAD}\:d}}')
        filters.append(
            f"[{name}]select='{select}',scale=360:202:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601,"
            "pad=360:222:0:0:color=0x151028,"
            f"drawtext=fontfile=consola.ttf:text='{label}':fontcolor=0xede6fd:fontsize=14:x=7:y=205,"
            f"tile=4x5:padding=2:color=0x151028[{name}_out]"
        )
        outputs.extend(['-map', f'[{name}_out]', '-frames:v', '1', '-q:v', '2',
                        '-pix_fmt', 'yuvj444p', '-update', '1', str(folder / f'{name}.jpg')])
    fonts = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'
    subprocess.run([relay.FF, '-nostdin', '-y', '-v', 'error', '-filter_complex_threads', '3',
                    '-i', str(source), '-filter_complex', ';'.join(filters), *outputs],
                   check=True, cwd=fonts)
    for name in frames:
        print(folder / f'{name}.jpg')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O for verification')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=HERE / 'studies')
    args = parser.parse_args()
    sheets(OUT, verify_output(), args.out.resolve())


