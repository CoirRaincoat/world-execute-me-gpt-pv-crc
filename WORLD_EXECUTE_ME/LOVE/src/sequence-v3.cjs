// Draw by frame. Use the retimed pulse map for both main and offbeat events.
const {createCanvas}=require('@napi-rs/canvas')
const parts=['imprint3','knot3','wings3','parallax3'].map(id=>require('./'+id+'.cjs'))
const {samples,marks}=require('./pulse.json')
const K='#100F19',W='#F8F7F2',O='#FF572B',L='#C3B5FF'
const clamp=t=>Math.max(0,Math.min(1,t)),out=t=>1-(1-clamp(t))**3

// The last facet of the wing splits on the offbeat. Each of its seven
// copies collapses onto the centreline of one of the portrait shutters.
function split(g,b){
  g.save()
  const fly=out((b-7.46)/.52)
  const start=out((b-7.14)/.20),drive=out((b-7.32)/.18)
  g.translate(800,450)
  for(let j=-3;j<=3;j++){
    if(j&&b<7.46)continue
    const a=Math.abs(j)
    const open=out((b-7.57-.036*a)/.34)
    const x=j*264*fly, w=(93-65*drive)*start*(1-open)+3*open
    const h=1.43*w+527*open
    g.save();g.translate(x,0);g.transform(1,0,-86/450*fly,1,0,0)
    for(let k=2;k>=0;k--){
      g.save()
      const r=1+k*(.18+.32*drive)*(1-.4*fly)
      g.scale(r,r);g.beginPath()
      g.moveTo(-w,0);g.lineTo(0,-h);g.lineTo(w,0);g.lineTo(0,h);g.closePath()
      g.strokeStyle=k===2?'#8563FA':L;g.lineWidth=(k===1?1.6:2)*start
      if(!k){
        g.fillStyle=j===0?O:(j%2?L:W)
        g.fill()
      }else{
        g.globalAlpha=start*(1-open)
        g.stroke()
      }
      g.restore()
    }
    g.restore()
  }
  g.restore()
}
function shutters(g,b){
  g.fillStyle=K; g.fillRect(0,0,1600,900)
  g.beginPath()
  for(let j=0;j<7;j++){
    const x=800+(j-3)*264
    const r=134*out((b+.11-.047*Math.abs(j-3))/.39)
    g.moveTo(x-r+86,-1);g.lineTo(x+r+86,-1)
    g.lineTo(x+r-86,901);g.lineTo(x-r-86,901);g.closePath()
  }
  g.clip()
}

function lockup(g,b){
  const z=out((b-6.19)/.41),age=b-6.5
  if(!z)return
  g.save()
  g.lineWidth=1.4;g.strokeStyle=L;g.globalAlpha=z
  const framing=out((b-6.22)/.53)
  for(let i of [-1,1]){
    const x=800+690*i
    const l=423*framing
    g.beginPath();g.moveTo(x,783);g.lineTo(x-l*i,783);g.stroke()
    g.fillStyle=L;g.fillRect(x-3,780,6,6)
    for(let j=1;j<=6;j++){
      g.fillStyle=j===6?O:W
      g.fillRect(x-i*(l+10+j*6),783-j*1.3,1.9,2.6*j)
    }
  }
  g.font='bold 23px Consolas, monospace';g.textAlign='center'
  const line='Mili  /  world.execute(me);'
  for(let i=0;i<line.length;i++){
    const v=out((b-6.26-.014*i)/.26)
    g.globalAlpha=v
    g.fillStyle=i===6?O:W
    g.fillText(line[i],800+(i-(line.length-1)*.5)*14.1,790+15*(1-v))
  }
  g.restore()
  if(age<0)return
  g.save()
  const p=Math.exp(-8*age)
  const scale=1+.45*p-.22*Math.sin(12*age)*Math.exp(-4*age)
  g.fillStyle=O;g.translate(1521,675)
  g.fillRect(-6-10*p,-106*scale,12+20*p,106*scale)
  for(let i=0;i<4;i++){
    g.rotate(Math.PI/2)
    g.globalAlpha=p
    g.fillRect(24+55*(1-p),-2,26*p,4)
  }
  g.restore()
}
module.exports=function sequence(width=1920){
 const surface=createCanvas(width,width*9/16),g=surface.getContext('2d')
 return frame=>{
   const [beat,kick,snap,tick,bass,air,accent]=samples[frame]
   const fx={kick,snap,tick,bass,air,accent}
   const n=Math.min(3,Math.floor(beat/8)), b=beat-n*8
   const weight=marks[Math.floor(beat*2)].strength
   const hit=clamp(accent*.58+kick*.24+snap*.16+(.12+weight*.24)*Math.exp(-8*(beat%.5)))
   g.setTransform(width/1600,0,0,width/1600,0,0)
   g.save();g.lineJoin='round';g.lineCap='butt'
   if(n===3&&b<.45)shutters(g,b)
   parts[n](g,b,hit,fx)
   g.restore()
   if(n===2&&b>7.14)split(g,b)
   if(n===3)lockup(g,b)
   return surface
 }
}
