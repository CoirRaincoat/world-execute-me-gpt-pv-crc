'use strict'
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const optical=require('../../src/optics9.cjs')
const {clock,fade,gate,S,E}=require('../Refract/paint.cjs')
const atlas=require('../Genesis/atlas.cjs')
const plate=createCanvas(1920,1080),g=plate.getContext('2d')
const transfer=require('../Passdown/transfer.cjs')
function frame(f){
 const e=atlas.environment(f)
 g.setTransform(1.2,0,0,1.2,0,0)
 g.lineJoin='round';g.lineCap='round'
 g.save()
 if(f<0){
    require('./gallery.cjs')(g,886+f)
    g.restore()
    optical(g,plate)
    return plate
 }
 clock(2658+f)
 atlas.paper(g,f,e)
 const dolly=gate(123,183,192,255,f),close=gate(220,289,314,402,f)
 const drift=gate(400,444,488,543,f),sweep=gate(542,582,602,635,f)
 const roll=.037*gate(81,113,127,194,f)-.027*gate(170,237,270,385,f)+.027*gate(373,435,458,530,f)
 const scale=1+.16*dolly+.115*close+.084*drift+.085*sweep
 g.translate(800+92*dolly+41*close-17*drift+48*sweep,450-61*dolly+39*close-29*drift-34*sweep+20*gate(69,92,115,151,f))
 g.rotate(roll);g.scale(scale,scale);g.translate(-800,-450)
 atlas.rig(g,f,e)
 if(f<=96)require('../Still/unwind.cjs')(g,f,e,true)
 clock(2658+f)
 if(f>=61&&f<247)require('./egg.cjs')(g,f,e)
 if(f>=204&&f<=464)require('../Passdown/tomato.cjs')(g,f,e)
 atlas.witness(g,f,e)
 if(f>=416&&f<640)require('../Genesis/shore.cjs')(g,f,e)
 if(f>=640&&f<667)transfer.cat(g,f,e)
 if(f>=640)require('../Passdown/divinity.cjs')(g,f,e)
 if(f>58)require('../Passdown/register.cjs')(g,f,e)
 g.restore()
 optical(g,plate)
 return plate
}
module.exports=frame
if(require.main===module){
 const [file,list,width='400',cols='3']=process.argv.slice(2)
 const cw=+width,ch=Math.round(cw*9/16),n=+cols,arr=list.split(',').map(Number)
 fs.mkdirSync('studies',{recursive:true})
 const sheet=createCanvas(n*cw,ch*Math.ceil(arr.length/n)),q=sheet.getContext('2d')
 for(const [i,f] of arr.entries()){
   let x=(i%n)*cw,y=Math.floor(i/n)*ch
   const pic=frame(f)
   q.imageSmoothingQuality='high';q.drawImage(pic,x,y,cw,ch)
   q.fillStyle='#100b22ed';q.fillRect(x,y,48,18)
   q.fillStyle='white';q.font='13px Consolas';q.fillText(f+'',x+3,y+14)
 }
 fs.writeFileSync('studies/'+file+'.jpg',sheet.toBuffer('image/jpeg',95))
}
