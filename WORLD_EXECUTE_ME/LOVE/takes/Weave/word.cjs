'use strict'
// Extract the same local type outlines as the previous shot, and project
// their contours and bevels. The three glyphs keep the original kerning.
const {createCanvas,SvgExportFlag}=require('@napi-rs/canvas')
const {painter,seq,E,S,W,L,H,clamp,mix,T}=require('./draw.cjs')
const {cos,sin,PI,atan2,hypot,exp}=Math
function font(){
 const sheet=createCanvas(600,600,SvgExportFlag.ConvertTextToPaths)
 const ctx=sheet.getContext('2d')
 ctx.font='italic bold 160px "Bodoni MT"'
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.fillText('you',300,300)
 let glyphs=[[],[],[]],i=-1
 for(const section of sheet.getContent().toString().matchAll(/<path d="([^"]+)"/g)){
   for(const c of section[1].matchAll(/([MLZQ])([^MLZQ]*)/g)){
     if(c[1]==='M')i++
     const a=c[2].trim().split(/[ ,]+/).map((v,n)=>Number(v)-(n%2?322:296))
     glyphs[[0,1,1,2][i]].push([c[1],a])
   }
 }
 if(i!==3)throw Error('Bodoni MT BI unavailable')
 return glyphs
}
const glyphs=font()
module.exports=function word(g,f,camera){
 const {project,fall,y,focus:[cx,cy,k],yaw,exit}=camera
 const {shape,alpha,ball,glow,grad}=painter(g)
 const e=(l,r)=>E(l,r,f),s=(l,r)=>S(l,r,f)
 const a=sin(fall*PI),drift=s(918,949)*(1-exit)
 const rx=-.256*a+.038*sin(.052*(f-930))*drift+.056*(1-fall)
 const ry=-yaw*(1-.75*e(905,943))-.295*a
 const theta=-.046*a+.021*drift*sin(.052*f)
 const fade=1-e(1058,1073)
 const size=(1+.094*s(940,1000))*(1+.36*e(1055,1082))
 const lift=s(905,917)
 // Light converges through the counter and the letter carries it down.
 if(fade<=0)return
 alpha(fade,()=>{
   const mask=s(924,949)
   g.save()
   g.translate(cx,cy);g.scale(1,.58)
   glow([0,5],k*347,'#0C091F',mask*.93)
   glow([0,5],k*232,'#0F0B26',mask*.72)
   glow([0,0],k*288,'#8358EF',.44+.14*a)
   g.restore()
   const height=160*k
   const fill=grad(cx-.25*height,cy-.28*height,cx+.25*height,cy+.37*height,
     '#E2D9FF','#FFFDF5','#FFFDF6','#FFF8E7','#CAB8FF')
   for(const j of (yaw>0?[0,1,2]:[2,1,0])){
    const d=j-1
    const lag=sin(PI*S(904,932,f))**2
    function xyz(x,b,h){
      let u=(x*cos(theta)-b*sin(theta))*size
      let v=(b*cos(theta)+x*sin(theta))*size+(d*7-3*Math.abs(d))*lag
      const y1=v*cos(rx)-h*sin(rx),z=v*sin(rx)+h*cos(rx)
      return project(u*cos(ry)-z*sin(ry),y+y1,u*sin(ry)+z*cos(ry))
    }
    function face(h,c,stroke=0){
      g.beginPath()
      for(const [op,p] of glyphs[j]){
         if(op==='Z'){g.closePath();continue}
         const [x,b]=xyz(p[0],p[1],h)
         if(op==='M')g.moveTo(x,b)
         if(op==='L')g.lineTo(x,b)
         if(op==='Q'){
           const [u,v]=xyz(p[2],p[3],h)
           g.quadraticCurveTo(x,b,u,v)
         }
      }
      if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}
      else {g.fillStyle=c;g.fill()}
    }
    for(let m=9;m>0;m--)face(-m*1.21*lift,m===9?'#EBD9FF':m>4?'#653C9A':'#AE8EF1')
    g.save()
    g.shadowColor='#C195FF99';g.shadowBlur=11+11*a
    face(0,fill)
    g.restore()
    face(0,W,Math.min(2.2,1.1*k))
   }
   const v=1-e(904,941)
   glow([cx,cy],k*92,'#FFC182',v*.63)
   if(f<920){
     glow([cx,cy],k*111,'#FFD5A0',.6*(1-e(905,916)))
     ball([cx,cy],6,W,1-lift)
   }
 })
}
