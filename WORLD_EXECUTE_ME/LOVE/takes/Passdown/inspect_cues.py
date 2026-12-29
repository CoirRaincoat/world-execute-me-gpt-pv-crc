"""Time labels sit outside the condition's path in these cut checks."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, '../Letterform')
from dailies import frames

folder = Path('studies')
folder.mkdir(exist_ok=True)
movie = 'LOVE-Passdown.mp4'
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 14)

def header():
    sequence = list(range(49, 81))
    source = frames(movie, sequence, 832)
    w, h = 560, 102
    sheet = Image.new('RGB', (w*2, h*16), '#140e29')
    draw = ImageDraw.Draw(sheet)
    for k, n in enumerate(sequence):
        x, y = k%2*w, k//2*h
        sheet.paste(source[n].crop((0, 0, w-2, h-2)), (x, y))
        draw.text((x+7,y+75),str(n),font=font,fill='#ffce96')
    sheet.save(folder/'condition.jpg',quality=96,subsampling=0)

def beats():
    sequence = [50,58,64,75,300,307,313,322,515,522,529,536,765,771,775,779,783,793,826,872]
    w,h = 528,297
    source = frames(movie, sequence, w)
    sheet = Image.new('RGB', (w*4, h*5), '#140e29')
    for k,n in enumerate(sequence):
        sheet.paste(source[n], (k%4*w,k//4*h))
    sheet.save(folder/'beats.jpg',quality=96,subsampling=0)

if __name__ == '__main__':
    header()
    beats()
