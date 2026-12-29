// Perspective in right, down and near coordinates. All units are millimetres
// on the set. Distances are measured from the point the lens tracks.
const {PI,sin,cos,hypot}=Math
const T=2*PI, K='#13121E',W='#FAF7EF',L='#C4B5FF',V='#8663EE',R='#FF5429',D='#483291',N='#27223E'
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,u)=>a+(b-a)*u
function S(a,b,f){const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
function cue(a,b,f,acc=.32,dec=.28){
 // A short acceleration, travel at speed, then a definite stop. No rebound.
 const t=clamp((f-a)/(b-a)),v=1/(1-(acc+dec)*.5)
 const ramp=t=>t*t*t*(1-.5*t)
 return t<acc?v*acc*ramp(t/acc):t>1-dec?1-v*dec*ramp((1-t)/dec):v*(t-acc*.5)
}
function set(g,{az=0,el=0,roll=0,at=[0,0,0],d=2000,focal=1800,cx=800,cy=450}={}){
 const ax=cos(az),azs=sin(az),ec=cos(el),es=sin(el),cc=cos(roll),ss=sin(roll)
 function p(x,y,z){
   x-=at[0];y-=at[1];z-=at[2]
   const h=x*ax+z*azs,j=z*ax-x*azs,v=ec*y-es*j
   const depth=d-es*y-ec*j
   const m=focal/Math.max(40,depth)
   return [cx+m*(cc*h-ss*v),cy+m*(ss*h+cc*v),m,depth]
 }
 function strip(a,b,c){
   g.beginPath()
   for(let i=0;i<a.length;i++)g.lineTo(a[i][0],a[i][1])
   for(let i=b.length-1;i>=0;i--)g.lineTo(b[i][0],b[i][1])
   g.closePath();g.fillStyle=c;g.fill()
 }
 function path(a,c,w=2){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(let i=0;i<a.length;i++)g.lineTo(a[i][0],a[i][1])
   g.stroke()
 }
 function grad(a,b,cols){
   const gr=g.createLinearGradient(a[0],a[1],b[0],b[1])
   cols.forEach((v,i)=>gr.addColorStop(i/(cols.length-1),v))
   return gr
 }
 function sample(n,func,lo=0,hi=1){const a=[];for(let i=0;i<=n;i++)a.push(func(lo+i*(hi-lo)/n));return a}
 function dot(q,r,c){
   if(q[3]<5)return
   g.fillStyle=c;g.beginPath();g.arc(q[0],q[1],r*(q[2]||1),0,T);g.fill()
 }
 function marble(q,r,clr=R){
   const [x,y,m=1]=q,rad=m*r
   if(q[3]<5)return
   const gr=g.createRadialGradient(x-rad*.34,y-rad*.45,0,x,y,rad)
   const palette=clr===R?['#FFB589','#FF6838',R,'#CD2819']:['#FFFEF2','#E8DAFF',L,V]
   palette.forEach((v,i)=>gr.addColorStop([0,.3,.75,1][i],v))
   dot(q,r,gr);dot([x-rad*.31,y-rad*.43,m],r*.135,W)
 }
 return {p,strip,path,grad,sample,dot,marble}
}
module.exports={PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}
