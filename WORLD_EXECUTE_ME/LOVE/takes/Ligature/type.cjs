'use strict'
const {Path2D}=require('@napi-rs/canvas')
const source=require('./cache/glyphs.json')
const paths=new Map(),metrics=new Map()
const clamp=t=>Math.max(0,Math.min(1,t))
function S(a,b,f){const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
function glyph(ch){
 if(!source[ch])throw Error('Missing path for '+ch)
 if(!paths.has(ch))paths.set(ch,new Path2D(source[ch].d))
 return paths.get(ch)
}
function dots(ch){return source[ch].pts}
function haze(g,x,y,w,h,light=false,a=.52){
 if(a<=.001)return
 g.save();g.globalAlpha*=clamp(a);g.translate(x,y);g.scale(Math.max(1,w),Math.max(1,h))
 const q=g.createRadialGradient(0,0,0,0,0,1)
 const color=light?'#FBF8EF':'#100C27'
 q.addColorStop(0,color);q.addColorStop(.48,color+'E2');q.addColorStop(.76,color+'69');q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
const adjust=a=>a==='left'?0:a==='right'?1:.5
function zh(g,str,x,y,size,o={}){
 const arr=[...str],track=o.track??5
 const width=arr.length*size+Math.max(0,arr.length-1)*track
 if(!str||size<=.01||o.alpha<=.001)return width
 g.save();g.translate(x,y);g.rotate(o.angle||0);g.globalAlpha*=clamp(o.alpha??1)
 if(o.vertical)g.translate(0,-width*adjust(o.align));else g.translate(-width*adjust(o.align),0)
 const ink=o.color||(o.light?'#251943':'#FCF9EF')
 const edge=o.light?'#FFF9EE':'#100B25'
 if(o.haze){
   const a=width*.68+size*.49,b=size*1.19+18
   if(o.vertical)haze(g,0,width/2,b,a,o.light,o.haze)
   else haze(g,width/2,0,a,b,o.light,o.haze)
 }
 g.lineJoin='round';g.lineCap='round'
 for(const [i,ch] of arr.entries()){
   if(ch===' ')continue
   const pos=size*.5+i*(size+track),s=size/1000
   g.save();g.translate(o.vertical?0:pos,o.vertical?pos:0)
   if(!source[ch]){
     g.font=size+'px STZhongsong';g.textAlign='center';g.textBaseline='middle'
     g.fillStyle=ink;g.fillText(ch,0,0)
   }else{
     g.scale(s,s)
     const p=glyph(ch)
     if(!o.outline&&o.edge!==false){
       g.save();g.globalAlpha*=o.light?.64:.53;g.strokeStyle=edge;g.lineWidth=2.4/s;g.stroke(p);g.restore()
     }
     g.fillStyle=ink;g.strokeStyle=ink
     if(o.outline){g.lineWidth=(o.lineWidth||Math.max(1.6,size*.019))/s;g.stroke(p)}
     else {g.fill(p);g.lineWidth=o.weight??(size>=96?6:11);if(g.lineWidth>0)g.stroke(p)}
   }
   g.restore()
 }
 g.restore();return width
}
function metric(g,font,str){
 const k=font+'|'+str
 if(!metrics.has(k)){g.font=font;metrics.set(k,g.measureText(str).width)}
 return metrics.get(k)
}
function en(g,str,x,y,size,o={}){
 if(!str||size<=.01)return 0
 const font=o.italic?'italic '+size+'px Georgia':'bold '+size+'px Calibri'
 const arr=[...str],t=o.track||0
 g.save()
 const w=t?arr.reduce((s,a)=>s+metric(g,font,a),0)+(arr.length-1)*t:metric(g,font,str)
 const s=Math.min(1,(o.maxW??Infinity)/Math.max(.1,w))
 if(o.alpha<=.001){g.restore();return w*s}
 g.translate(x,y);g.rotate(o.angle||0);g.scale(s,s);g.translate(-w*adjust(o.align),0)
 g.globalAlpha*=clamp(o.alpha??1);g.font=font;g.textBaseline='alphabetic';g.textAlign='left'
 if(o.haze)haze(g,w/2,0,w*.70+58,size*1.29+22,o.light,o.haze)
 g.fillStyle=o.color||(o.light?'#291A49':'#FFF9EF')
 g.strokeStyle=o.light?'#FFF9F0B9':'#110E25AF';g.lineWidth=Math.max(2.7,size*.053);g.lineJoin='round'
 function fill(ch,pos){
   if(o.edge!==false)g.strokeText(ch,pos,size*.30)
   g.fillText(ch,pos,size*.30)
 }
 if(t){let a=0;for(const ch of arr){fill(ch,a);a+=t+metric(g,font,ch)}}else fill(str,0)
 g.restore()
 return w*s
}
module.exports={zh,en,haze,glyph,dots,S}
