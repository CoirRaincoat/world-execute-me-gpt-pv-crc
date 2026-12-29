"""Insert the new shots into the 16.77 second review edit without audio edits."""
from pathlib import Path
from fractions import Fraction
import hashlib, json, sys
import av

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/'Refract'))
import assemble as previous
A = HERE.parent/'Refract'/'LOVE-Refract.mp4'
VARIANT = sys.argv[1] if len(sys.argv)>1 else 'B'
assert VARIANT in ('B','AB')
B = HERE/f'LOVE-Genesis-{VARIANT}.mp4'
CACHE = HERE/'cache'
TB = Fraction(1,15360)
def mux():
    cuts = json.loads((CACHE/'cuts.json').read_text(encoding='utf-8-sig'))
    assert cuts[0][0] == 0 and cuts[-1][1] == previous.NEW
    assert all(i[1]==j[0] for i,j in zip(cuts,cuts[1:]))
    output=HERE/f'Genesis-batch-{VARIANT}.mp4'
    with av.open(str(A)) as ref, av.open(str(output),'w',options={'movflags':'+faststart','movie_timescale':'44100'}) as out:
        vs,au=ref.streams.video[0],ref.streams.audio[0]
        assert vs.time_base==TB and vs.frames==1006 and au.duration==previous.SAMPLES
        out.metadata.update(title=f'LOVE | Genesis {VARIANT} · 72.15 - 88.92')
        v,a=[out.add_stream_from_template(s) for s in (vs,au)]
        video=[]
        for start,end in cuts:
            key = f'AB-{start}' if VARIANT=='AB' and start<97 else str(start)
            with av.open(str(CACHE/f'{key}.mp4')) as seg:
                src=seg.streams.video[0]
                assert src.time_base==TB and src.frames==end-start and src.average_rate==60
                assert src.codec_context.extradata==vs.codec_context.extradata
                seen=set()
                for p in seg.demux(src):
                    if p.dts is None:continue
                    if not seen:assert p.is_keyframe and p.pts==0
                    assert p.dts==(len(seen)-2)*256 and p.duration==256
                    seen.add(p.pts)
                    p.pts+=(120+start)*256
                    p.dts+=(120+start)*256
                    p.stream=v
                    video.append(p)
                assert seen==set(range(0,256*(end-start),256))
        n=0
        for p in ref.demux(vs,au):
            if p.dts is None:continue
            if p.stream.type=='video':
                assert (n<120)==(p.pts<120*256)
                if n>=120:p=video[n-120]
                assert p.dts==(n-2)*256
                p.stream=v
                n+=1
            else:
                if p.pts+p.duration==au.duration:
                    last=av.Packet(bytes(p))
                    last.pts,last.dts,last.duration,last.time_base=p.pts,p.dts,p.duration,p.time_base
                    p=last
                p.stream=a
            out.mux(p)
        assert n==1006
    return output
def track(path):
    with av.open(str(path)) as media:
        return [(p.pts,p.duration,hashlib.sha256(bytes(p)).digest()) for p in media.demux(media.streams.audio[0]) if p.pts is not None]
if __name__=='__main__':
    tmp=mux()
    previous.MOVIE=B
    report=previous.verify(tmp)
    soundtrack=track(A)
    assert soundtrack==track(tmp)
    report.update(audio_source=A.name, identical_audio_packets=len(soundtrack))
    tmp.replace(B)
    data=json.dumps(report,indent=2)
    (HERE/f'verification-{VARIANT}.json').write_text(data,encoding='utf8')
    print(data)
