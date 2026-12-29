"""Run a local motion check on the two silent images, between adjacent frames."""
import av
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view
from pathlib import Path

def measure(file):
 with av.open(file) as clip:
  old=None
  V=[]
  for f,pic in enumerate(clip.decode(video=0),-120):
   if f>80:break
   gray=pic.reformat(width=480,height=270,format='gray').to_ndarray().astype(np.float32)
   if old is not None:
    W=sliding_window_view(gray,(15,15))
    ys,xs=np.mgrid[38:240:35,42:168:31]
    xs=np.r_[xs.ravel(),480-xs.ravel()]-7
    ys=np.tile(ys.ravel(),2)-7
    src=sliding_window_view(old,(15,15))[ys,xs]
    # Active side rails. Match a square on each to its nearest offset.
    strength=np.std(src,axis=(1,2))
    windows=W[ys[:,None,None]+np.arange(-6,7)[None,:,None],xs[:,None,None]+np.arange(-12,13)[None,None,:]]
    score=np.mean((windows-src[:,None,None])**2,axis=(3,4))
    j=score.reshape((len(xs),-1)).argmin(axis=1)
    best=score.reshape((len(xs),-1))[np.arange(len(xs)),j]
    dx=(j%25-12)*np.sign(xs-232)
    dy=(j//25-6)
    ok=(strength>3)&(best<.72*strength**2)&(abs(dx)<12)&(abs(dy)<6)
    V.append([f,np.mean(abs(gray-old)),np.nanmedian(dx[ok]) if ok.any() else np.nan,ok.sum(),np.percentile(gray[120:140,221:251],99)])
   old=gray
 return np.array(V)
a,b=map(measure,['../Lumen/LOVE-Lumen.mp4','studies/inertia-test.mp4'])
print('motion field estimated in 480x270 frame pixels, outward positive, counts good block matches')
for n in range(-79,72,10):
 t=(b[:,0]>=n)&(b[:,0]<n+10)
 print('%03d to %03d'%(n,n+9),*[np.round(np.nanmean(q[t,1:4],axis=0),2) for q in (a,b)])
for n in [-81,0,54]:
 t=(b[:,0]>=n-2)&(b[:,0]<=n+2)
 print(np.round(b[t],1))
print('biggest change at',b[b[:,1].argmax()],'smallest',b[b[:,1].argmin()])
