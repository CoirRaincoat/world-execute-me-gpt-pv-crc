"""Replace only the new animated verse. Never re-encode the approved sound."""
import sys, json, subprocess, tempfile, importlib.util
from contextlib import contextmanager
from pathlib import Path
import av

here=Path(__file__).resolve().parent
root=here.parent/'Relay'
spec=importlib.util.spec_from_file_location('relay',root/'assemble.py')
r=importlib.util.module_from_spec(spec)
spec.loader.exec_module(r)
r.CACHE=here/'cache'

@contextmanager
def staged_output(out):
    # NTFS preserves a file's ACL on same-volume rename. Create the final
    # MP4 beside its target so it inherits the project's access rules.
    with tempfile.NamedTemporaryFile(dir=out.parent, prefix=f'.{out.stem}-',
                                     suffix='.mp4', delete=False) as tmp:
        pending = Path(tmp.name)
    try:
        yield pending
        pending.replace(out)
    finally:
        pending.unlink(missing_ok=True)

def digests(filename,channel,limit=None):
    with av.open(str(filename)) as src:
        s=getattr(src.streams,channel)[0]
        for p in src.demux(s):
            if p.pts is None: continue
            if limit is not None and p.pts>=limit*256: continue
            yield r.stamp(p)

def make(extended=False):
    start=0 if extended else 5191
    dest='extended' if extended else 'next'
    ref=root/f'LOVE-Relay-{dest}.mp4'
    out=here/f'LOVE-Counterpoint-{dest}.mp4'
    cuts=json.loads((r.CACHE/'cuts.json').read_text(encoding='utf-8-sig'))
    parts=[(start,5335,ref,0)]+[(a,b,r.CACHE/f'{a}.mp4',0) for a,b in cuts]
    assert parts[-1][1]==8021 and all(x[1]==y[0] for x,y in zip(parts,parts[1:]))
    with tempfile.TemporaryDirectory(dir=r.CACHE,prefix='join') as name, staged_output(out) as pending:
        video=Path(name)/'layer.mp4'
        packets,extra=r.video_track(parts,start,video,8021)
        subprocess.run([r.FF,'-v','error','-nostdin','-y','-i',str(video),'-i',str(ref),
            '-map','0:v:0','-map','1:a:0','-c','copy','-map_metadata','-1',
            '-metadata','title=LOVE | Counterpoint','-video_track_timescale','15360',
            '-movie_timescale','44100','-movflags','+faststart',str(pending)],check=True)
        report=r.verify(pending,out,parts,packets,extra,start,8021,r.mono(r.MUSIC),{})
        kept=5335-start
        prev=list(digests(ref,'audio'))
        assert prev==list(digests(pending,'audio'))
        assert list(digests(ref,'video',kept))==packets[:kept]
        assert not report['low_contrast_frames']
        report.update(matching_original_packets=kept,matching_rendered_packets=8021-5335,
            identical_audio_packets=len(prev),original_timing=ref.name)
        report.pop('inlay_sync')
    (here/f'verification-{dest}.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print(out.name,report['frames'],report['bytes'],len(prev),'identical AAC packets')
if __name__=='__main__':
    make('--extended' in sys.argv)
