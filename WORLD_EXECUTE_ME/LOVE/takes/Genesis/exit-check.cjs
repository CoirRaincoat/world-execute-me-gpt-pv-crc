'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const exit=require('./exit.cjs'),optics=require('../../src/optics9.cjs')
const fs=require('node:fs')
const [id='paper',frames='0,1,3,6,9,11,13,16,19,22,25,28,30,32,34,36,38,41,44,47,50,52,54,59',w='480',cols='3',mode='paper']=process.argv.slice(2)
const f=frames.split(',').map(Number),cw=Number(w),ch=Math.round(cw*9/16)
const plate=createCanvas(1920,1080),g=plate.getContext('2d')
const sheet=createCanvas(cw*cols,ch*Math.ceil(f.length/cols)),q=sheet.getContext('2d')
const frame=mode!=='stage'?function(k){
  g.setTransform(1.2,0,0,1.2,0,0)
  g.fillStyle='#fbf6ed';g.fillRect(0,0,1600,900)
  if(['atlas','B','AB'].includes(mode)){
    const atlas=require('./atlas.cjs'),e=atlas.environment(k)
    atlas.paper(g,k,e)
    atlas.rig(g,k,e)
  }
  if(mode==='B'||mode==='AB')require('./unwind.cjs')(g,k,{},mode==='AB')
  else exit(g,k,{})
  optics(g,plate)
  return plate
}:require('./stage.cjs')
for(let i=0;i<f.length;i++){
 const x=(i%cols)*cw,y=Math.floor(i/cols)*ch
 const start=Date.now()
 q.imageSmoothingQuality='high';q.drawImage(frame(f[i]),x,y,cw,ch)
 q.fillStyle='#15142c';q.fillRect(x,y,50,18)
 q.fillStyle='#fffcff';q.font='13px Consolas';q.fillText('F'+f[i],x+4,y+14)
 console.log(f[i],Date.now()-start)
}
fs.writeFileSync('exit-'+id+'.jpg',sheet.toBuffer('image/jpeg',94))

