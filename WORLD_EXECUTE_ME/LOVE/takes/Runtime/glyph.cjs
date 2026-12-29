'use strict'
// Centred em-space glyphs. Cache a small and a full-size master so a row
// becomes specks in the distance but remains readable when passing close.
const {createCanvas}=require('@napi-rs/canvas')
const {family}=require('./type.cjs')
const cache=new Map()
function plate(char,color,em){
 const key=[char,color,em].join('|')
 if(cache.has(key))return cache.get(key)
 const c=createCanvas(Math.ceil(em*1.1),Math.ceil(em*1.46)),g=c.getContext('2d')
 g.font='bold '+em+'px "'+family+'"'
 g.textAlign='center';g.textBaseline='alphabetic'
 const m=g.measureText(char)
 g.fillStyle=color
 g.fillText(char,c.width/2,c.height/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
 if(cache.size>2600)cache.clear()
 cache.set(key,c);return c
}
function glyph(g,char,x,y,size,color='#FFF8EC',alpha=1,angle=0,sx=1){
 if(!char||char===' '||!(size>0&&alpha>.003)||Math.abs(sx)<.001)return
 const em=size<17?24:size<62?72:144
 const c=plate(char,color,em)
 const w=c.width*size/em,h=c.height*size/em
 const a=g.globalAlpha
 if(alpha<1)g.globalAlpha=a*alpha
 if(angle||sx!==1){
   g.save();g.translate(x,y)
   if(angle)g.rotate(angle)
   if(sx!==1)g.scale(sx,1)
   g.drawImage(c,-w*.5,-h*.5,w,h);g.restore()
 }else g.drawImage(c,x-w*.5,y-h*.5,w,h)
 if(alpha<1)g.globalAlpha=a
}
module.exports={glyph}
