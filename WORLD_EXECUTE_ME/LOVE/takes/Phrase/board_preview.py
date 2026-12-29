"""Compare the stylized circuit to the archived metallic take."""
from preview import HERE, OUTPUT, excerpt, compare, audio_pcm, audio_packets, RATE, FPS
from dailies import frames
from PIL import Image

folder = HERE / 'studies'
left = folder / 'Board-hardware.mp4'
right = folder / 'Board-logic.mp4'
pair = folder / 'Board-compare.mp4'
excerpt(OUTPUT, right, 110, 320)
compare(left, right, pair, 210)
samples = 210 * RATE // FPS
assert audio_packets(left,samples) == audio_packets(right,samples) == audio_packets(pair,samples)
assert audio_pcm(left) == audio_pcm(right) == audio_pcm(pair)
pic = Image.new('RGB',(1920,1080))
for i, path in enumerate([left, right]):
    for j, frame in enumerate(frames(path,[92,116],960).values()):
        pic.paste(frame, (i * 960, j * 540))
pic.save(folder / 'Board-look.jpg',quality=97,subsampling=0)
for f,n,k in [('shot',214,'board'),('moon',1589-1415,'moon'),('bloom',3584-3472,'bloom')]:
    frames(folder/('Phrase-'+f+'.mp4'),[n],480)[n].save(folder/(k+'.jpg'),quality=95,subsampling=0)
print('Board A/B audio and frame counts verified')
