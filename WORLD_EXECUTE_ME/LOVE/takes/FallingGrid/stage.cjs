'use strict'
const cv=require('@napi-rs/canvas'), D=require('../Rush/type.cjs')
const optics=require('../../src/optics9.cjs'), nebula=require('../../src/nebula10.cjs')
const fs=require('node:fs'), path=require('node:path')
const paint=require('./board.cjs'), base=require('../Runtime/bbase.cjs'), type=require('../Rush/b.cjs')

// Keep the two original drawing passes intact. Both the outgoing calendar
// and the heart start by laying down one sheet of paper. Decorate only that
// first fill on this take's private canvas, before the calendar or fibres.
function renderer(reel,raw=false){
 const canvas=cv.createCanvas(1920,1080),g=canvas.getContext('2d')
 const fill=g.fillRect.bind(g)
 let paper=null
 g.fillRect=function(x,y,w,h){
   fill(x,y,w,h)
   if(paper!==null && !x && !y && w===1600 && h===900){
     const frame=paper
     paper=null
     paint(g,frame)
   }
 }
 return globalFrame=>{
   const f=globalFrame-886
   g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   nebula.clock(globalFrame)
   paper=!raw&&f>=625&&f<758 ? f : null
   g.save();base(g,f);g.restore()
   if(paper!==null)throw Error('No paper fill at '+globalFrame)
   g.save();type(g,f,D);g.restore()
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
   q.fillStyle='#18102FD9';q.fillRect(x,y,43,18);q.fillStyle='white';q.font='13px Consolas'
   q.fillText(''+f,x+4,y+14)
 }
 fs.writeFileSync(path.join(__dirname,'studies',name+'.jpg'),sheet.toBuffer('image/jpeg',96))
}
