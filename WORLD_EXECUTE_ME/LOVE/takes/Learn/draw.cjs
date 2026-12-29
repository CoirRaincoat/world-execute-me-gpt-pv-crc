'use strict'
const {sin,cos,PI,min,max,hypot,abs}=Math
const {E,S,mix,clamp,family}=require('../Rush/type.cjs')
const {nova}=require('../../src/nebula10.cjs')
const W='#FAF7EF',L='#C8BBFF',V='#805CE5',B='#5940AD',A='#FF633B',H='#FFC28C',K='#151124',D='#2C214C'
const T=2*PI
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const rect=(x,y,w,h,c=0)=>[[x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]]
const circ=(x,y,r,n=60)=>seq(n,t=>[x+r*cos(t*T),y+r*sin(t*T)])
const between=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u))
const path=(a,b,u,h)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+h*sin(PI*u)]
function rig(x=800,y=450,s=1,yaw=0,pitch=0,roll=0,F=1640){
 const c=cos(yaw),d=sin(yaw),a=cos(pitch),b=sin(pitch),e=cos(roll),h=sin(roll)
 return (u,v,w=0)=>{
   const X=u*c-w*d,Z=u*d+w*c,Y=v*a-Z*b,depth=v*b+Z*a
   let k=s*F/max(40,F-depth)
   return [x+k*(e*X-h*Y),y+k*(e*Y+h*X),k,depth]
 }
}
function painter(g){
 function alpha(a,fn){
  if(a<.001)return
  g.save();g.globalAlpha*=clamp(a);fn();g.restore()
 }
 function shape(p,c,w=0,a=1,close=false){
  if(a<.002||!p.length)return
  const orig=g.globalAlpha;g.globalAlpha*=clamp(a)
  g.beginPath()
  for(let i=0;i<p.length;i++){let [x,y]=p[i];i?g.lineTo(x,y):g.moveTo(x,y)}
  if(close)g.closePath()
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
  g.globalAlpha=orig
 }
 function mark(s,[x,y],em,c=W,a=1,angle=0,face=family,bold='bold',align='center'){
  if(!s||em<1||a<.002)return
  g.save();g.globalAlpha*=clamp(a);g.translate(x,y);if(angle)g.rotate(angle)
  g.font=bold+' '+em+'px "'+face+'"';g.textBaseline='middle';g.textAlign=align;g.fillStyle=c
  g.fillText(s,0,0);g.restore()
 }
 function grad(x,y,u,v,...cs){
  const fill=g.createLinearGradient(x,y,u,v)
  cs.forEach((c,i)=>fill.addColorStop(i/(cs.length-1),c));return fill
 }
 function glow([x,y],r,c,a=1){
   if(r<.2||a<.001)return
   let gr=g.createRadialGradient(x,y,0,x,y,r)
   gr.addColorStop(0,c);gr.addColorStop(.27,c+'70');gr.addColorStop(.67,c+'11');gr.addColorStop(1,c+'00')
   let o=g.globalAlpha;g.globalAlpha*=clamp(a);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=o
 }
 function ball([x,y],r,c=W,a=1){
  if(r<=0||a<.002)return
  let o=g.globalAlpha;g.globalAlpha*=clamp(a);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill();g.globalAlpha=o
 }
 function bg(c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
 function plate(p,ps,z,h,fg,side,edge,w=1.4){
   let top=ps.map(v=>p(v[0],v[1],z)),bt=ps.map(v=>p(v[0],v[1],z-h))
   shape(bt,side)
   for(let i=0;i<ps.length;i++){
      let j=(i+1)%ps.length
      let poly=[bt[i],bt[j],top[j],top[i]]
      shape(poly,side);shape(poly,side,.9,1,true)
   }
   shape(top,fg);if(edge)shape(top,edge,w,1,true)
 }
 function print(p,x,y,z,text,em,c,a=1,face=family,bold='bold'){
   const q=p(x,y,z),l=p(x+1,y,z),r=p(x,y+1,z)
   g.save();g.transform(l[0]-q[0],l[1]-q[1],r[0]-q[0],r[1]-q[1],q[0],q[1])
   mark(text,[0,0],em,c,a,0,face,bold);g.restore()
 }
 function star(p,r,hot=true,op=1){alpha(op,()=>nova(g,p[0],p[1],r,hot))}
 return {alpha,shape,grad,ball,bg,mark,plate,print,glow,star}
}
module.exports={painter,rig,between,path,seq,circ,rect,E,S,mix,clamp,W,L,V,B,A,H,K,D,T}
