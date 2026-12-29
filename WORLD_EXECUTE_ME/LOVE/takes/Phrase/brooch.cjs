'use strict'
// LOVE / Phrase. Absolute frames relative to the first "if" at F3563.
// Before the light arrives and once the opening ends, use the actual B and C
// renderers. The handoff occurs with the exact Bloom orbit, not a dissolve.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const optics=require('../../src/optics9.cjs')
const dragon=require('../../src/dragon.cjs')
const art=require('../../src/blossom7.cjs')
const {hero}=require('../../src/filament7.cjs')
const {T,PI,K,W,L,V,R,S,mix,clamp}=require('../../src/space5.cjs')
const {nova,clock}=require('../C1-silhouette/light.cjs')
const run=require('../Bloom/motion.cjs')
const {reveal,bead,rig,knot,ribbon,fade,ring,path,sample,E}=require('./brooch-moon.cjs')
const {sin,cos,hypot,min,max,pow}=Math
const canvas=createCanvas(1920,1080),g=canvas.getContext('2d')
let oldB,oldC
const jewel=new Path2D('M0 -101 C117 -310 350 -152 225 38 C164 132 55 179 0 240 C-55 179 -164 132 -225 38 C-350 -152 -117 -310 0 -101 Z')
function pendant(ctx){
 ctx.fillStyle=K;ctx.fillRect(919,523,4,21)
 ctx.save();ctx.translate(921,552);ctx.scale(1/9.1,1/9.1)
 ctx.lineWidth=30;ctx.strokeStyle=K;ctx.stroke(jewel);ctx.fillStyle=R;ctx.fill(jewel)
 ctx.restore()
}

// In the local coordinate system of the original pin, the six centres are
// the six measured lengths of the Blossom. The contact wave starts at the
// bottom. An inner fold gives first and its outer shoulder follows.
function loose(j,u,f){
 const delay=1.24*(1-cos((j-2)*PI/3))
 const inner=run(-3,13,37,f-delay),shoulder=run(3,25,45,f-delay)
 const v=mix(.023*shoulder,1-.062*inner,u)
 const [px,py]=knot(j,v)
 const x=px-800,y=py-450,r=hypot(x,y)
 const reach=S(319,115,r)
 const angle=.118*shoulder+.107*inner*reach+.038*shoulder*sin(PI*v)
 const stretch=(r+29*shoulder+48*inner*reach+9*shoulder*sin(PI*v))/r
 return [800+(x*cos(angle)-y*sin(angle))*stretch,
         450+(x*sin(angle)+y*cos(angle))*stretch]
}

