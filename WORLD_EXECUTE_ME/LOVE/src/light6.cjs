// Parametric point renderer. Fine subpixel kernels build the fibre cores.
// A second, sparse light field carries their soft penumbra. No frame noise.
const {createCanvas}=require('@napi-rs/canvas')
const {PI,sin,cos,floor,min,max}=Math
const {K,W,L,V,R,T,S,mix,clamp}=require('./space5.cjs')
const w=1920,h=1080,iw=w/12,ih=h/12
const canvas=createCanvas(w,h),ctx=canvas.getContext('2d'),buf=ctx.createImageData(w,h)
const rgb=new Uint32Array(buf.data.buffer),power=new Float32Array(w*h),bloom=new Float32Array(iw*ih)
function spectrum(colors){
 const lut=new Uint32Array(4096)
 for(let j=0;j<4096;j++){
   const intensity=j/512
   let k=1
   while(k<colors.length-1&&colors[k][0]<intensity)k++
   const a=colors[k-1],b=colors[k],t=clamp((intensity-a[0])/(b[0]-a[0]))
   lut[j]=0xff000000|(mix(a[3],b[3],t)<<16)|(mix(a[2],b[2],t)<<8)|mix(a[1],b[1],t)|0
 }
 return lut
}
const velvet=spectrum([[0,19,18,30],[.09,40,32,76],[.31,85,62,165],[.72,138,107,241],[1.52,197,179,255],[2.8,237,232,255],[5,255,252,247]])
const paper=spectrum([[0,250,247,239],[.11,230,223,249],[.3,197,179,249],[.74,137,104,225],[1.46,78,54,154],[2.7,40,30,86],[5.2,19,18,30]])
function reset(){power.fill(0);bloom.fill(0)}
function grain(x,y,r,v){
 x=x*1.2-.5;y=y*1.2-.5
 if(x<7||x>w-8||y<7||y>h-8||v<.001)return
 const radius=min(6.85,.45+1.2*r),inv=1/(radius*radius)
 const top=(y-radius+1)|0,last=(y+radius)|0,lo=(x-radius+1)|0,hi=(x+radius)|0
 for(let j=top;j<=last;j++){
   let c=1-(j-y)*(j-y)*inv
   for(let i=lo;i<=hi;i++){
     const q=c-(i-x)*(i-x)*inv
     if(q>0)power[i+w*j]+=q*q*v
   }
 }
}
function mist(x,y,r,v){
 x=x*.1-.5;y=y*.1-.5
 const a=r*.1,inv=1/(a*a)
 for(let j=max(0,Math.ceil(y-a)),end=min(ih-1,y+a);j<=end;j++){
   const c=1-(j-y)*(j-y)*inv
   for(let i=max(0,Math.ceil(x-a)),last=min(iw-1,x+a);i<=last;i++){
     const q=c-(i-x)*(i-x)*inv
     if(q>0)bloom[i+j*iw]+=q*q*v
   }
 }
}
function deposit(g,negative=false,level=1){
 const lut=negative?paper:velvet
 const gain=level*512, row=new Float32Array(iw+1)
 for(let y=0;y<h;y++){
    const t=max(0,(y+.5)/12-.5),j=floor(t),a=j*iw,b=min(ih-1,j+1)*iw
    for(let i=0;i<iw;i++)row[i]=mix(bloom[a+i],bloom[b+i],t-j)
    row[iw]=row[iw-1]
    for(let x=0,i=y*w;x<w;x++,i++){
       const z=max(0,(x+.5)/12-.5),k=z|0
       rgb[i]=lut[min(4095,((power[i]+mix(row[k],row[k+1],z-k))*gain)|0)]
    }
 }
 ctx.putImageData(buf,0,0)
 g.drawImage(canvas,0,0,1600,900)
}
// Reproducible samples in a unit square. Index i is a persistent particle ID.
function random(i){
 let x=Math.imul(1597334677,i+90563)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>15))>>>0)/4294967296
}
function glow(g,x,y,r,c,alpha){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,c+'ff');a.addColorStop(.27,c+'74');a.addColorStop(.62,c+'20');a.addColorStop(1,c+'00')
 g.save();g.globalAlpha*=alpha;g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function seed(g,x,y,r,c=R){
 const hot=c===R
 glow(g,x,y,r*3.7,hot?R:V,.53)
 const a=g.createRadialGradient(x-.28*r,y-.32*r,.03*r,x,y,r)
 a.addColorStop(0,hot?'#FFE0B0':'#AA97ED');a.addColorStop(.26,hot?'#FF9953':'#514084');a.addColorStop(.62,hot?R:'#26213C');a.addColorStop(1,hot?'#E53B19':K)
 g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=a;g.fill()
}
module.exports={reset,grain,mist,deposit,glow,seed,random}
