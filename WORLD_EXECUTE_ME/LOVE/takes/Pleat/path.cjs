'use strict'
const rig=require('../Glyph/rig.cjs')
const {S}=require('../Legato/draw.cjs')
// The two tallest columns bracket this arc. Rejoin the still route on
// the near side of the prism before it starts to separate the four scores.
module.exports=function track(n){
 const p=rig.signal(n)
 if(n<541||n>=570)return p
 const x=633*S(541,562,n)*(1-S(561,570,n))
 return [p[0]+x,p[1],p[2]]
}
