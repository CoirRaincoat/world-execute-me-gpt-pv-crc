"""Sample the actual decoded take. Times are relative to this preview, f is the shot clock."""
import argparse
import os
from pathlib import Path
import subprocess

import av
import imageio_ffmpeg


HERE = Path(__file__).resolve().parent
DEFAULT = HERE / 'LOVE-Palm10.mp4'
START = 151
FPS = 60
COLS = 4
# These are decoded frame numbers, including the first 23 lead frames.
SHEETS = {
    'proof': (0, 56, 135, 219, 251, 266, 280, 294,
              301, 314, 326, 338, 349, 360, 391, 415,
              430, 444, 465, 489, 507, 522, 541, 554,
              568, 579, 600, 622, 637, 653, 675, 694,
              714, 739, 760, 789),
    'entry': range(252, 361, 4),  # 4.20–6.00 s
    'reach': sorted((*range(360, 601, 6), 430, 507, 554)),  # 6.00–10.00 s
    'release': sorted((*range(600, 790, 6), 694, 739, 785, 789)),  # through final picture
}


def review(source, folder):
    source, folder = source.resolve(), folder.resolve()
    with av.open(str(source)) as video:
        v = video.streams.video[0]
        if (v.frames, v.average_rate, v.start_time) != (790, FPS, 0):
            raise ValueError('Expected the 790-frame 60 fps excerpt, starting at PTS 0')
    folder.mkdir(parents=True, exist_ok=True)
    # FFmpeg's drawtext resolves the font relative to cwd. Keep the clock in
    # the matte, outside of the 480x270 picture and its action.
    fonts = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'
    graph = [f'[0:v]split={len(SHEETS)}' + ''.join(f'[{name}]' for name in SHEETS)]
    outputs = []
    for name, numbers in SHEETS.items():
        assert len(numbers) % COLS == 0
        select = '+'.join(f'eq(n,{n})' for n in numbers)
        digits = 3
        label = (r'%{eif\:floor(t)\:d}.'
                 rf'%{{eif\:round((t-floor(t))*{10**digits})\:d\:{digits}}}s'
                 rf'   f%{{eif\:round(t*{FPS})+{START}\:d}}')
        graph.append(
            f"[{name}]select='{select}',scale=480:270:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601,"
            "pad=480:294:0:0:color=0x151028,"
            f"drawtext=fontfile=consola.ttf:text='{label}':fontcolor=0xede6fd:fontsize=16:x=9:y=275,"
            f"tile={COLS}x{len(numbers)//COLS}:padding=2:color=0x151028[{name}_out]"
        )
        outputs.extend(['-map', f'[{name}_out]', '-frames:v', '1', '-q:v', '2',
                        '-pix_fmt', 'yuvj444p', '-update', '1', str(folder / f'{name}.jpg')])
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-nostdin', '-y', '-v', 'error',
                    '-filter_complex_threads', '3', '-i', str(source),
                    '-filter_complex', ';'.join(graph), *outputs], check=True, cwd=fonts)
    for name in SHEETS:
        print(folder / f'{name}.jpg')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', nargs='?', type=Path, default=DEFAULT)
    parser.add_argument('--out', type=Path)
    args = parser.parse_args()
    target = HERE / 'studies'
    if args.video.resolve() != DEFAULT:
        target /= args.video.stem
    review(args.video, args.out or target)


