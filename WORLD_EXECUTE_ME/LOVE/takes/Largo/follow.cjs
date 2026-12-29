'use strict'
// Angles are in radians. The target is the counter of the o. The screen
// composition is independent of the depth of the word and of the dolly.
const {rig,E,S,mix,clamp}=require('./draw.cjs')
const {sin,cos,PI,exp}=Math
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
 // The impulse belongs to the glyph. One continuous camera recession
 // spans the fall, the emergence of the portrait and the lunar hand-off.
 const fall=k([[904,0,.041],[915,.44,.036],[932,.91,.014],[946,1]])
 const exit=e(1051,1092)
 const float=sin((f-942)*.055)
 const y=-365*(1-fall)+5*float*s(929,953)
 const Y=k([[904,450,29],[915,619],[948,529],[985,576,1.7],[1019,611,.34],[1049,616],[1094,450]])
 const X=802+18*s(904,928)-20*s(904,1040)+33*e(904,953)*(1-e(953,1036))
 // Interpolate magnification rather than distance to ease the initial pull.
 const mag=k([[904,2.834,-.009],[925,2.24,-.035],[948,1.563,-.023],[976,1.154,-.0093],
                 [1008,.964,-.0022],[1052,.917,-.00064],[1098,.89]])
 const D=2140/mag
 const yaw=-.336+.369*s(904,1055)+.025*s(1040,1098)
 const pitch=-.056-.179*s(905,1039)
 const roll=-.024-.022*s(904,941)+.051*s(942,1043)
 const R=rig(X,Y+float*4*s(929,952)*(1-exit),mag,yaw,pitch,roll,D)
 const project=(a,b,c=0)=>R(a,b-y,c)
 return {project,fall,focus:project(0,y,0),yaw,pitch,roll,D,y,exit}
}
