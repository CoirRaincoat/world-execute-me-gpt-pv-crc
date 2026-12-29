"""Make the player stills from the actual delivered video streams."""
from pathlib import Path
import sys
import json
import av
from hashlib import sha256
sys.path.insert(0,'../Letterform')
import dailies
st=Path('studies')
st.mkdir(exist_ok=True)
dailies.st=st
short='LOVE-Relay.mp4'
long='LOVE-Relay-extended.mp4'
nextfile='LOVE-Relay-next.mp4'
def write(src,table):
    pictures=dailies.frames(src,table,688)
    for i,name in table.items():
        pictures[i].save(st/(name+'.jpg'),quality=95,subsampling=0)
write(short,{4399:'jump',4649:'rain',5097:'cat'})
write(nextfile,{144+131:'spindle',144+343:'noon',144+555:'push',144+859+372:'harmonic',144+859+698:'broken',144+1745+106:'chip',144+1745+560:'code'})
def packets(file):
    with av.open(file) as src:
        v=src.streams.video[0]
        return [sha256(bytes(p)).digest() for p in src.demux(v) if p.pts is not None]
a,b,c=map(packets,(short,long,nextfile))
assert len(a)==5335 and len(b)==8021 and len(c)==2830
assert a==b[:5335] and b[5191:]==c
for name in ('verification','verification-extended','verification-next'):
    data=json.loads(Path(name+'.json').read_text())
    assert sha256(Path(data['output']).read_bytes()).hexdigest()==data['sha256']
    print(data['output'],data['frames'],data['duration'],data['bytes'],len(data['audio_sync']),max(abs(t[1]) for t in data['audio_sync'].values()))
print('Matching video packets for Demo, extended and continuation outputs.')
