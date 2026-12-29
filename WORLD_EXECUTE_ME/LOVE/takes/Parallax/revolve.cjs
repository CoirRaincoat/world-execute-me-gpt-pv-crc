'use strict'
// Lift the active sample off the page, curl it around its argument, and
// leave it on the far side of the plane in which the other samples run.
const {painter,seq,S,E,mix,clamp,W,H,L,T}=require('./draw.cjs')
const {sin,cos,PI,atan2,hypot,min,max,abs,exp}=Math
const [who,how,fn,arg]=require('../Learn/trace.json').corpus[0].split(' ')
const line=who+'.'+how+'.'+fn+'('+arg+');'
module.exports=function revolve(g,f,camera){
 if(f<=904||f>=1086)return
 const {project,y,focus:[,cy,k]}=camera
 const {shape,mark,glow,grad,alpha,ball}=painter(g)
 const s=(a,b)=>S(a,b,f),e=(a,b)=>E(a,b,f)
 const opening=.63*s(904,927)+.37*e(904,945)
 const back=.55*s(922,984)+.45*e(942,981)
 const fold=e(1047,1090)
 const r=41+422*opening+47*back+57*fold
 const roll=-.53+.93*s(904,957)-.28*s(957,1055)
 const incline=.60+.12*back+.4*fold
 const rise=-34*s(911,932)-(cy-345-34)*back
 const depth=-272*back
 const op=s(904,916)*(1-e(1046,1082))
 const vigour=s(906,923)*(1-e(936,957))*(1-.68*s(915,922)*(1-s(927,936)))
 const p=(t,v=0,dr=0)=>{
   const radial=r+dr
   const x=radial*sin(t)
   const Y=-radial*cos(t)*sin(incline)+v
   const z=depth-radial*cos(t)*cos(incline)
   return project((x*cos(roll)-Y*sin(roll))/k,y+(rise+x*sin(roll)+Y*cos(roll))/k,z/k)
 }
 const horizon=1-.69*back
 alpha(op,()=>{
   const d=1-(1-clamp((f-904)/39))**2.44
   const turn=-1.13+1.71*s(904,964)+.0051*(f-933)
   for(let j=0;j<2;j++){
     const start=j*PI+turn-PI*.56,end=start+d*PI
     const c=j?H:L
     const arc=(v,dr)=>seq(69,u=>p(mix(start,end,u),v,dr))
     const path=arc(0,0),a=path[0],b=path.at(-1)
     const glint=grad(a[0],a[1],b[0],b[1],c+'00',c,W,c+'32')
     shape(path,glint,9,.088*horizon)
     shape(path,glint,2.2,.93*horizon)
     shape(arc(0,9+7*back),glint,1.1,.6*horizon)
     glow(b,39,c,.84*(1-back))
     ball(b,2.4,W,1-back)
     for(let k=0;k<48;k++){
       const angle=start+k*PI/48
       const q=S(angle,angle+.16,end)*(1-S(end-.43,end,angle))
       if(!q)continue
       const a=p(angle,0,13),b=p(angle,0,17+(k%6?0:13))
       shape([a,b],c,k%6?.96:1.68,q*.62*horizon)
     }
   }
   // One argument stays in the foreground. Its instruction turns across
   // the back, upright, and is then interleaved with the other lines.
   if(vigour<.001)return
   const lineCenter=-.24+.71*s(905,962)-.04
   const cell=.064
   const pen=-1+21.5*s(907,937)
   for(let j=0;j<line.length;j++){
     const a=lineCenter+cell*(j-(line.length-1)/2)
     const [x,y,z]=p(a,-22),[x1,y1]=p(a+.001,-22)
     const rot=atan2(y1-y,x1-x)
     const em=min(54,1590*cell*hypot(x1-x,y1-y))
     const opacity=vigour*S(j-.7,j+1.1,pen)
     const hi=exp(-(((pen-j)/1.55)**2))
     const color=j<7?L:j<12?W:j>=13&&j<16?H:L
     if(hi>.04)glow([x,y],52,H,opacity*hi*.65)
     mark(line[j],[x,y+3],em,'#160F39',opacity,rot)
     mark(line[j],[x,y],em,color,opacity,rot)
   }
   const i=lineCenter+cell*(pen-(line.length-1)/2)
   glow(p(i),57,H,vigour*(1-s(925,938)))
   shape([p(i,-44),p(i)],W,3.5,vigour*(1-s(925,938)))
 })
}
