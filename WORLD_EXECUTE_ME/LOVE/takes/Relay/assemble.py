"""Build the approved edit, full review, or tail review from closed H.264 GOPs.

Run with the project .venv. The cache and every range below use absolute
project frames. Audio is cut once from the local music master, so preview
fades don't create holes at the old endpoints.
"""
import argparse
import hashlib
import json
import subprocess
import tempfile
from fractions import Fraction
from pathlib import Path

import av
import imageio_ffmpeg
import numpy as np


HERE = Path(__file__).resolve().parent
CACHE = HERE / 'cache'
ORIGINAL = HERE.parent / 'Inlay' / 'LOVE-Inlay.mp4'
PASSDOWN = HERE.parent / 'Passdown' / 'LOVE-Passdown.mp4'
MUSIC = HERE.parents[2] / 'film' / 'assets' / 'song.mp3'
FF = imageio_ffmpeg.get_ffmpeg_exe()
FPS, RATE, STEP = 60, 44100, 256
TB = Fraction(1, FPS*STEP)
SPF = RATE//FPS
DELAY = 332
PASS_START, PRE_ROLL, BASE_END, EXT_END = 4329, 5191, 5335, 8021
REPLACE = [(4374, 4411), (4599, 4683)]
OPTIONS = {'movflags': '+faststart', 'movie_timescale': str(RATE)}


def spans(first, stop):
    """(absolute in, absolute out, source file, first frame in source)."""
    cuts = json.loads((CACHE/'cuts.json').read_text(encoding='utf-8-sig'))

    def rendered(a, b):
        pointer = a
        for x, y in cuts:
            if x >= b or y <= a:
                continue
            if not (x == pointer and x < y <= b):
                raise ValueError(f'Invalid cut {(x, y)} at {pointer}')
            yield x, y, CACHE/f'{x}.mp4', 0
            pointer = y
        if pointer != b:
            raise ValueError(f'Missing cuts in [{pointer}, {b})')

    if first == 0:
        yield 0, PASS_START, ORIGINAL, 0
        pos = PASS_START
        for a, b in REPLACE:
            yield pos, a, PASSDOWN, pos-PASS_START
            yield from rendered(a, b)
            pos = b
    else:
        pos = first
    yield pos, BASE_END, PASSDOWN, pos-PASS_START
    if stop > BASE_END:
        yield from rendered(BASE_END, stop)


def check_stream(stream, extradata):
    info = stream.codec_context
    assert stream.time_base == TB and stream.average_rate == FPS
    assert (info.width, info.height, info.format.name, stream.name) == (1920, 1080, 'yuv420p', 'h264')
    assert info.extradata == extradata


def stamp(p):
    return (p.pts, p.dts, p.duration, p.is_keyframe, hashlib.sha256(bytes(p)).digest())


def video_track(parts, first, path, stop):
    packets = []
    with av.open(str(ORIGINAL)) as ref, av.open(str(path), 'w', options=OPTIONS) as dst:
        origin = ref.streams.video[0]
        extra = origin.codec_context.extradata
        out = dst.add_stream_from_template(origin)
        for a, b, file, skip in parts:
            n = b-a
            assert len(packets) == a-first and skip >= 0
            with av.open(str(file)) as src:
                stream = src.streams.video[0]
                check_stream(stream, extra)
                assert stream.frames >= skip+n
                if file.parent == CACHE:
                    assert stream.frames == n
                if skip:
                    src.seek(skip*STEP, backward=True, stream=stream)
                seen = set()
                for pkt in src.demux(stream):
                    if pkt.dts is None or pkt.dts < (skip-2)*STEP:
                        continue
                    j = len(seen)
                    if j == n:
                        break
                    if not j:
                        assert pkt.is_keyframe and pkt.pts == skip*STEP, (file, skip)
                    assert pkt.dts == (skip+j-2)*STEP and pkt.duration == STEP, (file, j)
                    seen.add(pkt.pts)
                    pkt.pts += (a-first-skip)*STEP
                    pkt.dts += (a-first-skip)*STEP
                    packets.append(stamp(pkt))
                    pkt.stream = out
                    dst.mux(pkt)
                assert seen == set(range(skip*STEP, (skip+n)*STEP, STEP)), file
    assert len(packets) == stop-first
    return packets, extra


