'use strict'
const D=require('../Bloom/type.cjs'),optics=require('../../src/optics9.cjs')
const {clock}=require('../../src/nebula10.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const sin=require('./bridge.cjs')
const {run,span}=require('../SinLinger/timing.cjs')
function label(g,f){
  const e=(l,h)=>D.E(l,h,f)
  const a=e(443,465)*(1-e(601,620))
  if(a<.001)return
  const i=f<529?0:f<560?1:2
  const shows=[e(471,482)*(1-e(522,529)), e(529,534)*(1-e(554,560)), e(568,577)*(1-e(608,616))]
  D.code(g,'predict(t + dt);',82,97,{size:39,alpha:a,reveal:e(445,474),cursor:f<474})
  D.code(g,'dt = '+sin.samples[i][1].toFixed(3),82,146,{size:31,alpha:a*shows[i]})
}
const cv=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path')
const unroll=require('./unroll.cjs')
const limit=require('../PhaseLink/limit.cjs')
function renderer(){
 const canvas=createCanvas(1920,1080),g=canvas.getContext('2d')
 const tmp=createCanvas(1920,1080),ctx=tmp.getContext('2d')
 ctx.setTransform(1.2,0,0,1.2,0,0)
 function sample(c,f){
   clock(f);c.save()
   if(f<443)unroll(c,f)
   else if(f<=622)sin(c,f)
   else limit(c,f)
   c.restore()
 }
 const middle=require('../SinLinger/rhythm.cjs')()
 return f=>{
   if(f>=473 && f<618)return middle(f)
   g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   sample(g,f)
   // Match the short shutter used for the high-speed sine turns.
   const rate=(run(f+.5)-run(f-.5))/span
   const amount=D.E(.029,.061,rate)
   if(amount>.001){
     g.save();g.resetTransform()
     let sum=1-.61*amount
     for(const u of [-2,2,-1,1]){
       const weight=(Math.abs(u)===1?.213:.092)*amount
       sample(ctx,f+u*.058)
       sum+=weight
       g.globalAlpha=weight/sum;g.drawImage(tmp,0,0)
     }
     g.restore();clock(f)
   }
   g.save();label(g,f);g.restore()
   optics(g,canvas)
   return canvas
 }
}
module.exports=renderer
if(require.main===module){
 const [reel,list,name='sheet',wid='448',cols='3',mode]=process.argv.slice(2),frames=list.split(',').map(Number)
 const w=Number(wid),h=Math.round(9*w/16),n=Number(cols)
 const sheet=cv.createCanvas(w*n,h*Math.ceil(frames.length/n)),q=sheet.getContext('2d')
 const frame=renderer(reel,mode==='raw')
 for(let j=0;j<frames.length;j++){
   const f=frames[j],x=j%n*w,y=Math.floor(j/n)*h
   q.drawImage(frame(f),x,y,w,h)
   q.fillStyle='#18102FD9';q.fillRect(x,y,40,18);q.fillStyle='white';q.font='13px Consolas'
   q.fillText(''+f,x+4,y+14)
 }
 fs.writeFileSync(path.join(__dirname,'studies',name+'.jpg'),sheet.toBuffer('image/jpeg',96))
}
