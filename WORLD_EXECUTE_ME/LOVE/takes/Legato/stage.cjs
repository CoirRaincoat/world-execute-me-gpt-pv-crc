'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const optics=require('../../src/optics9.cjs')
const {clock}=require('../../src/nebula10.cjs')
const {E}=require('../Rush/type.cjs')
const fs=require('fs'), root=__dirname
process.chdir(root)
const cvs=createCanvas(1920,1080), b=createCanvas(1920,1080)
const g=cvs.getContext('2d'),h=b.getContext('2d')
function paint(c,name,f){
 c.save();c.setTransform(1.2,0,0,1.2,0,0);c.lineJoin='round';c.lineCap='butt'
 c.fillStyle='#13121E';c.fillRect(0,0,1600,900)
 if(name==='demo')require('../Rush/points.cjs')(c,f-1791)
 else if(name==='beam')require('./beam.cjs')(c,f)
 else if(name==='signal')require('./receiver.cjs')(c,f)
 else if(name==='prompt'&&f<477)require('./sample.cjs')(c,f)
 else if(name==='launch')require('./lookup.cjs')(c,f)
 else require('./'+name+'.cjs')(c,f)
 c.restore()
}
function frame(n){
 const f=n<810?require('./cadence.cjs').time(n):require('./timing.cjs').exposure(n)
 clock(f>=1090?f-1791:f)
 const cut=f<323?'beam':f<493?'prompt':f<750?'flight':f<1126?'chord':f<1579?'signal':f<1791?'launch':'demo'
 paint(g,cut,f)
 for (let [lo,hi,mode] of [[1098,1126,'signal'],[1570,1579,'launch']]){
  if(f>=lo&&f<hi){
   // Both representations of the orbit must use the same phase and tilt.
   paint(h,mode,mode==='signal'?require('./timing.cjs').phase(f):f)
   g.save();g.resetTransform();g.globalAlpha=E(lo,hi,f);g.drawImage(b,0,0);g.restore()
  }
 }
 if(f>=1155&&f<1655){
  g.save();g.setTransform(1.2,0,0,1.2,0,0);require('./answer.cjs')(g,f);g.restore()
 }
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
