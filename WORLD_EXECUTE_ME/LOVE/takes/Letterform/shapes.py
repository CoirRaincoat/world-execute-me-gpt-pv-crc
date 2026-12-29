"""Read the installed typefaces at a common em. Preserve baselines, counters and advances."""
import json
import string
from pathlib import Path
import skia

base=Path(__file__).resolve().parent
records=json.loads((base/'cues.json').read_text(encoding='utf8'))
chars=sorted(set(''.join(row['en'] for row in records)+string.printable[:95]+'—·…×∞'))
def read(font,ch):
    idx=font.unicharToGlyph(ord(ch))
    if not idx:return None
    p=font.getPath(idx)
    w=font.getWidths([idx])[0]
    if not p or p.isEmpty():return dict(d='',w=w,box=[0]*4,pts=[])
    b=p.computeTightBounds()
    segs=[]
    for verb, pts in p:
        code='MLQXCU'[int(verb)]
        assert code!='X'
        if code=='U':
            segs.append('Z')
            continue
        segs.append(code+' '.join(str(round(v,2)) for pt in (pts if code=='M' else pts[1:]) for v in (pt.x(),pt.y())))
    pm=skia.PathMeasure(p,True)
    length=[]
    while True:
        length.append(pm.getLength())
        if not pm.nextContour():break
    pm=skia.PathMeasure(p,True)
    dots=[]
    for total in length:
        n=round(134*total/max(1,sum(length)))
        for i in range(n):
            pt=pm.getPosTan(total*i/n)
            if pt:dots.append([round(pt[0].x(),1),round(pt[0].y(),1)])
        pm.nextContour()
    return dict(d=''.join(segs),w=w,box=[b.left(),b.top(),b.right(),b.bottom()],pts=dots)

sets={}
for style,file in [('roman','calibrib.ttf'),('italic','georgiai.ttf'),('mono','consolab.ttf')]:
    face=skia.Typeface.MakeFromFile('C:/Windows/Fonts/'+file)
    font=skia.Font(face,1000)
    font.setHinting(skia.FontHinting.kNone)
    font.setLinearMetrics(True)
    sets[style]={ch:v for ch in chars if (v:=read(font,ch))}
    assert all(all(c in sets[style] for c in r['en']) for r in records)
    print(style,face.getFamilyName(),len(sets[style]))
folder=base/'cache'
folder.mkdir(exist_ok=True)
(folder/'latin.json').write_text(json.dumps(sets,ensure_ascii=False,separators=(',',':')),encoding='utf8')
