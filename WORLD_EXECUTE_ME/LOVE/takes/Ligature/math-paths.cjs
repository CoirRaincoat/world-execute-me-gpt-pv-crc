'use strict'

// Geometry used by the type. Kept independent of the plate renderers, whose
// entry points also draw the camera bloom and clear the entire background.
const {sin,cos,PI,max,min,atan2}=Math, tau=2*PI
const {run,first,span,samples}=require('../SinLinger/timing.cjs')
const drift=require('../Bloom/motion.cjs')
const mix=(a,b,u)=>a+(b-a)*u
function E(a,b,t){
  const u=min(1,max(0,(t-a)/(b-a)))
  return u*u*u*(10+u*(6*u-15))
}
function lens(yaw,pitch,roll,zoom,x0,y0,F){
  const c=cos(yaw),s=sin(yaw),p=cos(pitch),q=sin(pitch),a=cos(roll),b=sin(roll)
  return (x,y,z=0)=>{
    const X=x*c-z*s,D=x*s+z*c,Y=y*p-D*q,Z=y*q+D*p
    const k=1.2*zoom*F/max(370,F-Z)
    return [1.2*x0+k*(X*a-Y*b),1.2*y0+k*(X*b+Y*a)]
  }
}

// Bloom/points.cjs. At index i the point has a definite final address in
// the 256-member ring. Four consecutive members eventually share one bead.
function catalogue(t){
  const e=(a,b)=>E(a,b,t),r=(a,b,c)=>drift(a,b,c,t)
  const yaw=-3.41+.59*r(0,27,55)+1.47*r(33,86,130)+1.35*r(111,151,199)
  const pitch=.043+.42*r(3,54,98)-.29*e(93,152)-.173*e(151,208)
  const roll=-.15+.33*e(0,74)-.38*e(77,155)+.2*e(143,210)
  const zoom=2.23-.95*r(0,22,53)-.56*r(29,55,95)+.28*r(113,165,197)
  const project=lens(yaw,pitch,roll,zoom,800-117*e(3,52)+205*e(52,106)-88*e(103,184),
    450+36*e(6,55)-49*e(48,102)+13*e(102,168),1480+300*e(114,203))
  const phase=.56*(1-e(127,194)),dock=e(168,204)
  const ring=i=>{
    const a=tau*mix(i,Math.round(i/4)*4,dock)/256+phase
    return project(292*sin(a),-292*cos(a))
  }
  // World coordinates of members 218, 208, 201 and 187 before launch.
  // These are the four stars just above and to the left of the glass.
  const loc=[[135.425,-61.908,-255.999],[267.445,-216.454,-71.748],
    [189.182,-230.118,-183.625],[98.620,-236.409,-233.934]]
  const origin=[273.5341,55.2214,-127.9793],focus=1-r(0,14,51)
  const star=i=>project(...loc[i].map((q,j)=>q-focus*origin[j]))
  return {ring,star}
}

// First 96 stations in PhaseEase/unroll.cjs, before the winding opens.
// The outer stroke of 圆 uses the same stations, seam and camera.
function orbit(t){
  const e=(a,b)=>E(a,b,t),s=e(238,316),p=e(264,321),wind=e(222,318)
  const project=lens(.44*s,.53*s,-.52*s,1+.205*e(228,289)+.103*p-.205*e(308,359),
    800+71*s+109*p,450+59*p,1780-392*p)
  return {wind,at:u=>project(292*sin(u*tau),-292*cos(u*tau))}
}

// Reconstruct the screen-space section of the plate at the position of
// each glyph. The tangent is the derivative of that projected section.
function sine(t){
  const e=(a,b)=>E(a,b,t),rise=e(443,467),release=e(622,655)
  const a=rise*(1-release),point=run(t)
  const yaw=-.61*e(443,474)+.73*e(468,504)+.431*e(495,526)-.301*e(520,555)-.809*e(547,578)+.37*e(579,602)+.189*release
  const roll=-.115*e(443,479)+.245*e(467,497)-.305*e(500,525)+.24*e(517,545)-.286*e(536,573)+.291*e(572,606)-.07*release
  const pitch=.224*rise-.57*e(477,526)+.695*e(524,568)-.195*e(572,598)-.154*release
  const track=e(468,597)*(1-e(612,654))
  const long=e(447,471)*(1-e(475,497)),quick=e(503,526)*(1-e(526,548))
  const pull=e(551,567)*(1-e(574,591)),cast=e(595,616)*(1-e(613,643))
  const effort=e(569,596)*(1-e(598,621))
  const ox=800+93*e(534,551)*(1-e(552,566))-tau*292*.268*(1-e(443,616))
    +177*long+123*quick+137*pull-102*effort+88*cast
  const oy=450+11*a-43*long+30*quick-28*pull-21*effort-24*cast
  const zoom=1+.244*track+.08*(long+quick+pull+cast)+.141*effort-.248*e(507,530)*(1-e(532,555))-.11*cast
  const height=u=>183*a*sin((u-first)*tau/span-1.32),window=4.7+3.4*quick+1.65*cast
  let h=0,w=0
  for(let j=-12;j<=12;j++){
    const u=j/12,q=(1-u*u)**2
    h+=q*height(run(t+window*u));w+=q
  }
  const lift=mix((h/w-height(point))*.9*zoom,-7+9*e(526,540),e(516,526)*(1-e(541,550)))
  const project=lens(yaw,pitch,roll,zoom,ox-sin(roll)*lift,oy+cos(roll)*lift,1850-220*track)
  const at=u=>project(tau*292*(u-point),height(u))
  function on(x){
    let lo=point-1.15,hi=point+1.8
    for(let i=0;i<19;i++){
      const mid=(lo+hi)/2
      if(at(mid)[0]<x)lo=mid
      else hi=mid
    }
    return at((lo+hi)/2)[1]
  }
  function tangent(j){
    const [hit,dt]=samples[j]
    const u=j===1?run(hit):mix(point,run(hit),e(hit-7,hit))
    const p=at(u),q=at(u+.00001)
    const angle=atan2(q[1]-p[1],q[0]-p[0])
    const tip=project(tau*292*(u+dt-point),height(u)+dt*(height(u+.0001)-height(u-.0001))/.0002)
    return {p,tip,angle}
  }
  return {on,tangent,at,point}
}
module.exports={E,mix,catalogue,orbit,sine}
