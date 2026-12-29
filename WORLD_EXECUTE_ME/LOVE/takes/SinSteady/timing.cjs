'use strict'
// Phase is the integral of the travelling speed. A cubic speed ramp
// gives continuous velocity and acceleration through every junction.
const span=1/1.49,first=.232
const samples=[[499,.181,27],[541,.132,13],[596,.092,14]]
const nodes=[[443,0,0]]
function interval(target,shape){
 const [from,phase,rate]=nodes.at(-1)
 const marks=[[from,rate],...shape]
 // Solve for the plateau speed from the exact area under these ramps.
 let base=0,amount=0
 for(let j=1;j<marks.length;j++){
    const dt=(marks[j][0]-marks[j-1][0])/2
    for(const k of [j-1,j]){
       if(marks[k][1]===null)amount+=dt
       else base+=dt*marks[k][1]
    }
 }
 const speed=(target-phase-base)/amount
 if(!(speed>0))throw Error('non-monotone phase at '+from)
 for(const [frame,v] of shape){
    const velocity=v??speed
    const [f0,p0,v0]=nodes.at(-1)
    nodes.push([frame,p0+(v0+velocity)*(frame-f0)/2,velocity])
 }
}
interval(1,[[456,.016],[466,null],[476,null],[487,.012],[499,.0028]])
interval(1+.181/span,[[509,.0033],[517,null],[526,.034]])
interval(2,[[530,null],[535,null],[541,.011]])
// Carry momentum through the second observation. Both phase and speed
// rejoin the existing third approach at frame 574.
interval(2+.132/span,[[545,.0142],[550,null],[554,.0185]])
interval(3,[[563,null],[569,.027],[574,.026],[583,.014],[596,.0018]])
interval(3+.092/span,[[601,null],[610,.0265]])
interval(3.946,[[618,null],[623,null],[637,.0032]])
interval(3.969,[[645,null],[655,.0004]])
function run(f){
 if(f<=443)return first
 if(f>=655)return first+span*nodes.at(-1)[1]
 const i=nodes.findIndex(q=>q[0]>=f)
 const [f0,p,v0]=nodes[i-1],[f1,,v1]=nodes[i]
 const d=f-f0,u=d/(f1-f0)
 return first+span*(p+d*(v0+(v1-v0)*u*u*(1-u*.5)))
}
module.exports={run,samples,span,first,nodes}
