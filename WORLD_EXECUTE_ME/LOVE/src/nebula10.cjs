'use strict'
// Soft emission profiles shared by all three reels. Every detail is tied to
// the moving source. Noise is evaluated once at load time, never per frame.
const {createCanvas}=require('@napi-rs/canvas')
const {abs,cos,sin,floor,min,max,pow,exp,hypot,atan2,PI}=Math
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const N=480,side=2.45
let sec=0
function clock(frame){sec=frame/60}
function random(i){
 i=Math.imul(i^0x46ac31,0x1a926d)
 i=Math.imul(i^(i>>>16),0x7feb352d)
 return ((i^(i>>>15))>>>0)/4294967296
}
const lut=Float32Array.from({length:65536},(_,k)=>random(k))
function noise(x,y){
 const i=floor(x),j=floor(y)
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y)
 const a=(i+j*256)&65535
 return mix(mix(lut[a],lut[(a+1)&65535],x),mix(lut[(a+256)&65535],lut[(a+257)&65535],x),y)
}
function cloud(x,y){
 let f=0
 for(let j=0;j<5;j++){
    f+=(noise(x,y)-.5)*(.57/(1<<j))
    const u=1.61*x-1.34*y+23
    y=1.34*x+1.61*y+5;x=u
 }
 return f
}
const warm=[[126,15,61],[255,44,20],[255,93,42],[255,165,95],[255,233,183]]
const cold=[[39,12,125],[73,54,235],[118,106,255],[134,211,255],[229,240,255]]
function build(){
 const maps=Array.from({length:4},()=>{
    const c=createCanvas(N,N),g=c.getContext('2d')
    return {c,g,m:g.createImageData(N,N)}
 })
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=side*(2*(i+.5)/N-1),y=side*(2*(j+.5)/N-1)
    const r=hypot(x,y)
    if(r>2.39)continue
    const a=atan2(y,x),tw=1.73*exp(-r*1.05)+.33*cos(3*a+r)*r
    const u=(x*cos(tw)-y*sin(tw)),v=(x*sin(tw)+y*cos(tw))
    const dx=cloud(u*2.7+9.7,v*2.7+5.4)
    const dy=cloud(u*3.25-4.6,v*3.25+8.4)
    const f=cloud(3.7*u+4.4*dy,3.7*v-5.1*dx)
    const lump=cloud(1.9*u-2*f,2.1*v+3.4*dy)
    const dist=hypot(u*.86+dx*.38,v*1.19+dy*.74)
    const w=clamp((2.34-r)*1.36)
    const fog=exp(-1.45*dist*dist)*max(.03,1+dx*1.37+f*1.8+lump*2.37)
    const hot=exp(-4.9*r*r)
    const knots=exp(-abs(.04+dy-.62*f)*21)
    const web=w*exp(-.95*dist*dist)*(.25+knots*.91)*max(0,.65+f*3.2+dx*1.6)
    const pixel=4*(j*N+i)
    for(let n=0;n<4;n++){
      const pal=n%2?warm:cold
      const intensity=n<2?(.43*fog+.28*hot+.12*f):(.67+f*.82+lump*.70+web*.12)
      const color=clamp(intensity)*3.999,h=floor(color),rho=color-h
      const alpha=n<2?w*clamp(.80*fog+.84*hot+exp(-1.06*r*r)*.12):clamp(web*.77)
      const d=maps[n].m.data
      for(let k=0;k<3;k++)d[pixel+k]=mix(pal[h][k],pal[h+1][k],rho)
      d[pixel+3]=255*alpha
    }
 }
 for(const {g,m} of maps)g.putImageData(m,0,0)
 return maps.map(m=>m.c)
}
let maps
function mist(g,c,s,a,angle,aspect){
 g.save();g.rotate(angle);g.globalAlpha*=a
 g.drawImage(c,-s,-s*aspect,s*2,2*s*aspect);g.restore()
}
function haze(g,r,colors){
 const k=g.createRadialGradient(0,0,0,0,0,r)
 for(const [x,c] of colors)k.addColorStop(x,c)
 g.fillStyle=k;g.fillRect(-r,-r,r*2,r*2)
}
function ray(g,length,width,tone){
 const h=g.createLinearGradient(-length,0,length,0)
 h.addColorStop(0,tone+'00');h.addColorStop(.32,tone+'AA')
 h.addColorStop(.5,'#FFFFFF');h.addColorStop(.68,tone+'AA');h.addColorStop(1,tone+'00')
 g.fillStyle=h
 g.beginPath();g.moveTo(-length,0);g.quadraticCurveTo(-width,0,0,-width)
 g.quadraticCurveTo(width,0,length,0);g.quadraticCurveTo(width,0,0,width)
 g.quadraticCurveTo(-width,0,-length,0);g.fill()
}
function nova(g,x,y,r,hot=true){
 if(r<.11||g.globalAlpha<.002)return
 if(!maps)maps=build()
 const t=sec*(hot?1:-.8)+(hot?0:13),micro=clamp((65-r)/51)
 const beat=sin(6.79*t+.55*sin(1.91*t)),q=1+.046*beat
 const h=hot?1:0
 const back=hot?'#D31528':'#3822B7',gas=hot?'#FF4B22':'#776DFF',core=hot?'#FFE39F':'#CCEDFF'
 const size=r*(.87+.40*micro)
 g.save();g.translate(x,y);g.scale(size,size)
 haze(g,2.44,[[0,back+'EA'],[.24,back+'96'],[.51,gas+'2C'],[1,gas+'00']])
 mist(g,maps[h],side*q,.98,.63*t+.2*sin(3*t),.95+.06*sin(2.29*t))
 mist(g,maps[h+2],side*(1.18-.06*beat),.91,-.37*t,.84+.12*cos(1.4*t))
 mist(g,maps[h+2],side*.81,.91,1.2+.8*t,.95)
 haze(g,1.34,[[0,'#FFFFFF'],[.06,core+'E9'],[.19,gas+'CA'],[.44,back+'8D'],[1,back+'00']])
 const w=(.044+.155*micro)*q
 g.save();g.rotate((hot?-.2:.23)+.048*sin(1.4*t))
 ray(g,1.71+.22*beat,w*.61,core)
 g.rotate(PI*.5);ray(g,1.07+.18*beat,w*.53,core);g.restore()
 const flares=1+.068*sin(4.9*t)
 haze(g,(.32+.22*micro)*flares,[[0,'#FFFFFF'],[.12,'#FFFFFF'],[.40,core+'CD'],[.73,gas+'44'],[1,gas+'00']])
 haze(g,(.082+.12*micro)*flares,[[0,'#FFFFFF'],[.42,'#FFFFF9FA'],[1,core+'00']])
 // A few drifting condensations. They orbit as a group so the
 // silhouette stays legible even on the 540p mobile export.
 const base=g.globalAlpha
 for(let i=0;i<69;i++){
    const b=random(143+i),rad=.27+1.44*b*b
    const a=random(193+i)*PI*2+t*(.11+.22*(1-b))
    const s=(.005+.015*random(i+81)+.031*micro)*(.79+.21*sin(3*t+i))
    g.globalAlpha=base*(.57+.35*sin(i*17.1+2.16*t))*(1-.47*micro)
    g.fillStyle=i%3?core:'#FFFFFF'
    g.beginPath();g.arc(rad*cos(a),rad*sin(a)*.84,s,0,2*PI);g.fill()
 }
 g.restore()
}
module.exports={nova,clock}
