'use strict'
// A planar texture parameterised by depth z and height y.
// Inverse-map in screen space. This keeps the tiny glyphs registered
// across a whole pane, including the parts that pass behind the camera.
const {createCanvas}=require('@napi-rs/canvas')
const {max,min,round,floor,abs}=Math
const raster=createCanvas(1920,1080),ctx=raster.getContext('2d')
const cache=new Map()
function pixels(index,level){
 const key=index*10+level
 if(!cache.has(key)){
   let src=require('./glass.cjs')(index)
   if(level){
     const cv=createCanvas(src.width>>level,src.height>>level),g=cv.getContext('2d')
     g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
     g.drawImage(src,0,0,cv.width,cv.height)
     src=cv
   }
   const img=src.getContext('2d').getImageData(0,0,src.width,src.height)
   cache.set(key,img)
 }
 return cache.get(key)
}
function panel(g,P,p){
 let {x,y=-292,z,index,alpha}=p
 const mul=1.2
 function sample(u,v){
   const point=P(x,y+(v-.5)*1100,z+(u-.5)*600)
   return [point[0]*mul,point[1]*mul,point[3],1100/point[2]]
 }
 const a=sample(0,0),b=sample(1,0),c=sample(0,1),d=sample(1,1)
 const q=[a,b,c,d]
 if(q.every(v=>v[2]<30))return
 const x0=max(0,floor(min(...q.map(v=>v[0])))),x1=min(1920,Math.ceil(max(...q.map(v=>v[0]))))
 const y0=max(0,floor(min(...q.map(v=>v[1])))),y1=min(1080,Math.ceil(max(...q.map(v=>v[1]))))
 if(x0>=x1||y0>=y1)return
 // Use only points in front of the lens to recover a homogeneous map.
 const p0=sample(.5,.5),pu=sample(.55,.5),pv=sample(.5,.55)
 const hom=p=>[p[0]*p[2],p[1]*p[2],p[2]]
 const A=hom(p0),U=hom(pu).map((x,i)=>(x-A[i])*20),V=hom(pv).map((x,i)=>(x-A[i])*20)
 const O=A.map((x,i)=>x-.5*(U[i]+V[i]))
 const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-a[1]*b[0]]
 const R=cross(V,O),S=cross(O,U),T=cross(U,V)
 const det=U[0]*R[0]+U[1]*R[1]+U[2]*R[2]
 if(abs(det)<.1)return
 const level=max(0,min(4,floor(Math.log2(max(1,p0[2]*.0011)))))
 const pic=pixels(index,level),w=pic.width,h=pic.height,src=pic.data
 const W=x1-x0,H=y1-y0
 const im=ctx.createImageData(W,H),buf=im.data
 let idx=0
 for(let j=y0;j<y1;j++){
   let u=R[0]*(x0+.5)+R[1]*(j+.5)+R[2],v=S[0]*(x0+.5)+S[1]*(j+.5)+S[2]
   let t=T[0]*(x0+.5)+T[1]*(j+.5)+T[2]
   for(let i=x0;i<x1;i++,idx+=4,u+=R[0],v+=S[0],t+=T[0]){
     const X=u/t,Y=v/t
     if(X<0||X>=1||Y<0||Y>=1||t*det<=0)continue
     const s=X*(w-1),r=Y*(h-1),m=s|0,n=r|0,k=(n*w+m)*4,l=k+w*4
     const dx=s-m,dy=r-n,i0=(1-dx)*(1-dy),i1=dx*(1-dy),i2=(1-dx)*dy,i3=dx*dy
     for(let t=0;t<4;t++)buf[idx+t]=src[k+t]*i0+src[k+4+t]*i1+src[l+t]*i2+src[l+4+t]*i3
   }
 }
 ctx.putImageData(im,x0,y0)
 g.save();g.resetTransform();g.globalAlpha*=alpha
 g.drawImage(raster,x0,y0,W,H,x0,y0,W,H);g.restore()
}
module.exports=panel