// Both rails are sampled from the same material points as Bloom's ribbon.
// Separating their centres exposes the purple weave between the white edges.
function enamel(g,curve,j,f){
 const delay=1.24*(1-cos((j-2)*PI/3))
 const t=f-delay
 const fork=run(4,19,36,t)
 const P=sample(124,curve)
 const normals=P.map((p,i)=>{
   const a=P[max(0,i-1)],b=P[min(124,i+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],r=hypot(dx,dy)||1
   return [-dy/r,dx/r]
 })
 const lane=(offset)=>P.map(([x,y],i)=>{
   const [nx,ny]=normals[i]
   const k=offset*(1+.135*fork*sin(T*i/124+.22*t))
   return [x+k*nx,y+k*ny]
 })
 // As the tips clear their neighbours, keep the round ends of the enamel
 // inside the bevel. The exposed ends belong to the cut fibres underneath.
 const trim=.027*S(4,15,t)
 fade(g,S(-7,1,f)*(1-S(6,30,t)),()=>{
   const white=trim>0?sample(124,u=>curve(mix(trim,1-trim,u))):P
   path(g,white,'#FFFFFF',38.1-3.9*fork)
 })
 const sliver=S(0,14,t)*(1-E(23,41,t))
 fade(g,sliver,()=>{
   g.lineCap='butt'
   for(const sign of [-1,1]){
     path(g,lane(sign*(8.8+6.6*fork)),sign<0?'#FFFDF9':'#DED6FF',mix(14,2.35,fork))
   }
 })
 // A short return of the incoming colour moves away from the inner fold
 // along the ivory edge. The six original travelling lights wait for Bloom.
 const s=S(-9,14,t),intensity=S(-7,-1,t)*(1-S(7,18,t))
 fade(g,intensity,()=>{
   const k=1-s*.91
   const head=roundIndex(k),tail=roundIndex(k+.22)
   const filament=lane(14.6).slice(head,tail+1)
   if(filament.length<2)return
   path(g,filament,'#FF663C45',14)
   path(g,filament,'#FF8B60',4.4)
   path(g,filament.slice(0,6),'#FFF5D7',2.4)
 })
}
const roundIndex=u=>Math.round(clamp(u)*124)

function strands(g,q,t,f){
 const lift=run(40,51.8,64,f),fan=run(46,55.3,68,f)
 const bank=run(43,54.3,66,f),glide=run(52,64,97,f)
 const flare=E(45,55,f)*(1-S(56,72,f))
 for(let j=0;j<6;j++){
   const a=(j-2)*T/6
   const w=mix(19.05,2.22,fan)+1.3*flare
   function petal(u){
     const [x,y]=loose(j,u,f)
     if(!lift)return [x,y]
     // Same target, projection, bank and release as Bloom/skies.enter.
     const arch=sin(PI*lift),bow=sin(PI*clamp(.10+.98*u))
     const theta=a-2.35*u+.17*t+.53*glide
     const radius=182+fan*(450+j*36+88*glide)
     const dx=radius*cos(theta),dy=(1-.76*bank)*radius*sin(theta)
     const [tx,ty]=q.p(.91*dx+.411*dy,.91*dy-.411*dx,240*sin(theta))
     const spread=arch*(128-75*u+44*bow),d=a-1.34-1.92*u+.69*lift
     return [mix(x,tx,lift)+spread*cos(d),mix(y,ty,lift)+spread*sin(d)]
   }
   const charge=clamp((f-38-j*1.28)/38)
   fade(g,.58*flare,()=>path(g,sample(66,petal),'#895CE473',w*3.22))
   fade(g,S(-1,17,f)*(1-S(68,95,f)),()=>{
     const cap=1-.89*S(52,61,f)+.16*S(71,79,f)
     ribbon(g,petal,w,.7*fan,charge,.19*flare,t+j,cap)
   })
   if(f<44)enamel(g,petal,j,f)
 }
}

// Original dolly and comet. The lettering of reel B has already faded at
// this point. Draw the chain in the portrait space and the loops at the
// projected size of the same pin, so even a moving shoulder stays attached.
function closeup(g,f,t){
 const beat=8+(128+f)/86
 const a=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const base=1.36,X=1148+(art.X-921)*base,Y=620+(art.Y-552)*base
 const pan=run(-21,-1,20,f),push=base*pow(hero/(base*art.radius),pan)
 const cx=mix(X,800,pan),cy=mix(Y,450,pan),vanish=run(-12,3,21,f)
 const scale=push*art.radius/hero
 g.save();g.translate(cx,cy);g.scale(push,push);g.translate(-art.X,-art.Y)
 if(vanish<1){
   dragon.withPin(g,art.pin,()=>dragon(g,beat,[W,L,V,K],pendant))
   fade(g,vanish,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,4800,3500)})
 }
 if(f<3)art.pin(g)
 g.restore()

 g.save();g.translate(cx,cy);g.scale(scale,scale);g.translate(-800,-450)
 if(f>=3&&f<21){
   // The backing belongs to the pin, not to the receding portrait.
   ring(g,800,450,255,K)
   for(let j=0;j<6;j++)path(g,sample(84,u=>loose(j,u,f)),K,91)
 }
 const q=rig(t)
 let aperture=0
 const visible=S(1.12,1.44,t)
 fade(g,visible,()=>{aperture=reveal(g,q,t)})
 strands(g,q,t,f)
 if(aperture<.74)fade(g,visible*(1-S(.25,.74,aperture)),()=>bead(g,q,t))
 g.restore()

 const progress=run(-21,-8,0,f)
 const loc=u=>{
   const v=mix(154,-43,u)
   return [920+(cos(a)-v*sin(a))*(1-S(.63,1,u)),398+sin(a)+v*cos(a)]
 }
 const amount=S(-22,-11,f)*(1-S(0,12,f))
 if(amount>0){
   g.save();g.translate(cx,cy);g.scale(push,push);g.translate(-art.X,-art.Y)
   const [x,y]=loc(progress)
   const comet=sample(30,u=>loc(max(0,progress-.32*u*(1-E(-1,10,f)))))
   fade(g,amount,()=>{
     path(g,comet,R,3.9);path(g,comet.slice(0,10),'#FFF4D9',1.8)
     nova(g,x,y,6.7+4.7*E(-6,0,f)*(1-E(0,9,f)),true)
   })
   g.restore()
 }
}

module.exports=function brooch(n){
 const f=n-3563
 if(f<=-7){
   oldB??=require('../Rush/stage.cjs')('b')
   return oldB(f+886)
 }
 if(f>=80){
   oldC??=require('../Bloom/stage.cjs')('c')
   return oldC(f)
 }
 clock(1772+f)
 g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 closeup(g,f,f*13/360)
 optics(g,canvas)
 return canvas
}
