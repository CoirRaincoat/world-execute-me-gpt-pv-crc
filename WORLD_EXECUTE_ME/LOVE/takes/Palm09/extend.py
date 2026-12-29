"""Patch Palm09 into both Counterpoint previews, copying H.264 and AAC.

Run with the project .venv after assemble.py. To check a revision's cut points
without writing either preview, use --check-inputs PATH_TO_SHORT_MP4.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import av

from assemble import (BACK, CHANGE, FIRST, HERE, KEY, OUT, SONG, SOURCE, STOP,
                      publish, relay)

FULL = SOURCE.with_name('LOVE-Counterpoint-extended.mp4')
DEMO = HERE.parent / 'Relay' / 'LOVE-Relay.mp4'
START = relay.PRE_ROLL                         # Counterpoint-next starts at 5191.
EDIT, RETURN = SONG + CHANGE, SONG + BACK       # [7476, 7944) on the full timeline.
FIRST_IDR = SONG + KEY                          # Skip the short cut's 23-frame lead.


def picture_stamps(path, first, stop, extra):
    """Compare in decode order with presentation and decode times made absolute."""
    with av.open(str(path)) as src:
        s = src.streams.video[0]
        relay.check_stream(s, extra)
        assert (s.start_time, s.frames, s.duration) == (0, stop - first, (stop - first) * relay.STEP)
        stamps = []
        for p in src.demux(s):
            if p.pts is None:
                continue
            p.pts += first * relay.STEP
            p.dts += first * relay.STEP
            stamps.append(relay.stamp(p))
        assert len(stamps) == stop - first
        return stamps


def inputs(short):
    """Prove the baseline and the short review share the expected frame mapping."""
    with av.open(str(FULL)) as src:
        extra = src.streams.video[0].codec_context.extradata
    full = picture_stamps(FULL, 0, STOP, extra)
    assert full[:relay.BASE_END] == picture_stamps(DEMO, 0, relay.BASE_END, extra)
    assert full[START:] == picture_stamps(SOURCE, START, STOP, extra)
    clip = picture_stamps(short, FIRST, STOP, extra)
    assert clip[FIRST_IDR - FIRST:EDIT - FIRST] == full[FIRST_IDR:EDIT]
    assert clip[RETURN - FIRST:] == full[RETURN:]
    for pos in (EDIT, RETURN):
        for stamps, first in ((full, 0), (clip, FIRST)):
            pts, dts, duration, key, _ = stamps[pos - first]
            assert key and pts == pos * relay.STEP and dts == (pos - 2) * relay.STEP
    # Only replace whole closed GOPs. Leave every other packet, including the
    # original high-quality lead and the final 77 frames, on the parent cut.
    full[EDIT:RETURN] = clip[EDIT - FIRST:RETURN - FIRST]
    print(f'{short.name}: verified Relay prefix and Counterpoint overlap. '
          f'Copy clip [{EDIT - FIRST}, {RETURN - FIRST}) to [{EDIT}, {RETURN}).', flush=True)
    return full


def sound(path):
    """Include AAC decoder config, PTS/DTS, trimming, priming and padding."""
    with av.open(str(path)) as src:
        s = src.streams.audio[0]
        cfg = (s.codec_context.extradata, s.time_base, s.start_time, s.duration)
        packets = [(relay.stamp(p), tuple((d.data_type, bytes(d)) for d in p.iter_sidedata()))
                   for p in src.demux(s) if p.pts is not None]
        return cfg, packets


def build(kind, reference, first, expected, music):
    out = HERE / f'LOVE-Palm09-{kind}.mp4'
    parts = [(first, EDIT, reference, 0),
             (EDIT, RETURN, OUT, EDIT - FIRST),
             (RETURN, STOP, reference, RETURN - first)]
    relay.ORIGINAL = reference
    with tempfile.TemporaryDirectory(dir=HERE, prefix=f'join-{kind}-') as name:
        video, pending = Path(name) / 'video.mp4', Path(name) / out.name
        packets, extra = relay.video_track(parts, first, video, STOP)
        # The verifier below compares the muxed packets against these stamps.
        # First compare each stamp with an independent scan of the sources.
        offset = first * relay.STEP
        assert [(pts + offset, dts + offset, *rest) for pts, dts, *rest in packets] == expected[first:]
        subprocess.run([
            relay.FF, '-v', 'error', '-nostdin', '-i', str(video), '-i', str(reference),
            '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-map_metadata', '-1',
            '-metadata', f'title=LOVE | Palm09 · {kind}',
            '-video_track_timescale', str(relay.FPS * relay.STEP),
            '-movie_timescale', str(relay.RATE), '-movflags', '+faststart', str(pending)
        ], check=True)
        original = sound(reference)
        assert sound(pending) == original, 'AAC payload, timing or trimming changed'
        print(f'{out.name}: checking all {STOP - first} pictures and original audio...', flush=True)
        report = relay.verify(pending, out, parts, packets, extra, first, STOP, music, {})
        report.pop('inlay_sync')
        report['audio_sync'].update(relay.audio_marks(
            relay.mono(pending), music, first, STOP, [EDIT, SONG + 475, SONG + 660, SONG + 719, RETURN]))
        assert all(lag == 0 for _, lag, _ in report['audio_sync'].values())
        assert not report['low_contrast_frames']
        assert report['matching_rendered_packets'] == RETURN - EDIT
        report.update(audio_source=reference.name, identical_audio_packets=len(original[1]),
                      aac_timing_config_and_trimming_identical=True,
                      short_frame_zero_in_song=FIRST, short_frame_range=[EDIT - FIRST, RETURN - FIRST],
                      matching_relay_prefix_frames=max(0, relay.BASE_END - first),
                      counterpoint_overlap_verified=True, transcoded_frames=0)
        # Create the published file in its own parent to inherit the project's Windows ACL.
        publish(pending, out)
    (HERE / f'verification-{kind}.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(out.name, report['decoded_frames'], 'frames,', len(original[1]), 'identical AAC packets,',
          len(report['audio_sync']), 'zero-lag probes.', flush=True)


def main():
    if not __debug__:
        raise RuntimeError('Run without -O to enable verification')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check-inputs', type=Path, metavar='SHORT_MP4',
                        help='Check splice compatibility without publishing files')
    args = parser.parse_args()
    expected = inputs(args.check_inputs or OUT)
    if args.check_inputs:
        return
    music = relay.mono(relay.MUSIC)
    build('next', SOURCE, START, expected, music)
    build('extended', FULL, 0, expected, music)


if __name__ == '__main__':
    main()
