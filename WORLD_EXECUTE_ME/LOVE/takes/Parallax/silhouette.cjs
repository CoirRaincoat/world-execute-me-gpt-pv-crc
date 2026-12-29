'use strict'
// Preserve the moon-sea shot's moving vector silhouette. Use its original
// alpha only. The star field stays fixed behind the moving negative space.
const { createCanvas } = require('@napi-rs/canvas')
const figure = require('./figure.cjs')
const { E } = require('./draw.cjs')
const { PI, sin, cos, min, max, abs, sqrt } = Math
const W = 796, H = 818
const sheet = createCanvas(W,H), ctx = sheet.getContext('2d')
const local = { x:320, y:16, height:756, light:1 }
const clamp = t => min(1,max(0,t))
const smooth = t => t*t*(3-2*t)
const ease = t => smooth(clamp(t))

// The two moonlight gradients behind figure.cjs would fill the empty spaces
// in her outline. Forward only the moving vector layer into the matte.
const matte = {
  save:()=>ctx.save(), restore:()=>ctx.restore(),
  scale:(...a)=>ctx.scale(...a), translate:(...a)=>ctx.translate(...a),
  rotate:a=>ctx.rotate(a), drawImage:(...a)=>ctx.drawImage(...a),
  createRadialGradient:(...a)=>ctx.createRadialGradient(...a), fillRect:()=>{}
}

function pose(f,{x,y,height,wind=0}){
  const t=(f-914)/31
  const nod=-.045-.078*E(929,970,f)+.065*E(979,1020,f)-.014*sin(1.24*t)
  const a=(t*1.66+.83+.82*wind)*PI/4
  const swing=.09*(sin(a)+.26*sin(2*a))
  const k=height/1260
  const c=cos(nod), s=sin(nod)
  function point(u,v){
    const X=u-972,Y=v-25-67*s
    return [x+k*(c*X-s*Y),y+k*(s*X+c*Y)]
  }
  const pendant=point(920+cos(swing)-158*sin(swing),398+sin(swing)+158*cos(swing))
  return { point, pendant }
}

// Sparse glints at the temple, cheek and tips. The gaps cut into the text
// carry the contour everywhere else. Never draw the interior of the figure.
function mask(f,wind,light){
  ctx.resetTransform()
  ctx.clearRect(0,0,W,H)
  figure(matte,f,{...local,wind})
  const pic=ctx.getImageData(0,0,W,H), d=pic.data
  const rim=ctx.createImageData(W,H), r=rim.data
  const {point,pendant:[cx,cy]}=pose(f,{...local,wind})
  const [ux,uy]=point(675,510), [tx,ty]=point(1035,30)
  const [hx,hy]=point(1310,630), [bx,by]=point(638,327)
  // Open at the cheek, where the first pair of text currents separates.
  // Delay the upper and lower rows so the profile emerges in the wake.
  const front=(f-922)*15.9
  for(let y=2;y<H-2;y++){
    const dy=y-cy, drape=1-ease((y-439)/227)
    const cheekY=(y-uy)**2/74**2, hornY=(y-ty)**2/106**2
    const tipY=(y-hy)**2/134**2, browY=(y-by)**2/61**2
    for(let x=2,i=(y*W+2)*4;x<W-2;x++,i+=4){
      const a=d[i+3]
      if(!a){d[i]=0;continue}
      const dx=x-cx
      const radius=.89*(x-ux)+abs(y-uy)*.31+.112*max(0,dy)+15*sin(.023*(y-uy))
      const coverage=ease((front+100-radius)/187)*drape
      // The unprocessed neighbour alpha is needed for all four directions.
      const edge=max(0,a-min(d[i-5],d[i+11],d[i+3-8*W],d[i+3+8*W]))
      d[i]=a*coverage
      if(!edge)continue
      const cheek=ease(1-cheekY-(x-ux)**2/60**2)
      const horn=ease(1-hornY-(x-tx)**2/65**2)
      const tip=ease(1-tipY-(x-hx)**2/150**2)
      const brow=ease(1-browY-(x-bx)**2/58**2)
      const intensity=.03+max(.30*cheek,.26*horn,.24*tip,.17*brow)
      r[i]=219;r[i+1]=211;r[i+2]=255
      r[i+3]=edge*intensity*coverage*(.78+.22*clamp(light))
    }
  }
  return [d,r]
}

// Rasterise the moving cutout on its actual oblique plane. In homogeneous
// screen coordinates a planar mapping is linear, so one inverse is enough
// for both the silhouette and the hint of glint on the cheek.
const image=createCanvas(1920,1080), pc=image.getContext('2d')
module.exports=function silhouette(g,f,{camera,plane,wind,light,field}){
 const [d,r]=mask(f,wind,light)
 function at(u,v){
   const [x,y,k,z]=plane((u-local.x)/local.height,(v-local.y)/local.height)
   const w=camera.D-z
   return [1.2*x*w,1.2*y*w,w]
 }
 const a=at(0,0),b=at(W,0),c=at(0,H),h=at(W,H)
 const du=b.map((x,i)=>(x-a[i])/W), dv=c.map((x,i)=>(x-a[i])/H)
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
 const ix=cross(dv,a),iy=cross(a,du),iv=cross(du,dv)
 const xs=[a,b,c,h].map(p=>p[0]/p[2]),ys=[a,b,c,h].map(p=>p[1]/p[2])
 const x0=max(0,Math.floor(min(...xs))),y0=max(0,Math.floor(min(...ys)))
 const w=min(1920,Math.ceil(max(...xs)))-x0,l=min(1080,Math.ceil(max(...ys)))-y0
 if(w<=0||l<=0)return
 const slice=field.getContext('2d').getImageData(x0,y0,w,l),out=slice.data
 for(let v=0;v<l;v++){
   const Y=v+y0+.5
   let q=ix[0]*(x0+.5)+ix[1]*Y+ix[2],b=iy[0]*(x0+.5)+iy[1]*Y+iy[2],m=iv[0]*(x0+.5)+iv[1]*Y+iv[2]
   for(let u=0,j=v*w*4;u<w;u++,j+=4,q+=ix[0],b+=iy[0],m+=iv[0]){
     const x=q/m-.5,y=b/m-.5
     if(x<0||x>=W-1||y<0||y>=H-1){out[j+3]=0;continue}
     const i=((x|0)+(y|0)*W)*4,dx=x-(x|0),dy=y-(y|0)
     const alpha=(1-dy)*((1-dx)*d[i]+dx*d[i+4])+dy*((1-dx)*d[i+4*W]+dx*d[i+4*W+4])
     const rim=r[i+3]/255
     if(rim>0){
       out[j]+=(219-out[j])*rim
       out[j+1]+=(211-out[j+1])*rim
       out[j+2]+=(255-out[j+2])*rim
     }
     out[j+3]=alpha
   }
 }
 pc.putImageData(slice,x0,y0)
 g.drawImage(image,x0,y0,w,l,x0/1.2,y0/1.2,w/1.2,l/1.2)
}
