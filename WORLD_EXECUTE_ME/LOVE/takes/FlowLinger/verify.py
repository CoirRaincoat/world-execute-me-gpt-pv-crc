"""Check the exported MP4 against both inputs, including reordered video packets."""
from assemble import HERE, IN, OUT, N, MASTER, SIN, FINAL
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
        v, a = source.streams.video[0], source.streams.audio[0]
        codec = v.codec_context
        assert (codec.width, codec.height, codec.format.name) == (1920, 1080, 'yuv420p')
        assert v.codec_context.name == "h264" and a.codec_context.name == 'aac'
        assert v.average_rate == 60 and 15360 * v.time_base == 1
        assert 44100 * a.time_base == 1
        assert v.start_time == a.start_time == 0
        if path != SIN:
            assert source.duration == 44300000 and a.duration == 1953630
        for p in source.demux(v, a):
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
selected, _ = packets(SIN)
after, new_sound = packets(FINAL)
assert len(before) == len(after) == N and len(selected) == OUT - IN
assert sorted(v[0] for v in after) == list(range(N))
contacts = [IN + hit["local_frame"] for hit in json.loads((SIN.parent / "verification.json").read_text())["interceptions"]]
assert contacts == [526, 554, 610]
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
assert frames == decoded(SIN, *fmt)
report = dict(file=FINAL.name, bytes=FINAL.stat().st_size, frames=N, fps=60, seconds=N/60,
    video='H.264 1920x1080 yuv420p', audio='AAC 44100', faststart=True, full_decode=True,
    flow_unchanged_ranges_inclusive=[[0, IN-1], [OUT, N-1]], approved_sin_inclusive=[IN, OUT-1],
    contacts=contacts, video_packet_payloads_and_times_match=True,
    sin_decoded_yuv_sha256=frames, flow_audio_payloads_and_times_match=True,
    flow_decoded_pcm_sha256=audio, audio_packets=len(sound))
out = json.dumps(report, indent=2)
(HERE / 'verification.json').write_text(out + '\n', encoding='utf8')
print(out)
