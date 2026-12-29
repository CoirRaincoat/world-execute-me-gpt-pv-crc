"""Build a separate two-take player, stills and a portable bilingual sidecar."""
from pathlib import Path
import json
import re
import av
from assemble import HERE, OUTPUT, BASE, FRAMES, FPS

root=HERE.parent.parent
records=json.loads((HERE/'cues.json').read_text(encoding='utf8'))
assert len(records)==32
def stamp(f):
    mins, r = divmod(round(1000*f/FPS),60000)
    sec,ms=divmod(r,1000)
    return f'00:{mins:02d}:{sec:02d},{ms:03d}'

blocks=[]
for i,r in enumerate(records):
    assert 0<=r['start']<r['end']<=FRAMES
    assert not i or r['start']>=records[i-1]['end']
    assert r['en'] and r['zh'] and all(0<=h<len(r['en'].split()) for h in r['hit'])
    blocks.append(f"{i+1}\n{stamp(r['start'])} --> {stamp(r['end'])}\n{r['en']}\n{r['zh']}\n")
(HERE/'LOVE-Verse.en-zh.srt').write_text('\n'.join(blocks),encoding='utf-8-sig')

items=[
    (0,65,'接通电源'),(110,216,'电路读出'),(320,357,'创建对象'),(450,623,'参数与初始化'),
    (904,1042,'器乐 · 月海'),(1787,1850,'寻找近邻'),(2008,2048,'圆周与弦'),(2229,2293,'正弦与切线'),
    (2450,2605,'逼近极限'),(2672,2808,'交直流'),(3105,3221,'时间盘'),(3335,3405,'心形作图'),
    (3555,3630,'两次展开'),(3778,3866,'月海回望'),(3999,4167,'隔着一线'),(4220,4418,'无限镜像')]
folder=HERE/'studies'/'player'
folder.mkdir(exist_ok=True,parents=True)
with av.open(str(OUTPUT)) as source:
    v=source.streams.video[0]
    v.codec_context.thread_type='AUTO'
    pick={item[1] for item in items}
    for f in source.decode(v):
        n=round(f.pts*f.time_base*FPS)
        if n not in pick: continue
        f.reformat(576,324,format='rgb24').to_image().save(folder/f'{n}.jpg',quality=94,subsampling=0)
        pick.remove(n)
    assert not pick
# Keep the existing transport, speed and V shortcut. Keep older pages and
# the unlettered master separate until the performance is approved.
src=(root/'index-inlay.html').read_text(encoding='utf8')
src=src.replace('·　Inlay　·','·　双语版　·').replace('LOVE　/　DEMO','LOVE　/　VERSE')
src=src.replace('takes/Inlay/LOVE-Inlay.mp4','takes/Verse/LOVE-Verse.mp4').replace('takes/Phrase/LOVE-Phrase.mp4','takes/Inlay/LOVE-Inlay.mp4')
src=src.replace('Inlay · 74.15 秒','Verse · 74.15 秒').replace('Phrase · 74.15 秒','Inlay · 74.15 秒')
src=src.replace('完整小样','中英歌词版').replace('上一版</button>','无歌词原版</button>')
src=re.sub(r'<button data-cut="phrase".*?(?=<button type="button" id="rate")','',src,flags=re.S)
src=re.sub(r' phrase:\[.*?\n}', '\n}',src,flags=re.S)
src=re.sub(r'<p class="tip">.*?</p>','<p class="tip">按 V 在同一帧切换有字和无字版本。按逗号或句号前后逐帧查看。</p>',src)
chapters=[]
for start,n,label in items:
    image='takes/Verse/studies/player/'+str(n)+'.jpg'
    chapters.append(f'<button data-frame="{start}"><img src="{image}" alt="{label}"><span class="mono">{start//3600:02d}:{start/60%60:05.2f}</span>{label}</button>')
src=re.sub(r'<nav class="strip".*?</nav>','<nav class="strip" aria-label="歌词段落">\n'+'\n'.join(chapters)+'\n</nav>',src,flags=re.S)
src=src.replace('</style>','@media(min-width:851px){.strip button:nth-child(-n+5){grid-column:span 5}}\n@media(max-width:850px){.strip button:nth-child(-n+3){grid-column:span 3}}\n</style>')
src=re.sub(r'<p class="note">.*?头饰采用','<p class="note">英文按本片人声听写，中文按段落意译。头饰采用',src,flags=re.S)
src=re.sub(r'<footer>.*?</footer>', '''<footer>
<a href="takes/Verse/LOVE-Verse.mp4">双语版 ↗</a>
<a href="takes/Inlay/LOVE-Inlay.mp4">无歌词原版 ↗</a>
<a href="takes/Verse/LOVE-Verse.en-zh.srt" download>双语 SRT ↓</a>
<a href="index-inlay.html">原版播放器 ↗</a>
</footer>''',src,flags=re.S)
src=re.sub(r"for\(const btn of versions\)btn.addEventListener\('click',\(\)=>\{.*?\n\}\)","for(const btn of versions)btn.addEventListener('click',()=>compare(btn.dataset.cut))",src,flags=re.S)
src=src.replace("const id=active==='prev'||(active==='demo'&&frame>=intro)?active:'full'","const id=active")
for link in re.findall(r'(?:href|src|poster)="([^"]+)"',src):
    if not link.startswith('http'):assert (root/link).is_file(),link
assert src.count('<button data-cut=')==2 and src.count('<button data-frame=')==len(items)
(root/'index-verse.html').write_text(src,encoding='utf8')
print(len(records), 'bilingual cues,', len(items), 'stills, both takes present')
