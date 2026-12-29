"""Replace only selected closed GOPs, preserving the previous continuous audio."""
from pathlib import Path
from fractions import Fraction
import json
import subprocess
from imageio_ffmpeg import get_ffmpeg_exe
import av
HERE=Path(__file__).resolve().parent
MASTER=HERE.parents[1]/'LOVE-Demo.mp4'
PREVIOUS=HERE.parent/'Fermata'
BASE=PREVIOUS/'LOVE-Fermata.mp4'
CLIP=PREVIOUS/'Fermata-focus.mp4'
APPROVED=PREVIOUS/'cache/object-A.mp4'
OBJECT_SHOT=PREVIOUS/'Object-A.mp4'
MUSIC=HERE.parents[2]/'film/assets/song.mp3'
OUT=HERE/'LOVE-Iris.mp4'
EXCERPT=HERE/'Iris-focus.mp4'
SHOT=HERE/'Iris-shot.mp4'
OLD_SHOT=HERE/'Fermata-shot.mp4'
SHOT_START,SHOT_END=810,1180
LEAD=1791
FRAMES=4449
OFFSET=332
FPS=60
def assemble():
    starts=json.loads((HERE/'cache/cuts.json').read_text())
    assert starts==[904,934,990,1045,1075]
    cuts=[(323,477,APPROVED)]
    cuts.extend((first,last,HERE/f'cache/{first}.mp4') for first,last in zip(starts,starts[1:]))
    replaces={}
    with av.open(str(BASE)) as prev:
        src=prev.streams.video[0]
        for start,end,filename in cuts:
            with av.open(str(filename)) as take:
                video=take.streams.video[0]
                assert src.time_base==video.time_base==Fraction(1,15360)
                assert video.codec_context.extradata==src.codec_context.extradata
                assert video.frames==end-start
                for j,p in enumerate(take.demux(video)):
                    if p.dts is None:continue
                    if j==0:assert p.is_keyframe and p.pts==0
                    assert 0<=p.pts<256*(end-start)
                    p.pts+=256*start;p.dts+=256*start
                    replaces[j+start]=p
    assert set(replaces)==set(range(323,477))|set(range(904,1075))
    for base,dest in [(BASE,OUT),(CLIP,EXCERPT)]:
        video=HERE/'cache'/('video-'+dest.name)
        with av.open(str(base)) as prev,av.open(str(video),'w') as dst:
            v=prev.streams.video[0];s=prev.streams.audio[0]
            b=dst.add_stream_from_template(v)
            dst.metadata.update({'title':'LOVE | IRIS','artist':'Music by Mili'})
            n=0
            for p in prev.demux(v):
                if p.dts is None:continue
                if p.stream.type=='video':
                    if n in (0,323,477,904,1075):
                        assert p.is_keyframe and p.pts==n*256
                    if n in replaces:
                        r=replaces[n]
                        assert r.dts==p.dts
                        p=r
                    p.stream=b
                    n+=1
                dst.mux(p)
        subprocess.run([get_ffmpeg_exe(),'-y','-nostdin','-v','error','-i',str(video),
            '-i',str(base),'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',str(dest)],check=True)
        print(dest.name,n,dest.stat().st_size)
if __name__=='__main__':assemble()
