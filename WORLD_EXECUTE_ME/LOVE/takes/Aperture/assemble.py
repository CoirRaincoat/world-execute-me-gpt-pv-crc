"""Replace only selected closed GOPs, preserving the previous continuous audio."""
from pathlib import Path
from fractions import Fraction
import json
import subprocess
from imageio_ffmpeg import get_ffmpeg_exe
import av
HERE=Path(__file__).resolve().parent
MASTER=HERE.parents[1]/'LOVE-Demo.mp4'
PREVIOUS=HERE.parent/'Resonance'
BASE=PREVIOUS/'LOVE-Resonance.mp4'
CLIP=PREVIOUS/'Resonance-focus.mp4'
MUSIC=HERE.parents[2]/'film/assets/song.mp3'
OUT=HERE/'LOVE-Aperture.mp4'
EXCERPT=HERE/'Aperture-focus.mp4'
LEAD=1791
FRAMES=4449
OFFSET=332
FPS=60
def assemble():
    starts=json.loads((HERE/'cache/cuts.json').read_text())
    replaces={}
    with av.open(str(BASE)) as prev:
        src=prev.streams.video[0]
        for start,end in zip(starts,starts[1:]):
            if start in (323,1045):continue
            with av.open(str(HERE/f'cache/{start}.mp4')) as take:
                video=take.streams.video[0]
                assert src.time_base==video.time_base==Fraction(1,15360)
                assert video.codec_context.extradata==src.codec_context.extradata
                assert video.frames==end-start
                for j,p in enumerate(take.demux(video)):
                    if p.dts is None:continue
                    p.pts+=256*start;p.dts+=256*start
                    replaces[j+start]=p
    for base,dest in [(BASE,OUT),(CLIP,EXCERPT)]:
        video=HERE/'cache'/('video-'+dest.name)
        with av.open(str(base)) as prev,av.open(str(video),'w') as dst:
            v=prev.streams.video[0];s=prev.streams.audio[0]
            b=dst.add_stream_from_template(v)
            dst.metadata.update({'title':'LOVE | APERTURE','artist':'Music by Mili'})
            n=0
            for p in prev.demux(v):
                if p.dts is None:continue
                if p.stream.type=='video':
                    if n in (0,323,477,1045,1180,1525):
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
