"""Frame difference near selected cue points of the two real exports."""
import numpy as np
import av
from assemble import output, FPS, IN, HERE
from verify import audio_packets, video_packets, FRAMES

def movement(src):
    levels = []
    diff = []
    with av.open(str(src)) as f:
        v = f.streams.video[0]
        v.codec_context.thread_type = 'AUTO'
        for i, img in enumerate(f.decode(v)):
            assert img.pts * img.time_base * FPS == i
            a = img.reformat(256,144,format='gray').to_ndarray().astype(np.float32)
            levels.append(float(a.mean()))
            diff.append(float(abs(a - previous).mean()) if i else 0)
            previous = a
            if i == 905:
                break
    return np.array(diff), np.array(levels)

def check():
    assert audio_packets(output(True)) == audio_packets(output(False))
    assert video_packets(output(True),FRAMES)[IN:] == video_packets(output(False),FRAMES)[IN:]
    t = ['Gray frame differences at 256x144, units of 1/255. Both outputs share all AAC packets and video F810 onwards.']
    for base in [True,False]:
        src = output(base)
        d,l = movement(src)
        t.append(f'{src.name}: minimum frame brightness {l.min():.2f}, maximum {l.max():.2f}')
        for a,b in [(11,23),(36,54),(73,80),(240,267),(281,300),(304,323),(392,405),(406,433),(493,512),(646,675),(677,695),(787,803),(806,814)]:
            r = d[a:b+1]
            t.append(f'F{a:03d}–{b:03d} | mean {r.mean():6.3f} | peak {r.max():6.3f} at F{r.argmax()+a:03d}')
    text = '\n'.join(t)
    (HERE/'studies'/'motion.txt').write_text(text+'\n',encoding='utf-8')
    print(text.replace('–','-'))

if __name__ == '__main__':
    check()
