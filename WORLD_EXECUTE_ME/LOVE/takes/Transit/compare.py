"""Compare the two camera moves at the same six presentation timestamps."""
from PIL import Image, ImageDraw, ImageFont

from excerpt import BASE, FPS, HERE, SHOT, SHOT_START
from verify import extract

FRAMES = (910, 923, 936, 952, 972, 995)


def compare():
    w, h = 384, 216
    left, top, gap = 132, 54, 8
    grid = Image.new('RGB', (left + len(FRAMES)*(w+gap), top + 2*(h+gap)), '#0d0a19')
    pen = ImageDraw.Draw(grid)
    face = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 22)
    mono = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 21)
    for i, k in enumerate(FRAMES):
        x = left + i*(w+gap)
        pen.text((x+w/2, top/2), f'f{k}   {(k-SHOT_START)/FPS:.3f} s',
                 fill='#efeafb', font=mono, anchor='mm')
    takes = [('上版', 'Parallax', BASE, '#c5b5ed'), ('试镜', 'Transit', SHOT, '#ffb187')]
    for row, (label, name, path, tint) in enumerate(takes):
        y = top + row*(h+gap)
        pen.text((left/2, y+h/2-15), label, fill=tint, font=face, anchor='mm')
        pen.text((left/2, y+h/2+16), name, fill=tint, font=mono, anchor='mm')
        stills = extract(path, FRAMES, w)
        for i, k in enumerate(FRAMES):
            grid.paste(stills[k], (left+i*(w+gap), y))
    return grid


if __name__ == '__main__':
    (HERE/'studies').mkdir(exist_ok=True)
    compare().save(HERE/'studies'/'compare.jpg', quality=95, subsampling=0)
