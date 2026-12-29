'use strict'
// Frame, value, derivative in real frames. A shared tangent at every knot
// keeps the hand-off from the attack into the pose, then the exit, continuous.
function spline(keys) {
 return f=>{
   if(f<=keys[0][0])return keys[0][1]
   for(let i=1;i<keys.length;i++){
     const [b,y,n]=keys[i]
     if(f>b)continue
     const [a,x,m]=keys[i-1],h=b-a,t=(f-a)/h
     return x+(y-x)*t*t*(3-2*t)+h*t*(1-t)*(m*(1-t)-n*t)
   }
   return keys.at(-1)[1]
 }
}
// Preserve the collision and the last completed syllable. The page fan
// settles for two extra subdivisions, then rolls into the same lunar orbit.
const body=spline([[937,937,1],[946,941.1,.105],[988,945.2,.10],
 [1000,951.4,1.02],[1017,972,1.15],[1044,1004,1.24],[1072,1044,1.6],
 [1096,1086,1.7],[1118,1118,1]])
const phase=f=>f<=937||f>=1118?f:body(f)
// Physical camera distance is independent of the time spent holding the pose.
const distance=spline([[903,420,0],[905,576,143],[910,1515,177],
 [916,2162,52],[924,2312,8],[937,2373,5.65],[958,2516,8.4],
 [996,2908,11.8],[1029,3177,0],[1071,1260,0]])
module.exports={phase,distance}
