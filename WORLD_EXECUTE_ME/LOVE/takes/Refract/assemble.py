"""Make a review cut, preserving all 120 original pictures from Inlay."""
from pathlib import Path
import json, hashlib, subprocess
from fractions import Fraction
import av
import imageio_ffmpeg
import numpy as np

HERE = Path(__file__).resolve().parent
CACHE = HERE/'cache'
STUDY = HERE/'studies'
PRE = HERE.parent/'Inlay'/'LOVE-Inlay.mp4'
MUSIC = HERE.parents[2]/'film'/'assets'/'song.mp3'
MOVIE = HERE/'LOVE-Refract.mp4'
FRAME = Fraction(1, 15360)
LEAD = 120
FIRST = 4449 - LEAD
NEW = 886
COUNT = NEW + LEAD
SAMPLES, OFFSET = COUNT*735, 332
INPOINT = FIRST*735-OFFSET
FF = imageio_ffmpeg.get_ffmpeg_exe()
def mux():
    cuts = json.loads((CACHE/'cuts.json').read_text(encoding='utf8'))
    assert cuts[0][0] == 0 and cuts[-1][-1] == NEW
    assert all(i[1]==j[0] for i,j in zip(cuts,cuts[1:]))
    parts = [(PRE, FIRST, LEAD)] + [(CACHE/(str(i)+'.mp4'),0,j-i) for i,j in cuts]
    options = {'movflags':'+faststart','movie_timescale':'44100'}
    shift=0
    video_path = CACHE/'video.mp4'
    with av.open(str(PRE)) as base, av.open(str(video_path),'w',options=options) as out:
        v0=base.streams.video[0]
        dst=out.add_stream_from_template(v0)
        for name,skip,n in parts:
            with av.open(str(name)) as src:
                v=src.streams.video[0]
                assert v.time_base == FRAME and v.average_rate==60
                assert v.frames==n+skip and v.codec_context.extradata==v0.codec_context.extradata, name
                seen=set()
                if skip:src.seek(skip*256,stream=v,backward=True)
                for p in src.demux(v):
                    if p.dts is None or p.dts<(skip-2)*256:continue
                    assert p.dts==(skip+len(seen)-2)*256 and p.duration==256,(p.dts,name)
                    if not seen:assert p.is_keyframe and p.pts==skip*256
                    seen.add(p.pts)
                    p.pts+=(shift-skip)*256
                    p.dts+=(shift-skip)*256
                    p.stream=dst
                    out.mux(p)
                assert seen==set(range(skip*256,(skip+n)*256,256))
            shift+=n
    assert shift==COUNT
    # Keep the original music continuous through 74.15. The old edit had a
    # fade to silence at its end. Only the very edges of this preview taper.
    af=f'atrim=start_sample={INPOINT}:end_sample={INPOINT+SAMPLES},asetpts=PTS-STARTPTS,volume=-2.8dB,afade=t=in:ss=0:ns=384,afade=t=out:ss={SAMPLES-2400}:ns=2400'
    media=HERE/'Refract-batch.mp4'
    subprocess.run([FF,'-hide_banner','-v','error','-nostdin','-y','-i',str(video_path),'-i',str(MUSIC),
                    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','320k','-af',af,
                    '-map_metadata','-1','-metadata','title=LOVE | Refract · 72.15 - 88.92',
                    '-video_track_timescale','15360','-movie_timescale','44100','-movflags','+faststart',str(media)],check=True)
    return media
def packets(file,start):
    with av.open(str(file)) as src:
        v=src.streams.video[0]
        if start:src.seek(start*256,stream=v)
        return {p.pts//256-start:hashlib.sha256(bytes(p)).hexdigest() for p in src.demux(v)
                if p.pts is not None and start*256<=p.pts<(start+LEAD)*256}
def signal(file):
    return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(file),
          '-map','0:a:0','-ac','1','-ar','44100','-f','f32le','-']),dtype='<f4')
def verify(path):
    old,new=packets(PRE,FIRST),packets(path,0)
    assert len(new)==LEAD and old==new
    deltas=[];last=None
    with av.open(str(path)) as src:
        v,a=src.streams.video[0],src.streams.audio[0]
        assert (v.codec_context.width,v.codec_context.height,v.frames,v.average_rate,v.codec_context.format.name,v.name)==(1920,1080,COUNT,60,'yuv420p','h264')
        assert a.name=='aac' and a.codec_context.channels==2 and a.codec_context.sample_rate==44100 and a.duration==SAMPLES, a.duration
        v.codec_context.thread_count=4
        for i,frame in enumerate(src.decode(v)):
            assert frame.pts*frame.time_base*60==i
            small=frame.reformat(256,144,format='gray').to_ndarray().astype('f')
            assert small.std()>3, i
            if last is not None:deltas.append(float(np.abs(small-last).mean()))
            last=small
        assert i+1==COUNT
    a=signal(path)[:SAMPLES];b=signal(MUSIC)[INPOINT:INPOINT+SAMPLES]
    assert len(a)==len(b)==SAMPLES
    corr={}
    for j in (1,LEAD,LEAD+194,LEAD+415,LEAD+637,LEAD+776,COUNT-30):
        i=max(1500,j*735-5150)
        x,y=a[i:i+11025],b[i:i+11025]
        peak=int(np.argmax(np.fft.irfft(np.fft.rfft(x,32768)*np.fft.rfft(y,32768).conjugate())))
        delay=(peak+16384)%32768-16384
        corr[j]=[round(float(np.corrcoef(x,y)[0,1]),5),delay]
        assert abs(delay)<=1 and corr[j][0]>.965,corr
    raw=path.read_bytes()
    assert 0<raw.find(b'moov')<raw.find(b'mdat')
    return dict(source=PRE.name,start_frame=FIRST,end_frame_exclusive=FIRST+COUNT,
         samples=SAMPLES,music_in_sample=INPOINT,matching_original_packets=len(new),
         output= MOVIE.name,frames=COUNT,fps=60,duration=COUNT/60,bytes=len(raw),
         format='1920x1080 H.264 yuv420p faststart AAC stereo 44100',audio_corr_lag=corr,
         adjacent_luma_near_join={i:round(deltas[i-1],3) for i in range(115,127)},
         highest_luma_change_frames={int(i+1):round(deltas[i],2) for i in np.argsort(deltas[LEAD-1:])[-12:]+LEAD-1},
         sha256=hashlib.sha256(raw).hexdigest())
if __name__=='__main__':
    path=mux()
    report=verify(path)
    path.replace(MOVIE)
    (HERE/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print(json.dumps(report))
