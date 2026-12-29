'use strict'
// Integrate a cubic ease-in and ease-out of the velocity. Speed and
// acceleration are continuous at the accent even for unequal shoulders.
function run(start,crest,end,f){
 if(f<=start)return 0
 if(f>=end)return 1
 const left=f<=crest,dt=left?crest-start:end-crest
 const u=(left?f-start:end-f)/dt
 const s=dt/(end-start)*u*u*u*(2-u)
 return left?s:1-s
}
module.exports=run
