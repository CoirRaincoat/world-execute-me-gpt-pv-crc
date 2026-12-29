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

const {approach,relay}=require('./bridge.cjs')
const {S}=require('../Refract/paint.cjs')
const ready=n=>fs.existsSync(__dirname+'/'+n+'.cjs')
function frame(f){
 if(f<-113)return require('../Palm11/sequence.cjs')(f+941)
 g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin=g.lineCap='round';g.save()
 clock(6230+f)
 if(f<0){
   const head=require('./rise.cjs')
   if(f < -81 || !head.lead){
     const base=require('../Palm11/sequence.cjs')(f+941)
     g.drawImage(base,0,0,1600,900)
   } else {
     head.lead(g,f)
     optical(g,plate)
   }
   approach(g,f)
   if(ready("impetus"))require("./impetus.cjs")(g,f)
   g.restore()
   return plate
 }
 sky(g,f)
 const prism=ready("prism")?require('./prism.cjs'):null
 const scene=ready("cathedral")?require('./cathedral.cjs'):null
 const entry=ready("entry")?require('./entry.cjs'):null
 const invoke=require('./invoke.cjs')
 const pose=f>=665?invoke.rose(f):f>=390&&prism&&prism.rose?prism.rose(f):scene&&scene.pose?scene.pose(Math.min(390,f)):{x:800,y:430,r:70,roll:0}
 if(scene&&typeof scene==='function'){
   const power=S(0,51,f)*(.77+.23*S(193,237,f))
   exposure(power,(g,f)=>scene(g,f,pose),f)
 }
 if(f<390&&prism&&prism.dormant)fade(g,E(300,374,f),()=>prism.dormant(g,f,pose))
 if(f<82){rise(g,f);approach(g,f);if(ready("impetus"))require("./impetus.cjs")(g,f)}
 if(f>10&&f<247&&entry)exposure(gate(10,48,209,236,f),entry,f)
 if(f>=0&&f<54)require('./rise.cjs').pen?.(g,f)
 if(f>=210&&f<390)relay(g,f,pose)
 if(f>=390&&f<665&&prism){prism(g,f,false);require("./projection.cjs")(g,f)}
 if(f>=665&&prism)invoke(g,f)
 if(require.main!==module&&(!entry||!scene||!prism))throw Error('missing stage module')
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
