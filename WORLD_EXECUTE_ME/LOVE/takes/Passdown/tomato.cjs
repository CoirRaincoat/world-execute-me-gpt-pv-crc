'use strict'

// Keep the original response film, the intercepted radicals and the live
// kernel. Only the spent cross-section is replaced by a typographic one.
const {Path2D}=require('@napi-rs/canvas')
const shield=require('../Genesis/shield.cjs')
const {S,fade,rand}=require('../Refract/paint.cjs')
const {PI,cos,sin,max,min}=Math
const turn=2*PI

// Project in the disk's own coordinates, including the underside of the
// hinge. These are shield.pose after the last chamber has been exhausted.
function plate(f){
  const shut=S(380,436,f),tilt=.088*(1-shut),angle=1.20-1.04*shut
  const x=517+147*shut,y=338+217*shut-63*sin(PI*shut)
  const k=(242+64*shut)/300,scale=sin(angle),a=cos(tilt)*k,b=sin(tilt)*k
  const depth=56*cos(angle)*(1-.88*shut)/scale
  const point=(u,v)=>[x+a*u-b*v*scale,y+b*u+a*v*scale]
  return {x,shut,point,depth,scale,tilt}
}

// The circular compass and its contact shadow must remain visible through
// the new negative space. Restore that part of the underlying plate here.
function ground(g,f,{x,shut}){
  const b=1.18-.031*(f-204),r=314+8*shut,span=PI*1.91
  function haze(x,y,w,h,c,alpha){
    g.save()
    g.globalAlpha*=alpha
    g.translate(x,y);g.scale(w,h)
    const q=g.createRadialGradient(0,0,0,0,0,1)
    q.addColorStop(0,c);q.addColorStop(.55,c+'49');q.addColorStop(1,c+'00')
    g.fillStyle=q;g.fillRect(-1,-1,2,2)
    g.restore()
  }
  function arc(rx,ry,c,w,l,h){
    g.beginPath();g.ellipse(x,555,rx,ry,0,l,h)
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  const a=(1-.81*shut)*(1-S(413,448,f))
  haze(x+55,560,324,62,'#522047',.29*a)
  haze(x-3,552,296,39,'#ed5438',.43*a*.6)
  fade(g,1-S(427,464,f),()=>{
    arc(r,r*.164,'#a8454380',1.3,b,b+span)
    arc(r+8,r*.164+2,'#c05d444d',1,b+.75,b+.75+span)
    arc(r,r*.164,'#f65b35',3.1+2.2*shut,b,b+1.91)
    arc(r-5,r*.164-1,'#f9844f',1.6,b+1.98,b+1.98+3.85)
    const xx=x+r*cos(b),yy=555+r*.164*sin(b)
    haze(xx,yy,68,42,'#ff6831',.77)
    g.beginPath();g.arc(xx,yy,4.2,0,turn)
    g.fillStyle='#fff8c9';g.fill()
  })
}

// Continue the right-to-left loss of pigment that just ran across the
// flesh. A single clip removes the ink before each cell is printed.
function slice(v){
  return 20*cos(v*.013)+11*sin(v*.041)+4*sin(v*.113)
}
function split(g,f,e,p,front){
  const left=[],right=[],line=[]
  for(let i=0;i<=180;i++){
    const a=i*PI/180,x=304*sin(a),v=-304*cos(a)
    const y=v+(i<90?0:p.depth),edge=front+slice(v)
    const at=p.point(min(x,max(-x,edge)),y)
    left.push(at)
    right.push(p.point(x,y))
    line.push(edge>-x&&edge<x?at:null)
  }
  const mask=new Path2D()
  mask.moveTo(...left[0])
  for(const q of left)mask.lineTo(...q)
  for(let i=right.length-1;i>=0;i--)mask.lineTo(...right[i])
  mask.closePath()
  g.save()
  g.clip(mask)
  ground(g,f,p)
  // The light backing only follows the printed strip. Behind that
  // strip the underlying grid and paper must already be fully visible.
  if(front>-566){
    const back=g.createLinearGradient(...p.point(front,0),...p.point(front+245,0))
    back.addColorStop(0,'#fff7e8cc')
    back.addColorStop(.52,'#fff7e893')
    back.addColorStop(1,'#fff7e800')
    g.fillStyle=back
    g.fillRect(160,0,920,685)
  }
  g.restore()
  mask.rect(-1100,-1100,3800,3100)
  g.save()
  g.clip(mask,'evenodd')
  shield(g,f,e)
  g.restore()
  if(front>-335){
    g.beginPath()
    for(let i=0;i<line.length;i++){
      if(!line[i])continue
      if(line[i-1])g.lineTo(...line[i])
      else g.moveTo(...line[i])
    }
    for(const [w,c] of [[11,'#fa883723'],[4,'#ff8428c4'],[1.7,'#fff6cc']]){
      g.strokeStyle=c;g.lineWidth=w;g.stroke()
    }
  }
}

// Five seed chambers, eight slots per chamber. All the active 1s have
// already left the pulp. The travelling 0x08 remains in shield.transfer.
const cells=[]
const ink='#43214f',skin='#b83539',seeds='#6e2140',core='#dc5329'
function place(a,r,glyph,color,size,strength=1){
  cells.push({u:r*sin(a),v:-r*cos(a),a,r,glyph,color,size,strength})
}
for(let j=0;j<5;j++){
  const k=.26+turn*j/5
  const row=(r,text,spacing,c,size,strength=1)=>{
    for(let i=0;i<text.length;i++){
      if(text[i]===' ')continue
      place(k+(i-(text.length-1)/2)*spacing,r,text[i],c,size,strength)
    }
  }
  row(294,'((00000000)(00000000))',turn/110,skin,23)
  row(270,'[----..----]',.092,core,24,.91)
  row(245,'((:00000000:))',.081,skin,22)
  row(213,'(00000000)',.121,seeds,26)
  row(176,'(:000:)',.158,skin,24)
  row(142,'{(0)}',.19,ink,25)
  row(111,'(0)',.22,skin,24)
  row(83,'.:.',.212,core,24)
  for(let i=0;i<4;i++){
    for(const sign of [-1,1]){
      const a=k+sign*(.47+.015*i)
      place(a,91+i*27,i%2?':':sign<0?'(':')',skin,23,.86)
    }
  }
  for(let i=0;i<5;i++)place(k+PI/5,62+i*32,i===4?':':'.',ink,24,.90)
}
for(let j=0;j<14;j++)place(turn*j/14,49,':',core,23)
place(0,0,'-',ink,26)

// The front and all clocks use the same material coordinates. Each
// printed cell fades a few frames after the cut reaches its own column.
const origin=343, speed=693/33
for(const [index,c] of cells.entries()){
  const born=386+(origin+slice(c.v)-c.u)/speed
  const n=k=>rand(index*113+k*31+7)
  c.born=born
  c.duration=10.6+1.05*S(400,417,born)
  const p=plate(born)
  c.flip=PI*Math.round((Math.atan2(sin(c.a)*p.scale,cos(c.a))+p.tilt)/PI)
  c.glide=2.4+1.9*n(2)
  c.vx=2.8*n(3)-.4
  c.vy=.9*n(4)-.8
  c.gravity=.27+.33*n(5)
  c.wobble=(n(6)-.5)*.088
}

function type(g,f,p,star){
  g.textAlign='center'
  g.textBaseline='middle'
  for(const c of cells){
    const t=f-c.born
    if(t<0||t>=c.duration)continue
    const {a,u,v,glyph,color,size,strength}=c
    const q=t/c.duration,fall=max(0,t-c.glide)
    const [x,y]=p.point(u,v)
    const angle=Math.atan2(sin(a)*p.scale,cos(a))+p.tilt
    const rotation=angle-c.flip+fall*c.wobble
    const fadeOut=1-S(.34,1,q)
    const clear=S(28,89,Math.hypot(x-star[0],y-star[1]))
    const weight=S(0,1.1,t)*fadeOut*strength*clear
    if(weight<.01)continue
    const px=x+fall*c.vx,py=y+fall*(c.vy+.5*c.gravity*fall)
    g.save()
    g.translate(px,py)
    g.rotate(rotation)
    g.globalAlpha*=weight
    g.fillStyle=t<1.5?'#d35b2d':color
    g.font='bold '+size+'px Consolas'
    const scale=1-.2*S(.48,1,q)
    g.scale(scale,scale)
    g.lineWidth=3
    g.strokeStyle='#fff6e5bd'
    g.strokeText(glyph,0,0)
    g.lineWidth=.63
    g.strokeStyle=g.fillStyle
    g.strokeText(glyph,0,0)
    g.fillText(glyph,0,0)
    g.restore()
  }
}

module.exports=function(g,f,e){
  if(f<=386||f>=448)return shield(g,f,e)
  const p=plate(f),front=origin-speed*(f-386)
  g.save()
  g.lineJoin=g.lineCap='round'
  split(g,f,e,p,front)
  type(g,f,p,e.star)
  g.restore()
}
