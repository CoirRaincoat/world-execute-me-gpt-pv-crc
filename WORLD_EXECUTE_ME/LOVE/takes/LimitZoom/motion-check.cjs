'use strict'
// Probe the same perspective projection as the renderer at the red point.
// Pick the geometric midpoint of two residuals. This value of x stays
// fixed in world space as its projection overtakes the point on the ruler.
const Module=require("node:module"), fs=require("fs")
function collect(dir){
 const fn=require.resolve(dir+'axis.cjs'),m=new Module(fn,module)
 m.filename=fn;m.paths=module.paths
 m._compile(fs.readFileSync(fn,'utf8').replace('const enter=e(663,687)','return {orange,Q,rem,M,roll,pitch,yaw,aspect,s,lens,p,curve}; const enter=e(663,687)'),fn)
 const variant=require(dir+'C.cjs'),g={save(){},fillRect(){}}
 let records=[]
 for(let f=742;f<872;f++){
 const {orange,Q,rem,M,roll,pitch,yaw,aspect,s,lens,p,curve}=m.exports(g,f,variant)
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const prev=records.at(-1)
 const q=diff=>p(-578*M*diff,0),point=diff=>curve(-M*diff)
 const diff=prev?prev.rem:rem
 const speed=dist(point(diff),orange),ticks=dist(q(diff),q(rem)),gap=dist(Q,orange)
 const vr=prev?dist(orange,prev.orange):0
 records.push({f,rem,M,orange,Q,q,point,s,speed,ticks,gap,vr,mag:prev?100*Math.log(M/prev.M):0,rate:100*Math.log(diff/rem)})
 }
 return records
}

function overview(dir){
 const rows=collect(dir)
 return rows.slice(1).map((v,i)=>{
    const prev=rows[i]
    const d=Math.sqrt(prev.rem*v.rem)
    const len=(o,r)=>Math.hypot(o.Q[0]-o.q(r)[0],o.Q[1]-o.q(r)[1])
    const cross=len(v,d)-len(v,v.rem)-len(prev,d)+len(prev,prev.rem)
    const growth=100*Math.log(len(v,d*.00001)/len(prev,d*.00001))
    return {...v,cross,growth}
 })
}

function results(dir){
 const rows=overview(dir).filter(v=>v.f>=770&&v.f<=854)
 const shown=rows.filter(v=>[780,792,810,828,840,846].includes(v.f))
 const crosses=[]
 for(let n=1;n<=10;n++)for(const j of [5,2,1]){
    const d=j*10**(-n)
    const i=rows.findIndex(v=>v.rem<=d)
    if(i<1)continue
    const v=rows[i],prev=rows[i-1]
    const frame=v.f-1+Math.log(prev.rem/d)/Math.log(prev.rem/v.rem)
    crosses.push({d,frame:+frame.toFixed(2),second:+(frame/60).toFixed(4)})
 }
 return {crossingSpeedRises:rows.every((v,i)=>i===0||v.cross>rows[i-1].cross),
   sample:shown.map(v=>({frame:v.f,second:v.f/60,tickPxPerFrame:+(v.cross*1.2).toFixed(1),
      gapPx:+(v.gap*1.2).toFixed(1),zoomPerFrame:+Math.exp(v.growth*.01).toFixed(4)})),
   marks:crosses}
}
const report={prior:results('../LimitRise/'),current:results('./')}
if(!report.current.crossingSpeedRises)throw Error('A graduation slowed down while crossing the projection')
fs.writeFileSync('motion.json',JSON.stringify(report,null,2)+'\n')
console.table(report.current.sample)
console.table(report.current.marks.filter(({d})=>Number.isInteger(Math.log10(d))))
