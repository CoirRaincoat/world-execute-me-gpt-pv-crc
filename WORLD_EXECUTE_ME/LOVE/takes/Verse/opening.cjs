'use strict'

// The switch, the readout, and the sample page share a moving contact.
// The drawings use output pixels. Beam coordinates below use its 1600 × 900 rig.
const {time} = require('../Legato/cadence.cjs')
const {phase} = require('../Phrase/timing.cjs')
const {PI,sin,min,max} = Math
const step = (l,r,f) => min(1,max(0,(f-l)/(r-l)))
const S = (l,r,f) => {const t=step(l,r,f);return t*t*(3-2*t)}
const E = (l,r,f) => {const t=step(l,r,f);return t*t*t*(10+t*(6*t-15))}
const orange='#FFBD82', ice='#BFB4FF', violet='#7554C6', red='#D75330'

function opacity(g,a,fn) {
  if(a<=0) return
  g.save()
  g.globalAlpha*=min(1,a)
  fn()
  g.restore()
}
function path(g,points,color,width=1.7,alpha=1) {
  opacity(g,alpha,()=>{
    g.beginPath()
    g.moveTo(...points[0])
    for(let i=1;i<points.length;i++) g.lineTo(...points[i])
    g.lineWidth=width
    g.lineJoin='round'
    g.strokeStyle=color
    g.stroke()
  })
}
function contact(g,x,y,r,color,a=1) {
  if(r<=0) return
  opacity(g,a,()=>{
    g.translate(x,y)
    g.rotate(PI/4)
    g.fillStyle=color
    g.fillRect(-r,-r,2*r,2*r)
  })
}
function arc(g,point,start,end,color,width,alpha) {
  if(end<=start) return
  const points=[]
  for(let i=0;i<=36;i++) points.push(point(start+(end-start)*i/36))
  path(g,points,color,width,alpha)
}
// Feather out only the small type in the far plane of the bilingual row.
function lens(g,x,y,w,h,rot,light,a) {
  opacity(g,a,()=>{
    g.translate(x,y)
    g.rotate(rot)
    g.scale(w,h)
    const col=light?'#F9F5ED':'#110D28'
    const paint=g.createRadialGradient(0,0,0,0,0,1)
    paint.addColorStop(0,col)
    paint.addColorStop(.48,col+'EC')
    paint.addColorStop(.72,col+'8A')
    paint.addColorStop(1,col+'00')
    g.fillStyle=paint
    g.fillRect(-1,-1,2,2)
  })
}
function ignition(g,f,c,T,a) {
  // A line at the left terminal rotates level at contact. The same line then
  // lifts and wraps around the upper rim of the incoming optical ring.
  const level=E(11,19,f), climb=E(19,59,f), rim=S(49,86,f)
  const rot=-.26*(1-level)-.052*sin(PI*climb)+.04*E(82,108,f)
  const x=526+451*climb-36*E(76,111,f)
  const y=394+64*(1-level)-217*climb-53*rim
  const wing=32*rim
  const arch=u=>[x+u*418,y+106+.75*wing+wing*u*u+u*418*rot]
  const pass=S(17,88,f)
  lens(g,x,y+25,609,155,rot,false,a*(.08+.34*S(18,35,f)))
  opacity(g,a,()=>{
    arc(g,arch,-1,1,ice,1.65,.56*climb)
    arc(g,arch,1-2*pass,min(1,1.42-2*pass),orange,2.45,.94)
    contact(g,...arch(1-2*pass),4.2,orange,climb)
  })
  T(g,f,c,{x,y,maxW:766,align:'center',size:70,zhSize:36,rotation:rot,
    bend:wing,track:1.1-.7*climb,adorn:false})
}
function register(g,f,c,T,a) {
  const tilt=E(110,139,f)*(1-E(146,186,f))
  const read=S(168,211,f)
  const x=140+38*read,y=779+41*tilt+34*read,rotation=-.125*tilt
  lens(g,x+345,y+60,557,195,rotation,false,a*.28)
  // The outgoing square wave becomes the margin of the memory register.
  opacity(g,a,()=>{
    g.translate(x,y)
    g.rotate(rotation)
    const gate=E(113,136,f)*(1-E(169,195,f))
    const lead=25*gate
    path(g,[[-53,136],[-39,136],[-39,105],[-39-lead,105],[-39-lead,54],
      [-39,54],[-39,-17],[-17,-17]],ice,1.9,.65)
    const p=136-153*S(113,174,f)
    const dx=lead*min(S(51,57,p),1-S(102,108,p))
    contact(g,-39-dx,p,4.1,orange)
    for(let k=0;k<3;k++) {
      const q=S(183+12*k,193+12*k,f)
      path(g,[[-35,112+10*k],[-35+24*q,112+10*k]],orange,2.35,q)
    }
  })
  T(g,f,c,{x,y,rotation,maxW:735,size:65,zhSize:36,split:4,adorn:false})
}
function readout(g,f,c,T,a) {
  // Use the actual retimed iris centre and radius from Legato/beam.loadByte.
  // The expanding paper disc recolours the same moving glyphs at its edge.
  const t=time(phase(f)), turn=S(266,296,t)
  const R=1.2*1090*(.77*S(269,308,t)+.23*E(269,308,t))
  const cy=1.2*(590-140*turn), lift=E(282,307,t)
  const y=923-153*lift, x=1026-66*lift
  opacity(g,a*(1-S(261,269,t)),()=>{
    const u=E(234,253,t)
    for(let i=-1;i<=1;i++) {
      const X=1026+i*396
      const q=E(233+4*(1-i),244+4*(1-i),t)
      const tip=853+23*q
      path(g,[[X,850],[X,tip],[X-16*i*q,tip]],orange,1.9,.77*q)
      contact(g,X-16*i*q,tip,3.8,orange,q)
      if(i) path(g,[[1026,876],[1026+380*i*u,876]],ice,1.45,.53)
    }
  })
  const paint=light=>T(g,f,c,{x,y,light,maxW:795,align:'center',
    size:69,zhSize:36,track:1.8-1.3*lift,adorn:false})
  if(R<y-cy-75) return paint(false)
  if(R>850) return paint(true)
  for(const light of [false,true]) {
    g.save()
    g.beginPath()
    if(!light) g.rect(0,0,1920,1080)
    g.moveTo(960+R,cy)
    g.arc(960,cy,R,0,2*PI)
    g.clip('evenodd')
    paint(light)
    g.restore()
  }
}
function page(g,f,c,T,a) {
  const join=E(316,344,f), sample=E(348,395,f)
  const x=688-43*join-76*sample,y=225+29*join-77*sample
  const rotation=-.15*join+.13*sample
  // Let the foreground row pass in front of the faint sample alternatives.
  // As the selected sentence flattens into a pair, its margin levels with it.
  const arcHeight=42*join*(1-sample)
  const guide=u=>[x+u*463,y+106+.75*arcHeight+u*463*rotation+arcHeight*u*u]
  lens(g,x,y+31+arcHeight*.48,823,198,rotation,true,a*(.25+.74*join))
  opacity(g,a,()=>{
    const p=E(316,345,f),r=S(335,436,f)
    arc(g,guide,-1,-1+2*p,violet,1.7,.53)
    arc(g,guide,max(-1,2*r-1.41),-1+2*r,red,2.2,.8)
    contact(g,...guide(-1+2*r),4,red,p)
    contact(g,...guide(1),3.4,violet,p)
  })
  T(g,f,c,{x,y,rotation,light:true,align:'center',maxW:941,size:64,zhSize:37,
    bend:arcHeight,adorn:false})
}
function embedding(g,f,c,T,a) {
  const rise=E(456,490,f)
  const x=960,y=774+151*rise
  const light=phase(f)<532
  const index=E(457,478,f)*(1-S(483,492,f))
  opacity(g,a*index,()=>{
    // The four lookup columns feed the new line without covering any digits.
    for(let i=0;i<4;i++) {
      const q=S(457+5*i,472+5*i,f)
      const X=1.2*(260+360*i),Y=y-49
      const end=960+(X-960)*(.99-.51*q)
      path(g,[[X,Y-16],[X,Y],[end,Y]],violet,1.75,.58)
      contact(g,end,Y,3.6,i===2?red:violet)
    }
  })
  T(g,f,c,{x,y,light,align:'center',maxW:913,size:68,zhSize:36,adorn:false,
    track:2.4-1.6*rise})
}
function attention(g,f,c,T,a) {
  const bars=S(541,585,f)*(1-S(625,658,f))
  const x=119+51*S(537,570,f)-41*bars,y=212-140*bars
  const rot=-.071*(1-bars)
  lens(g,x+342,y+24,550,134,rot,false,a*(.44-.33*bars))
  opacity(g,a,()=>{
    const fan=u=>[x-46+u*23, y-24+u*111]
    for(let i=-1;i<=1;i++) {
      const route=u=>{
        const [vx,vy]=fan(u)
        return [vx+i*(1-u)*(15+15*bars)+11*sin(PI*u),vy]
      }
      arc(g,route,0,1,ice,1.6,.56)
      const q=S(548,604,f)
      arc(g,route,max(0,q-.25),q,orange,2.3,1)
    }
    contact(g,...fan(1),4,orange)
  })
  T(g,f,c,{x,y,rotation:rot,maxW:692,size:66,zhSize:36,adorn:false})
}
function gate(g,f,c,T,a) {
  const pull=S(675,712,f),leave=S(724,754,f)
  const x=1415-68*pull+36*leave,y=215-64*pull+49*leave
  const rot=-.075+.061*leave
  lens(g,x,y+28,568,178,rot,false,a*.41)
  const curve=u=>[x+u*340,y+118+18*u*u+rot*u*340]
  opacity(g,a,()=>{
    // Two operands reach the same port as the product appears in the scene.
    for(const side of [-1,1]) {
      const rail=u=>curve(side*u)
      const q=1-E(675,705,f)
      arc(g,rail,0,1,ice,1.6,.46*(1-leave))
      arc(g,rail,q,min(1,q+.31),side<0?ice:orange,2.4,1-leave)
      contact(g,...rail(q),3.9,side<0?ice:orange,1-leave)
    }
  })
  T(g,f,c,{x,y,rotation:rot,align:'center',maxW:691,size:67,zhSize:36,
    bend:18,adorn:false})
}
function train(g,f,c,T,a) {
  const pull=E(778,868,f), dive=E(867,904,f)
  const x=132+38*pull-23*dive,y=224-61*pull-22*dive
  const rot=-.042+.056*pull
  lens(g,x+297,y+50,517,148,rot,false,a*.42)
  opacity(g,a,()=>{
    g.translate(x,y)
    g.rotate(rot)
    const rise=E(769,814,f),fall=E(821,871,f)
    const trace=u=>[-41+636*u,-48-47*sin(PI*u)+23*u]
    const travel=1-rise+fall
    arc(g,trace,0,1,ice,1.65,.55)
    arc(g,trace,max(0,travel-.11),min(1,travel+.11),orange,2.6,.9)
    contact(g,...trace(travel),4.1,orange)
    path(g,[trace(0),[-41,82],[-25,97],[-12,97]],ice,1.6,.62)
  })
  T(g,f,c,{x,y,rotation:rot,split:4,size:62,zhSize:35,maxW:695,adorn:false})
}
const shots={o1:ignition,o2:register,o3:readout,o4:page,
  o5:embedding,o6:attention,o7:gate,o8:train}
module.exports=function opening(g,f,c,T) {
  const a=S(c.start,c.start+7,f)*(1-S(c.end-9,c.end,f))
  g.save()
  shots[c.id](g,f,c,T,a)
  g.restore()
}
