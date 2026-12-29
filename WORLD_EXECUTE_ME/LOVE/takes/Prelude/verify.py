from assemble import *
import numpy as np
from hashlib import sha256
import math
def run(*args):
    return subprocess.check_output([get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-nostdin',*map(str,args)])
def audio(path):
    data=run('-i',path,'-vn','-ac','2','-ar','44100','-f','f32le','-')
    return np.frombuffer(data,dtype='<f4').reshape(-1,2)
def offset(a,b):
    # Correlation at zero and +/- twelve samples around the target.
    x=a.astype(float)
    y=b.astype(float)
    scores=[np.sum(x*y[12+lag:12+lag+len(x)])/np.sqrt(np.sum(x*x)*np.sum(y[12+lag:12+lag+len(x)]**2)) for lag in range(-12,13)]
    return dict(samples=int(np.argmax(scores))-12,correlation=round(float(max(scores)),7))
def packets(path,n):
    with av.open(str(path)) as f:
        v=f.streams.video[0];a=f.streams.audio[0]
        assert v.duration*v.time_base==a.duration*a.time_base==Fraction(n,60)
        vc,ac=v.codec_context,a.codec_context
        assert v.frames==n and v.average_rate==60 and vc.width==1920 and vc.height==1080 and vc.pix_fmt=='yuv420p'
        assert vc.codec.name=='h264' and ac.codec.name=='aac' and ac.rate==44100
        out={}
        for p in f.demux(v):
            if p.dts is None:continue
            assert p.pts%256==0
            out[p.pts//256]=sha256(bytes(p)).digest()
        assert len(out)==n
        return [out[i] for i in range(n)]
def panel(path,name,frames,w=480,cols=4):
    vf='select='+'+'.join('eq(n\\,%d)'%f for f in frames)+f',scale={w}:-2:flags=lanczos,tile={cols}x{math.ceil(len(frames)/cols)}'
    run('-y','-i',path,'-an','-vf',vf,'-frames:v','1','-q:v','2',HERE/'studies'/(name+'.jpg'))
def main():
    out=packets(OUT,FRAMES)
    prev=packets(MASTER,2658)
    preview=packets(EXCERPT,LEAD+222)
    assert out[LEAD:]==prev
    assert out[:LEAD+222]==preview
    for p in (OUT,EXCERPT):
        run('-xerror','-i',p,'-f','null','-')
    av1=audio(OUT);ref=audio(MASTER);audio0=audio(MUSIC)
    tests={}
    for i in (0,10,25,40):
        j=i*44100+4900;start=LEAD*735+j
        tests['demo_%ds'%i]=offset(ref[j:j+44100],av1[start-12:start+44100+12])
    for i in (0,14,23,29):
        j=i*44100+2205;start=j+OFFSET
        tests['source_%ds'%i]=offset(audio0[j:j+44100],av1[start-12:start+44100+12])
    assert all(t['samples']==0 and t['correlation']>.98 for t in tests.values())
    result=dict(fps=60,frames=FRAMES,seconds=FRAMES/60,added=LEAD,identical_video_packets=len(prev),
                excerpt_frames=len(preview),duration_excerpt=len(preview)/60,decoded=True,
                music_delay_samples=OFFSET,peak_dbfs=float(20*np.log10(np.max(abs(av1)))),
                audio_alignment=tests,video_mb=OUT.stat().st_size/1e6,original_sha256=sha256(MASTER.read_bytes()).hexdigest())
    print(json.dumps(result,indent=2))
    (HERE/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    panel(OUT,'sequence',[7,90,181,290,461,572,706,811,977,1214,1330,1364,1458,1604,1686,1807])
    panel(OUT,'joins',[213,222,232,240,878,897,905,916,1093,1104,1126,1149,1561,1577,1588,1598,1775,1790,1791,1804],384)
if __name__=='__main__':main()
