'use strict'
// Angles are in radians. The target is the counter of the o. The screen
// composition is independent of the depth of the word and of the dolly.
const {rig,E,S,mix,clamp}=require('./draw.cjs')
const {sin,exp}=Math
function curve(f,points){
 for(let i=1;i<points.length;i++){
    if(f>points[i][0])continue
    const [l,y,d=0]=points[i-1],[r,z,e=0]=points[i]
    const u=clamp((f-l)/(r-l))
    return mix(y,z,u*u*(3-2*u))+(r-l)*u*(1-u)*(d*(1-u)-e*u)
 }
 return points.at(-1)[1]
}
module.exports=function camera(f){
 const e=(l,r)=>E(l,r,f),s=(l,r)=>S(l,r,f),k=pts=>curve(f,pts)
 // The previous word is moving down at the catch. Absorb that velocity in
 // a small arc, then coast up and right before settling below the portrait.
 // "fall" is the shared progress of the transition out of the text plane.
 const t=Math.max(0,f-904)
 const fall=.34*s(904,946)+.66*e(904,946)
 const exit=e(1051,1092)
 const float=sin((f-942)*.055)
 const y=-365*(1-fall)+5*float*s(929,953)
 const carry=28*t*exp(-t/3.9)
 const Y=carry+k([[904,450],[932,414],[957,499,3.45],[985,576,1.7],
                  [1019,611,.34],[1049,616],[1094,450]])
 const X=802+75*s(904,940)-52*e(940,995)-25*e(972,1044)
 // Interpolate magnification rather than distance to ease the initial pull.
 const mag=k([[904,2.834,-.009],[925,2.24,-.035],[948,1.563,-.023],[976,1.154,-.0093],
                 [1008,.964,-.0022],[1052,.917,-.00064],[1098,.89]])
 const D=2140/mag
 // Maintain angular momentum through the pose. The foreground and the
 // distant rings move in opposite directions around the same counter.
 const u=clamp(t/194)
 const yaw=-.47+.81*(.47*u+.53*s(904,1098))
 const pitch=-.056-.179*s(904,1020)-.037*e(919,979)*(1-e(979,1036))
 const roll=-.024+.029*s(904,1043)
 const R=rig(X,Y+float*4*s(929,952)*(1-exit),mag,yaw,pitch,roll,D)
 const project=(a,b,c=0)=>R(a,b-y,c)
 return {project,fall,focus:project(0,y,0),yaw,pitch,roll,D,y,exit}
}
