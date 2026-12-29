'use strict'
// The star catalogue, drawing compass and tangent share one clock.
// All coordinates here are in the final 1920 x 1080 plate.
const {run,first,span,samples}=require('../SinLinger/timing.cjs')
const {sin,cos,PI,min,max}=Math, tau=PI*2
const warm='#FFA274', cool='#C9B8FF', white='#FFF5EA'
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  const p=min(1,max(0,(t-a)/(b-a)))
  return p*p*p*(10+p*(6*p-15))
}
function stroke(g,points,color,opacity,size=1.7){
  if(opacity<.004)return
  g.save()
  g.lineCap='round';g.lineJoin='round'
  g.strokeStyle=color;g.globalAlpha*=opacity;g.lineWidth=size
  g.beginPath();g.moveTo(...points[0])
  for(const p of points.slice(1))g.lineTo(...p)
  g.stroke();g.restore()
}
function bead(g,[x,y],color,a,r=3.6){
  if(a<.004)return
  g.save();g.translate(x,y);g.scale(r,r)
  g.globalAlpha*=a
  const bloom=g.createRadialGradient(0,0,0,0,0,5)
  bloom.addColorStop(0,color+'A6');bloom.addColorStop(.32,color+'44')
  bloom.addColorStop(1,color+'00')
  g.fillStyle=bloom;g.fillRect(-5,-5,10,10)
  g.fillStyle=color;g.beginPath();g.arc(0,0,1,0,tau);g.fill()
  g.fillStyle=white;g.beginPath();g.arc(0,0,.53,0,tau);g.fill()
  g.restore()
}
// The dense foreground stars may cross a letter. Reduce only their local
// contrast, leaving the shell, axis endpoints and central action intact.
function shade(g,x,y,w,h,a){
  if(a<.004)return
  g.save();g.translate(x,y);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'#0F0C20');grad.addColorStop(.45,'#100D20DD')
  grad.addColorStop(.78,'#100D2055');grad.addColorStop(1,'#100D2000')
  g.globalAlpha*=a;g.fillStyle=grad;g.fillRect(-1,-1,2,2)
  g.restore()
}
function catalogue(g,f,c,T,second,visible){
  const a=second?ease(1916,1978,f):ease(1795,1864,f)
  const x=second?98+9*a:117-18*a, y=second?618+23*a:153-15*a
  const w=second?452:513
  shade(g,x+w*.44,y+60,w*.90,245,visible*(second?.87*(1-ease(1926,1968,f)):.87))
  // Four projected stars on the Inlay plate. The second group slips back
  // into the real 256-point ring (members 169,173,178,182) as it settles.
  const start=second?[[112,699],[228,789],[278,715],[344,697]]:
                     [[71,156],[250,19],[249,167],[359,58]]
  const finish=[[671,739],[653,709],[627,649],[618,616]]
  const points=start.map(([sx,sy],i)=>{
    const arrive=ease(c.start+2*i,c.start+19+2*i,f)
    const u=second?ease(1929+i*3,1986+i,f):ease(1864+i*2,1887,f)
    const bx=x+[1,54,118,194][i],by=y+(second?202:-63)+[6,-6,4,0][i]
    const [tx,ty]=second?finish[i]:[650+i*31,344-i*28]
    return [mix(mix(sx,bx,arrive),tx,u),
            mix(mix(sy,by,arrive),ty,u)-(second?-46:73)*sin(PI*u)]
  })
  T(g,f,c,{x,y,maxW:w,size:second?59:67,zhSize:38,split:second?4:3,
           stagger:1.4,track:(second?1.3:2.4)*(1-a),bend:second?5*a:0,adorn:false})
  const alpha=visible*(second?1-ease(1975,1989,f):1)
  stroke(g,points,cool,.66*alpha*ease(c.start+7,c.start+20,f)*(1-ease(second?1934:1861,second?1962:1876,f)))
  for(const [i,p] of points.entries())bead(g,p,i===3||second&&i===0?warm:cool,alpha,i===3?4.9:3.6)
}
// Lower-left point on the circumference, 20/96 of a turn from the seam.
// Same yaw, pitch and lens as the first part of PhaseEase/unroll.cjs.
function rim(t){
  const s=ease(238,316,t),p=ease(264,321,t)
  const angle=tau*(20/96-.5),x=292*sin(angle),y=-292*cos(angle)
  const a=x*cos(.44*s),d=x*sin(.44*s)
  const v=y*cos(.53*s)-d*sin(.53*s),z=y*sin(.53*s)+d*cos(.53*s)
  const roll=-.52*s,lens=1780-392*p
  const k=(1+.205*ease(228,289,t)+.103*p)*lens/(lens-z)
  return [1.2*(800+71*s+109*p+k*(a*cos(roll)-v*sin(roll))),
          1.2*(450+59*p+k*(v*cos(roll)+a*sin(roll)))]
}
function circle(g,f,c,T,second,visible){
  const t=f-1791
  if(!second){
    const sweep=ease(222,318,t),x=101-28*ease(233,267,t),y=628-24*sweep
    const lock=ease(223,245,t)*(1-ease(267,289,t))*visible
    const [px,py]=rim(t)
    const arc=Array.from({length:25},(_,j)=>{
      const u=1-j/24*lock
      return [mix(x+234,px,u),mix(y+62,py,u)+46*sin(PI*u)]
    })
    stroke(g,arc,cool,.69*lock);bead(g,[px,py],warm,lock,4.6)
    T(g,f,c,{x,y,maxW:320,size:69,zhSize:34,split:3,bend:6+3*sweep,
             rotation:-.018-.017*sweep,track:1.3*sweep,adorn:false})
    return
  }
  const unwind=ease(326,443,t),x=99+16*unwind,y=184-39*unwind-39*ease(399,433,t)
  const path=Array.from({length:45},(_,j)=>{
    const u=j/44
    return [x+u*mix(172,310,unwind),y-65+mix(18*cos(tau*u),9*sin(tau*u+1.5),unwind)]
  })
  const extent=Math.round(44*ease(315,342,t))
  if(extent){
    stroke(g,path.slice(0,1+extent),cool,.61*visible)
    bead(g,path[extent],warm,visible)
  }
  T(g,f,c,{x,y,maxW:493,size:57,zhSize:38,split:4,bend:12*(1-unwind),
           rotation:-.056*(1-unwind),stagger:1.5,adorn:false})
}
function sine(g,f,c,T,second,visible){
  const t=f-1791, phase=(run(t)-first)*tau/span
  const dt=samples.reduce((v,[at,step],i)=>i?mix(v,step,ease(at-17,at-5,t)):step,0)
  const crest=ease(604,649,t)
  const amp=(dt/samples[0][1])*(1-crest)
  const x=second?1140-240*crest:1060,y=109-23*crest-(second?13:0)*(ease(555,587,t)-crest)
  // A narrow portion of the same travelling wave. The tangent flattens
  // progressively with the three observation intervals in the main shot.
  const at=u=>[x+(u-.5)*352,y-55+8*amp*sin(phase+tau*(u-.5))]
  const path=Array.from({length:49},(_,j)=>at(j/48))
  stroke(g,path,cool,.56*visible*(1-crest),1.5)
  const a=at(.5),b=at(.5+dt)
  const predicted=[b[0],a[1]+8*amp*dt*tau*cos(phase)]
  stroke(g,[a,predicted,b],warm,.87*visible*(1-crest),1.9)
  bead(g,a,warm,visible*(1-crest));bead(g,b,cool,visible*(1-crest))
  T(g,f,c,{x,y,align:'center',size:second?57:64,zhSize:37,maxW:second?916:746,
           bend:-10*amp*sin(phase),rotation:.012*amp*cos(phase),stagger:1.25,adorn:false})
}
function limit(g,f,c,T,second,visible){
  const t=f-1791
  // Same successive neighbourhood widths as the projected parabola.
  const delta=.60-.40*ease(693,706,t)-.15*ease(747,761,t)-.04*ease(795,807,t)
  const lock=ease(829,865,t)
  // Lift the text as the switch enters. The two last marks line up with
  // the incoming wire at y=812 and disappear just before it reaches them.
  const join=ease(2637,2663,f)
  const x=second?1462-64*lock:92,y=second?737+19*lock-149*join:151
  const k=second?min(1,delta/.05):delta/.6
  const center=second?x:x+147,base=y+(second?205:-65)
  const gap=second?8+25*k+38*(1-lock):22+73*k
  const r=second?203:142
  if(!second)shade(g,x+193,y+66,414,234,.54*visible)
  const wire=visible*(second?1-ease(2657,2665,f):1)
  for(const sign of [-1,1]){
    const point=[center+gap*sign,base]
    const col=sign>0?cool:warm
    stroke(g,[[center+sign*r,base],point],col,.67*wire,1.9)
    bead(g,point,col,wire,4.3)
  }
  T(g,f,c,{x,y,align:second?'center':'left',maxW:second?682:314,
           size:second?66:52,zhSize:second?39:37,split:second?4:3,
           track:second?2.8*k+2.2*(1-lock):3.3*k,adorn:false,stagger:1.45})
}
module.exports=function math(g,f,c,T){
  const a=ease(c.start,c.start+9,f)*(1-ease(c.end-9,c.end,f))
  const index=Number(c.id.slice(1))-1
  const draw=[catalogue,circle,sine,limit][index>>1]
  if(draw)draw(g,f,c,T,!!(index&1),a)
}
