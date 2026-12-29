'use strict'
const D=require('../Bloom/type.cjs'),optics=require('../../src/optics9.cjs')
const {clock}=require('../../src/nebula10.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const sin=require('./sin.cjs')
function label(g,f){
  const e=(l,h)=>D.E(l,h,f)
  const a=e(443,465)*(1-e(601,620))
  if(a<.001)return
  const i=f<529?0:f<560?1:2
  const shows=[e(471,482)*(1-e(522,529)), e(529,534)*(1-e(554,560)), e(568,577)*(1-e(608,616))]
  D.code(g,'predict(t + dt);',82,97,{size:39,alpha:a,reveal:e(445,474),cursor:f<474})
  D.code(g,'dt = '+sin.samples[i][1].toFixed(3),82,146,{size:31,alpha:a*shows[i]})
}
module.exports=function renderer(){
 const old=require('../Bloom/stage.cjs')('a')
 const canvas=createCanvas(1920,1080),g=canvas.getContext('2d')
 return f=>{
   if(f<=443||f>=655)return old(f)
   g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   clock(f);g.save();sin(g,f);g.restore()
   g.save();label(g,f);g.restore()
   optics(g,canvas)
   return canvas
 }
}
