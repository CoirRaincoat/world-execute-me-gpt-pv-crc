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
const {fade,E,gate,glow,star}=require('../Refract/paint.cjs')
const {sky,rise}=require('./rise.cjs')
// Fade whole exposures, never the individual strokes of opaque geometry.
const layer=createCanvas(1920,1080),q=layer.getContext('2d')
function exposure(alpha,fn,f){
 if(alpha<=0)return
 if(alpha>=.99995){
   g.save();fn(g,f);g.restore()
 }else{
   q.resetTransform();q.clearRect(0,0,1920,1080)
   q.setTransform(1.2,0,0,1.2,0,0);q.lineJoin=q.lineCap='round'
   q.save();fn(q,f);q.restore()
   g.save();g.resetTransform();g.globalAlpha=alpha;g.drawImage(layer,0,0);g.restore()
 }
}
function towardLight(g,f){
 const stack=require('./stack.cjs')
 if(f>429){
   const [x,y]=require('./prism.cjs').origin(f)
   const [a,b]=stack.point(f)
   // Push the shaft through the same pupil that casts the first rays.
   const k=1+Math.max(0,Math.abs(x-a)/715)
   g.translate(x,y);g.scale(k,k);g.translate(-a,-b)
 }
 stack(g,f)
}
function frame(f){
 if(f<0)return require('../Palm11/sequence.cjs')(f+941)
 g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin=g.lineCap='round';g.save()
 clock(6230+f)
 sky(g,f)
 if(f<119)rise(g,f)
 if(f>48 && f<454)exposure(gate(48,81,428,454,f),towardLight,f)
 if(f>418 && f<709)exposure(gate(418,443,675,691,f),require('./prism.cjs'),f)
 if(f>672)require('./invoke.cjs')(g,f)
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
