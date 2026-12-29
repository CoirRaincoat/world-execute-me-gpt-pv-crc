'use strict'
// Cubic velocity ramp integrated in shot frames. The image has covered
// exactly a turn at release, with angular velocity continuous across 886.
function integral(l,h,x){
 if(x<=l)return 0
 if(x>=h)return x-(l+h)/2
 const u=(x-l)/(h-l)
 return (h-l)*u*u*u*(1-u*.5)
}
function roll(f){
 return Math.PI*2*(integral(824,845,f)-integral(878,920,f))/64.5
}
module.exports=roll
