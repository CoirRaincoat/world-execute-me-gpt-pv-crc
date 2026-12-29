'use strict'
// All times are in the refusal reel. Both drawings are rigid and have
// different source resolutions. Register the pendant before the turn.
const {sin,cos,log,exp,PI}=Math
const {S,E,mix,gate,seq,path,grad,star,fade,glow}=require('../Refract/paint.cjs')
const {lens,paper,portrait,crown,orbit,hot}=require('../ParallaxHand/base.cjs')
const {view}=require('../Counterpoint/refusal.cjs')
const {jewel}=require('../Counterpoint/seam.cjs')

function approach(f,at,A){
  const w=S(452,499,f)
  // The two hearts are 72 and 26 source pixels wide. A logarithmic
  // pull-out keeps the apparent magnification rate continuous.
  return {...at,
    x:mix(at.x,A.x,w), y:mix(at.y,A.y,w),
    z:exp(mix(log(at.z),log(A.s*26/72),w)),
    roll:mix(at.roll,A.a,w)
  }
}

function profile(g,f,P){
  const {x,y,z,roll}=P
  paper(g,f,P)
  orbit(g,x,y,z,roll,()=>{
    orbit(g,-34*P.arc,11*P.arc,1,0,()=>crown(g,f))
    g.imageSmoothingQuality='high'
    g.drawImage(portrait(),-1046,-436)
    const pulse=mix(hot(f,492,17),hot(f,482,14),E(452,471,f))
    glow(g,0,0,184,163,'#fc502c',.36*pulse)
    glow(g,0,0,75,4,'#ffffca',.86*pulse)
    fade(g,1-S(423,493,f),()=>jewel(g,0,0,35.6))
  })
}

// The ember descends off the point of the heart, then passes above the
// palm. Both the head and every trail sample join the exact rotating orbit.
function point(t,c,loop,at){
  const [u,v]=loop.point(loop.angle)
  const x=c.a+c.scale*(u*cos(c.roll)-v*sin(c.roll))
  const y=c.b+c.scale*(u*sin(c.roll)+v*cos(c.roll))
  if(t>=516)return [x,y]
  const p=approach(t,at,c.figure.A)
  const s=E(464,516,t)
  const dip=85*gate(463,481,481,497,t)
  const lift=64*gate(481,498,498,516,t)
  return [mix(p.x,x,s),mix(p.y,y,s)+dip-lift]
}
function sample(f){
  const {camera,ring}=require('./over.cjs')
  const at=lens(f,...view(f)(1304,0)),c=camera(f,at)
  return point(f,c,ring(f,c),at)
}
function ember(g,f,P){
  const [x,y]=sample(f)
  const settle=S(472,512,f)
  const r=mix(12*P.z,17,settle)
  const delay=mix(.74,.3,S(486,513,f))+.7*S(513,557,f)
  const tail=seq(14,j=>sample(f-(13-j)*delay))
  const stem=grad(g,...tail[0],x,y,'#fd711000','#ffb469','#f66034')
  path(g,tail,stem,mix(5.6,3.4,settle))
  glow(g,x,y,95,65,'#ff5628',.48)
  star(g,x,y,r,true)
}

// The thick portion of the foreground lock hides the cut. The exposed
// filaments move more slowly at the root than at their free ends.
function sweep(g,f,render){
  const t=S(466,535,f)
  const spine=2180-2920*t
  const knots=seq(53,i=>{
    const y=-70+20*i, v=(y-440)/520
    const bend=100*sin(PI*(v*1.13+t*.7-.05))-.49*(y-440)
    const w=169-49*v+15*cos(v*4+4*t)
    return [spine+bend,y,w]
  })
  const strand=(a,curve=0)=>knots.map(([x,y,w],i)=>[x+w*(a+curve*sin(i*PI/52+t*3)),y])
  const left=Math.min(...knots.map(k=>k[0]))
  const right=Math.max(...knots.map(k=>k[0]))
  if(right<=0)render()
  else if(left<1600){
    g.save()
    g.beginPath()
    g.moveTo(1800,-70)
    for(const k of strand(0))g.lineTo(...k)
    g.lineTo(1800,970)
    g.closePath()
    g.clip()
    render()
    g.restore()
  }
  const hair=(a,b,color,p=0,q=p)=>path(g,strand(a,p).concat(strand(b,q).reverse()),color)
  const ink=grad(g,spine,0,spine,900,'#26143c','#1b0e2d','#2e1940')
  const gloss=grad(g,spine+171,67,spine,750,'#402554','#623f7c','#32194f')
  const copper=grad(g,0,70,0,928,'#896286','#e9b98b','#9a7394')
  hair(-1,1,ink)
  hair(-.98,-.8,gloss,0,.18)
  hair(-.61,-.51,gloss,.29,.16)
  hair(-.37,.45,'#2b1640',.22,-.11)
  hair(.27,.46,gloss,-.14,-.18)
  hair(.77,.93,'#422557',.11,.04)
  // Individual tapered wisps separate at different distances from the lens.
  const wisp=(a,width,bow,paint)=>{
    const edge=knots.map(([x,y,w],i)=>[x+a*w+bow*sin(i*.08+2*t),y])
    const back=edge.map(([x,y],i)=>[x+width*sin(PI*i/52)**2,y])
    path(g,edge.concat(back.reverse()),paint)
    path(g,edge,copper,1.3)
  }
  wisp(-1.25,19,-94,'#28143e')
  wisp(-1.06,6,39,'#331d4b')
  wisp(1.18,17,86,'#39214d')
  path(g,strand(-1),copper,3)
  path(g,strand(-.91,.08),'#936a87',2)
  path(g,strand(.99),'#815476',1.7)
  const [x,y]=sample(f)
  const [edge]=strand(-1)[Math.round((y+70)/20)]
  const reflection=hot(x,edge,120)
  glow(g,edge,y,125,162,'#ff763d',.39*reflection)
}
// The centreline and its last loose wisp leave the frame at separate times.
// Point sampling, trail spacing and intensity already agree by the handoff.
const end=524
function transition(g,f,hx,hy,k,p,render){
  if(f>=end)return render()
  const P=approach(f,lens(f,hx,hy,k),p.figure.A)
  if(f<516)profile(g,f,P)
  if(f>=469)sweep(g,f,render)
  fade(g,S(455,475,f),()=>ember(g,f,P))
}
transition.handoff=f=>f<end?0:1
transition.point=point
module.exports=transition
