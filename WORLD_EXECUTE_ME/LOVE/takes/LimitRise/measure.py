"""Measure the two signals from the decoded 1080p frames of each master."""
from assemble import MASTER, FINAL, HERE
import av
import numpy as np
import json

def centre(weight, intensity, x0, y0):
    # Select the brightest white core surrounded by the desired colour.
    # The most saturated part of the nebula can be far off centre.
    y,x=np.nonzero(intensity>228)
    pad=26
    sat=np.pad(np.clip(weight,0,200),pad+1).cumsum(0).cumsum(1)
    d=2*pad+1
    surround=(sat[y+d,x+d]-sat[y,x+d]-sat[y+d,x]+sat[y,x])/(d*d)
    k=np.argmax(surround)
    white=(x-x[k])**2+(y-y[k])**2<14**2
    return np.array([x0+x[white].mean(), y0+y[white].mean()])

def distances(file):
    samples = []
    with av.open(str(file)) as clip:
        stream = clip.streams.video[0]
        clip.seek(780*256,stream=stream)
        for frame in clip.decode(stream):
            i = frame.pts//256
            if i > 864: break
            if i < 792 or (i-792)%12: continue
            img = frame.to_ndarray(format="rgb24").astype('float32')
            red, green, blue = img[210:970,180:1580].transpose(2,0,1)
            intensity = np.minimum(np.minimum(red, green),blue)
            hot = centre(red - .55*green - .45*blue,intensity,180,210)
            cool = centre(blue - .5*red - .5*green,intensity,180,210)
            samples.append(dict(frame=i,second=i/60,red=hot.round(1).tolist(),blue=cool.round(1).tolist(),
                                distance_px=round(float(np.linalg.norm(cool-hot)),1)))
    assert len(samples) == 7
    return dict(samples=samples, closure_per_0_2s_px=[round(a['distance_px']-b['distance_px'],1)
                           for a,b in zip(samples,samples[1:])])

results = {'original':distances(MASTER), 'revised':distances(FINAL)}
print(results)
(HERE/'motion.json').write_text(json.dumps(results,indent=2), encoding='utf8')
