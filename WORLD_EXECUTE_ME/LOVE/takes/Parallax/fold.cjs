'use strict'
// A travelling camera, one continuous folding object, two marked edge knots.
// The word has the same depth as the hinge. It is never painted on top at
// screen size. Positive Z is towards the eye, distances are in design units.
const {painter,rig,seq,between,E,S,mix,clamp,W,L,H,V,K,T}=require('./draw.cjs')
const {cos,sin,PI,sqrt,abs,max,min,exp,floor}=Math
const F=1260
function camera(f,X,Y,frame){
 const e=(a,b)=>E(a,b,frame),s=(a,b)=>S(a,b,frame)
 const push=e(867,903)
 const d=frame<=903?F-(F-420)*push:require('./timing.cjs').distance(frame)
 const z=F/d
 const fly=s(903,923),pose=s(925,1003),land=e(1028,1068)
 const offset=29*s(905,920)*(1-s(922,956))
 const cx=mix(X,817,push)-17*fly-22*sin(PI*pose)+16*sin(PI*s(1000,1055))-offset
 const cy=mix(Y,450+clamp((Y-410)/80)*11,push)
 const y=cy+push*(1-s(903,916))*(Y-438)*1.15+12*sin(PI*fly)-22*fly+29*pose
 const pan=.18*sin(PI*fly)+.056*fly-.137*pose+.18*sin(PI*s(995,1049))
 const pitch=-.29*sin(PI*fly)+.148*fly-.267*pose+.6*sin(PI*s(1000,1052))
 const bank=-.145*sin(PI*fly)-.047*fly+.094*pose+.19*sin(PI*s(994,1051))
 return {X,Y,cx:mix(cx,X,land),cy:mix(y,Y,land),d,z,pan:pan*(1-land),pitch:pitch*(1-land),bank:bank*(1-land),push,frame}
}
function draw(g,f,cam,rMoon,w,dots){
 const {alpha,shape,ball,glow}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const {cx,cy,d,z,pan,pitch,bank,frame}=cam
 const t=(frame-904)/28
 const spot=(v,r)=>exp(-(((frame-v)/r)**2))
 // Three sparse depths of calibration wires. The outside tracks pass the
 // lens first. As focus settles, the edge of the distant aperture is revealed.
 const mist=e(863,896)*(1-e(992,1037))
 alpha(mist*(1-.5*E(908,935,frame)),()=>{
   glow([cx,cy],930,'#573EA1',.29+.41*spot(909,9))
   for(let layer=0;layer<3;layer++){
     const depth=[-1890,-846,237][layer]
     const C=rig(cx,cy,z,pan+.06*(layer-1),pitch,bank,d)
     const start=(layer-1)*.23+t*.024
     const arc=(u,v=0)=>C((1650-191*layer+v)*cos(u),(1023-123*layer+v)*sin(u),depth)
     const b=.82+.1*layer
     for(let j=0;j<8;j++){
       const angle=start+T*j/8
       for(let k=0;k<2;k++)shape(seq(30,u=>arc(angle+u*.714,k*17)),k?L:W,1.25,(layer==2?.32:.2)*(k?.57:.9)*b)
       for(let m=0;m<12;m++){
         const u=angle+.0595*m
         const p=arc(u,17)
         shape([p,arc(u,m%3?25:48)],L,1.35,m%3?.23:.52)
         if(!m)ball(p,min(4,p[2]*4),H,.71)
       }
     }
   }
 })
 if(frame>=904)return require('./iris.cjs')(g,f,cam,rMoon,w,dots)
}
module.exports={camera,draw}
