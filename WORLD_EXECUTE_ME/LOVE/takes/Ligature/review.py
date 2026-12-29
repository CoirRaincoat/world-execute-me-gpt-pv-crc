"""Build a separate two-take player, stills and a portable bilingual sidecar."""
from pathlib import Path
import json
import re
import av
from assemble import HERE, OUTPUT, FRAMES, FPS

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
(HERE/'LOVE-Ligature.en-zh.srt').write_text('\n'.join(blocks),encoding='utf-8-sig')

items=[
    (0,22,'接通电源'),(110,184,'电路读出'),(320,357,'创建对象'),(450,623,'参数与初始化'),
    (904,1042,'器乐 · 月海'),(1787,1850,'寻找近邻'),(2008,2048,'圆周与弦'),(2229,2293,'正弦与切线'),
    (2450,2605,'逼近极限'),(2672,2844,'交直流'),(3105,3221,'时间盘'),(3335,3393,'心形作图'),
    (3555,3582,'两次展开'),(3778,3866,'月海回望'),(3999,4167,'隔着一线'),(4220,4418,'无限镜像')]
folder=HERE/'studies'/'player'
folder.mkdir(exist_ok=True,parents=True)
with av.open(str(OUTPUT)) as source:
    v=source.streams.video[0]
    v.codec_context.thread_type='AUTO'
    pick={item[1] for item in items}
    for f in source.decode(v):
        n=round(f.pts*f.time_base*FPS)
        if n not in pick: continue
        if n==2293:
            f.to_image().save(folder/'poster.jpg',quality=96,subsampling=0)
        f.reformat(576,324,format='rgb24').to_image().save(folder/f'{n}.jpg',quality=94,subsampling=0)
        pick.remove(n)
    assert not pick
# Keep the existing transport, speed and V shortcut. Keep older pages and
# the unlettered master separate until the performance is approved.
src=(root/'index-inlay.html').read_text(encoding='utf8')
src=src.replace('takes/Legato/studies/player/cover.jpg','takes/Ligature/studies/player/poster.jpg')
src=src.replace('·　Inlay　·','·　字形动画版　·').replace('LOVE　/　DEMO','LOVE　/　LIGATURE')
src=src.replace('takes/Inlay/LOVE-Inlay.mp4','takes/Ligature/LOVE-Ligature.mp4').replace('takes/Phrase/LOVE-Phrase.mp4','takes/Inlay/LOVE-Inlay.mp4')
src=src.replace("prev:['takes/Inlay/LOVE-Inlay.mp4'", "prev:['takes/Verse/LOVE-Verse.mp4'")
src=src.replace('Inlay · 74.15 秒','Ligature · 74.15 秒').replace('Phrase · 74.15 秒','Verse · 74.15 秒')
src=src.replace('完整小样','字形动画版').replace('上一版</button>','上一版双语</button>')
src=re.sub(r'<button data-cut="phrase".*?(?=<button type="button" id="rate")','',src,flags=re.S)
src=re.sub(r' phrase:\[.*?\n}', '\n}',src,flags=re.S)
src=re.sub(r'<p class="tip">.*?</p>','<p class="tip">按 V 在同一帧切换本版和上一版双语演出。按逗号或句号前后逐帧查看。</p>',src)
chapters=[]
for start,n,label in items:
    image='takes/Ligature/studies/player/'+str(n)+'.jpg'
    chapters.append(f'<button data-frame="{start}"><img src="{image}" alt="{label}"><span class="mono">{start//3600:02d}:{start/60%60:05.2f}</span>{label}</button>')
src=re.sub(r'<nav class="strip".*?</nav>','<nav class="strip" aria-label="歌词段落">\n'+'\n'.join(chapters)+'\n</nav>',src,flags=re.S)
src=src.replace('</style>','@media(min-width:851px){.strip button:nth-child(-n+5){grid-column:span 5}}\n@media(max-width:850px){.strip button:nth-child(-n+3){grid-column:span 3}}\n</style>')
src=re.sub(r'<p class="note">.*?头饰采用','<p class="note">英文按本片人声听写，中文按段落意译。头饰采用',src,flags=re.S)
src=re.sub(r'<article>.*?</article>', '''<article><div class="wrap">
<div class="mono">LIGATURE　/　00:00.00 — 01:14.15</div><h2>字里的动作</h2>
<div class="beat"><time>00:00.00</time><h3>通电</h3><p>「电」的竖笔落进开关，发光的一横从电路接到「子」。等她开始训练，四个汉字翻过纸面，在四列数字下面各自展开。</p></div>
<div class="beat"><time>00:29.78</time><h3>找到你</h3><p>「点」下面的四笔飞进星图。圆轨道收成「圆」的外框，英文沿着下缘排开。正弦波托起中文，切线从波峰带走下一句。</p></div>
<div class="beat"><time>00:55.58</time><h3>合而为一</h3><p>右侧的最后一笔向心尖伸去，接住左边的红线。镜头拉远，画纸上的心落在她耳边。</p></div>
<div class="beat"><time>00:59.25</time><h3>如果</h3><p>「如」字中的口随头饰展开，落回下一次假设。她把一句话投到海面，倒影翻身作答。两个光点正面看似重合，换个角度，玻璃还在。</p></div>
<div class="beat"><time>01:10.32</time><h3>困</h3><p>收拢的外框困住一颗心。它再次张开时，镜头外还有另一层模拟。</p></div>
<p class="note">中英文本和起止帧沿用上版，音乐沿用工程中的原速录音。角色参考本地 ZipZipPipe 角色图集，以无五官剪影呈现。头饰采用 <a href="https://openai.com/favicon.svg">OpenAI 标志的矢量轮廓</a>。</p>
</div></article>''',src,flags=re.S)
src=re.sub(r'<section class="production">.*?</section>', '',src,flags=re.S)
src=re.sub(r'<footer>.*?</footer>', '''<footer>
<a href="takes/Ligature/LOVE-Ligature.mp4">字形动画版 ↗</a>
<a href="takes/Verse/LOVE-Verse.mp4">上版双语 ↗</a>\n<a href="takes/Inlay/LOVE-Inlay.mp4">无歌词原版 ↗</a>
<a href="takes/Ligature/LOVE-Ligature.en-zh.srt" download>双语 SRT ↓</a>
<a href="index-inlay.html">原版播放器 ↗</a>
</footer>''',src,flags=re.S)
src=re.sub(r"for\(const btn of versions\)btn.addEventListener\('click',\(\)=>\{.*?\n\}\)","for(const btn of versions)btn.addEventListener('click',()=>compare(btn.dataset.cut))",src,flags=re.S)
src=src.replace("const id=active==='prev'||(active==='demo'&&frame>=intro)?active:'full'","const id=active")
for link in re.findall(r'(?:href|src|poster)="([^"]+)"',src):
    if not link.startswith('http'):assert (root/link).is_file(),link
assert src.count('<button data-cut=')==2 and src.count('<button data-frame=')==len(items)
(root/'index-ligature.html').write_text(src,encoding='utf8')
print(len(records), 'bilingual cues,', len(items), 'stills, both takes present')
