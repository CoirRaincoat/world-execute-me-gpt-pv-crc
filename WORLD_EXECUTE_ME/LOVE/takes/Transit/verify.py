"""Verify Transit against Parallax and inspect frames decoded from the final MP4."""
from fractions import Fraction
from hashlib import sha256
import json
import math
import subprocess

import av
from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from excerpt import (BASE, CUTS, DURATION, FPS, FRAMES, HERE, RATE, SAMPLES,
                     SHOT, SHOT_END, SHOT_START, TB, TICKS, segments)


def run(*args):
    return subprocess.check_output([get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error',
                                    '-nostdin', '-xerror', *map(str, args)])


def audio(path):
    raw = run('-i', path, '-vn', '-ac', '2', '-ar', RATE, '-f', 'f32le', '-')
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2)


def aac(path):
    with av.open(str(path)) as f:
        assert len(f.streams.audio) == 1
        a = f.streams.audio[0]
        assert a.start_time == 0 and a.duration*a.time_base == DURATION
        assert a.time_base == Fraction(1, RATE)
        assert (a.codec_context.name, a.codec_context.sample_rate, a.codec_context.channels) == ('aac', RATE, 2)
        return [(p.pts, p.dts, p.duration, sha256(bytes(p)).digest())
                for p in f.demux(a) if p.dts is not None]


def packets(path, n=FRAMES):
    with av.open(str(path)) as f:
        assert len(f.streams.video) == 1
        v = f.streams.video[0]
        c = v.codec_context
        assert v.time_base == TB and v.duration == n*TICKS, (path, v.duration, n*TICKS)
        assert v.frames == n and v.average_rate == FPS and v.start_time == 0
        assert (c.name, c.width, c.height, c.pix_fmt) == ('h264', 1920, 1080, 'yuv420p')
        # Key by presentation index so that B-frame reordering cannot mask a shifted edit.
        data = {}
        for p in f.demux(v):
            if p.dts is None:
                continue
            assert p.duration == TICKS and p.pts % TICKS == 0
            assert p.dts == (len(data)-2)*TICKS and 0 <= p.pts < n*TICKS
            i = p.pts // TICKS
            assert i not in data
            data[i] = (p.dts, p.is_keyframe, sha256(bytes(p)).digest())
        assert len(data) == n and data[0][1]
        return [data[i] for i in range(n)]


def extract(path, frames, width):
    """Select by actual frame PTS, and verify a continuous display timeline."""
    wanted = set(frames)
    stills = {}
    with av.open(str(path)) as src:
        src.streams.video[0].codec_context.thread_type = 'AUTO'
        count = 0
        for picture in src.decode(video=0):
            assert picture.pts * picture.time_base == Fraction(count, FPS)
            absolute = SHOT_START + count
            if absolute in wanted:
                stills[absolute] = picture.to_image().resize(
                    (width, width*9//16), Image.Resampling.LANCZOS)
            count += 1
        assert count == FRAMES and set(stills) == wanted
    return stills


def panel(stills, name, frames, cols=4):
    width, height = stills[frames[0]].size
    rows = math.ceil(len(frames)/cols)
    sheet = Image.new('RGB', (cols*width, rows*(height+24)), '#120f1e')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 16)
    for i, frame in enumerate(frames):
        x, y = (i % cols)*width, (i // cols)*(height+24)
        color = '#ffb187' if frame in CUTS else '#dfd8ed'
        draw.text((x+8, y+12), f'f{frame}   {(frame-SHOT_START)/FPS:.3f} s',
                  font=font, fill=color, anchor='lm')
        sheet.paste(stills[frame], (x, y+24))
    sheet.save(HERE/'studies'/(name+'.jpg'), quality=94, subsampling=0)


def main():
    prev, out = packets(BASE), packets(SHOT)
    for f in CUTS:
        assert prev[f-SHOT_START][1] and out[f-SHOT_START][1], f
    preserved = [[SHOT_START, CUTS[0]], [CUTS[-1], SHOT_END]]
    for start, end in preserved:
        group = slice(start-SHOT_START, end-SHOT_START)
        assert prev[group] == out[group], (start, end)
    for start, end, path in segments():
        offset = start - SHOT_START
        encoded = packets(path, end-start)
        assert [(d+offset*TICKS, key, sig) for d, key, sig in encoded] == out[offset:end-SHOT_START], path

    before, after = aac(BASE), aac(SHOT)
    assert before and before == after
    pcm = audio(SHOT)
    assert len(pcm) == FRAMES*SAMPLES and np.array_equal(audio(BASE), pcm)
    with SHOT.open('rb') as fp:
        assert b'moov' in fp.read(256)
    run('-i', SHOT, '-f', 'null', '-')

    sequence = [810, 860, 889, 900, 903, 904, 906, 908, 910, 912, 915, 918,
                921, 924, 927, 930, 934, 938, 942, 946, 950, 954, 958, 962,
                966, 970, 974, 978, 982, 986, 990, 995, 1000, 1008, 1016, 1024,
                1033, 1040, 1044, 1045, 1054, 1090, 1125, 1155, 1180, 1237, 1300, 1356]
    joins = [f+i for f in CUTS for i in (-2, -1, 0, 1)]
    (HERE/'studies').mkdir(exist_ok=True)
    stills = extract(SHOT, sequence+joins, 400)
    panel(stills, 'sequence', sequence)
    panel(stills, 'joins', joins)
    result = dict(source=BASE.name, output=SHOT.name, bytes=SHOT.stat().st_size, fps=FPS, frames=FRAMES,
                  seconds=float(DURATION), absolute_range=[SHOT_START, SHOT_END],
                  replaced=[CUTS[0], CUTS[-1]], cuts=CUTS, preserved=preserved,
                  preserved_packets=sum(end-start for start,end in preserved),
                  replacement_packets=CUTS[-1]-CUTS[0],
                  changed_video_packets=sum(a[2] != b[2] for a, b in zip(prev, out)),
                  aac_packets=len(after), audio_packets_identical=True,
                  samples_per_channel=len(pcm), decoded_audio_identical=True,
                  faststart=True, decoded=True, sha256=sha256(SHOT.read_bytes()).hexdigest(),
                  source_sha256=sha256(BASE.read_bytes()).hexdigest(),
                  sequence_frames=sequence, join_frames=joins)
    (HERE/'verification.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if not k.endswith('_frames')}, indent=2))


if __name__ == '__main__':
    main()
