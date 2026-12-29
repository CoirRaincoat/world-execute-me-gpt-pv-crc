'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const cues=require('./cues.json')
const type=require('./type.cjs')
const canvas=createCanvas(1920,1080),g=canvas.getContext('2d')
const scenes={o:'opening',m:'math',h:'heart',c:'echo'}
function layer(f){
  g.resetTransform();g.clearRect(0,0,1920,1080)
  const c=cues.find(c=>f>=c.start&&f<c.end)
  if(c){
    g.save()
    require('./'+scenes[c.id[0]]+'.cjs')(g,f,c,type)
    g.restore()
  }
  return canvas
}
module.exports=layer
if(require.main===module)(async()=>{
  const [name,list,w='525',cols='3']=process.argv.slice(2)
  const fs=require('node:fs')
  const {loadImage}=require('@napi-rs/canvas')
  const frames=list.split(',').map(Number),width=+w,h=Math.round(width*9/16),nx=+cols
  const dest=createCanvas(nx*width,Math.ceil(frames.length/nx)*h),d=dest.getContext('2d')
  const pic=createCanvas(1920,1080),p=pic.getContext('2d')
  d.imageSmoothingQuality='high'
  for(const [i,f] of frames.entries()){
    const src=await loadImage('cache/bg'+f+'.jpg')
    p.fillStyle='#130f1f';p.fillRect(0,0,1920,1080)
    p.drawImage(src,0,0,1920,1080)
    p.drawImage(layer(f),0,0)
    const x=i%nx*width,y=Math.floor(i/nx)*h
    d.drawImage(pic,x,y,width,h)
    d.fillStyle='#100D1E';d.fillRect(x+2,y+2,42,17)
    d.fillStyle='#FFFFFF';d.font='13px Consolas';d.fillText(String(f),x+5,y+15)
  }
  fs.writeFileSync('studies/'+name+'.jpg',dest.toBuffer('image/jpeg',97))
})()
