from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFont
import av
HOME=Path(__file__).resolve().parent
st=HOME/'studies'
def frames(src,sel,width=336):
    wanted=set(sel);out={};last=max(sel)
    with av.open(str(src)) as inp:
        v=inp.streams.video[0]
        v.codec_context.thread_type='AUTO'
        for frame in inp.decode(v):
            n=round(frame.pts*frame.time_base*60)
            if n>last:break
            if n in wanted:out[n]=frame.reformat(width,round(width*9/16),format='rgb24').to_image()
    return out
def sheet(src,name,sel,width=336,cols=4):
    st.mkdir(exist_ok=True)
    images=frames(src,sel,width);h=round(width*9/16)
    missing = set(sel).difference(images)
    if missing:
        raise ValueError(f'Missing frames in {src}: {sorted(missing)}')
    pic=Image.new('RGB',(width*cols,h*((len(sel)+cols-1)//cols)),'#0F0D1F')
    q=ImageDraw.Draw(pic)
    face=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',14)
    for i,n in enumerate(sel):
        x,y=i%cols*width,i//cols*h
        pic.paste(images[n],(x,y))
        q.rectangle((x,y,x+97,y+18),'#100D1E')
        q.text((x+4,y+1),f'{n:04d} {n/60:5.2f}',fill='#FDEBDE',font=face)
    pic.save(st/(name+'.jpg'),quality=95,subsampling=0)
if __name__=='__main__':
    if len(sys.argv)==1:
        from assemble import OUTPUT, CUTS
        edges=sorted({n for pair in CUTS for n in pair})
        sheet(OUTPUT,'phrase-joins',[n+d for n in edges for d in (-2,-1,0,1)],400)
        sheet(OUTPUT,'phrase-frames',[157,173,185,197,205,220,232,240,248,268,282,296,324,351,367,379,
                                      406,420,434,462,477,490,504,517,
                                      529,536,545,559,572,588,600,618,
                                      628,640,648,656,664,670,683,691,
                                      696,703,711,719,726,738,766,780],400)
    else:
        sheet(sys.argv[1],sys.argv[2],list(map(int,sys.argv[3].split(','))),int(sys.argv[4]),int(sys.argv[5]))
