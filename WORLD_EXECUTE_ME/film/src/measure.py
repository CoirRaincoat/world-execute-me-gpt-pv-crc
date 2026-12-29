"""Extract frame envelopes from the supplied recording. No modification of the master."""
import numpy as np, subprocess as sp, os, json, csv, hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=root/'assets/song.mp3'
(root/'review').mkdir(exist_ok=True)
ff=os.environ.get('FFMPEG','ffmpeg')
sr=44100
samples=np.frombuffer(sp.check_output([ff,'-v','error','-i',str(source),'-map','0:a:0','-f','f32le','-ar',str(sr),'-ac','2','-']),dtype='<f4').reshape(-1,2)
dur=len(samples)/sr
peak=20*np.log10(np.abs(samples).max())
print('duration',dur,'peak',peak)
mono=samples.mean(axis=1)[::2]
step=110
fft=1024
win=np.hanning(fft)
freq=np.fft.rfftfreq(fft,2/sr)
grid=np.lib.stride_tricks.sliding_window_view(np.pad(mono,(fft//2,fft//2)),fft)[::step]
low=[]; high=[]; flux=[]; mid=[]
for k in range(0,len(grid),1000):
    z=np.abs(np.fft.rfft(grid[k:k+1000]*win,axis=1)).astype('f')
    low.extend(np.linalg.norm(z[:,(freq>=34)&(freq<150)],axis=1))
    mid.extend(np.linalg.norm(z[:,(freq>=230)&(freq<3500)],axis=1))
    high.extend(np.linalg.norm(z[:,freq>5500],axis=1))
    z=np.log1p(z*1.5)
    flux.extend(np.maximum(0,np.diff(z,axis=0,prepend=z[:1] if k==0 else last)).mean(axis=1))
    last=z[-1:]
times=np.arange(len(low))*2*step/sr
onset=np.asarray(flux)
tempo=np.linspace(129,131,401)
pulse=np.maximum(onset-np.percentile(onset,72),0)
amps=np.array([np.sum(pulse*np.exp(2j*np.pi*times*b/60)) for b in tempo])
estimate=tempo[np.argmax(abs(amps))]
# Full-band flux is biased by consonants. Check the grid against the bass attacks.
bpm=round(estimate)
period=60/bpm
kick=np.maximum(0,np.asarray(low)-np.roll(np.asarray(low),6))
angle=np.angle(np.sum(kick**2*np.exp(2j*np.pi*times/period)))
first=(angle*period/(2*np.pi))%period
print('flux estimate',estimate,'kick phase',first)
# Hand-checked attacks in the source. 0.304 + 128*60/130 = 59.381.
zero=.304
print('bpm',bpm,'phase',zero)
for k in range(0,460,32):
    ind=(times>=period*k)&(times<period*(k+32))
    phase=np.angle(np.sum(pulse[ind]*np.exp(2j*np.pi*times[ind]/period)))*period/(2*np.pi)
    focus=(times>=period*k-.14)&(times<period*k+.14)
    print(k, round(k*period,4), round(phase,4),round(times[focus][np.argmax(onset[focus])],4))
def env(data):
    x=np.asarray(data)
    return np.clip(x/(np.percentile(x,97)+1e-9),0,1)
fps=30
frames=int(np.ceil(dur*fps))
raw=np.stack([env(low),env(mid),env(high),env(onset)],axis=1)
arr=[]
for n in range(frames):
    i=np.searchsorted(times,n/fps-.008); j=np.searchsorted(times,(n+1)/fps-.008)
    a=np.r_[raw[i:j,:3].mean(axis=0),raw[i:j,3].max()]
    if n: a=np.maximum(a,prev*[.80,.90,.77,.64])
    arr.append(a)
    prev=a
data=dict(sha256=hashlib.sha256(source.read_bytes()).hexdigest(),duration=dur,peak_db=float(peak),fps=fps,frames=frames,bpm=float(bpm),phase=float(zero),env=np.round(arr,3).tolist())
(root/'src/dynamics.json').write_text(json.dumps(data,separators=(',',':')))
print('frames',frames)
for n in [0,32,64,96,128,160,192,224,240,256,272,288,320,336,344,352,384,416,448]:
    print(n,round(n*period+zero,3),' '.join(str(round(x,2)) for x in arr[min(frames-1,round((n*period+zero)*fps))]))