def add_music(track, path, first, stop):
    # The first project picture precedes sample zero of song.mp3 by
    # DELAY samples. S denotes sample counts, not milliseconds.
    start, end = first*SPF-DELAY, stop*SPF-DELAY
    filters = [f'atrim=start_sample={max(0,start)}:end_sample={end}', 'asetpts=PTS-STARTPTS']
    if start < 0:
        filters.append(f'adelay={-start}S:all=1')
    else:
        filters.append('afade=t=in:ss=0:ns=384')
    filters += ['volume=-2.8dB', f'afade=t=out:ss={(stop-first)*SPF-2400}:ns=2400']
    subprocess.run([
        FF, '-hide_banner', '-v', 'error', '-nostdin', '-y', '-i', str(track), '-i', str(MUSIC),
        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k',
        '-af', ','.join(filters), '-map_metadata', '-1',
        '-metadata', f'title=LOVE | Relay · {first/FPS:.2f} - {stop/FPS:.2f}',
        '-video_track_timescale', str(FPS*STEP), '-movie_timescale', str(RATE),
        '-movflags', '+faststart', str(path)
    ], check=True)


def mono(path):
    data = subprocess.check_output([FF, '-v', 'error', '-i', str(path), '-map', '0:a:0',
                                    '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'])
    return np.frombuffer(data, dtype='<f4')


def audio_marks(sound, music, first, stop, marks):
    """Return correlation, residual lag and loudness delta at absolute frame marks."""
    assert len(sound) >= (stop-first)*SPF
    checks = {}
    for f in sorted(set(marks)):
        if not first+10 <= f <= stop-10:
            continue
        left, ref = (f-first)*SPF-5145, f*SPF-DELAY-5145
        x, y = sound[left:left+11025], music[ref:ref+11025]
        assert len(x) == len(y) == 11025
        peak = int(np.argmax(np.fft.irfft(np.fft.rfft(x, 32768)*np.fft.rfft(y, 32768).conjugate())))
        lag = (peak+16384) % 32768-16384
        corr = round(float(np.corrcoef(x, y)[0,1]), 6)
        gain = round(float(20*np.log10(x.std()/y.std())), 3)
        checks[f] = [corr, lag, gain]
        assert abs(lag) <= 1 and corr > .965 and abs(gain+2.8)<.45, (f, checks[f])
    assert checks
    return checks


