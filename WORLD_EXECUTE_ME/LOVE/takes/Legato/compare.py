"""Matched motion study. A single, unchanged soundtrack runs under both halves."""
import subprocess
import av
from PIL import Image, ImageDraw, ImageFont
from imageio_ffmpeg import get_ffmpeg_exe
from assemble import HERE, FPS, RATE, output
from verify import audio_pcm
BASE, SHOT = HERE.parent / 'Cadence' / 'LOVE-Cadence.mp4', output(False)
# First downbeat of the approved camera move, plus a short tail.
FRAMES = 1020

def main():
    caption=Image.new('RGB',(1920,64),'#100E1C')
    d=ImageDraw.Draw(caption)
    font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc',25)
    code=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',23)
    for i,(label,name,col) in enumerate([('上一版','Cadence','#cabcfe'),('本次调整','Legato','#ffb493')]):
        x=960*i
        d.rounded_rectangle((x+25,18,x+31,45),3,col)
        d.text((x+48,31),label,fill='#fffaf0',font=font,anchor='lm')
        d.text((x+931,32),name,fill=col,font=code,anchor='rm')
    label=HERE/'cache'/'header.png'
    caption.save(label)
    out=HERE/'studies'/'Legato-vs-Cadence.mp4'
    filters=('[0:v]scale=960:540:flags=lanczos,setsar=1[l];'
             '[1:v]scale=960:540:flags=lanczos,setsar=1[r];'
             '[l][r]hstack=inputs=2,pad=1920:604:0:64[views];'
             '[views][2:v]overlay=0:0:repeatlast=1,format=yuv420p[done]')
    subprocess.run([get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-i',str(BASE),
         '-i',str(SHOT),'-i',str(label),'-filter_complex',filters,'-map','[done]','-map','1:a',
         '-c:v','libx264','-threads','5','-crf','16','-preset','veryfast','-r',str(FPS),
         '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
         '-t',str(FRAMES/FPS),'-c:a','copy','-movie_timescale','44100','-movflags','+faststart',str(out)],check=True)
    with av.open(str(out)) as result:
        stream=result.streams.video[0]
        assert stream.average_rate == FPS and stream.frames == FRAMES
        for k, frame in enumerate(result.decode(video=0)):
            assert frame.pts * frame.time_base * FPS == k
            if k==247:
                frame.to_image().save(HERE/'studies'/'match.jpg',quality=94)
        assert k==FRAMES-1
    samples = FRAMES * RATE // FPS
    reference = audio_pcm(SHOT)
    decoded = audio_pcm(out)
    assert len(decoded) >= samples * 8
    assert decoded[:samples * 8] == reference[:samples * 8]
    print(out, out.stat().st_size, samples)

if __name__=='__main__':
    main()
