"""Verify that both cuts and the untouched master share the same picture."""
from assemble import digests, root, here
import json
from pathlib import Path


def picture(path):
    return [packet[-1] for packet in digests(path, 'video')]


def check():
    master=picture(root/'LOVE-Relay.mp4')
    reel=picture(here/'LOVE-Counterpoint-next.mp4')
    full=picture(here/'LOVE-Counterpoint-extended.mp4')
    assert (len(master),len(reel),len(full))==(5335,2830,8021)
    assert full[:5335]==master
    assert full[5191:]==reel
    for mode in ('next','extended'):
        info=json.loads((here/f'verification-{mode}.json').read_text(encoding='utf-8'))
        assert info['verified_video_packets']==info['frames']==info['decoded_frames']
        assert not info['low_contrast_frames']
        assert all(m[1]==0 for m in info['audio_sync'].values())
        print(mode,info['frames'],'frames,',len(info['audio_sync']),'sound checks, no residual samples.')
    print('Matched the first 5335 frames to the approved master and the final 2830 to the review cut.')


if __name__=='__main__':
    check()
