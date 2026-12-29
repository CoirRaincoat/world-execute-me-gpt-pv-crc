'use strict'
const {Path2D}=require('@napi-rs/canvas')
const source=require('./cache/latin.json')
const memo=new Map()
const clamp=t=>Math.max(0,Math.min(1,t))
function S(a,b,f){const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
const face=o=>o.mono?'mono':o.italic?'italic':'roman'
function info(ch,o={}){
 const q=source[face(o)][ch]
 if(!q)throw Error('No local glyph: '+JSON.stringify(ch))
 return q
}
function glyph(ch,o={}){
 const k=face(o)+ch
 if(!memo.has(k))memo.set(k,new Path2D(info(ch,o).d))
 return memo.get(k)
}
function dots(ch,o={}){return info(ch,o).pts}
function haze(g,x,y,w,h,light=false,a=.52){
 if(a<=.001)return
 g.save();g.globalAlpha*=clamp(a);g.translate(x,y);g.scale(Math.max(1,w),Math.max(1,h))
 const q=g.createRadialGradient(0,0,0,0,0,1)
 const color=light?'#FBF8EF':'#100C27'
 q.addColorStop(0,color);q.addColorStop(.48,color+'E2');q.addColorStop(.76,color+'69');q.addColorStop(1,color+'00')
 g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
const adjust=a=>a==='left'?0:a==='right'?1:.5

function en(g,str,x,y,size,o={}){
 if(!str||size<=.01)return 0
 const arr=[...str],t=o.track||0
 const w=arr.reduce((s,ch)=>s+info(ch,o).w*size/1000,0)+(arr.length-1)*t
 const s=Math.min(1,(o.maxW??Infinity)/Math.max(.1,w))
 if(o.alpha<=.001 || s<=0)return w*s
 g.save()
 g.translate(x,y);g.rotate(o.angle||0);g.scale(s,s);g.translate(-w*adjust(o.align),0)
 g.globalAlpha*=clamp(o.alpha??1)
 if(o.haze)haze(g,w/2,0,w*.70+58,size*1.29+22,o.light,o.haze)
 const fill=o.color||(o.light?'#291A49':'#FFF9EF')
 g.lineJoin='round';g.lineCap='round'
 g.translate(0,size*.30)
 g.scale(size*.001,size*.001)
 for(const ch of arr){
   const q=info(ch,o)
   if(q.d){
     const p=glyph(ch,o)
     if(o.outline){
       g.strokeStyle=fill;g.lineWidth=(o.lineWidth||Math.max(1.7,size*.016))*1000/size
       g.stroke(p)
     }else{
       if(o.edge!==false){
         g.strokeStyle=o.light?'#FFF9F0B9':'#110E25AF'
         g.lineWidth=Math.max(2750/size,40)
         g.stroke(p)
       }
       g.fillStyle=fill;g.fill(p)
       const weight=o.weight??(o.italic?6:1.5)
       if(weight>0){g.strokeStyle=fill;g.lineWidth=weight;g.stroke(p)}
     }
   }
   g.translate(q.w+1000*t/size,0)
 }
 g.restore()
 return w*s
}
module.exports={en,haze,glyph,info,dots,S}
