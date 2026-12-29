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
    (HERE/'studies').mkdir(exist_ok=True)
    vf='select='+'+'.join('eq(n\\,%d)'%f for f in frames)+f',scale={w}:-2:flags=lanczos,tile={cols}x{math.ceil(len(frames)/cols)}'
    run('-y','-i',path,'-an','-vf',vf,'-frames:v','1','-q:v','2',HERE/'studies'/(name+'.jpg'))
def main():
    out=packets(OUT,FRAMES)
    prev=packets(MASTER,2658)
    preview=packets(EXCERPT,LEAD+222)
    baseline=packets(BASE,FRAMES)
    preserved=[[0,323],[477,904],[1075,FRAMES]]
    assert all(out[a:b]==baseline[a:b] for a,b in preserved)
    approved=packets(OBJECT_SHOT,545-268)
    assert out[268:545]==approved
    assert packets(SHOT,SHOT_END-SHOT_START)==out[SHOT_START:SHOT_END]
    assert packets(OLD_SHOT,SHOT_END-SHOT_START)==baseline[SHOT_START:SHOT_END]
    def aac(path):
        with av.open(str(path)) as fh:
            return [(p.pts,p.duration,sha256(bytes(p)).hexdigest()) for p in fh.demux(fh.streams.audio[0]) if p.dts is not None]
    assert aac(BASE)==aac(OUT) and aac(CLIP)==aac(EXCERPT)
    assert aac(SHOT)==aac(OLD_SHOT)
    assert out[LEAD:]==prev
    assert out[:LEAD+222]==preview
    for p in (OUT,EXCERPT,SHOT,OLD_SHOT):
        with p.open('rb') as fp:assert b'moov' in fp.read(256)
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
    result=dict(fps=60,frames=FRAMES,seconds=FRAMES/60,lead=LEAD,identical_video_packets=len(prev),
                previous_audio_identical=True,previous_preserved=preserved,previous_source=BASE.name,
                approved_A_range=[323,477],approved_A_packets=154,approved_A_with_handles=len(approved),
                shot_frames=SHOT_END-SHOT_START,shot_seconds=(SHOT_END-SHOT_START)/FPS,
                shot_audio_identical=True,faststart=True,
                excerpt_frames=len(preview),duration_excerpt=len(preview)/60,decoded=True,
                music_delay_samples=OFFSET,peak_dbfs=float(20*np.log10(np.max(abs(av1)))),
                audio_alignment=tests,video_mb=OUT.stat().st_size/1e6,original_sha256=sha256(MASTER.read_bytes()).hexdigest())
    print(json.dumps(result,indent=2))
    (HERE/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    panel(OUT,'sequence',[323,351,367,380,394,408,424,439,458,476,493,528,
        890,902,904,906,909,913,919,925,931,937,946,955,965,976,987,998,
        1007,1016,1025,1033,1044,1055,1066,1074,1088,1103,1127,1158],360)
    panel(OUT,'joins',[321,322,323,324,475,476,477,478,902,903,904,905,
        932,933,934,935,988,989,990,991,1043,1044,1045,1046,1073,1074,1075,1076],360)
if __name__=='__main__':main()
