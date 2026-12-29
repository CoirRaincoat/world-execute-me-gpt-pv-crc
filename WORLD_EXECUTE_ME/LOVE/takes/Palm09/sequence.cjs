'use strict'
const fs=require('node:fs')
// Allow the pre-encode contact sheet command to use the same dependencies
// as the batch renderer, even outside the bundled Node environment.
const runtime=require('node:path').join(require('node:os').homedir(),'.cache','codex-runtimes',
 'codex-primary-runtime','dependencies','node','node_modules')
if (fs.existsSync(runtime) && !module.paths.includes(runtime)) {
 const path=require('node:path')
 const paths=(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)
 if (!paths.includes(runtime)) {
   process.env.NODE_PATH=paths.concat(runtime).join(path.delimiter)
   require('node:module').Module._initPaths()
 }
}
const {createCanvas}=require('@napi-rs/canvas')
const optical=require('../../src/optics9.cjs')
const {clock}=require('../Refract/paint.cjs')
const plate=createCanvas(1920,1080),g=plate.getContext('2d')
function frame(f){
 g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin=g.lineCap='round';g.save()
 clock(3544+1745+f)
 if(f<475||f>=864||process.argv[6]==='old')require('../Counterpoint/refusal.cjs')(g,f)
 else if(require.main===module&&process.argv[6]==='prior'){
   const [x,y,k]=require('../Counterpoint/refusal.cjs').view(f)(1304,0)
   require('../ParallaxHand/over.cjs')(g,f,x,y,k)
 }
 else{
   const [x,y,k]=require('../Counterpoint/refusal.cjs').view(f)(1304,0)
   require('./over.cjs')(g,f,x,y,k)
 }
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
   const pic=frame(f)
   q.imageSmoothingQuality='high';q.drawImage(pic,x,y,cw,ch)
   q.fillStyle='#100b22ed';q.fillRect(x,y+ch-18,48,18)
   q.fillStyle='white';q.font='13px Consolas';q.fillText(f+'',x+3,y+ch-4)
 }
 fs.writeFileSync('studies/'+file+'.jpg',sheet.toBuffer('image/jpeg',95))
}


