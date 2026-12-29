'use strict'
// Sparse chips and broken wavefronts are fixed in the same space as the word.
// No history buffer: shot workers can render any frame in isolation.
const {painter,S,E,clamp,seq,L,W,H}=require('./draw.cjs')
const {sin,cos,PI,hypot,min}=Math
let seed=1589
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const dust=[]
for(const [layer,n,xSpan,ySpan,z0,zSpan] of [
  [0,492,3000,3180,-1690,1150],
  [1,242,2110,2180,-492,474],
  [2,81,1640,1830,53,364]
]){
  for(let j=0;j<n;j++)dust.push({
    x:xSpan*(rand()-.5),y:-452+ySpan*(rand()-.5),z:z0+zSpan*rand(),
    layer,b:rand(),u:rand(),phase:rand()*2*PI,
    tint:rand()<.055?H:rand()<.5?'#A699FB':'#EBEAFF'
  })
}
// Horizontal offset, elevation, depth, signed radius, span, roll, brightness.
// Two lobes of the same propagating wave can be caught at different depths.
const edges=[
  [-12,-666,-41,  263, .81, .12,.75],
  [ 15,-681,118, -301, .67, .13,.54],
  [ 62,-460,-275,-497,1.13,-.08,.49],
  [-23,-296,-55,  434, .87,-.12,.73],
  [-36, -64,-162,-522, .98, .16,.82],
  [ 37, 177, 13,  578, .68,-.06,.54]
]
module.exports=function depth(g,f,camera){
  if(f<904||f>=1070)return
  const {project,focus}=camera,fall=clamp(camera.fall)
  const {alpha,ball,glow,shape,grad}=painter(g)
  const e=(a,b)=>E(a,b,f)
  const shutter=sin(PI*fall)**.83
  const op=S(904,915,f)*(1-e(945,989)*.81)*(1-e(1038,1070))
  if(op<.001)return
  const clear=(x,y)=>.09+.91*S(.61,1.32,hypot((x-focus[0])/320,(y-focus[1])/192))
  const visible=([x,y,k])=>k>0&&k<6&&x>-185&&x<1785&&y>-190&&y<1100
  alpha(op,()=>{
    // Near lights taper along the projected direction of gravity. The length
    // collapses before the field has settled so the last points can float.
    for(const p of dust){
      const {layer,u,b,phase,z,tint}=p
      const x=p.x+sin(.014*f+phase)*7,y=p.y+cos(.017*f+.6*phase)*10
      const q=project(x,y,z)
      if(!visible(q))continue
      const [X,Y,k]=q
      const fade=clear(X,Y)*(1-S(3,5,k))
      const light=fade*(.3+.65*b)*(.93+.07*sin(f*.09+phase))
      if(light<.03)continue
      const r=min(3.8,(.58+.58*u+.24*layer+.68*b**10)*(.62+.48*k))
      const l=shutter*(6+layer*11)*(1.1+u)
      if(l*k>1.4){
        const [a,b]=project(x,y+l,z)
        const streak=grad(X,Y,a,b,tint,tint+'78',tint+'00')
        shape([q,[a,b]],streak,min(3.3,r*1.31),light*.93)
      }
      if(b>.918&&layer>0)glow(q,11*r,tint,.42*light)
      ball(q,r,b>.91?W:tint,light*(.72+.13*layer))
    }
    const lit=(1-e(939,980))*(.45+.55*shutter)
    if(lit<.01)return
    for(const [x,y,z,r,span,lean,power] of edges){
      const bend=(t,dr=0)=>{
        const a=(t-.51)*span
        return project(x+(r+dr)*cos(a),y+(r+dr)*lean*sin(a)+12*sin(a*3),
                       z+(r+dr)*sin(a))
      }
      const center=bend(.51)
      if(!visible(center))continue
      const points=seq(29,t=>bend(t)),[x0,y0]=points[0],[x1,y1]=points[29]
      if(hypot(x1-x0,y1-y0)<5||points.some(q=>q[2]>6||q[2]<0))continue
      const margin=min(center[0],1600-center[0],center[1],900-center[1])
      const value=lit*power*clear(...center)*(1-S(2.9,5,center[2]))*S(-180,0,margin)
      const color=r<0?'#BB99FF':'#B6AAFF'
      const spec=grad(x0,y0,x1,y1,color+'00',color+'92',W,color+'87',color+'00')
      shape(points,spec,8,.081*value)
      shape(points,spec,1.54,.89*value)
      shape(seq(23,t=>bend(.08+.84*t,7)),spec,1.08,.36*value)
      for(let j=1;j<15;j++){
        const t=j/16
        ball(bend(t,-6),j%4?1.1:2.1,j===8?W:L,.72*value*sin(t*PI))
      }
      const mark=bend(.38+.21*fall)
      glow(mark,40,color,.47*value)
      ball(mark,2.1,W,value)
    }
  })
}
