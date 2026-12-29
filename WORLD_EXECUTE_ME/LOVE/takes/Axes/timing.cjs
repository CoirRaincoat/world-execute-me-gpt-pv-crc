'use strict'
// Real frame, phase in turns, instantaneous turns per frame.
// A measurement starts at the crest, and advances by exactly dt on arrival.
const span=1/1.49,first=.232
const samples=[[499,.181,27],[539,.132,15],[596,.092,14]]
const nodes=[
 [443,0,.00163],[456,.079,.014],[471,.518,.034],[485,.892,.013],
 [499,1,.0015],[510,1.037,.0062],[526,1+.181/span,.032],
 [534,1.844,.054],[539,2,.004],[544,2.037,.012],
 [554,2+.132/span,.023],[567,2.531,.023],[576,2.774,.030],
 [582,2.919,.013],[589,2.976,.005],[596,3,.0007],
 [602,3.009,.003],[610,3+.092/span,.034],
 [624,3.795,.032],[637,3.947,.0032],[655,3.969,.001],[663,4,.0016]
]
function run(f){
 if(f<=443)return first
 if(f>=663)return first+span*4
 const i=nodes.findIndex(row=>row[0]>f)
 const [f0,x0,v0]=nodes[i-1],[f1,x1,v1]=nodes[i]
 const d=f1-f0,t=(f-f0)/d
 const value=x0+(x1-x0)*t*t*(3-2*t)+d*t*(1-t)*((1-t)*v0-t*v1)
 return first+span*value
}
module.exports={run,samples,span,first,nodes}
