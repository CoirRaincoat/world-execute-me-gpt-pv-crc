"""Derive percussive cues from the workspace recording for the 32-beat study."""
import hashlib, json, subprocess, numpy as np
from pathlib import Path
import imageio_ffmpeg
path = Path(__file__).resolve().parent
film = path.parents[1]/'film'
measurement = json.loads((film/'src/dynamics.json').read_text(encoding='utf-8'))
song = film/'assets/song.mp3'
assert hashlib.sha256(song.read_bytes()).hexdigest() == measurement['sha256']
fps=60
rate=44100
dt=60/measurement['bpm']
start=measurement['phase']+96*dt
n=round(32*dt*fps)
x=np.frombuffer(subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-ss',str(start-.28),'-t',str(dt*32+.56),'-i',str(song),'-map','0:a:0','-ac','1','-ar',str(rate),'-f','f32le','-']),dtype='<f4')
def stft(nfft):
    hop=88
    g=np.lib.stride_tricks.sliding_window_view(x,nfft)[::hop]
    ts=(np.arange(len(g))*hop+nfft/2)/rate-.28
    return ts,np.abs(np.fft.rfft(np.hanning(nfft)*g,axis=1)),np.fft.rfftfreq(nfft,d=1/rate)
t,a,f=stft(1024)
tl,al,fl=stft(2048)
def norm(x,q=99):
    return x/max(1e-8,np.percentile(x,q))
def flux(s,fr,lo,hi,dist):
    y=s[:,(fr>=lo)&(fr<hi)]
    z=np.sqrt(y)
    diff=np.clip(z-np.roll(z,dist,0),0,None)
    diff[:dist,:]=0
    return norm(np.mean(diff,axis=1))
lo=np.interp(t,tl,flux(al,fl,30,149,10))
bas=np.interp(t,tl,norm(np.linalg.norm(al[:,(fl>=35)&(fl<138)],axis=1)))
mid=flux(a,f,260,4500,6)
hi=flux(a,f,5000,16000,5)
air=norm(np.linalg.norm(a[:,(f>=5600)&(f<16000)],axis=1))
mix=norm(lo*.47+mid*.34+hi*.55,99.6)
def peak(ym,tm,r):
    idx=np.flatnonzero(np.abs(t-tm)<=r)
    v=idx[np.argmax(ym[idx])]
    return v
def event_frames():
    # Align landmarks to the nearest displayable frame. Leave unaccented
    # subdivisions on the metric grid, notably the final release.
    marks=[]
    for j in range(65):
        grid=j*.5*dt
        idx=peak(mix,grid,.033 if j%2==0 else .046)
        use=0<j<64 and mix[idx]>(.36 if j%2==0 else .405)
        pos=float(t[idx] if use else grid)
        marks.append(dict(beat=j/2, frame=round(fps*pos), seconds=round(pos,5),
                          strength=round(float(min(1,mix[idx]/1.15)),3), snapped=bool(use)))
    return marks

def accents(signal,gate,decay):
    ids=np.flatnonzero((signal>=np.roll(signal,1)) & (signal>np.roll(signal,-1)) &
                        (signal>gate) & (t>-.05) & (t<dt*32))
    order=sorted(ids,key=lambda i:-signal[i])
    triggers=[]
    for i in order:
        if all(abs(t[i]-t[j])>.071 for j in triggers):triggers.append(i)
    y=np.zeros(n)
    for i in triggers:
        f=max(0,round(t[i]*fps))
        level=np.clip((signal[i]-.55*gate)/(1.05-.55*gate),0,1)
        y[f:]=np.maximum(y[f:],level*np.exp(-np.arange(n-f)/(fps*decay)))
    return y

def build():
    events=event_frames()
    values=np.arange(n)/fps
    beat=np.interp(np.arange(n),[e['frame'] for e in events],[e['beat'] for e in events])
    kick,snap,tick=accents(lo,.38,.075),accents(mid,.51,.059),accents(hi,.54,.041)
    bass=np.clip(np.interp(values,t,bas),0,1)
    brightness=np.clip(np.interp(values,t,air),0,1)
    impact=accents(mix,.37,.073)
    table=np.stack((beat,kick,snap,tick,bass,brightness,impact),axis=-1)
    doc=dict(start=start,frames=n,fps=fps,bpm=measurement['bpm'],sha256=measurement['sha256'],
             marks=events,samples=np.round(table,5).tolist())
    (path/'pulse.json').write_text(json.dumps(doc,separators=(',',':')),encoding='utf-8')
    print('events shifted to source peaks',sum(e['snapped'] for e in events),
          'max. adjusted landmark error in ms',round(1000*max(abs(e['seconds']-e['frame']/fps) for e in events if e['snapped']),2))
    for e in events:
        if e['strength']>.72:print(e)
if __name__=='__main__':build()
