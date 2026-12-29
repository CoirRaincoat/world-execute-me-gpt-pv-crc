"""Two standalone studies on the same soundtrack, never applied to Fermata."""
from excerpt import clip, HERE, CLIP, panel
import os,subprocess,sys
from imageio_ffmpeg import get_ffmpeg_exe
from concurrent.futures import ThreadPoolExecutor
def study(k):
    dest=HERE/f'Object-{k}.mp4'
    if k=='ref':
        clip(CLIP,dest,268,545)
    else:
        assert k in ['A','B']
        subprocess.run(['node','render.cjs',get_ffmpeg_exe(),'batch'],env={**os.environ,'PV_OBJECT':k},check=True,cwd=HERE)
        clip(CLIP,dest,268,545,HERE/f'cache/object-{k}.mp4')
    panel(dest,f'proof-{k}',[n-268 for n in [322,323,340,357,369,378,387,399,411,423,433,445,455,467,476,477]],370)
if __name__=='__main__':
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(study,sys.argv[1:] or ('A','B','ref')))
