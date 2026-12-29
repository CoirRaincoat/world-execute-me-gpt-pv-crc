'use strict'
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const optical=require('../../src/optics9.cjs')
const {clock}=require('../Refract/paint.cjs')
const plate=createCanvas(1920,1080),g=plate.getContext('2d')
const parts=[['type',0],['resonance',859],['refusal',1745]]
function frame(f){
 const [file,start]=parts.filter(([_,start])=>start<=f).at(-1)
 g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin=g.lineCap='round';g.save()
 clock(3544+f)
 require('./'+file+'.cjs')(g,f-start)
 g.restore()
 optical(g,plate)
 return plate
}
module.exports=frame
if(require.main===module){
 const [file,list,width='400',cols='3',part='type']=process.argv.slice(2)
 const cw=+width,ch=Math.round(cw*9/16),n=+cols,arr=list.split(',').map(Number)
 fs.mkdirSync('studies',{recursive:true})
 const sheet=createCanvas(n*cw,ch*Math.ceil(arr.length/n)),q=sheet.getContext('2d')
 for(const [i,f] of arr.entries()){
   let x=(i%n)*cw,y=Math.floor(i/n)*ch
   const pic=frame(f+parts.find(([k])=>k===part)[1])
   q.imageSmoothingQuality='high';q.drawImage(pic,x,y,cw,ch)
   q.fillStyle='#100b22ed';q.fillRect(x,y+ch-18,48,18)
   q.fillStyle='white';q.font='13px Consolas';q.fillText(f+'',x+3,y+ch-4)
 }
 fs.writeFileSync('studies/'+file+'.jpg',sheet.toBuffer('image/jpeg',95))
}
