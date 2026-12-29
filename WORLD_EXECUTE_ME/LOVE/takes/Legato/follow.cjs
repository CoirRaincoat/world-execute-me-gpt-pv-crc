'use strict'
// One lens for the word, moving type and the backlit opening. Optical
// centre travels across the word, over the descender and back out.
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
const {exposure}=require('./timing.cjs')
// Phase and optical position have separate clocks. Angles and focal
// distance belong to the camera. The letters and the silhouette stay put.
module.exports=function camera(n){
 const f=exposure(n), t=Math.max(0,n-904), k=keys=>curve(n,keys)
 const fall=.34*S(904,946,f)+.66*E(904,946,f)
 const exit=E(1051,1092,f)
 const y=-365*(1-fall)+5*sin((f-942)*.055)*S(929,953,f)
 const oldX=k([[904,802],[925,850,4.15],[951,971,1.65],[962,979],
   [1003,835,-1.91],[1037,802,-.25],[1074,800],[1152,800]])
 const oldY=28*t*exp(-t/3.9)+k([[904,450],[924,426],[941,492,4.65],[973,620,2.8],
   [996,657],[1037,624,-.92],[1097,592,-.35],[1109,582,-1.82],[1148,450]])
 const oldMag=k([[904,2.834,-.009],[927,2.072,-.0295],[951,1.622,-.0134],
   [977,1.342,-.0084],[1003,1.154,-.0063],[1049,.944,-.00355],
   [1103,.828,-.00126],[1152,.79,-.00021]])
 
 const oldYaw=k([[904,-1.24,.0013],[940,-1.01,.0111],[970,-.61,.0145],
    [1000,-.22,.0105],[1036,-.025,.0018],[1073,.003,.00022],[1152,.014]])
 const oldPitch=k([[904,-.056],[940,.057,.0011],[967,-.015,-.0054],
   [1008,-.221,-.002],[1053,-.24,.00034],[1112,-.222,.00007],[1152,-.235]])
 const oldRoll=k([[904,-.024],[937,-.083],[972,-.023,.0018],[1012,.013],[1065,0]])
 // Slide the focus across the face before backing away. Approach from
 // below, clear the return stroke, then look into the corpus beyond it.
 const base=E(977,1034,n)
 const join=(keys,old)=>mix(k(keys),old,base)
 const X=join([[904,802,.2],[921,1040,22],[942,1244],
     [964,1150,-7.2],[995,896,-5],[1036,802]],oldX)
 const Y=28*t*exp(-t/3.9)+join([[904,450],[923,383],[943,457,5.3],
     [968,558,3.1],[998,624,1.45],[1037,624]],oldY-28*t*exp(-t/3.9))
 const mag=join([[904,2.834],[921,4.365],[940,3.36,-.084],
     [963,1.995,-.037],[988,1.36,-.014],[1037,.98]],oldMag)
 const lens=mix(2140,1510,S(904,929,n)*(1-S(935,989,n)))
 const D=lens/mag
 const yaw=join([[904,0],[923,-.56,-.043],[942,-1.083],
    [963,-.85,.017],[990,-.34,.014],[1036,-.025]],oldYaw)
 const pitch=join([[904,0],[929,-.122],[961,.125],
    [990,-.134],[1010,-.21],[1037,-.24]],oldPitch)
 const roll=join([[904,-.024],[930,-.092],[965,-.028,.002],
    [1010,.013],[1037,.006]],oldRoll)
 const R=rig(X,Y,mag,yaw,pitch,roll,D)
 const project=(a,b,c=0)=>R(a,b-y,c)
 return {project,fall,focus:project(0,y,0),yaw,pitch,roll,D,y,exit,n}
}
module.exports.curve=curve
