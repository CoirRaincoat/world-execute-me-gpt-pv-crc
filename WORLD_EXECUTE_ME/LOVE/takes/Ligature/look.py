import sys
from pathlib import Path
import subprocess
import av
folder = Path('cache')
name, seq, width, cols = sys.argv[1:]
needs = {int(f) for f in seq.split(',') if not (folder/('bg'+f+'.jpg')).exists()}
if needs:
    with av.open('../Inlay/LOVE-Inlay.mp4') as p:
        v = p.streams.video[0]
        v.codec_context.thread_type = 'AUTO'
        p.seek(min(needs)*256,stream=v)
        for q in p.decode(v):
            f=q.pts//256
            if f in needs:
                q.to_image().save(folder/f'bg{f}.jpg',quality=96,subsampling=0)
                needs.remove(f)
                if not needs:break
subprocess.run(['node','layer.cjs',name,seq,width,cols],check=True)
