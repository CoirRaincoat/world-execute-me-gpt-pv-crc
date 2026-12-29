'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {E,clamp}=require('../Rush/type.cjs')
const {sin,cos}=Math
const {geometry}=require('./receiver.cjs')
const data=require('../Learn/trace.json').inference
const text=data.tokens.slice(1).concat(data.guess)
const W='#FFF8E9'
const c=createCanvas(1600,304),ink=c.getContext('2d')
const font='italic 600 92px "Bodoni MT"'
const sizes=text.map(word=>{ink.font=font;return ink.measureText(word).width})
const pos=sizes.map((w,i)=>sizes.slice(0,i).reduce((a,b)=>a+b+22,0))
const css=(c,a)=>c+Math.round(255*clamp(a)).toString(16).padStart(2,'0')
module.exports=(g,f)=>{
 if(f<1211||f>=1482)return
 const q=geometry(f),e=(a,b)=>E(a,b,f)
 const keys=[1237,1264,1292,1375]
 const launch=e(1428,1472)
 const inkX=112+38*e(1215,1300)-38*e(1290,1350)
 const inkY=706+55*e(1220,1300)-12*e(1330,1372)-25*e(1396,1444)
 g.save()
 g.translate(800,450);g.rotate(q.bank*.72);g.translate(-800,-450)
 // Treat each visible phrase as a reflection placed on the sea.
 ink.resetTransform();ink.clearRect(0,0,c.width,c.height);ink.scale(1.6,1.6)
 ink.textBaseline='alphabetic';ink.font=font;ink.textAlign='left'
 for(let i=0;i<4;i++){
   const a=e(keys[i]-16,keys[i]+2)
   if(a<.001)continue
   const away=i===3?launch:e(1389+9*i,1435+8*i)
   const y=111+23*(1-a)-31*away
   const dx=pos[i]+16
   const density=a*(1-away)
   if(density<.001)continue
   ink.save();ink.globalAlpha=density
   ink.shadowBlur=16;ink.shadowColor=css(i===3?'#6120BD':'#21193D',density)
   ink.fillStyle=i===3?'#FFD0BB':W
   ink.fillText(text[i],dx,y)
   ink.restore()
 }
 // A moving insertion point appears as a thin light reflected in water.
 let cursor=16
 for(let i=0;i<4;i++)cursor+=(sizes[i]+22)*e(keys[i]-17,keys[i]+1)
 const blink=(.56+.44*cos((f-1290)*.17))*e(1210,1227)*(1-e(1387,1415))
 const x=inkX-16,y=inkY-110
 g.drawImage(c,x,y,1000,190)
 g.fillStyle=css('#FFD1A9',blink);g.fillRect(x+cursor-8,inkY-54,3.6,62)
 if(f<1385){
  const gA=e(1290,1307)*(1-e(1358,1375))
  g.fillStyle=css(W,.89*gA)
  g.fillRect(inkX+pos[3],inkY+5,sizes[3],3.4)
 }
 for(let i=0;i<15;i++){
   const j=i/15
   const a=3*sin(.087*f+1.4*i)+13*j*sin(i*17+f*.06)
   g.globalAlpha=.33*(1-j)**2
   g.drawImage(c,0,179-7*i,1600,5,x+a,inkY+13+i*2.57,1000,1.8)
 }
 g.restore()
}
