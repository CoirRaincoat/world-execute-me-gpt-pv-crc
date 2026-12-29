"""Build and validate the four synchronized profiles over the original moon shot."""
from hashlib import sha256
import json
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe
from preview import BASE, HERE, FPS, RATE, excerpt, digest, decode, audio_packets, audio_pcm


def make():
    first, stop = 1300, 1445
    tmp, out = HERE/'cache'/'moon.mp4', HERE/'studies'/'Profiles-motion.mp4'
    tmp.parent.mkdir(exist_ok=True)
    out.parent.mkdir(exist_ok=True)
    excerpt(BASE, tmp, first, stop)
    subprocess.run(['node', 'lineup.cjs'], check=True, cwd=HERE)
    subprocess.run(['node', 'profile-motion.cjs', get_ffmpeg_exe()], check=True, cwd=HERE)
    count = stop-first
    samples = count*RATE//FPS
    decode(out, count)
    assert audio_packets(tmp, samples) == audio_packets(out, samples)
    pcm = audio_pcm(out)
    assert len(pcm) == samples*8 and pcm == audio_pcm(tmp)
    result = dict(views=['source', 'A', 'B', 'C'], frames=count, fps=FPS, seconds=count/FPS,
                  frame_range_half_open=[first, stop], samples_per_channel=samples,
                  decoded_audio_identical=True, audio_packets_identical=True, sha256=digest(out),
                  stereo_f32le_sha256=sha256(pcm).hexdigest())
    (out.parent/'profiles.json').write_text(json.dumps(result, indent=2)+'\n', encoding='utf8')
    print(result)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    make()
