"""Export a 17 s preview at a shared closed GOP. Keep original AAC and video packets."""
import av
from assemble import HERE, FPS, RATE, TICKS, FRAMES, output
from verify import audio_pcm, video_packets

def cut(src, out, count=1020):
    frames=video_packets(src,FRAMES)
    assert frames[count][1]
    samples=count*RATE//FPS
    with av.open(str(src)) as film, av.open(str(out),'w',options={'movflags':'+faststart','movie_timescale':str(RATE)}) as dst:
        video,audio=film.streams.video[0],film.streams.audio[0]
        v,a=[dst.add_stream_from_template(s) for s in (video,audio)]
        for packet in film.demux(video,audio):
            if packet.dts is None:
                continue
            if packet.stream.type=='video':
                if packet.pts>=count*TICKS:
                    continue
                packet.stream=v
            else:
                if packet.pts>=samples:
                    break
                packet.duration=min(packet.duration,samples-packet.pts)
                packet.stream=a
            dst.mux(packet)
    assert video_packets(out,count)==frames[:count]
    ref,aud=audio_pcm(src),audio_pcm(out)
    assert len(aud)>=samples*8 and aud[:samples*8]==ref[:samples*8]
    with av.open(str(out)) as clip:
        assert clip.streams.audio[0].duration==samples
        clip.streams.video[0].codec_context.thread_type='AUTO'
        assert sum(1 for frame in clip.decode(video=0) if not frame.is_corrupt)==count
    print(out, out.stat().st_size)

if __name__=='__main__':
    cut(output(False), HERE/'studies'/'Legato-opening.mp4')
    cut(HERE.parent/'Cadence'/'LOVE-Cadence.mp4', HERE/'studies'/'Cadence-opening.mp4')
