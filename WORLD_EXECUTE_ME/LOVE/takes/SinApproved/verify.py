"""Check the exported MP4 against both inputs, including reordered video packets."""
from assemble import HERE, RANGES, N, MASTER, TAKE, LIMIT, FINAL, EXCERPT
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
        if a is not None:
            assert a and 44100 * a.time_base == 1 and a.start_time == 0
            length = {EXCERPT:383,LIMIT:297}.get(path,N)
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
after, new_sound = packets(FINAL)
assert len(before) == len(after) == N
assert sorted(v[0] for v in after) == list(range(N))
excerpt, _ = packets(EXCERPT)
assert [(p-342,d-342,k,b) for p,d,k,b in after[342:725]] == excerpt
limit,_=packets(LIMIT)
assert [(p-648,d-648,k,b) for p,d,k,b in after[648:945]] == limit
keep = [(0,371),(473,618),(695,N)]
for lo,hi in keep:
    assert after[lo:hi] == before[lo:hi]
selected, _ = packets(TAKE)
assert after[342:725]==selected[342:725]
assert after[1494:1651]==before[1494:1651]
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
trim = ('-vf','trim=start_frame=342:end_frame=725')
frames=decoded(FINAL,*trim,*fmt)
assert frames==decoded(TAKE,*trim,*fmt)==decoded(EXCERPT,*fmt)
assert decoded(FINAL,'-vf','trim=start_frame=648:end_frame=945',*fmt)==decoded(LIMIT,*fmt)
import numpy as np
def mono(path, start, n):
    data = subprocess.check_output([get_ffmpeg_exe(), '-v', 'error', '-i', str(path), '-map', '0:a:0',
        '-af', f'aresample=16000:first_pts=0,atrim=start={start}:duration={n/60}', '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(data, dtype='<f4')

offsets = {}
for movie,start,n in [(EXCERPT,342,383),(LIMIT,648,297)]:
    x = mono(FINAL,start/60,n)
    y = mono(movie,0,n)
    pad=1600
    offset=int(np.argmax(np.correlate(x, y[pad:-pad], mode='valid')))-pad
    assert abs(offset)<=16 and len(y)>=round(16000*n/60)-16, (offset, len(y))
    offsets[movie.name]=offset
report = dict(file=FINAL.name, bytes=FINAL.stat().st_size, frames=N, fps=60, seconds=N/60,
    video='H.264 1920x1080 yuv420p', audio='AAC 44100', faststart=True, full_decode=True,
    unchanged_inclusive=[[a,b-1] for a,b in keep], copied_from_phase_ease_inclusive=[[a,b-1] for a,b in RANGES],
    all_three_contacts_unchanged=True, excerpt_frames=len(excerpt), excerpt_audio_offset_at_16k=offsets, video_packet_payloads_and_times_match=True,
    sin_342_to_724_decoded_yuv_sha256=frames, reencoded=False, previous_demo_audio_payloads_and_times_match=True,
    previous_demo_decoded_pcm_sha256=audio, audio_packets=len(sound))
out = json.dumps(report, indent=2)
(HERE / 'verification.json').write_text(out + '\n', encoding='utf8')
print(out)
