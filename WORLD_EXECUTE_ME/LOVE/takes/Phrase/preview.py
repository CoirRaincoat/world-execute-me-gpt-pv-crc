"""Matched windows from the three parts of the film, with the existing AAC track."""
from hashlib import sha256
import json
import subprocess
import tempfile
from pathlib import Path

import av
from PIL import Image, ImageDraw, ImageFont
from imageio_ffmpeg import get_ffmpeg_exe

from assemble import BASE, OUTPUT, HERE, FPS, FRAMES, RATE, TICKS, OPTIONS
from verify import decode, video_packets, audio_packets, audio_pcm, digest




def excerpt(source, dest, first, stop):
    count = stop - first
    begin, end = (i * RATE // FPS for i in (first, stop))
    samples = end - begin
    # Include preroll for the first visible audio sample.
    with av.open(str(source)) as src, av.open(str(dest), "w", options=OPTIONS) as dst:
        video, audio = src.streams.video[0], src.streams.audio[0]
        v, a = (dst.add_stream_from_template(s) for s in (video, audio))
        for p in src.demux(video, audio):
            if p.dts is None:
                continue
            if p.stream.type == 'video':
                if not first * TICKS <= p.pts < stop * TICKS:
                    continue
                p.pts -= first * TICKS
                p.dts -= first * TICKS
                p.stream = v
            else:
                if p.pts + p.duration <= begin - 1024:
                    continue
                if p.pts >= end:
                    break
                p.duration = min(p.duration, end-p.pts)
                p.pts -= begin
                p.dts -= begin
                p.stream = a
            dst.mux(p)
    frames = video_packets(source, FRAMES)
    assert frames[first][1] and frames[stop][1]
    assert video_packets(dest, count, first) == frames[first:stop]
    expected = [(pts-begin, min(duration, end-pts), digest)
                for pts, _, duration, digest, _ in audio_packets(source)
                if pts + duration > begin - 1024 and pts < end]
    packets = audio_packets(dest, samples)
    assert [(p[0], p[2], p[3]) for p in packets] == expected
    decode(dest, count)
    print(dest.name, dest.stat().st_size)


def header(path, board=False):
    card = Image.new('RGB', (1920, 60), '#110f1e')
    draw = ImageDraw.Draw(card)
    face = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 24)
    mono = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 24)
    for x, title, take, accent in [(0, '金属电路' if board else '上一版', 'Hardware' if board else 'Accent', '#cabcfe'),
                                   (960, '逻辑线稿' if board else '本次调整', 'Phrase', '#ffb493')]:
        draw.rounded_rectangle((x+26, 17, x+32, 43), 3, accent)
        draw.text((x+49, 29), title, font=face, fill='#fffaf0', anchor='lm')
        name_x = x + 62 + draw.textlength(title, font=face)
        draw.text((name_x, 30), '/ ' + take, font=mono, fill=accent, anchor='lm')
    card.save(path)


def compare(old, new, out, count):
    filters = ('[0:v]scale=960:540:flags=lanczos,setsar=1[l];'
               '[1:v]scale=960:540:flags=lanczos,setsar=1[r];'
               '[l][r]hstack,pad=1920:600:0:60[views];'
               '[views][2:v]overlay=0:0:repeatlast=1,format=yuv420p[done]')
    with tempfile.TemporaryDirectory() as temp:
        caption = Path(temp)/'title.png'
        header(caption, old.name == 'Board-hardware.mp4')
        subprocess.run([
            get_ffmpeg_exe(), '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
            '-i', str(old), '-i', str(new), '-i', str(caption),
            '-filter_complex', filters, '-map', '[done]', '-map', '1:a',
            '-c:v', 'libx264', '-threads', '5', '-crf', '16', '-preset', 'veryfast',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
            '-c:a', 'copy', '-movie_timescale', str(RATE), '-movflags', '+faststart', str(out)
        ], check=True)
    decode(out, count, (1920,600))
    print(out.name, out.stat().st_size)


def clips(label, first, stop):
    folder = HERE / 'studies'
    folder.mkdir(exist_ok=True)
    names = ['Accent', 'Phrase', 'Phrase-vs-Accent']
    old, new, pair = [folder / (n + ('-' + label if label != 'shot' or i < 2 else '') + '.mp4')
                      for i, n in enumerate(names)]
    excerpt(BASE, old, first, stop)
    excerpt(OUTPUT, new, first, stop)
    count = stop - first
    compare(old, new, pair, count)
    samples = count * RATE // FPS
    audio = audio_packets(new, samples)
    assert audio == audio_packets(old, samples) == audio_packets(pair, samples)
    pcm = audio_pcm(new)
    assert len(pcm) == samples * 8 and pcm == audio_pcm(old) == audio_pcm(pair)
    if first == 0:
        assert pcm == audio_pcm(BASE)[:samples * 8]
    print(count, 'frames each, three identical AAC tracks,', samples, 'samples/channel')
    return dict(reference=BASE.name, frame_range_half_open=[first, stop],
        left=old.name, right=new.name, fps=FPS, seconds=count / FPS,
        sha256={p.name: digest(p) for p in (old, new, pair)},
        decoded_frames_each=count, shot_packets_identical_to_masters=True,
        audio_packets_identical=True, decoded_audio_identical_for_all_cuts=True,
        aac_priming_samples=-audio[0][0], aac_last_duration=audio[-1][2],
        aac_packets=len(audio), samples_per_channel=samples, sample_rate=RATE,
        stereo_f32le_sha256=sha256(pcm).hexdigest())


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    windows = [('shot', 0, 1020), ('moon', 1415, 1736), ('bloom', 3472, 3709)]
    report = {k: clips(k, i, j) for k, i, j in windows}
    (HERE / 'studies' / 'preview.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
