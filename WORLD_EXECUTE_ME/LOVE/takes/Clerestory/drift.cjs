'use strict'
// Rotate the room around the centre of the east glass. No texture or
// rendered plate is warped. The glass, floor, shadows and decoder see
// the same world-space camera, including on the handoff at n = 665.
const {gate,E,S,mix}=require('../Refract/paint.cjs')
const {sin,cos,min,max}=Math
function tilt(P,f){
 if(f<=504||f>=755)return P
 const arc=gate(504,553,553,626,f)
 const turn=gate(535,644,644,744,f)
 const bank=gate(532,596,596,708,f)
 const a=-.204*arc+.333*turn, b=-.116*bank+.041*turn
 const cr=cos(a),sr=sin(a),ct=cos(b),st=sin(b)
 const roll=.046*arc-.078*turn,cs=cos(roll),ss=sin(roll)
 const offsetX=121*arc-124*turn
 const offsetY=7*arc+24*turn-58*bank
 const push=77*arc-67*turn+89*bank
 const cam=(x,y,z=1280)=>{
    const dz=z-1280
    const u=x*cr+dz*sr,d=dz*cr-x*sr,v=y*ct-d*st
    return P(u*cs-v*ss+offsetX,v*cs+u*ss+offsetY,1280+y*st+d*ct+push)
 }
 cam.roll=(P.roll||0)+roll
 return cam
}
function floor(f,P){
  const angle=require('./sun.cjs').angle
  const t=angle?S(angle(531),angle(702),angle(f)):S(531,702,f)
  const z=1043+156*t
  const drift=-172+370*t
  return (x,y=0)=>P(drift+x*1.29+y*(.20+.71*t),546,z-y*(2.86-.25*t))
}
function readHead(f,side){
 const A=require('./sun.cjs').angle
 const t=f-6*side
 return A?S(A(583),A(628),A(t)):S(583,628,t)
}
function glyph(t,s){return s*mix(210,126,E(604,653,t))}
module.exports={tilt,floor,readHead,glyph}
