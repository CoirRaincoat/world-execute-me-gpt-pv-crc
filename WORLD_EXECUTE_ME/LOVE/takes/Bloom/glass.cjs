'use strict'
// Shade an unbounded plane in world units. The camera may pass through
// grazing incidence, where projecting a very large rectangle fails.
// Reconstruct the intersection of each visible ray with z=495 instead.
const {createCanvas}=require('@napi-rs/canvas')
const {abs,cos,sin,floor,round,hypot,max,min,sqrt}=Math
const W=1024,H=576,step=1600/W
const layer=createCanvas(W,H),ctx=layer.getContext('2d')
const buf=ctx.createImageData(W,H),pixels=new Uint32Array(buf.data.buffer)
const sat=t=>max(0,min(1,t))
function inverse(p,z){
 const o=p(0,0,z),a=p(128,0,z),b=p(0,128,z)
 const da=a[3]/o[3],db=b[3]/o[3]
 const ax=(a[0]-o[0])*da/128,ay=(a[1]-o[1])*da/128
 const bx=(b[0]-o[0])*db/128,by=(b[1]-o[1])*db/128
 const det=ax*by-ay*bx,du=(1-da)/128,dv=(1-db)/128
 if(abs(det)<1e-6)return null
 const u=by/det,v=-ay/det,U=-bx/det,V=ax/det
 return {o,u,v,U,V,w:du*u+dv*v,M:du*U+dv*V,cosine:abs(det)/(o[2]*o[2])}
}
function beam(g,p,z,color,width){
 const a=p(0,0,z),b=p(0,30,z),k=2850/hypot(b[0]-a[0],b[1]-a[1])
 const x=(b[0]-a[0])*k,y=(b[1]-a[1])*k
 g.strokeStyle=color;g.lineWidth=width;g.beginPath()
 g.moveTo(a[0]-x,a[1]-y);g.lineTo(a[0]+x,a[1]+y);g.stroke()
}
function glass(g,q,show,grid,sweep,pressure=0){
 if(show<=.0001)return
 const {p}=q
 const inv=inverse(p,495)
 g.save();g.globalAlpha*=sat(show)
 if(inv){
    const {o,u,v,U,V,w,M,cosine}=inv
    const base=1/sqrt(1+16*cosine*cosine)
    const foreshorten=sat(32*cosine),motion=grid*foreshorten
    const freq=1/97
    for(let j=0,i=0;j<H;j++){
       const dy=(j+.5)*step-o[1],dx=step*.5-o[0]
       let a=dx*u+dy*U,b=dx*v+dy*V,c=1+dx*w+dy*M
       for(let k=0;k<W;k++,i++,a+=u*step,b+=v*step,c+=w*step){
          if(c<.003){pixels[i]=0;continue}
          const r=1/c,x=a*r,y=b*r
          // Diffuse transmission falls off into the distance. This never
          // introduces a crop at a finite x or y on the glass.
          const air=1/(1+x*x/2210000+y*y/5220000)
          const center=1/(1+x*x/81000+y*y/424000)
          const xg=abs(x-97*round(x*freq))
          const yg=abs(y-97*round(y*freq))
          const ux=max(.25,(abs(u-w*x)+abs(U-M*x))*r*step)
          const uy=max(.25,(abs(v-w*y)+abs(V-M*y))*r*step)
          const fx=sat(1.13-xg/ux)/(1+ux*.058),fy=sat(1.13-yg/uy)/(1+uy*.058)
          const lines=motion*(max(fx,fy)+.51*min(fx,fy))
          const u0=x+y*.291-sweep
          const line1=1/(1+(u0/53)**2),line2=1/(1+((u0-53)/4.2)**2)
          const line3=1/(1+((u0+532)/21)**2)
          const sheen=(.53*line1+.66*line2+.36*line3)*foreshorten
          const cool=air*(.36+.45*base+.37*center+.20*pressure*center)
          const light=air*(lines*.37+sheen*.84)
          const z=sat(cool*(.12+.24*grid)+light*.59)
          const den=1/(z+.0001),am=light*.59*den
          const red=107+99*am,green=80+116*am,blue=191+58*am
          pixels[i]=((z*255+.5)<<24)|((blue|0)<<16)|((green|0)<<8)|(red|0)
       }
    }
    ctx.putImageData(buf,0,0)
    g.drawImage(layer,0,0,1600,900)
 }
 // The contact meridian and its reflection converge as the view rotates.
 // They continue beyond the viewport, with no trim, finite lip or corners.
 g.globalAlpha*=grid
 beam(g,p,501,'#7C67D6AF',3.55)
 beam(g,p,495,'#AE95FF65',10)
 beam(g,p,495,'#F5EEFFC7',2.05+1.25*pressure)
 g.restore()
}
module.exports=glass
module.exports.inverse=inverse
