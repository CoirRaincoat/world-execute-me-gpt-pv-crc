"""Matched Breath and Accent excerpts from F431 through F859 inclusive."""
import subprocess
import tempfile
from pathlib import Path

import av
from PIL import Image, ImageDraw, ImageFont
from imageio_ffmpeg import get_ffmpeg_exe

from assemble import BASE, OUTPUT, HERE, FPS, FRAMES, RATE, TICKS, OPTIONS
from verify import decode, video_packets, audio_packets, audio_pcm

FIRST, STOP = 431, 860
COUNT = STOP - FIRST
BEGIN, END = (i * RATE // FPS for i in (FIRST, STOP))
SAMPLES = END - BEGIN


def excerpt(source, dest):
    """Cut at IDRs. Negative AAC timestamps prime the decoder before sample zero."""
    with av.open(str(source)) as src, av.open(str(dest), "w", options=OPTIONS) as dst:
        video, audio = src.streams.video[0], src.streams.audio[0]
        v, a = (dst.add_stream_from_template(s) for s in (video, audio))
        for p in src.demux(video, audio):
            if p.dts is None:
                continue
            if p.stream.type == 'video':
                if not FIRST * TICKS <= p.pts < STOP * TICKS:
                    continue
                p.pts -= FIRST * TICKS
                p.dts -= FIRST * TICKS
                p.stream = v
            else:
                if p.pts + p.duration <= BEGIN - 1024:
                    continue
                if p.pts >= END:
                    break
                p.duration = min(p.duration, END-p.pts)
                p.pts -= BEGIN
                p.dts -= BEGIN
                p.stream = a
            dst.mux(p)
    frames = video_packets(source, FRAMES)
    assert frames[FIRST][1] and frames[STOP][1]
    assert video_packets(dest, COUNT, FIRST) == frames[FIRST:STOP]
    expected = [(pts-BEGIN, min(duration, END-pts), digest)
                for pts, _, duration, digest, _ in audio_packets(source)
                if pts + duration > BEGIN - 1024 and pts < END]
    packets = audio_packets(dest, SAMPLES)
    assert [(p[0], p[2], p[3]) for p in packets] == expected
    decode(dest, COUNT)
    print(dest.name, dest.stat().st_size)


def header(path):
    card = Image.new('RGB', (1920, 60), '#110f1e')
    draw = ImageDraw.Draw(card)
    face = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 24)
    mono = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 24)
    for x, title, take, accent in [(0, '舒展版', 'Breath', '#cabcfe'),
                                   (960, '重拍微调', 'Accent', '#ffb493')]:
        draw.rounded_rectangle((x+26, 17, x+32, 43), 3, accent)
        draw.text((x+49, 29), title, font=face, fill='#fffaf0', anchor='lm')
        name_x = x + 62 + draw.textlength(title, font=face)
        draw.text((name_x, 30), '/ ' + take, font=mono, fill=accent, anchor='lm')
    card.save(path)


def compare(old, new, out):
    filters = ('[0:v]scale=960:540:flags=lanczos,setsar=1[l];'
               '[1:v]scale=960:540:flags=lanczos,setsar=1[r];'
               '[l][r]hstack,pad=1920:600:0:60[views];'
               '[views][2:v]overlay=0:0:repeatlast=1,format=yuv420p[done]')
    with tempfile.TemporaryDirectory() as temp:
        caption = Path(temp)/'title.png'
        header(caption)
        subprocess.run([
            get_ffmpeg_exe(), '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
            '-i', str(old), '-i', str(new), '-i', str(caption),
            '-filter_complex', filters, '-map', '[done]', '-map', '1:a',
            '-c:v', 'libx264', '-threads', '5', '-crf', '16', '-preset', 'veryfast',
            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
            '-c:a', 'copy', '-movie_timescale', str(RATE), '-movflags', '+faststart', str(out)
        ], check=True)
    decode(out, COUNT, (1920,600))
    print(out.name, out.stat().st_size)


def main():
    if not __debug__:
        raise RuntimeError('Run without -O')
    folder = HERE / 'studies'
    folder.mkdir(exist_ok=True)
    old, new, pair = [folder / file for file in
                      ('Breath-shot.mp4', 'Accent-shot.mp4', 'Accent-vs-Breath.mp4')]
    excerpt(BASE, old)
    excerpt(OUTPUT, new)
    compare(old, new, pair)
    audio = audio_packets(new, SAMPLES)
    assert audio == audio_packets(old, SAMPLES) == audio_packets(pair, SAMPLES)
    pcm = audio_pcm(new)
    assert len(pcm) == SAMPLES * 8 and pcm == audio_pcm(old) == audio_pcm(pair)
    print(COUNT, 'frames each, three identical AAC tracks,', SAMPLES, 'samples/channel')


if __name__ == '__main__':
    main()
