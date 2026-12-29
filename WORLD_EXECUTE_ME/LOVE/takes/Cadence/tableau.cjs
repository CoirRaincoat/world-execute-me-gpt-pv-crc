'use strict'
// The query breaks out of the typeset sentence and opens up a space
// in the corpus. The empty part is the first glimpse of the observer.
const sky=require('@napi-rs/canvas').createCanvas(1920,1080)
const {painter,seq,between,clamp,E,S,mix,W,L,H,T}=require('./draw.cjs')
const {sin,cos,PI,hypot,max,min,exp}=Math
const follow=require('./follow.cjs'),circlet=require('./circlet.cjs')
// Sampled entry and exit tangents of the two independent projections.
// Staying outside the disc keeps the light visible while the orbit tips.
function handoff(point,f){
 if(f<=1075)return point
 const t=clamp((f-1075)/23)
 let p=[[415.31,318.93],[443.8,317.2],[421,349],[414,412],[505,552],[449.975,691.64]]
 while(p.length>1)p=p.slice(1).map((q,i)=>between(p[i],q,t))
 return p[0]
}
module.exports=function tableau(g,f,t,w){
 const paint=painter(g),{star,glow,mark,alpha,shape,grad,ball}=paint
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f),bell=(p,r)=>exp(-(((f-p)/r)**2))
 const at=t=>follow(require('./timing.cjs').frameAt(t))
 const camera=at(f)
 const {project,focus:[cx,cy,k],fall,exit,yaw}=camera
 const field=e(904,919)*(1-e(1070,1096))
 const lift=e(925,960),pose=e(964,1006)
 alpha(field,()=>{
   const source=project(0,-251,-209)
   glow([cx,cy],866,'#7154DD',.21-.15*lift)
   glow(source,834,'#5D399F',.28-.14*lift)
   glow(source,482,'#9471EC',.076*pose)
   // The distant circles stay stationary in world space as the lens turns.
   for(let i=0;i<3;i++){
     const r=823+i*275
     const at=(a,v=0)=>project((r+v)*cos(a),-207+.65*(r+v)*sin(a),-409-365*i+149*sin(a))
     const fade=e(925+i*5,962+i*6)*(1-e(1056,1084))
     for(let j=0;j<12;j++){
       const a=.027*i+T*j/12+.00098*(f-923)
       shape(seq(28,u=>at(a+.438*u)),L,1.15,fade*(i===1?.2:.13))
       for(let h=0;h<7;h++){
         const b=a+h*.06
         shape([at(b),at(b,h?8:24)],h?L:H,1.12,fade*(h?.24:.39))
       }
     }
   }
 })
 require('./depth.cjs')(g,f,camera)
 alpha(.90-.66*e(924,964),()=>require('./curvature.cjs')(g,f,camera))
 if(f<952){
   const r=project(0,-347,0)
   r[1]=mix(501-(f-904)*12,r[1],s(904,917))
   const light=1-e(906,928)
   glow(r,784,'#B264FF',.77*light)
   glow([r[0]-77,r[1]+28],542,'#FF6537',.72*light)
   const line=seq(48,u=>{
     const p=project((u-.5)*2800*Math.cos(yaw),-347,-(u-.5)*2800*Math.sin(yaw))
     p[1]=mix(501-(f-904)*12,p[1],s(904,917))
     return p
   })
   g.save();g.translate(r[0],r[1]);g.rotate(camera.roll);g.scale(1,.071)
   glow([0,0],1204,'#FFD7AA',.93*light)
   glow([0,0],693,'#FFFBE3',.86*light)
   g.restore()
   shape(line,W,3.4,.93*light)
   require('./impulse.cjs')(g,f,r[0],r[1])
 }
 if(f<944){
   // The last displacement leaves a trace part way back to the line.
   const power=s(906,917)*(1-s(919,935))*.33
   for(let j=-1;j<=1;j++){
     const pts=seq(22,u=>{
       const py=at(max(904,f-u*7)).y
       return project(j*3+12*u*sin(f*.13),py,13*j)
     })
     const a=pts[0],b=pts[22]
     shape(pts,grad(a[0],a[1],b[0],b[1],j?'#FF9E65':'#FFF6EA','#EFD9FF00'),j?1.6:2.9,power*.67)
   }
 }
 // Sample the empty sky before exposing the curved type field. Only this
 // plate is visible in the space vacated by the characters.
 const opened=e(921,959),close=e(1047,1077)
 // The first light is oblique. The dark opening lifts into the field
 // while the camera travels from its edge to the shared normal.
 const settle=e(925,963)
 const plane=(u,v)=>project(651*u,camera.y-559+132*(1-settle)+651*v,-309-86*settle)
 const head=plane(0,0),heart=plane(0,.44)
 const cut={x:heart[0],y:head[1],height:plane(0,1)[1]-head[1],camera,plane,heart,
            wind:.19+.65*bell(963,31),light:opened}
 const appears=s(917,935)*(1-close)
 if(appears>.001){
    const plate=sky.getContext('2d')
    plate.drawImage(g.canvas,0,0)
 }
 circlet(g,f,camera,0)
 require('./revolve.cjs')(g,f,camera)
 const points=require('./leaves.cjs')(g,f,camera,w,cut)
 if(appears>.001){
    alpha(appears,()=>require('./silhouette.cjs')(g,f,{...cut,field:sky}))
 }
 const target=e(1051,1097)
 const mx=mix(cx,800,e(1052,1086)),my=mix(cy,450,e(1061,1094))
 const r=mix(30,318,target)
 const shadowX=mx-r*2.2*e(1064,1097),shadowY=my-r*.23*e(1056,1067)
 const shade=grad(mx,my-r,mx,my+r,'#13121E','#281D49','#442D76')
 require('./measure.cjs')(g,f,camera)
 require('./word.cjs')(g,f,camera,{x:mx,y:my,r,shadowX,shadowY,shade})
 circlet(g,f,camera,1)
 require('./flyby.cjs')(g,camera.n,camera)
 if(f>=1040){
   const x=mx,y=my
   glow([x,y],r*2.61,'#AD9BFF',.43*e(1053,1076))
   if(f>=1067){
     ball([x,y],r,grad(x,y-r,x,y+r,W,'#FFF8E9',W))
     g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip()
     ball([shadowX,shadowY],r*.985,shade)
     g.restore()
   }
   const attach={
     ownsWarm:true,
     opacity:.54*e(1053,1066)+.46*e(1060,1086),
     warp(p,angle,j){
       if(f>=1086)return p
       const r=468+j*4.3
       const q=project(r*cos(angle),59,r*sin(angle))
       const u=e(1050+j*.44,1080+j*.7)
       return [mix(q[0],p[0],u),mix(q[1],p[1],u),p[2]]
     }
   }
   require('./orbit.cjs')(g,{x,y,r,sea:1400,attach},mix(1042,t,e(1064,1095)))
 }
 for(let i=0;i<2;i++){
    const {point,power}=points[i]
    // The warm emitter rides its own strand onto the future lunar orbit.
    const v=i?point:handoff(point,f)
    star(v,26+11*bell(974,13)+21*(1-s(904,917)),!i,power*(i?1-s(1058,1077):1))
 }
}
