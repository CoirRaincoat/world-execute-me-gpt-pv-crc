"""Check the exported MP4 against both inputs, including reordered video packets."""
from assemble import HERE, IN, OUT, N, MASTER, SHOT, FINAL, EXCERPT
from imageio_ffmpeg import get_ffmpeg_exe
import subprocess
import hashlib
import json
import av


def decoded(path, *args):
    return subprocess.check_output([get_ffmpeg_exe(), '-nostdin', '-v', 'error',
        '-xerror', '-threads', '4', '-i', str(path), *args, '-f', 'hash', '-hash', 'sha256',
        'pipe:1']).decode().strip().split('=')[1]


def packets(path):
    video, audio = [], []
    with av.open(str(path)) as source:
        v = source.streams.video[0]
        a = source.streams.audio[0] if source.streams.audio else None
        codec = v.codec_context
        assert (codec.width, codec.height, codec.format.name) == (1920, 1080, 'yuv420p')
        assert v.codec_context.name == "h264" and (not a or a.codec_context.name == 'aac')
        assert v.average_rate == 60 and 15360 * v.time_base == 1
        assert v.start_time == 0
        if path != SHOT:
            assert a and 44100 * a.time_base == 1 and a.start_time == 0
            length = 308 if path == EXCERPT else N
            assert abs(source.duration - round(length*1e6/60)) <= 1000 and a.duration == length*735, (source.duration, a.duration, length*735)
        for p in source.demux():
            if p.dts is None:
                continue
            digest = hashlib.sha256(bytes(p)).digest()
            if p.stream.type == "audio":
                audio.append((p.pts, p.dts, digest))
            else:
                assert p.duration == 256 and p.pts % 256 == 0
                video.append((p.pts // 256, p.dts // 256, p.is_keyframe, digest))
    return video, audio


before, sound = packets(MASTER)
selected, _ = packets(SHOT)
after, new_sound = packets(FINAL)
assert len(before) == len(after) == N and len(selected) == OUT - IN
assert sorted(v[0] for v in after) == list(range(N))
excerpt, _ = packets(EXCERPT)
assert [(p-1464,d-1464,k,b) for p,d,k,b in after[1464:1772]] == excerpt
assert after[443:665] == before[443:665]
assert after[:IN] == before[:IN] and after[OUT:] == before[OUT:]
assert after[IN:OUT] == [(p + IN, d + IN, k, b) for p, d, k, b in selected]
assert sound == new_sound
pcm = ('-map', '0:a:0', '-c:a', 'pcm_f32le')
audio = decoded(FINAL, *pcm)
assert audio == decoded(MASTER, *pcm)
with FINAL.open('rb') as f:
    head = f.read(1024*1024)
    assert 0 < head.find(b'moov') < head.find(b'mdat')
# Exercise a continuous full decode, including both join boundaries.
subprocess.run([get_ffmpeg_exe(), '-hide_banner', '-nostdin', '-v', 'error', '-xerror',
    '-threads', '4', '-i', str(FINAL), '-map', '0:v', '-map', '0:a', '-f', 'null', '-'], check=True)
fmt = ('-map', '0:v:0', '-c:v', 'rawvideo', '-pix_fmt', 'yuv420p')
frames = decoded(FINAL, '-vf', f'trim=start_frame={IN}:end_frame={OUT}', *fmt)
assert frames == decoded(SHOT, *fmt)
import numpy as np
def mono(path, start):
    data = subprocess.check_output([get_ffmpeg_exe(), '-v', 'error', '-i', str(path), '-map', '0:a:0',
        '-af', f'aresample=16000:first_pts=0,atrim=start={start}:duration={308/60}', '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(data, dtype='<f4')

x = mono(FINAL,1464/60)
y = mono(EXCERPT,0)
pad=1600
offset=int(np.argmax(np.correlate(x, y[pad:-pad], mode='valid')))-pad
assert abs(offset)<=16 and len(y)>=round(16000*308/60)-16, (offset, len(y))
report = dict(file=FINAL.name, bytes=FINAL.stat().st_size, frames=N, fps=60, seconds=N/60,
    video='H.264 1920x1080 yuv420p', audio='AAC 44100', faststart=True, full_decode=True,
    gray_board_unchanged_ranges_inclusive=[[0, IN-1], [OUT, N-1]], reencoded_inclusive=[IN, OUT-1],
    sin_unchanged=True, excerpt_frames=len(excerpt), excerpt_audio_offset_at_16k=offset, video_packet_payloads_and_times_match=True,
    board_decoded_yuv_sha256=frames, gray_board_audio_payloads_and_times_match=True,
    gray_board_decoded_pcm_sha256=audio, audio_packets=len(sound))
out = json.dumps(report, indent=2)
(HERE / 'verification.json').write_text(out + '\n', encoding='utf8')
print(out)
