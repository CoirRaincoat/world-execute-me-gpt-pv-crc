"""Build a separate two-take player, stills and a portable English sidecar."""
from pathlib import Path
import json
import re
import av
from assemble import HERE, OUTPUT, FRAMES, FPS

root=HERE.parent.parent
records=json.loads((HERE/'cues.json').read_text(encoding='utf8'))
previous=json.loads((HERE.parent/'Ligature'/'cues.json').read_text(encoding='utf8'))
assert len(records)==32 and records==[{k:v for k,v in r.items() if k!='zh'} for r in previous]
def stamp(f):
    mins, r = divmod(round(1000*f/FPS),60000)
    sec,ms=divmod(r,1000)
    return f'00:{mins:02d}:{sec:02d},{ms:03d}'

blocks=[]
for i,r in enumerate(records):
    assert 0<=r['start']<r['end']<=FRAMES
    assert not i or r['start']>=records[i-1]['end']
    assert r['en'] and 'zh' not in r and all(0<=h<len(r['en'].split()) for h in r['hit'])
    blocks.append(f"{i+1}\n{stamp(r['start'])} --> {stamp(r['end'])}\n{r['en']}\n")
(HERE/'LOVE-Letterform.en.srt').write_text('\n'.join(blocks),encoding='utf-8-sig')

items=[
    (0,23,'Power'),(109,172,'Circuit'),(316,367,'Objects'),(450,627,'Weights'),
    (904,1042,'Interlude'),(1787,1845,'Nearest points'),(2008,2060,'An open circle'),(2229,2293,'Sine and slope'),
    (2450,2605,'The limit'),(2672,2844,'Current'),(3114,3221,'Time dial'),(3335,3405,'Union'),
    (3555,3582,'Two conditions'),(3778,3866,'Reflection'),(3999,4156,'Depth test'),(4219,4418,'Recursion')]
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

# Reuse the existing frame-aware playback controls with this pair of files.
base=(root/'index-ligature.html').read_text(encoding='utf8')
style=base.split('<style>',1)[1].split('</style>',1)[0]
js=base.split('<script>',1)[1].split('</script>',1)[0]
js=js.replace('takes/Ligature/','takes/Letterform/').replace('LOVE-Ligature.mp4','LOVE-Letterform.mp4')
js=js.replace('takes/Verse/LOVE-Verse.mp4','takes/Ligature/LOVE-Ligature.mp4').replace("未发送，","Unsent, ")
links=[]
for start,n,label in items:
    image=f'takes/Letterform/studies/player/{n}.jpg'
    links.append(f'<button data-frame="{start}"><img src="{image}" alt=""><span class="mono">{start//3600:02d}:{start/60%60:05.2f}</span>{label}</button>')
extra='''
body{font-family:Calibri,Arial,sans-serif}
.hero{grid-template-columns:minmax(0,3fr) minmax(0,8fr);gap:5%}
.hero .mono{font:14px/1.65 Consolas,monospace}
h1{font:italic clamp(54px,6vw,84px)/1.12 Georgia,serif;letter-spacing:-.025em;color:#ffb48b}
.hero p{font:20px/1.42 Calibri,Arial,sans-serif}
.strip button{font:17px/1.42 Calibri,Arial,sans-serif}
.strip .mono{font-size:13px}
header strong{letter-spacing:.12em}
header span{font-size:14px}
.strip button[aria-current]{color:#ffb48b}
.tip kbd{color:#fcf7ed;font:15px Consolas,monospace}
.cut button{font:15px/1.4 Consolas,monospace}
@media(max-width:850px){.hero p{font-size:17px}.hero{display:block}.hero h1{margin:5px 0 8px}}
'''
page='''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>LOVE / Unsent · Letterform · Mili — world.execute(me);</title>
<style>'''+style+extra+'''</style>
<div class="wrap">
<header><strong>LOVE<i></i></strong><span>Mili　/　world.execute(me);</span></header>
<section class="hero">
<div>
<div class="mono">LETTERFORM　/　EN</div>
<h1>Unsent</h1>
<p>She learned to predict the word <em>you</em>. Finding you was harder.</p>
<div class="mono">01:14.15　/　1080p · 60 fps</div>
</div>
<div>
<video controls playsinline id="pv" src="takes/Letterform/LOVE-Letterform.mp4" poster="takes/Letterform/studies/player/poster.jpg" preload="metadata" aria-label="Unsent, English"></video>
<div class="wide meta"><div class="cut" role="group" aria-label="Compare versions">
<button data-cut="full" aria-pressed="true">English</button>
<button data-cut="prev" aria-pressed="false">Previous · EN + ZH</button>
<button type="button" id="rate" aria-pressed="false" title="Half speed">½ speed</button>
</div><a id="direct" href="takes/Letterform/LOVE-Letterform.mp4">Open video ↗</a></div>
<p class="tip">Press <kbd>V</kbd> to compare at the current frame. Step through with <kbd>,</kbd> and <kbd>.</kbd></p>
</div></section>
<nav class="strip" aria-label="Chapters">
'''+'\n'.join(links)+'''
</nav>
<footer><a href="takes/Letterform/LOVE-Letterform.mp4">Film ↗</a>
<a href="takes/Letterform/LOVE-Letterform.en.srt" download>English SRT ↓</a>
<a href="takes/Inlay/LOVE-Inlay.mp4">Without lyrics ↗</a>
<a href="index-ligature.html">Previous cut ↗</a>
</footer>
</div>
<script>'''+js+'''</script>
</html>'''
for url in re.findall(r'(?:href|src|poster)="([^"]+)"',page):
    assert (root/url).is_file(),url
assert not re.search(r'[\u3400-\u9fff]',page)
assert page.count('data-frame="')==16
assert "full:['takes/Letterform/LOVE-Letterform.mp4'" in js and "prev:['takes/Ligature/LOVE-Ligature.mp4'" in js
(root/'index-letterform.html').write_text(page,encoding='utf8')
print('32 original English cues, 16 chapter stills, full-resolution poster, two takes')
