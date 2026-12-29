"""Track the brightest red jewel on decoded frames of the two takes."""
from pathlib import Path
import json

import av
import numpy as np

FIRST, LAST = 783, 879  # Preview frames, inclusive, estimated from the vocal.


def positions(name):
    result = {}
    with av.open(name) as movie:
        v = movie.streams.video[0]
        movie.seek(round((FIRST-1)/60/v.time_base), stream=v)
        for frame in movie.decode(video=0):
            i = int(frame.pts*frame.time_base*60)
            if i<FIRST:
                continue
            if i>LAST:
                break
            # The red glint travelling to the palm leaves to the left.
            # Reject dark hair, the golden nimbus and pale paper.
            rgb = frame.to_ndarray(format="rgb24")
            x, y = result.get(i-1,(1250,550))
            x0,y0 = round(x-51), round(y-54)
            r,g,b = np.moveaxis(rgb[y0:y0+108,x0:x0+102],2,0).astype(float)
            w = np.clip(r-max_threshold(g,b),0,70)*np.clip((r-174)/40,0,1)
            assert w.sum()>20000, (name,i)
            xx = np.average(np.arange(w.shape[1]),weights=w.sum(0))
            yy = np.average(np.arange(w.shape[0]),weights=w.sum(1))
            result[i] = (float(x0+xx),float(y0+yy))
    assert len(result)==LAST-FIRST+1
    return result


def max_threshold(g,b):
    return np.maximum(g+58,b+88)


def measure(file):
    points = positions(str(file))
    data = {}
    for a,b in [(783,879),(846,877),(858,879)]:
        pts = np.array([points[j] for j in range(a,b+1)])
        steps = np.linalg.norm(np.diff(pts,axis=0),axis=1)
        data[f"i{a}-{b}"] = dict(
            endpoint_displacement_px=round(float(np.linalg.norm(pts[-1]-pts[0])),2),
            minimum_4frame_displacement_px=round(float(np.min(np.linalg.norm(pts[4:]-pts[:-4],axis=1))),2),
            travelled_px=round(float(steps.sum()),2),
            minimum_step_px=round(float(steps.min()),2))
    return data


if __name__ == "__main__":
    base=Path(__file__).resolve().parent
    results={k:measure(base.parent/k/f"LOVE-{k}.mp4") for k in ('Lilt','Driftfall')}
    print(json.dumps(results,indent=2))
    (base/'motion.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
