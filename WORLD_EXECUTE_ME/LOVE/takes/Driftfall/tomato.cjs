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
  // The cutter's warm caustic backs the ink until the plate goes edge-on.
  fade(g,.69*(1-S(409,423,f)),()=>{
    g.fillStyle='#fff7e8'
    g.fillRect(160,0,920,685)
  })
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

// The lower chambers split first. A few pieces of skin catch the air
// while heavy seeds land on the brass well before the cat appears.
function motion(c,i){
  const {a,u,v,r,glyph}=c
  const noise=k=>rand(113*i+31*k+7)
  const outside=r>236,comma='()[]'.includes(glyph)
  const wave=cos(5*a-1.3)
  const release=409.8-3.6*v/294+1.8*wave-1.85*sin(2*a)-.6*cos(3*a)+
    (outside?.6:-.7)+4*(noise(1)-.5)
  const shell=comma&&outside&&noise(2)>.56
  const heavy=glyph==='0'&&noise(3)>.72
  const held=heavy||shell||noise(4)>.77
  const life=shell?26+6*noise(5):held?17+8*noise(5):7+7*noise(5)
  const start=plate(release)
  const [x,y]=start.point(u,v)
  const [x0,y0]=plate(release-1).point(u,v)
  // Drift sideways off the five lobes. Preserve momentum on release,
  // then let the lighter marks yaw while the darker ones fall.
  const drift=2.8*sin(a)+1.8*cos(a*4+.2)+5.6*(noise(6)-.5)
  const vx=(x-x0)*.45-2.45+drift*(shell?1.68:1)
  const vy=(y-y0)*(shell?.28:heavy?.91:.66)+(heavy?1.8:shell?-3.9:-.7)+5.4*(noise(7)-.5)
  const gravity=shell?.34+.13*noise(8):heavy?1.17:.6+.39*noise(8)
  const base=max(y+8,551+.156*v+24*noise(9))
  const land=(Math.sqrt(vy*vy+2*gravity*(base-y))-vy)/gravity
  const spin=(noise(10)-.5)*(shell?.27:.15)
  const turn=Math.atan2(sin(a)*start.scale,cos(a))+start.tilt
  const phase=noise(11)*2*PI
  const rebound=(vy+land*gravity)*(.19+.18*noise(12))
  return {release,life,x,y,vx,vy,gravity,base,land,spin,phase,turn,rebound,shell,held}
}
cells.forEach((c,i)=>{c.move=motion(c,i)})

function type(g,f,p,front,star){
  g.lineWidth=.54
  g.textAlign='center'
  g.textBaseline='middle'
  for(const c of cells){
    const {a,u,v,glyph,color,size,strength}=c
    const d=u-front-slice(v)
    if(d<0)continue
    const m=c.move,t=f-m.release
    if(t>=m.life)continue
    const q=S(0,m.life,t)
    const fadeOut=1-S((m.shell?.57:m.held?.37:.12)*m.life,m.life,t)
    let [x,y]=p.point(u,v)
    const angle=Math.atan2(sin(a)*p.scale,cos(a))+p.tilt
    let rotation=angle-PI*Math.round(angle/PI)
    if(t>0){
      const s=min(t,m.land),b=t-s
      const oscillation=(sin(m.phase+.25*s)-sin(m.phase))*S(0,7,s)
      x=m.x+m.vx*(s+.47*b)+oscillation*(m.shell?15:4)
      y=m.y+m.vy*s+.5*m.gravity*s*s
      if(b>0)y-=max(0,b*(m.rebound-.5*m.gravity*b))
      rotation=m.turn-PI*Math.round(m.turn/PI)+m.spin*(s+.5*b)
      if(m.shell)rotation+=.45*oscillation
    }
    const edge=1-S(4,65,d)
    const s=size*(1-(m.shell?.03:.21)*q)
    const clear=S(28,89,Math.hypot(x-star[0],y-star[1]))
    g.save()
    g.translate(x,y)
    g.rotate(rotation)
    g.globalAlpha*=strength*fadeOut*S(0,23,d)*clear
    const near=glyph==='0'&&m.held&&t>0?S(427,535,y)*S(0,3,t):0
    g.fillStyle=edge>.32||t>m.land&&t<m.land+2?'#e68238':near>.2?'#b92c27':color
    g.font='bold '+Math.round(s)+'px Consolas'
    if(near>.02){
      g.lineWidth=4.3*near
      g.strokeStyle='#fff5dec9'
      g.strokeText(glyph,0,0)
    }
    g.lineWidth=.54+.66*near
    g.strokeStyle=g.fillStyle
    g.strokeText(glyph,0,0)
    g.fillText(glyph,0,0)
    g.restore()
  }
}

module.exports=function(g,f,e){
  if(f<=386||f>=448)return shield(g,f,e)
  const p=plate(f),front=343-693*(f-386)/15
  g.save()
  g.lineJoin=g.lineCap='round'
  split(g,f,e,p,front)
  type(g,f,p,front,e.star)
  g.restore()
}
