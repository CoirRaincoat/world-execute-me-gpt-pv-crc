'use strict'
// The time curve only redistributes time over a whole phrase. Local motion
// (including the moving detector below) is not a sequence of camera stops.
function sample(keys,n){
  if(n<=keys[0][0])return keys[0][1]
  for(let j=1;j<keys.length;j++){
    const [r,b,v]=keys[j]
    if(n>r)continue
    const [l,a,u]=keys[j-1],h=r-l,t=(n-l)/h
    return a+(b-a)*t*t*(3-2*t)+t*(1-t)*h*(u*(1-t)-v*t)
  }
  return keys.at(-1)[1]
}
const rhythm=[
 [0,0,1],[19,19,1],[117,117,1],[220,220,1],
 [265,265,1],[296,297,.99],[323,323,1],[493,493,1],
 [566,568,1.064],[656,667.8,1.01],[736,742.1,.92],[810,810,1]
]
function time(n){
 return n<=0||n>=810?n:sample(rhythm,n)
}
module.exports={sample,time,rhythm}
