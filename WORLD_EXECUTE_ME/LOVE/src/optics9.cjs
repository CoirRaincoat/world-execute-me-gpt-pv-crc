// A common photographic pass for the ink, crystals and white enamel.
// Illumination follows rendered sub-pixels, never the camera clock.
'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {min,max,exp,pow}=Math
const SW=320,SH=180,N=SW*SH
const reduced=createCanvas(SW,SH),copy=reduced.getContext('2d')
const layer=createCanvas(SW,SH),light=layer.getContext('2d'),im=light.createImageData(SW,SH)
const glow=new Float32Array(N),hot=new Float32Array(N),tmp=new Float32Array(N)
const clean=new Float32Array(N),outer=new Float32Array(N)
const glass=createCanvas(1600,900),gl=glass.getContext('2d')
const vignette=gl.createRadialGradient(810,420,170,805,430,1010)
vignette.addColorStop(0,'#47347900');vignette.addColorStop(.51,'#46306208')
vignette.addColorStop(.85,'#24164219');vignette.addColorStop(1,'#0F0D3036')
gl.fillStyle=vignette;gl.fillRect(0,0,1600,900)
function spread(src,out,r){
 const den=1/(2*r+1)
 for(let y=0;y<SH;y++){
  const i=y*SW
  let s=src[i]*(r+1)
  for(let j=1;j<=r;j++)s+=src[i+j]
  for(let x=0;x<SW;x++){
    tmp[i+x]=s*den
    s+=src[i+min(SW-1,x+r+1)]-src[i+max(0,x-r)]
  }
 }
 for(let x=0;x<SW;x++){
  let s=tmp[x]*(r+1)
  for(let j=1;j<=r;j++)s+=tmp[j*SW+x]
  for(let y=0;y<SH;y++){
    out[y*SW+x]=s*den
    s+=tmp[min(SH-1,y+r+1)*SW+x]-tmp[max(0,y-r)*SW+x]
  }
 }
}
module.exports=function optics(g,surface){
 copy.drawImage(surface,0,0,SW,SH)
 const b=reduced.data(),p=im.data
 for(let i=0,j=0;i<N;i++,j+=4){
    const r=b[j],a=b[j+1],v=b[j+2]
    const lum=(r+2*a+v)*.25
    const h=max(0,(r-v-35)*.006)
    glow[i]=min(1,max(0,(lum-34)/141))+.16*max(0,(v-r)*.008)
    hot[i]=h;clean[i]=1-min(1,max(0,(lum-70)/174))
 }
 spread(glow,outer,10);spread(outer,outer,9)
 spread(glow,glow,2);spread(glow,glow,2)
 spread(hot,hot,4);spread(hot,hot,5)
 for(let i=0,j=0;i<N;i++,j+=4){
    const m=clean[i],d=glow[i]*m,h=hot[i],s=outer[i]*m
    p[j]=d*29+s*23+64*h
    p[j+1]=d*22+s*16+17*h
    p[j+2]=d*45+s*39+7*h
    p[j+3]=255
 }
 light.putImageData(im,0,0)
 g.save();g.setTransform(surface.width/1600,0,0,surface.height/900,0,0)
 g.globalCompositeOperation='screen';g.drawImage(layer,0,0,1600,900)
 g.globalCompositeOperation='source-over';g.drawImage(glass,0,0)
 g.restore()
}
