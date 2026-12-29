"""Validate the decoded MP4 timeline and compare its audio with the supplied file."""
from pathlib import Path
import os, sys, subprocess as sp, json, re
import numpy as np
root=Path(__file__).resolve().parents[1]
os.chdir(root)
ff=os.environ.get('FFMPEG','ffmpeg')
movie=sys.argv[1] if len(sys.argv)>1 else 'output/World_Execute_Me.mp4'
d=json.loads(Path('src/dynamics.json').read_text())
n=d['frames']
def audio(p):
    return np.frombuffer(sp.check_output([ff,'-loglevel','error','-xerror','-i',p,'-map','0:a:0','-ar','44100','-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2)
a=audio('assets/song.mp3')
b=audio(movie)
peak=float(20*np.log10(abs(b).max()))
print('audio',len(a),len(b),'peak',peak,flush=True)
offsets=[]
for pos in [2.,19.,57.,85.,113.,155.,180.,204.]:
    k=round(pos*44100)
    x=a[k:k+44100,0]
    y=b[k-1024:k+44100+1024,0]
    # Time-domain offset of a one-second excerpt around each probe.
    curve=np.correlate(y,x,'valid')
    shift=int(np.argmax(curve))-1024
    corr=float(np.corrcoef(x,b[k+shift:k+shift+44100,0])[0,1])
    offsets.append(dict(second=pos,offset_samples=shift,correlation=round(corr,6)))
print(offsets,flush=True)
res=dict(file=movie,input_samples=len(a),decoded_samples=len(b),audio_peak_dbfs=round(peak,4),checks=offsets)
del a,b
cmd=[ff,'-loglevel','error','-xerror','-i',movie,'-map','0:v:0','-vf','scale=160:90:flags=area','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-']
p=sp.Popen(cmd,stdout=sp.PIPE)
luma=[];change=[];prev=None
while True:
    data=p.stdout.read(160*90)
    if not data:break
    f=np.frombuffer(data,dtype='u1').astype('int16')
    luma.append(float(f.mean()))
    change.append(float(np.abs(f-prev).mean()) if prev is not None else 0.)
    prev=f
assert p.wait()==0
res['frames']=len(luma)
res['dark_inside']=[i for i,x in enumerate(luma) if x<1 and i>18 and i<n-100]
res['largest_transitions']=[[round(float(i/30),3),round(change[i],3)] for i in np.argsort(change)[-22:][::-1]]
res['static_windows']=[i for i in range(15,n-100,15) if max(change[i:i+15])<0.05]
print('video',res['frames'],'dark',res['dark_inside'][:5],'static',res['static_windows'][:10],flush=True)
print('transitions',res['largest_transitions'],flush=True)
# Packet timestamps must cover every presentation interval exactly once.
p=sp.check_output([ff,'-v','error','-i',movie,'-map','0:v:0','-c','copy','-f','framehash','-hash','md5','-']).decode()
pts=sorted(int(r.split(',')[2]) for r in p.splitlines() if r and not r.startswith('#'))
res['timebase']=re.findall(r'#tb 0: (\d+/\d+)',p)[0]
res['steps']=sorted(set(int(s) for s in np.diff(pts)))
res['first_pts']=pts[0]
res['last_pts']=pts[-1]
print('pts',pts[0],pts[-1],res['timebase'],res['steps'],flush=True)
res['ok']=len(pts)==len(luma)==n and pts[0]==0 and len(res['steps'])==1 and not res['dark_inside'] and peak<0 and all(x['correlation']>.97 and abs(x['offset_samples'])<=1 for x in offsets)
Path('review').mkdir(exist_ok=True)
Path('review',Path(movie).stem+'-check.json').write_text(json.dumps(res,indent=2),encoding='utf8')
assert res['ok']

