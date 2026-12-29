"""Validate the actual deliverables. Run with the project's Python environment."""
import subprocess as sp, re, json
from pathlib import Path
from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np
ff = get_ffmpeg_exe()
root = Path(__file__).resolve().parent
def call(*args):
    return sp.run([ff,'-nostdin','-hide_banner','-threads','3','-xerror',*args],cwd=root,capture_output=True,check=True)
def digest(f):
    a=call('-loglevel','error','-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-').stdout
    return a.decode().strip().split('=')[1]
def qa(f,n,rate,wh,origin=None):
    b=(root/f).read_bytes()
    assert b.index(b'moov') < b.index(b'mdat'),f
    out=call('-i',f,'-filter_threads','2','-vf','scale=144:81:flags=area,format=gray,showinfo=checksum=0','-fps_mode','passthrough','-f','rawvideo','pipe:1','-map','0:a:0','-f','null','-')
    diag=out.stderr.decode('utf-8',errors='replace')
    video=next(x for x in diag.splitlines() if 'Video: ' in x)
    audio=next(x for x in diag.splitlines() if 'Audio: ' in x)
    assert wh in video and 'h264' in video and 'yuv420p(' in video and 'aac' in audio, (video,audio)
    pts=np.array([int(x) for x in re.findall(r'n:\s*[0-9]+\s+pts:\s*(-?\d+)\s+pts_time',diag)])
    tb=re.search(r'config in time_base: (\d+)/(\d+)',diag)
    sec=int(tb[1])/int(tb[2])
    assert len(pts)==n and pts[0]==0 and np.allclose(np.diff(pts)*sec,1/rate), (f,len(pts),np.unique(np.diff(pts)))
    a=digest(f)
    if origin: assert a==digest(origin),f
    im=np.frombuffer(out.stdout,np.uint8).reshape(n,81,144)
    luma=im.mean(axis=(1,2))
    diff=np.abs(np.diff(im.astype('int16'),axis=0)).mean(axis=(1,2))
    j={'file':f,'bytes':len(b),'frames':n,'fps':rate,'seconds':round((pts[-1]+np.median(np.diff(pts)))*sec,6),'uniform_pts':True,'faststart':True,'pixel_format':'yuv420p','video':'h264','size':wh,'audio':'aac','audio_packet_sha256':a,'audio_identical_to':origin,'luma_range':[round(x,2) for x in (min(luma),max(luma))],'largest_frame_changes':(np.argsort(diff)[-10:][::-1]+1).tolist()}
    print(f, n, j["seconds"], wh, flush=True)
    return j

if __name__=='__main__':
    src='../Bloom/LOVE-Bloom.mp4'
    out='LOVE-Flow.mp4'
    rows=[qa(out,2658,60,'1920x1080',src),
          qa('LOVE-Flow-focus.mp4',665,60,'1920x1080'),
          qa('compare.mp4',498,60,'1280x1440')]
    def frames(path,ix,n):
        return call('-loglevel','error','-ss',str(ix/60),'-i',path,'-frames:v',str(n),'-an','-c:v','copy','-f','hash','-hash','sha256','-').stdout.strip()
    for start,n in [(0,443),(886,1772)]:
        assert frames(src,start,n)==frames(out,start,n)
    assert frames(out,443,665)==frames('LOVE-Flow-focus.mp4',0,665)
    rows[0]['unchanged_packet_ranges']=[[0,442],[886,2657]]
    for idx,start,n in [(1,443,665),(2,426,498)]:
        def mono(path,t):
            return np.frombuffer(call('-loglevel','error','-ss',str(t/60),'-i',path,'-t',str(n/60),'-map','0:a:0','-ar','16000','-ac','1','-f','f32le','pipe:1').stdout,np.float32)
        a=mono(src,start)
        b=mono(rows[idx]['file'],0)
        off=int(np.argmax(np.correlate(a,b[2500:-2500],mode='valid')))-2500
        rows[idx]['audio_offset_samples_16k']=off
        assert abs(off)<20,off
    (root/'verification.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    print('Audio sync, full decode, untouched reels and focus packets verified.')
