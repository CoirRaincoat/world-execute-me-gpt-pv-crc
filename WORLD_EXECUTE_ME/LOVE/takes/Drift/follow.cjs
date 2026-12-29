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
 const fall=k([[904,0,.021],[915,.41,.053],[932,.986,.006],[938,1]])
 const exit=e(1051,1092)
 const float=sin((f-943)*.086)
 const y=-780*(1-fall)+(18*sin((f-933)*.135)*exp(-Math.max(f-934,0)/22)+9*float)*s(923,942)
 // The word falls through the sight line, then the crane overtakes it.
 const Y=k([[904,482,48],[909,654,14],[911,669],[922,497,-13],[930,446],[941,489,3.1],[955,475,-5],[966,420],[985,520,9.2],[1008,615,1],[1048,620],[1056,601,-5],[1086,450],[1098,450]])
 const X=k([[904,820,-1],[916,732,-8],[932,639],[944,776,23],[958,1063,10],[961,1079],[978,902,-16],[995,770],[1016,805,1],[1051,808],[1082,800]])
 const D=k([[904,755],[911,953,55],[922,1810,91],[935,2450],[945,2100,-77],[959,1456,-15],[962,1431],[975,1660,35],[993,2160,17],[1013,2260,3.3],[1050,2364,2],[1056,2342,-15],[1096,808]])
 const yaw=k([[904,0],[925,.456,.013],[930,.49],[946,-.065,-.055],[963,-.832,-.011],[966,-.845],[985,-.411,.03],[1008,.022,.004],[1049,.072,.0008],[1078,.419],[1098,.51]])
 const pitch=k([[904,0],[918,.243],[935,.072,-.019],[954,-.153,-.009],[965,-.179],[982,-.075],[1004,-.228,-.002],[1049,-.254],[1095,-.32]])
 const roll=k([[904,-.024],[921,.172],[939,.021,-.016],[956,-.176],[973,-.065,.012],[993,.062],[1011,.004,-.0005],[1047,-.005],[1086,.26]])
 const R=rig(X,Y+float*10*s(929,952)*(1-exit),2140/D,yaw,pitch,roll,D)
 const project=(a,b,c=0)=>R(a,b-y,c)
 return {project,fall,focus:project(0,y,0),yaw,pitch,roll,D,y,exit}
}
