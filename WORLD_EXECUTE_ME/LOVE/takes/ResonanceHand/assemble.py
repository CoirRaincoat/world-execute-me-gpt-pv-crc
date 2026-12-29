"""Build and verify the ResonanceHand variation of Counterpoint-next [2040, 2830)."""
import heapq
import importlib.util
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from uuid import uuid4

import av
import numpy as np

HERE = Path(__file__).resolve().parent
CACHE = HERE / 'cache'
SOURCE = HERE.parent / 'Counterpoint' / 'LOVE-Counterpoint-next.mp4'
OUT = HERE / 'LOVE-ResonanceHand.mp4'
# The same local frame f is 1889+f in Counterpoint-next and 7080+f in the song.
REEL, SONG = 1889, 7080
IN, KEY, CHANGE, BACK, END = 151, 174, 396, 864, 941
FIRST, STOP = SONG + IN, SONG + END

# Reuse the project's closed-GOP assembler, full picture decoder and music checks.
spec = importlib.util.spec_from_file_location('relay', HERE.parent / 'Relay' / 'assemble.py')
relay = importlib.util.module_from_spec(spec)
spec.loader.exec_module(relay)
relay.CACHE, relay.ORIGINAL = CACHE, SOURCE


def render_lead(path):
    # Frame 2040 is not an IDR. Re-encode only the 23 frames up to the next
    # keyframe. Clamp QP while keeping the same AVC headers as the source.
    subprocess.run([
        relay.FF, '-v', 'error', '-nostdin', '-y', '-ss', str((REEL + IN) / relay.FPS),
        '-i', str(SOURCE), '-map', '0:v:0', '-frames:v', str(KEY - IN),
        '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '3', '-g', '30',
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
        '-color_trc', 'bt709', '-crf', '14', '-x264-params', 'qpmax=1',
        '-video_track_timescale', '15360', '-movie_timescale', '44100', str(path)
    ], check=True)


def picture_parts(lead):
    cuts = json.loads((CACHE / 'cuts.json').read_text(encoding='utf-8-sig'))
    assert cuts == [[f, f + 36] for f in range(CHANGE, BACK, 36)]
    yield FIRST, SONG + KEY, lead, 0
    yield SONG + KEY, SONG + CHANGE, SOURCE, REEL + KEY
    for a, b in cuts:
        yield SONG + a, SONG + b, CACHE / f'{a}.mp4', 0
    yield SONG + BACK, STOP, SOURCE, REEL + BACK


def mux_sound(video, path):
    # One complete AAC block of pre-roll supplies the MDCT overlap. Negative
    # timestamps become an MP4 edit list, trimming exactly to sample 1499400.
    begin = (REEL + IN) * relay.SPF
    stamps = []
    with av.open(str(video)) as pic, av.open(str(SOURCE)) as src, \
            av.open(str(path), 'w', options=relay.OPTIONS) as dst:
        v, a = pic.streams.video[0], src.streams.audio[0]
        assert a.duration == (REEL + END) * relay.SPF and a.time_base * relay.RATE == 1
        size = a.codec_context.frame_size
        first_packet = (begin // size - 1) * size
        vo, ao = dst.add_stream_from_template(v), dst.add_stream_from_template(a)

        def audio():
            for p in src.demux(a):
                if p.pts is None or p.pts < first_packet:
                    continue
                p.pts -= begin
                p.dts -= begin
                stamps.append(relay.stamp(p))
                p.stream = ao
                yield p

        def pictures():
            for p in pic.demux(v):
                if p.pts is not None:
                    p.stream = vo
                    yield p

        for packet in heapq.merge(pictures(), audio(), key=lambda p: p.dts * p.time_base):
            dst.mux(packet)
    with av.open(str(path)) as check:
        # Some MP4 demuxers report the padded final AAC block as 1024 samples.
        # Compare its presentation length after the edit list, then count PCM.
        duration = check.streams.audio[0].duration
        assert duration == (END - IN) * relay.SPF
        observed = []
        for p in check.demux(audio=0):
            if p.pts is not None:
                p.duration = min(p.duration, duration - p.pts)
                observed.append(relay.stamp(p))
        assert observed == stamps
    with av.open(str(path)) as check:
        assert sum(f.samples for f in check.decode(audio=0)) == duration
    return len(stamps)


def check_lead(path):
    """Check every luma and chroma sample in each of the re-encoded frames."""
    errors = []
    with av.open(str(SOURCE)) as src, av.open(str(path)) as out:
        v = src.streams.video[0]
        start = (REEL + IN) * relay.STEP
        src.seek(start, stream=v)
        originals = (frame for frame in src.decode(v) if frame.pts >= start)
        decoded = out.decode(video=0)
        for i in range(KEY - IN):
            ref, final = next(originals), next(decoded)
            assert ref.pts == start + i * relay.STEP and final.pts == i * relay.STEP
            diff = np.abs(ref.to_ndarray().astype(np.int16) - final.to_ndarray())
            errors.append(float(diff.mean()))
            assert diff.max() <= 8 and errors[-1] < .08, (i, diff.max(), errors[-1])
    return round(max(errors), 6)


def publish(source, destination):
    # A rename out of TemporaryDirectory preserves its owner-only Windows ACL.
    # Create a regular file beside the deliverable so it inherits project access.
    staging = destination.with_name(f'.{destination.name}.{uuid4().hex}.tmp')
    output = staging.open('xb')
    try:
        with output, source.open('rb') as video:
            shutil.copyfileobj(video, output)
        staging.replace(destination)
    finally:
        staging.unlink(missing_ok=True)


def main():
    if not __debug__:
        raise RuntimeError('Run without -O to enable verification')
    with tempfile.TemporaryDirectory(dir=CACHE, prefix='join-') as name:
        work = Path(name)
        lead, layer, pending = work / 'lead.mp4', work / 'layer.mp4', work / OUT.name
        parts = list(picture_parts(lead))
        render_lead(lead)
        packets, extra = relay.video_track(parts, FIRST, layer, STOP)
        audio_packets = mux_sound(layer, pending)
        print('Checking all 790 pictures, timestamps and audio alignment...', flush=True)
        master = relay.mono(relay.MUSIC)
        report = relay.verify(pending, OUT, parts, packets, extra, FIRST, STOP, master, {})
        assert not report['low_contrast_frames']
        marks = [a for a, b, path, offset in parts]
        marks.extend(SONG + f for f in (475, 520, 578, 660, 704, 719, 752, 820, 863))
        report['audio_sync'].update(relay.audio_marks(relay.mono(pending), master, FIRST, STOP, marks))
        assert all(lag == 0 for corr, lag, gain in report['audio_sync'].values())
        report.pop('inlay_sync')
        report.update(counterpoint_frames=[REEL + IN, REEL + END],
                      counterpoint_audio_start_sample=(REEL + IN) * relay.SPF,
                      copied_audio_packets=audio_packets, source=SOURCE.name,
                      matching_rendered_packets=BACK - CHANGE,
                      transcoded_lead_frames=KEY - IN,
                      max_lead_frame_mean_error=check_lead(pending))
        assert report['matching_original_packets'] == CHANGE - KEY + END - BACK
        publish(pending, OUT)
    (HERE / 'verification.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(OUT.name, report['decoded_frames'], 'frames,', audio_packets, 'copied AAC packets,',
          len(report['audio_sync']), 'zero-lag audio probes.')


if __name__ == '__main__':
    main()
