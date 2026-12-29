"""Assemble the two-second approved lead and the Clerestory preview. Frame n=0 is 8021."""
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
from uuid import uuid4

import av
import numpy as np

HERE = Path(__file__).resolve().parent
CACHE = HERE / 'cache'
PREV = HERE.parent / 'Palm11' / 'LOVE-Palm11-extended.mp4'
OUT = HERE / 'LOVE-Clerestory.mp4'
FIRST, FIRST_IDR, START = 7901, 7908, 8021
LEAD = START - FIRST
REJOIN = FIRST_IDR

spec = importlib.util.spec_from_file_location('relay', HERE.parent / 'Relay' / 'assemble.py')
relay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(relay)
relay.CACHE, relay.ORIGINAL = CACHE, PREV
FPS, STEP, RATE, SPF = relay.FPS, relay.STEP, relay.RATE, relay.SPF


def render_parts():
    cuts = json.loads((CACHE / 'cuts.json').read_text(encoding='utf-8-sig'))
    cursor = REJOIN - START
    for a, b in cuts:
        assert a == cursor and b > a, (a, b, cursor)
        path = CACHE / f'{a}.mp4'
        if not path.is_file():
            raise FileNotFoundError(path)
        yield START + a, START + b, path, 0
        cursor = b
    assert cursor > 0


def prepare_lead(path):
    """The requested start is three frames inside a GOP. Replace only its last 7 frames."""
    with av.open(str(PREV)) as src:
        v = src.streams.video[0]
        assert (v.frames, v.duration, v.start_time) == (START, START * STEP, 0)
        src.seek(FIRST * STEP, stream=v)
        key = next(p for p in src.demux(v) if p.is_keyframe and p.pts >= FIRST * STEP)
        assert key.pts == FIRST_IDR * STEP
    subprocess.run([
        relay.FF, '-v', 'error', '-nostdin', '-ss', str(FIRST / FPS), '-i', str(PREV),
        '-map', '0:v:0', '-frames:v', str(FIRST_IDR - FIRST), '-c:v', 'libx264',
        '-preset', 'veryfast', '-threads', '3', '-g', '30', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-crf', '14', '-video_track_timescale', str(FPS * STEP),
        '-movie_timescale', str(RATE), str(path)
    ], check=True)
    return [(FIRST, FIRST_IDR, path, 0)]


def soundtrack(picture, path, stop):
    # Use a single pass on the project's local master across the seam. In
    # particular, do not reuse the fade at the end of the previous excerpt.
    first_sample, stop_sample = FIRST * SPF - relay.DELAY, stop * SPF - relay.DELAY
    filters = [
        f'atrim=start_sample={first_sample}:end_sample={stop_sample}', 'asetpts=PTS-STARTPTS',
        'afade=t=in:ss=0:ns=384', 'volume=-2.8dB',
        f'afade=t=out:ss={(stop - FIRST) * SPF - 2400}:ns=2400'
    ]
    subprocess.run([
        relay.FF, '-v', 'error', '-nostdin', '-i', str(picture), '-i', str(relay.MUSIC),
        '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k',
        '-af', ','.join(filters), '-map_metadata', '-1', '-metadata', 'title=LOVE | Clerestory',
        '-video_track_timescale', str(FPS * STEP), '-movie_timescale', str(RATE),
        '-movflags', '+faststart', str(path)
    ], check=True)


def lead_errors(path):
    """Verify the unchanged lead pictures including actual decoded pixels at the cut."""
    errors = []
    with av.open(str(PREV)) as src, av.open(str(path)) as dst:
        v = src.streams.video[0]
        src.seek(FIRST * STEP, stream=v)
        original = (f for f in src.decode(v) if f.pts >= FIRST * STEP)
        trial = dst.decode(video=0)
        for frame in range(FIRST, REJOIN):
            ref, new = next(original), next(trial)
            assert (ref.pts, new.pts) == (frame * STEP, (frame - FIRST) * STEP)
            a, b = ref.to_ndarray(format='yuv420p'), new.to_ndarray(format='yuv420p')
            if frame < FIRST_IDR:
                errors.append(round(float(np.abs(a.astype('i2') - b).mean()), 5))
            else:
                assert np.array_equal(a, b), frame
    assert max(errors) < 1, errors
    return errors


def check_audio(path, stop, marks):
    frames = stop - FIRST
    with av.open(str(path)) as src:
        stream = src.streams.audio[0]
        assert stream.start_time == 0 and stream.duration == frames * SPF
        assert stream.codec_context.channels == 2
        count = 0
        for frame in src.decode(stream):
            assert frame.pts * frame.time_base * RATE == count
            count += frame.samples
    assert count == frames * SPF, (count, frames * SPF)
    sync = relay.audio_marks(relay.mono(path), relay.mono(relay.MUSIC), FIRST, stop, marks)
    assert all(lag == 0 for _, lag, _ in sync.values())
    return count, sync


def main():
    if not __debug__:
        raise RuntimeError('Run without -O for verification')
    rendered = list(render_parts())
    stop = rendered[-1][1]
    # Have ffmpeg create this file beside its destination, inheriting the
    # directory's NTFS ACL. Renaming out of a private temp folder is unsafe.
    pending = HERE / f'.{OUT.stem}-{uuid4().hex}.mp4'
    try:
        with tempfile.TemporaryDirectory(dir=CACHE, prefix='join-') as name:
            folder = Path(name)
            parts = prepare_lead(folder / 'preroll.mp4') + rendered
            picture = folder / 'pictures.mp4'
            packets, extra = relay.video_track(parts, FIRST, picture, stop)
            soundtrack(picture, pending, stop)
            print(f'Checking {stop - FIRST} frames, audio, and the Palm11 cut...', flush=True)
            report = relay.verify(pending, OUT, parts, packets, extra, FIRST, stop,
                                  relay.mono(relay.MUSIC), {})
            report.pop('inlay_sync')
            assert report['matching_original_packets'] == REJOIN - FIRST_IDR
            assert report['matching_rendered_packets'] == stop - REJOIN + FIRST_IDR - FIRST
            assert not report['low_contrast_frames'], report['low_contrast_frames']
            count, sync = check_audio(pending, stop, [a for a, *_ in parts] + [stop - 14])
            report['audio_sync'].update(sync)
            report.update(lead_frames=LEAD, redrawn_transition_frames=START-REJOIN, reencoded_lead_frames=FIRST_IDR - FIRST,
                          reencoded_lead_yuv_mae=lead_errors(pending), lead_source=PREV.name,
                          first_new_frame=REJOIN, cursor_frame=START, new_frames=stop - START,
                          decoded_audio_samples_per_channel=count,
                          music_out_sample_exclusive=stop * SPF - relay.DELAY)
            pending.replace(OUT)
    finally:
        pending.unlink(missing_ok=True)
    (HERE / 'verification.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(OUT.name, report['frames'], 'frames,', report['duration'], 's,',
          len(report['audio_sync']), 'zero-lag probes,', report['sha256'])


if __name__ == '__main__':
    main()
