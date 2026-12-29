"""Validate the actual deliverables. Run with the project's Python environment."""
import subprocess as sp, re, hashlib, json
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
    if 'mobile' in f or 'review' in f:
        assert len(b)<4000000,f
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
    if f=='LOVE-Runtime.mp4':
        j['cuts_mean_8bit_diff']={str(x):round(diff[x-1],3) for x in [222,443,621,665,886,1108,1314,1534,1772,1828,1888,1998,2109,2235,2349,2478,2563,2596,2627]}
        j['if_motion_peaks']={str(x):int(x-4+np.argmax(diff[x-5:x+5])) for x in [1772,1828]}
    print(f,len(b),len(pts),j['seconds'],j['largest_frame_changes'][:3],flush=True)
    return j
if __name__=='__main__':
    base='LOVE-Runtime'
    orig='../../LOVE-GPT-v10.mp4'
    rows=[qa(base+'.mp4',2658,60,'1920x1080',orig),
          qa(base+'-mobile.mp4',1329,30,'960x540'),
          qa(base+'-chorus.mp4',886,60,'1920x1080','../Coast/LOVE-coast.mp4'),
          qa(base+'-chorus-mobile.mp4',886,60,'960x540'),
          qa(base+'-carry.mp4',208,60,'1920x1080','../Coast/LOVE-coast-carry.mp4'),
          qa(base+'-review.mp4',976,60,'960x540'),
          qa('compare.mp4',1329,30,'800x900',orig)]
    (root/'verification.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
