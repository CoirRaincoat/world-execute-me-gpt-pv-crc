"""Prepend 1,791 newly drawn frames. Never reencode the accepted 2,658 frames."""
import os
import json
from pathlib import Path
from fractions import Fraction
import subprocess
import av
from imageio_ffmpeg import get_ffmpeg_exe

HERE = Path(__file__).resolve().parent
MASTER = HERE.parents[1] / 'LOVE-Demo.mp4'
MUSIC = HERE.parents[2] / 'film/assets/song.mp3'
OUT = HERE / 'LOVE-Prelude.mp4'
EXCERPT = HERE / 'Prelude-focus.mp4'
SILENT = HERE / 'cache/assembled.mp4'
LEAD = 1791
FPS = 60
FRAMES = LEAD + 2658
OFFSET = LEAD * 735 - 1316053
def picture():
    cuts=json.loads((HERE/'cache/cuts.json').read_text())
    files = [(HERE / f'cache/{k}.mp4',k,end-k) for k,end in zip(cuts,cuts[1:])]
    files.append((MASTER,LEAD,2658))
    with av.open(str(MASTER)) as ref, av.open(str(SILENT),'w') as out:
        src=ref.streams.video[0]
        dst=out.add_stream_from_template(src)
        timescale=src.time_base
        step=Fraction(1,60)/timescale
        assert step.denominator==1
        running_dts = -2*step
        for file,start,length in files:
            with av.open(str(file)) as f:
                v=f.streams.video[0]
                assert v.frames==length and v.average_rate==60 and v.time_base==timescale, file
                assert v.codec_context.extradata==src.codec_context.extradata, file
                seen=set()
                for p in f.demux(v):
                    if p.dts is None:continue
                    if not seen:assert p.is_keyframe
                    seen.add(p.pts)
                    p.pts+=int(start*step);p.dts+=int(start*step)
                    assert p.dts==running_dts,(file,p.dts,running_dts)
                    running_dts+=step
                    p.stream=dst
                    out.mux(p)
                assert seen==set(range(0,int(length*step),int(step)))
    print('Picture ready',FRAMES)
def soundtrack(dst,n,fade):
    video=SILENT
    if n<FRAMES:
        video=HERE / 'cache/excerpt.mp4'
        with av.open(str(SILENT)) as full, av.open(str(video),'w') as excerpt:
            src=full.streams.video[0]
            out=excerpt.add_stream_from_template(src)
            for i,p in enumerate(full.demux(src)):
                if i==n:
                    assert p.is_keyframe and p.pts*src.time_base==Fraction(n,FPS)
                    break
                p.stream=out
                excerpt.mux(p)
    duration=n/60
    filters=f'adelay={OFFSET}S:all=1,volume=-2.8dB,atrim=end_sample={n*735}'
    if fade:filters+=f',afade=t=out:st={duration-0.114:.6f}:d=0.114'
    cmd=[get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-nostdin',
        '-i',str(video),'-i',str(MUSIC),'-map','0:v:0','-map','1:a:0',
        '-c:v','copy','-c:a','aac','-b:a','320k','-af',filters,
        '-t',f'{duration:.9f}','-movflags','+faststart','-map_metadata','-1',
        '-metadata','title=world.execute(me); | LOVE - Prelude','-metadata','artist=Music by Mili',str(dst)]
    subprocess.run(cmd,check=True)
    print(dst,dst.stat().st_size)
if __name__=='__main__':
    picture()
    soundtrack(OUT,FRAMES,True)
    soundtrack(EXCERPT,LEAD+222,True)