def verify(path, out, parts, packets, extra, first, stop, music, source_sync):
    n = stop-first
    with av.open(str(path)) as src:
        video, audio = src.streams.video[0], src.streams.audio[0]
        check_stream(video, extra)
        assert (video.frames,video.start_time,video.duration) == (n,0,n*STEP)
        assert (audio.name, audio.codec_context.channels, audio.codec_context.sample_rate,
                audio.time_base,audio.start_time,audio.duration) == ('aac',2,RATE,Fraction(1,RATE),0,n*SPF)
        seen = 0
        for p in src.demux(video):
            if p.pts is not None:
                assert stamp(p) == packets[seen], (path, seen)
                seen += 1
        assert seen == n
    # Decode all frames. Sample the luma plane directly in 8px increments,
    # avoiding a full RGB conversion on each verification pass.
    delta, prev, flat, count = {}, None, [], 0
    with av.open(str(path)) as src:
        video = src.streams.video[0]
        video.codec_context.thread_count = 4
        video.codec_context.thread_type = 'AUTO'
        for k, frame in enumerate(src.decode(video)):
            assert frame.pts * frame.time_base * FPS == k
            p = frame.planes[0]
            cur = np.frombuffer(p, np.uint8).reshape(-1,p.line_size)[:1080:8,:1920:8].astype('f')
            if cur.std() < 2:
                flat.append(first+k)
            if prev is not None:
                delta[first+k] = round(float(np.abs(cur-prev).mean()), 3)
            prev, count = cur, k+1
    assert count == n
    with path.open('rb') as file:
        header = file.read(2*1024*1024)
        assert 0 < header.find(b'moov') < header.find(b'mdat')
        file.seek(0)
        digest = hashlib.file_digest(file, 'sha256').hexdigest()
    joins = [a for a,b,file,offset in parts if a != first]
    marks = [first+15, 180, 620, 1234, 2658, 3500, 4100, 4329, 4374, 4411,
             4449,4599,4643,4683,4854,5086,5210,5335,5485,5830,6194,6610,7080,
             7400,7720,7965,stop-24]
    corr = audio_marks(mono(path), music, first, stop, marks)
    kept = sum(b-a for a,b,file,offset in parts if file in {ORIGINAL,PASSDOWN})
    return dict(output=out.name, start_frame=first, end_frame_exclusive=stop, frames=n, fps=FPS,
                decoded_frames=count, duration=n/FPS, bytes=path.stat().st_size, sha256=digest,
                format='1920x1080 H.264 yuv420p faststart AAC stereo 44100', faststart=True,
                matching_original_packets=kept, matching_rendered_packets=n-kept,
                verified_video_packets=n, samples=n*SPF, music_in_sample=first*SPF-DELAY,
                source_audio_delay_samples=DELAY, inlay_sync=source_sync,
                audio_fields=['correlation','residual_samples','relative_gain_dB'],
                audio_sync=corr, low_contrast_frames=flat,
                copied_parts=[[a,b,file.name,offset] for a,b,file,offset in parts],
                luma_delta_at_joins={j:delta[j] for j in joins},
                highest_luma_change_frames=dict(sorted(delta.items(), key=lambda p:-p[1])[:12]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--extended', action='store_true', help='Full timeline through frame 8020')
    mode.add_argument('--continuation', action='store_true', help='Last 144 approved frames then the continuation')
    args = parser.parse_args()
    first = PRE_ROLL if args.continuation else 0
    stop = EXT_END if (args.extended or args.continuation) else BASE_END
    suffix = '-next' if args.continuation else '-extended' if args.extended else ''
    out = HERE / f'LOVE-Relay{suffix}.mp4'
    parts = list(spans(first, stop))
    missing = [file for a,b,file,offset in parts if not file.exists()]
    if missing:
        raise FileNotFoundError(f'{len(missing)} sources missing, starting with {missing[0]}')
    music = mono(MUSIC)
    sync = audio_marks(mono(ORIGINAL), music, 0, 4449, [50,200,950,1350,2125,3041,4206,4355])
    print(f'Inlay alignment confirmed, {len(sync)} probes. Copying {stop-first} frames...', flush=True)
    with tempfile.TemporaryDirectory(dir=CACHE, prefix='mux') as working:
        track = Path(working)/'pictures.mp4'
        packets, extra = video_track(parts, first, track, stop)
        with tempfile.NamedTemporaryFile(dir=HERE, prefix=f'.{out.stem}-', suffix='.mp4', delete=False) as f:
            pending = Path(f.name)
        try:
            add_music(track, pending, first, stop)
            print('Verifying packets, decoding and checking audio...', flush=True)
            report = verify(pending, out, parts, packets, extra, first, stop, music, sync)
            pending.replace(out)
        finally:
            pending.unlink(missing_ok=True)
    (HERE/f'verification{suffix}.json').write_text(json.dumps(report, indent=2), encoding='utf8')
    print(out.name, report['frames'], report['bytes'], report['sha256'], flush=True)


if __name__ == '__main__':
    main()
