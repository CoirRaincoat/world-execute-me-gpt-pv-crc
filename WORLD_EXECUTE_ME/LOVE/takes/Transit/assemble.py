"""Insert the independent closed GOPs in decode order. Keep all AAC packets."""
import av
from excerpt import BASE, CUTS, DURATION, FRAMES, HERE, MOV_OPTIONS, SHOT, SHOT_START, TB, TICKS, segments

def assemble():
    temp = HERE / 'cache' / 'pending-shot.mp4'
    with av.open(str(BASE)) as src:
        video, audio = src.streams.video[0], src.streams.audio[0]
        assert video.time_base == TB and video.frames == FRAMES
        assert audio.start_time == 0 and audio.duration*audio.time_base == DURATION
        replacements = {}
        for start, end, path in segments():
            with av.open(str(path)) as piece:
                stream = piece.streams.video[0]
                assert stream.time_base == TB and stream.frames == end-start
                assert stream.codec_context.extradata == video.codec_context.extradata
                pts = set()
                for j, p in enumerate(piece.demux(stream)):
                    if p.dts is None:
                        continue
                    if j == 0:
                        assert p.is_keyframe and p.pts == 0
                    assert p.dts == (j-2)*TICKS and p.duration == TICKS
                    pts.add(p.pts)
                    p.pts += (start-SHOT_START) * TICKS
                    p.dts += (start-SHOT_START) * TICKS
                    replacements[start+j] = p
                assert pts == set(range(0, TICKS*(end-start), TICKS)), path
        assert set(replacements) == set(range(CUTS[0], CUTS[-1]))
        # Use an audio-sample movie timescale to preserve the source edit list,
        # including all negative-PTS priming packets and the partial last packet.
        with av.open(str(temp), 'w', options=MOV_OPTIONS) as dst:
            v, a = [dst.add_stream_from_template(s) for s in (video, audio)]
            i = SHOT_START
            for p in src.demux(video, audio):
                if p.dts is None:
                    continue
                if p.stream.type == 'video':
                    if i in CUTS:
                        assert p.is_keyframe and p.pts == (i-SHOT_START)*TICKS
                    if i in replacements:
                        r = replacements[i]
                        assert (p.dts, p.duration) == (r.dts, r.duration)
                        p = r
                    p.stream = v
                    i += 1
                else:
                    # Demux supplies both the final packet's shortened sample
                    # count and AAC skip_samples side data for the same padding.
                    # Forward its exact MP4 duration once, without a second edit.
                    if p.pts + p.duration == audio.duration:
                        last = av.Packet(bytes(p))
                        last.pts, last.dts = p.pts, p.dts
                        last.duration, last.time_base = p.duration, p.time_base
                        p = last
                    p.stream = a
                dst.mux(p)
            assert i == SHOT_START + FRAMES
    temp.replace(SHOT)
    print(SHOT.name, FRAMES, SHOT.stat().st_size)

if __name__ == '__main__':
    assemble()
