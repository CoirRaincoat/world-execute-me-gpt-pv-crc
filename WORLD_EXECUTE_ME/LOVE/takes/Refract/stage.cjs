'use strict'
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const optical=require('../../src/optics9.cjs')
const {clock,fade,gate,S,E}=require('./paint.cjs')
const sky=require('./sky.cjs')
const {registration,scaffold,environment}=require('./memory.cjs')
const w=1920,H=1080
const plate=createCanvas(w,H),g=plate.getContext('2d')
let hall=null,cg=null
function frame(f){
 const e=environment(f)
 const strength=1-S(23,49,f)
 g.setTransform(1.2,0,0,1.2,0,0)
 g.lineJoin='round';g.lineCap='round'
 g.save()
 // The horizon rotates with the camera, while the witness stays at infinity.
 const roll=.034*gate(49,95,103,190,f)-.038*gate(172,241,267,349,f)+.015*gate(356,435,442,516,f)
 if(roll&&strength<=.0001){
   g.translate(800,e.h);g.rotate(roll);g.translate(-800,-e.h)
 }
 if(strength<1)sky.field(g,f,e)
 if(strength>.0001){
   if(!hall){hall=createCanvas(w,H);cg=hall.getContext('2d')}
   cg.setTransform(1.2,0,0,1.2,0,0)
   cg.lineJoin='round';cg.lineCap='butt'
   cg.save()
   require('./exit.cjs')(cg,f+886)
   cg.restore()
   fade(g,strength,()=>g.drawImage(hall,0,0,1600,900))
 }
 clock(2658+f)
 if(f>10)scaffold(g,f,e)
 if(f>=18&&f<247)require('./aubergine.cjs')(g,f,e)
 if(f>=211&&f<=461)require('./shield.cjs')(g,f,e)
 if(f>=443)sky.satellite(g,f,e)
 if(f<=632)fade(g,1-strength,()=>sky.observer(g,f,e))
 if(f>=416&&f<633)require('./shore.cjs')(g,f,e)
 if(f>=633)require('./witness.cjs').echo(g,f,e)
 if(f>=35)registration(g,f,e)
 if(f>=770)require('./witness.cjs').letter(g,f,e)
 g.restore()
 optical(g,plate)
 return plate
}
module.exports=frame
if(require.main===module){
 const [file,list,width='400',cols='3']=process.argv.slice(2)
 const cw=+width,ch=Math.round(cw*9/16),n=+cols,arr=list.split(',').map(Number)
 fs.mkdirSync('studies',{recursive:true})
 const sheet=createCanvas(n*cw,ch*Math.ceil(arr.length/n)),q=sheet.getContext('2d')
 for(const [i,f] of arr.entries()){
   let x=(i%n)*cw,y=Math.floor(i/n)*ch
   const pic=frame(f)
   q.imageSmoothingQuality='high';q.drawImage(pic,x,y,cw,ch)
   q.fillStyle='#100b22ed';q.fillRect(x,y,48,18)
   q.fillStyle='white';q.font='13px Consolas';q.fillText(f+'',x+3,y+14)
 }
 fs.writeFileSync('studies/'+file+'.jpg',sheet.toBuffer('image/jpeg',95))
}
