'use strict'
const {S}=require('../Legato/draw.cjs')

// The lighter half of <> carries the stored bit. Selection unfolds the
// two chevrons into the square brackets, freeing the centre for the value.
module.exports=function symbol(P,cam,u,y,high,on,active,f){
  const {shape,print}=P
  // The addressed word comes level with the scanning line before it reads.
  const z=16+(active?16*S(170,185,f):0)
  const p=(x,v)=>cam(u+x,y+v,z)
  const read=active?on:0
  const fold=S(0,.92,read)
  const quiet=1-.24*S(217,246,f)
  const ink=high?'#FFB486':'#C5BDFF'
  const cy=-17
  const scale=p(0,cy)[2]
  if(read>0){
    shape([p(-29,cy-20),p(29,cy-20),p(29,cy+20),p(-29,cy+20)],ink,0,.13*read)
  }
  for(const s of [-1,1]){
    const stored=high===(s===1)
    const point=(x,h)=>p(s*x,cy+h)
    const bracket=[point(16,-20),point(29,-20),point(29,20),point(16,20)]
    const tip=17+12*fold
    const x=4+12*fold,h=11+9*fold
    const angle=[point(x,-h),point(tip,0),point(x,h)]
    // The wash has no outside contour. The gap between the two tips
    // remains transparent and opens into the number as the row is read.
    const wash=[...bracket,angle[2],angle[1],angle[0]]
    shape(wash,'#AA97FF',0,(stored?.19:.086)*(1-fold))
    shape(bracket,'#B5A5FF',2.1*scale,(.49+.11*stored)*(1-read)*quiet)
    shape(angle,stored?'#D4C9FF':'#A18BF6',(stored?3.3:1.65)*scale,
      (stored?.76:.47)*(1-fold)*quiet)
    if(read>0)shape(bracket,ink,3*scale,.91*read)
  }
  if(read>0){
    print(p,0,cy,z,high?'1':'0',39,high?'#FFD6A6':'#E9E6FF',read,'JetBrains Mono','bold')
  }
}
