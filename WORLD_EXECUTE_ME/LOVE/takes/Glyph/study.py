"""Quality checks for the independent screening page. Run after preview.py."""
from pathlib import Path
import hashlib
import re

from dailies import frames, sheet
from assemble import OUTPUT, HERE
import av
import numpy as np

short = HERE / 'studies/Glyph-shot.mp4'
poster = HERE / 'studies/attention.jpg'
frames(short,[180],704)[180].save(poster,quality=95,subsampling=0)
sheet(short, 'glyph-frames', [0,62,100,115,127,142,152,160,170,180,190,196,202,208,214,222,228,242,256,268,298,319,347,428],320,4)

page = HERE.parent.parent / 'index-glyph.html'
html = page.read_text(encoding='utf-8')
resources = set(re.findall(r"""['"]((?!https?://)[^'"\n]*?\.(?:jpg|cjs|mp4|html|webp|png|svg))['"]""",html))
assert resources and all((page.parent/f).is_file() for f in resources)
assert 'Glyph-vs-Flux.mp4' in html and "glyph:['takes/Glyph/studies/Glyph-shot.mp4'" in html
print('Resolved assets:', len(resources))
ref = page.parent / 'takes/Legato/player.html'
assert ref.read_bytes() == page.with_name('index.html').read_bytes()
with av.open(str(short)) as data:
    stream = data.streams.video[0]
    stream.codec_context.thread_type = 'AUTO'
    luma = [fr.reformat(192,108,format='gray').to_ndarray().astype(float) for fr in data.decode(stream)]
assert len(luma)==429
change = np.abs(np.diff(luma,axis=0)).mean(axis=(1,2))
print('Largest mean lightness changes in the revised shot')
print([(int(i)+432, round(float(change[i]),2)) for i in np.argsort(change[61:320])[:-10:-1]+61])
print('Reading phase mean frame change', round(float(change[169:193].mean()),2))
print('Boundary changes', [(n,round(float(change[n-432]),2)) for n in [493,510,545,596,648,696,703,750]])
print(short.name,short.stat().st_size,hashlib.sha256(short.read_bytes()).hexdigest())
