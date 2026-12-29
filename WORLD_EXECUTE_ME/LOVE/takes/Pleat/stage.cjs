'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const optics=require('../../src/optics9.cjs')
const {clock}=require('../../src/nebula10.cjs')
const {E}=require('../Rush/type.cjs')
const fs=require('fs'), root=__dirname
process.chdir(root)
const cvs=createCanvas(1920,1080)
const g=cvs.getContext('2d')
const time=require('../Legato/cadence.cjs').time
const flight=require('./flight.cjs')
function frame(n){
 if(n<477||n>=572&&n<=637||n>711){
   try {return require('../Glyph/stage.cjs')(n)}
   finally {process.chdir(root)}
 }
 const f=time(n)
 clock(f)
 g.save()
 g.setTransform(1.2,0,0,1.2,0,0)
 g.lineJoin='round';g.lineCap='butt'
 g.fillStyle='#13121E';g.fillRect(0,0,1600,900)
 if(f<750)flight(g,f,n)
 else require('../Legato/chord.cjs')(g,f)
 g.restore()
 optics(g,cvs)
 return cvs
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
