'use strict'
// A parallax exposure of dust behind the catalogue. Its pin lights stay
// below the scale and luminance of the searchable, hollow coordinates.
const {createCanvas}=require('@napi-rs/canvas')
const {S}=require('../../src/space5.cjs')
const {sin,cos,floor,pow,min,max,PI}=Math
let seed=93249
const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const rand=new Float32Array(65536)
for(let i=0;i<rand.length;i++)rand[i]=rnd()
function noise(x,y){
 const i=floor(x),j=floor(y)
 let u=x-i,v=y-j
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 const a=(j&255)<<8,b=((j+1)&255)<<8,l=i&255,r=(i+1)&255
 return ((1-u)*rand[a+l]+u*rand[a+r])*(1-v)+((1-u)*rand[b+l]+u*rand[b+r])*v
}
function fold(x,y){
 let k=.50,h=0
 for(let j=0;j<6;j++){
   h+=noise(x,y)*k
   const a=1.6*x+1.51*y,b=-1.51*x+1.6*y
   x=a+9.33;y=b+7.57;k*=.52
 }
 return h
}
function gas(x,y){
 const v=1.30*(y+.27*x+.22*sin(4*x+.5))
 const a=fold(5*x-1.2*v,6*v),b=fold(3*x+74,4*y+17)
 const mist=fold(x*6+4*b,v*9+2.6*a)
 const edge=1-Math.abs(2*mist-1)
 const band=Math.exp(-6*(v+.61*b-.36)**2)
 const spiral=.29+.86*band+.17*sin(8*x+6*b)
 const factor=(.12+.92*Math.abs(x))*(.18+.82*spiral)
 const density=(max(0,.47*a+.53*mist-.22)**2.45*3.95+.064*edge)*factor
 return [density,.73*S(.08,.82,x)*band+.18*b]
}
let layers
function paint(){
 const w=1248,h=742,film=createCanvas(w,h),g=film.getContext('2d')
 const buf=g.createImageData(w,h),d=buf.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const [s,k]=gas((i-w*.5)/510,(j-h*.49)/450)
    const z=4*(j*w+i)
    d[z]=s*(93+79*k);d[z+1]=s*(67-5*k);d[z+2]=s*(188-95*k);d[z+3]=255
 }
 g.putImageData(buf,0,0)
 const clouds=[film]
 for(let t=0;t<2;t++){
    const layer=createCanvas(2380,1530),p=layer.getContext('2d')
    for(let i=0;i<(t===0?2580:890);i++){
       const x=rnd()*2380,y=rnd()*1530
       const [s,k]=gas((x-1190)/980,(y-745)/928)
       const power=rnd()**5,rad=.64+.38*t+power*(1.02+.6*t)
       const a=min(.93,(.20+.42*power+.51*s)*(.64+.36*rnd()))
       p.globalAlpha=a
       p.fillStyle=k>.36?'#FFCEBE':i%3?'#BBACFF':'#EEE9FE'
       p.beginPath();p.arc(x,y,rad,0,2*PI);p.fill()
       if(power>.83){
          const r=rad*5.8
          const tint=p.createRadialGradient(x,y,0,x,y,r)
          tint.addColorStop(0,k>.36?'#FF8C6288':'#AA93FFC2');tint.addColorStop(1,'#A999FF00')
          p.fillStyle=tint;p.fillRect(x-r,y-r,2*r,2*r)
          if(t===1&&i%7===0){
             p.fillStyle='#EFD9FFBA';p.fillRect(x-r*.55,y-.57,r*1.1,1.14);p.fillRect(x-.52,y-r*.9,1.04,r*1.8)
          }
       }
    }
    clouds.push(layer)
 }
 return clouds
}
module.exports=function dust(g,f){
 if(f>=217)return
 if(!layers)layers=paint()
 const a=1-S(144,217,f),s=S(0,74,f),v=S(64,178,f)
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
    const k=.83+.37*j
    g.save();g.translate(800+k*(139-97*s-181*v),450+k*(39-83*s+70*v))
    g.rotate(-.056+k*(.067*s-.117*v))
    g.scale(1+.14*(1-s),1+.14*(1-s))
    g.globalAlpha=a*[.76,.94,.88][j]
    g.drawImage(layers[j],-1190,-765,2380,1530)
    g.restore()
 }
 g.restore()
}
