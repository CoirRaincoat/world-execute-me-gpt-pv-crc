'use strict'
// Run with node studies/redact-check.cjs. Exercise the real scene's
// positioning and transparent cels, but skip final compositing and output.
const {createCanvas}=require('@napi-rs/canvas')
const {view}=require('../../Counterpoint/refusal.cjs')
const redact=require('../redact.cjs')
const draw=redact.erase
const target=createCanvas(8,8).getContext('2d')
const regions={},layers={}
function inspect(label,before,after,[u,v],radius,z,w,h,f) {
  const x=u*z,y=v*z,r=radius*z
  if(x-r>=w || x+r<0 || y-r>=h || y+r<0)return
  const record=regions[label]??={visible:0,changed:[]}
  record.visible++
  for(let row=Math.max(0,Math.ceil(y-r));row<Math.min(h,y+r);row++) {
    for(let col=Math.max(0,Math.ceil(x-r));col<Math.min(w,x+r);col++) {
      if((row-y)**2+(col-x)**2>r*r)continue
      const i=row*w+col
      if(before[i]!==after[i]) {
        record.changed.push(f)
        return
      }
    }
  }
}
function pixels(g) {
  const data=g.canvas.data()
  return new Uint32Array(data.buffer,data.byteOffset,data.length/4)
}
redact.erase=(g,f,kind,a)=>{
  const before=pixels(g).slice()
  draw(g,f,kind,a)
  const after=pixels(g)
  const {width:w,height:h}=g.canvas
  const profile=layers[kind]??={frames:0,peak:0}
  profile.frames++
  let count=0
  for(let i=0;i<before.length;i++)if((before[i]>>>24)-(after[i]>>>24)>64)count++
  if(count) {
    profile.first??=f
    profile.last=f
    profile.peak=Math.max(profile.peak,count)
  }
  const check=(name,centre,r)=>inspect(name,before,after,centre,r,w/1600,w,h,f)
  if(kind==='hand'){
    check('tip',a.tip,30)
    if(a.tips)a.tips.forEach((p,i)=>check(['thumb','digit2','digit3','digit4','pinky'][i],p,38))
  }else{
    const [x,y]=a.edge[0],[X,Y]=a.edge.at(-1)
    const s=Math.hypot(X-x,Y-y)/753
    check('jewel',a.jewel,37*s)
    if(a.logo)check('logo',a.logo,57*s)
  }
}
const over=require('../over.cjs')
for(let f=648;f<828;f++)over(target,f,...view(f)(1304,0))
console.log(JSON.stringify({layers,regions},null,2))
if(!layers.hand?.peak || !layers.hair?.peak || Object.values(regions).some(r=>r.changed.length))process.exitCode=1
