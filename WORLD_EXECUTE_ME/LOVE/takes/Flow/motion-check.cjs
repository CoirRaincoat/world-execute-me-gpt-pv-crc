'use strict'
// Read the projected locations before drawing. Use the identical calculation
// for the approved audition and new camera, and measure in design pixels.
const fs=require('fs'),Module=require('node:module')
function capture(prefix){
 const fn=require.resolve(prefix+'axis.cjs'),m=new Module(fn,module)
 m.filename=fn;m.paths=module.paths
 m._compile(fs.readFileSync(fn,'utf8').replace('const enter=e(663,687)','return {orange,Q,rem,M,roll,pitch,yaw,aspect,s,lens}; const enter=e(663,687)'),fn)
 const variant=require(prefix+'C.cjs')
 const g={save(){},fillRect(){}}
 const series=[]
 for(let f=741;f<=870;f++){
    const q=m.exports(g,f,variant)
    const ang=(q.roll-Math.atan2(Math.sin(q.pitch)*Math.sin(q.yaw),Math.cos(q.yaw)))*180/Math.PI
    const prev=series.at(-1)
    const r=q.orange.slice(0,2),b=q.Q.slice(0,2)
    const v=prev?r.map((x,i)=>x-prev.r[i]):[0,0]
    series.push({f,r,b,v,ang,m:q.M,rm:q.rem,D:Math.hypot(...v),acc:prev?Math.hypot(v[0]-prev.v[0],v[1]-prev.v[1]):0,deg:prev?Math.abs(ang-prev.ang):0})
 }
 const report=(l,h,k)=>Math.max(...series.filter(a=>a.f>=l&&a.f<=h).map(a=>a[k]))
 return {angleMaxDegPerFrame:report(780,849,'deg'),entryMaxSpeed:report(756,792,'D'),entryMaxAcceleration:report(756,792,'acc'),rulerReversed:series.filter((v,i)=>i>0&&v.f>756&&v.f<857&&v.m<series[i-1].m).map(v=>v.f)}
}
const {run,samples}=require('./timing.cjs')
const stats={axesPreview:capture('../Axes/'),flow:capture('./'),interceptions:samples.map(([f,d,n])=>({frame:f+n,difference:Math.abs(run(f+n)-run(f)-d)}))}
console.log(stats)
fs.writeFileSync('motion-check.json',JSON.stringify(stats,null,2))
