"""Compare the two exported movies and contact-print the actual differing frames."""
from pathlib import Path
import av, hashlib, json
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
OUT = HERE/'studies'
OUT.mkdir(exist_ok=True)
sources=[HERE/f'LOVE-Genesis-{a}.mp4' for a in ('B','AB')]

def packets(source):
    with av.open(str(source)) as c:
        return {(p.stream.type,p.pts*p.time_base):hashlib.sha256(bytes(p)).digest()
                for p in c.demux() if p.pts is not None}

def sheet():
    frames=[139,149,158,164]
    width=504
    h=round(width*9/16)
    printout=Image.new('RGB',(2*width+30,len(frames)*(h+13)+68),'#15132a')
    g=ImageDraw.Draw(printout)
    mono=ImageFont.truetype('consolab.ttf',23)
    small=ImageFont.truetype('consola.ttf',17)
    for col,source in enumerate(sources):
        x=10+(width+10)*col
        g.text((x+3,15),['B   /   PROJECTION','A+B   /   SCOPE + PROJECTION'][col],font=mono,fill='#f5eada')
        with av.open(str(source)) as c:
            for f in c.decode(video=0):
                j=round(f.time*60)
                if j not in frames: continue
                y=55+frames.index(j)*(h+13)
                printout.paste(f.to_image().resize((width,h),Image.Resampling.LANCZOS),(x,y))
                g.rectangle((x,y+h-26,x+80,y+h),fill='#15132a')
                g.text((x+3,y+h-23),f'{j/60:.3f}s',font=small,fill='#ecc3aa')
                if j==frames[-1]: break
    printout.save(OUT/'exits.jpg',quality=95,subsampling=0)
if __name__=='__main__':
    a,b=map(packets,sources)
    assert a.keys()==b.keys()
    delta=sorted(int(t*60) for kind,t in a if a[kind,t]!=b[kind,t] and kind=='video')
    assert all(a[k,t]==b[k,t] for k,t in a if k=='audio')
    assert all(120<=j<217 for j in delta) and delta
    summary={'same_audio':True,'same_lead_video_frames':120,'same_tail_video_frames':1006-217,
             'changed_video_packets':len(delta),'first_changed':delta[0],'last_changed':delta[-1]}
    (HERE/'comparison.json').write_text(json.dumps(summary,indent=2))
    print(summary)
    sheet()
