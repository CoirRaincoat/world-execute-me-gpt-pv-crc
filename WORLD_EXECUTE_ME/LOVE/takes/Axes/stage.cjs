'use strict'
const cv=require('@napi-rs/canvas')
const optics=require('../../src/optics9.cjs'),nebula=require('../../src/nebula10.cjs')
const fs=require('node:fs'),path=require('node:path')
function renderer(code){
 if(code==='S')return require('./rhythm.cjs')()
 if(!['A','B','C'].includes(code))throw Error('Choose A, B or C')
 const variant=require('./'+code+'.cjs'),draw=require('./axis.cjs')
 const canvas=cv.createCanvas(1920,1080),g=canvas.getContext('2d')
 const old={}
 return f=>{
   if(f<=756||f>=871){
     const reel=f>=886?'b':'a'
     old[reel]??=require('../Bloom/stage.cjs')(reel)
     return old[reel](f>=886?f-886:f)
   }
   g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   nebula.clock(f)
   g.save()
   draw(g,f,variant)
   g.restore()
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
   q.fillStyle='#18102FD9';q.fillRect(x,y,34,18);q.fillStyle='white';q.font='13px Consolas'
   q.fillText(''+f,x+4,y+14)
 }
 fs.writeFileSync(path.join(__dirname,'studies',name+'.jpg'),sheet.toBuffer('image/jpeg',96))
}
