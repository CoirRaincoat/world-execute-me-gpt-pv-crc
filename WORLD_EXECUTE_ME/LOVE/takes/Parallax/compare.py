"""Produce a time-aligned contact sheet straight from both encoded cuts."""
import av
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from excerpt import BASE, SHOT, HERE

frames = [94 + k for k in (32, 65, 110, 167, 207)]
w, h = 384, 216
grid = Image.new('RGB', (68 + 5*(w+8), 54 + 2*(h+8)), '#0d0a19')
pen = ImageDraw.Draw(grid)
face = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 22)
clock = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 21)
for i,k in enumerate(frames):
    x = 68 + i*(w+8)
    pen.text((x+w*.5,27), f'+{(k-94)/60:.2f} s' if k!=94 else '器乐重拍', fill='#efeafb',font=clock if k!=94 else face,anchor='mm')
for row,(label,path,tint) in enumerate([('上版',BASE,'#b9a6e4'),('试镜',SHOT,'#ffb187')]):
    y = 54+row*(h+8)
    pen.text((34,y+.5*h),label,fill=tint,font=face,anchor='mm')
    with av.open(str(path)) as src:
        src.streams.video[0].codec_context.thread_type = 'AUTO'
        widths = []
        for i, f in enumerate(src.decode(video=0)):
            if i in frames:
                grid.paste(f.to_image().resize((w,h),Image.Resampling.LANCZOS), (68+frames.index(i)*(w+8),y))
            if 204 <= i <= 242:
                xs = np.flatnonzero(f.to_ndarray(format='gray').max(axis=0) >= 170)
                widths.append((1+xs[-1]-xs[0])/f.width)
            if i == 304:
                break
        print(path.name, len(widths), '%0.2f - %0.2f' % (min(widths)*100, max(widths)*100))
grid.save(HERE/'studies'/'compare.jpg', quality=95, subsampling=0)
