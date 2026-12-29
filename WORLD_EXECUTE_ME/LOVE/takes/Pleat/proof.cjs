'use strict'
// A typeset strand from leaf 13 survives the turn. Its two operands
// meet at the light. The surviving component then joins the output.
const {S,E,mix,painter}=require('../Legato/draw.cjs')
const {gate,up,swiglu}=require('../Learn/trace.json').steps[0]
const in1=gate[3][13],in2=up[3][13],out=swiglu[3][13]
const lhs='silu('+in1.toFixed(4)+')',rhs=in2.toFixed(4)
const total='+'+out.toFixed(4)
const {cos,sin,hypot,max}=Math
module.exports=function read(g,n,p,stamp){
 const {glow}=painter(g)
 const entry=S(664,671,n)
 const converge=E(682,687,n)
 const settle=E(687,703,n)
 const life=1-S(697,704,n)
 if(n<=666||n>=704)return ()=>1
 const angle=.69*(1-E(664,675,n))-.063+.21*settle
 const c=cos(angle),s=sin(angle)
 const em=mix(24,62,entry)+5*S(677,684,n)
 const bend=(1-entry)*.00028
 const origin=[p[0]+(1-entry)*202,p[1]-(1-entry)*23]
 const position=(t,y)=>[origin[0]+t*c-(y+bend*t*t)*s,origin[1]+(y+bend*t*t)*c+t*s]
 const range=1-.76*converge
 const size=em*(1-.56*converge)
 const length=size*.55
 const horizon=74*range
 const lines=[]
 for(let i=0;i<2;i++){
   const a=1-S(683,686,n)
   if(!a)continue
   const line=i?rhs:lhs
   for(let j=0;j<line.length;j++){
     const dx=i?horizon+j*length:-(horizon+(line.length-1-j)*length)
     const [x,y]=position(dx,0)
     lines.push([line[j],x,y,size,angle+2*dx*bend,i?'#FFD69B':'#EBE5FF',a*entry])
   }
 }
 const show=life*S(686,690,n)
 if(show>0){
   const r=24+44*Math.sqrt(show)
   for(let j=0;j<total.length;j++){
     const dx=-(55*show+(total.length-j-.5)*r*.568)
     const [x,y]=position(dx,0)
     lines.push([total[j],x,y,r,angle,'#FEF5FF',show])
   }
 }
 const left=mix((lhs.length-1)*length+horizon,343,converge),right=mix((rhs.length-1)*length+horizon,0,converge)
 function space(x,y){
   const dx=x-origin[0],dy=y-origin[1]
   const t=dx*c+dy*s,v=dy*c-dx*s-bend*t*t
   const d=hypot(v,max(0,-left-t,t-right))
   return 1-.96*(1-S(44,133,d))*entry*life
 }
 space.paint=()=>{
   if(show>0)glow(position(-160,0),246,'#8D66FF',.38*show)
   for(const item of lines)stamp(g,...item)
 }
 return space
}
