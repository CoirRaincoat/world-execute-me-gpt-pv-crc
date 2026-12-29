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
  const front=(f-937)*17.3
  for(let y=2;y<H-2;y++){
    const dy=y-cy, drape=1-ease((y-439)/227)
    const cheekY=(y-uy)**2/74**2, hornY=(y-ty)**2/106**2
    const tipY=(y-hy)**2/134**2, browY=(y-by)**2/61**2
    for(let x=2,i=(y*W+2)*4;x<W-2;x++,i+=4){
      const a=d[i+3]
      if(!a)continue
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
  for(let i=0;i<d.length;i+=4){
    if(d[i+3])d[i+3]=d[i]
    d[i]=24;d[i+1]=18;d[i+2]=46
  }
  const matteImage=createCanvas(W,H), glints=createCanvas(W,H)
  matteImage.getContext('2d').putImageData(pic,0,0)
  glints.getContext('2d').putImageData(rim,0,0)
  return {matteImage,glints}
}

function silhouette(g,f,{x,y,height,wind=0,light=1,roll=0,field}){
  if(height<=0||f<917)return
  const {matteImage,glints}=mask(f,wind,light)
  const k=height/local.height, mid=y+.6*height
  const project=(c,layer)=>{
    c.save()
    c.translate(x,mid);c.rotate(roll)
    c.translate(-k*local.x,y-mid-k*local.y);c.scale(k,k)
    c.drawImage(layer,0,0)
    c.restore()
  }
  if(field){
    // Clip the clean plate in screen coordinates: the stars never inherit
    // the silhouette's nod or roll, even during the long orbital movement.
    const plate=createCanvas(field.width,field.height)
    const c=plate.getContext('2d')
    c.scale(plate.width/1600,plate.height/900)
    project(c,matteImage)
    c.globalCompositeOperation='source-in'
    c.drawImage(field,0,0,1600,900)
    g.drawImage(plate,0,0,1600,900)
  }else project(g,matteImage)
  project(g,glints)
}
silhouette.pendant=(f,args)=>{
  const {x,y,height,roll=0}=args
  const [u,v]=pose(f,args).pendant, mid=y+.6*height
  return [x+cos(roll)*(u-x)-sin(roll)*(v-mid),mid+sin(roll)*(u-x)+cos(roll)*(v-mid)]
}
module.exports=silhouette
