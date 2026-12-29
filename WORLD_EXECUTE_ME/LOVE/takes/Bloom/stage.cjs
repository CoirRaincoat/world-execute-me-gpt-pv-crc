'use strict'
const cv=require('@napi-rs/canvas'),D=require('./type.cjs')
const optics=require('../../src/optics9.cjs'),nebula=require('../../src/nebula10.cjs')
const fs=require('node:fs'),path=require('node:path')
function renderer(reel,raw=false){
 const base=require({a:'./abase.cjs',b:'../Runtime/bbase.cjs',c:'./chorus.cjs'}[reel])
 const offset='abc'.indexOf(reel)*886
 const extra=raw?()=>{}:require('./'+reel+'.cjs')
 const canvas=cv.createCanvas(1920,1080),g=canvas.getContext('2d')
 return f=>{
   g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   nebula.clock(offset+f)
   g.save()
   if(reel==='a'&&f<222)require('./points.cjs')(g,f)
   else if(reel==='b'&&f<37)require('./contact.cjs').hinge(g,f)
   else if(reel==='b'&&f>=863)require('./chorus.cjs')(g,f-886)
   else if(reel==='c'&&f>=463&&f<706)require('./wall.cjs')(g,f)
   else if(reel==='c'&&f>=706)require('./gallery.cjs')(g,f)
   else base(g,f)
   g.restore()
   g.save()
   if(!(reel==='c'&&f>=463&&f<706))extra(g,f,D)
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
