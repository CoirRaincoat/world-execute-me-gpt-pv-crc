'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {phase}=require('../Phrase/timing.cjs')
const fs=require('fs')
const bank=require('./logic.cjs')
const beam=require('../Legato/beam.cjs')
const {time}=require('../Legato/cadence.cjs')
const {clock}=require('../../src/nebula10.cjs')
const optics=require('../../src/optics9.cjs')
const plate=createCanvas(1920,1080),g=plate.getContext('2d')
function frame(n){
 if(n<110||n>=320)throw new Error('Outside the board preview')
 const t=time(phase(n))
 clock(t)
 g.save()
 g.setTransform(1.2,0,0,1.2,0,0)
 g.lineJoin='round';g.lineCap='butt'
 beam(g,t,bank)
 g.restore()
 optics(g,plate)
 return plate
}
module.exports=frame
if(require.main===module){
 const [file,list,width='400',cols='3']=process.argv.slice(2)
 const w=+width,H=Math.round(w*9/16),n=+cols,arr=list.split(',').map(Number)
 const sheet=createCanvas(n*w,H*Math.ceil(arr.length/n)),q=sheet.getContext('2d')
 for(const [i,f] of arr.entries()){
  let x=(i%n)*w,y=Math.floor(i/n)*H
  const pic=frame(f)
  q.imageSmoothingQuality='high';q.drawImage(pic,x,y,w,H)
  q.fillStyle='#0E0C21D8';q.fillRect(x,y,42,18)
  q.fillStyle='white';q.font='13px Consolas';q.fillText(f+'',x+4,y+14)
 }
 fs.writeFileSync('studies/'+file+'.jpg',sheet.toBuffer('image/jpeg',95))
}
