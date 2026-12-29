"""Export local scene glyph contours and arc-length samples for animation."""
import json
from pathlib import Path
import skia

base=Path(__file__).resolve().parent
chars=sorted(set(''.join(row['zh'] for row in json.loads((base/'cues.json').read_text(encoding='utf8')))+'囗员口木氵心门刂流丨一[](){}<>─'))
face=skia.Typeface.MakeFromFile('C:/Windows/Fonts/STZHONGS.TTF')
font=skia.Font(face,1000)
font.setHinting(skia.FontHinting.kNone)
font.setLinearMetrics(True)
result={}
for ch in chars:
    idx=font.unicharToGlyph(ord(ch))
    if not idx:continue
    p=font.getPath(idx)
    if p is None:continue
    b=p.computeTightBounds()
    p.offset(-b.centerX(),-b.centerY())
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
        n=max(1,round(134*total/sum(length)))
        for i in range(n):
            pt=pm.getPosTan(total*i/n)
            if pt:dots.append([round(pt[0].x(),1),round(pt[0].y(),1)])
        pm.nextContour()
    result[ch]={'d':''.join(segs),'pts':dots}
folder=base/'cache'
folder.mkdir(exist_ok=True)
(folder/'glyphs.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf8')
print(face.getFamilyName(),len(result),'characters',result['电']['d'][:100])
