"""Same sound, same GOP boundaries. Compare the actual edits in isolation."""
from verify import *
START, END=323,1655

def clip(path,out):
    # Keep two AAC priming packets and the source samples. End the last
    # packet on the same presentation sample as the picture.
    with av.open(str(path)) as src,av.open(str(out),'w',options={'movflags':'+faststart','movie_timescale':'44100'}) as temp:
        v,a=src.streams.video[0],src.streams.audio[0]
        vs,au=[temp.add_stream_from_template(st) for st in (v,a)]
        for p in src.demux(v,a):
            if p.dts is None:continue
            if p.stream.type=='video':
                if not START*256<=p.pts<END*256:continue
                p.pts-=START*256
                p.dts-=START*256
                p.stream=vs
            else:
                if p.pts+p.duration<=START*735-2048 or p.pts>=END*735:continue
                p.duration=min(p.duration,END*735-p.pts)
                p.pts-=START*735
                p.dts-=START*735
                p.stream=au
            temp.mux(p)
    run('-xerror','-i',out,'-f','null','-')
    original=packets(path,LEAD+222)
    with av.open(str(out)) as fh:
        v=fh.streams.video[0]
        a=fh.streams.audio[0]
        assert v.frames==END-START and v.average_rate==60 and v.duration*v.time_base==a.duration*a.time_base
        packets2={p.pts//256:sha256(bytes(p)).digest() for p in fh.demux(v) if p.dts is not None}
        assert [packets2[i] for i in range(END-START)]==original[START:END]
        print(out.name,v.frames,float(v.duration*v.time_base),float(a.duration*a.time_base))
    x,y=audio(out),audio(path)
    for i in (1,5,8,10,12,15,17,20):
        start=START*735+44100*i
        res=offset(x[i*44100:(i+1)*44100],y[start-12:start+44100+12])
        print(i,res)
        assert res['samples']==0 and res['correlation']>.999
if __name__=='__main__':
    clip(EXCERPT,HERE/'Resonance-scene.mp4')
    clip(CLIP,HERE/'Passage-scene.mp4')
