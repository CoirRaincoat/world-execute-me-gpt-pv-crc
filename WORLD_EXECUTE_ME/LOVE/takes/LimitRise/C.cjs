'use strict'
// The vertex stays at (1,1). Travel along the parabola, banking around its
// tangent. Every mark is a fixed value of x; the lens makes it rush past.
const {E,S,clamp,mix,text,width}=require('../Bloom/type.cjs')
const {glow}=require('../../src/light6.cjs')
const {min,max,abs,hypot,atan2,sin,exp,log10}=Math
module.exports=function draw(g,o){
 const {f,p,X,Y,M,curve,rem,remaining,Q,orange,flight,track,roll}=o
 const k=E(751,782,f)*(1-E(843,863,f)), r=rem*M
 if(!k)return
 // Measure how much of the remaining interval is crossed in one frame.
 // Both the exposure of the moving ruler and the hot core use this rate.
 const flux=clamp(Math.log(remaining(f-1)/rem)/.26)
 const axis=x=>p(-X*x,0),P=axis(.98),dx=Q[0]-P[0],dy=Q[1]-P[1],len=hypot(dx,dy)
 const a=dx/len,b=dy/len,angle=atan2(b,a)
 const shift=(v,u,h)=>[v[0]+a*u-b*h,v[1]+b*u+a*h]
 const path=(pts,c,w,alpha=1)=>{
   if(alpha<=.002)return
   g.save();g.globalAlpha*=min(1,alpha);g.beginPath()
   for(const u of pts)g.lineTo(u[0],u[1])
   g.lineWidth=w;g.strokeStyle=c;g.stroke();g.restore()
 }
 const grad=(A,B,pairs)=>{
   const x=g.createLinearGradient(...A.slice(0,2),...B.slice(0,2))
   pairs.forEach(([t,c])=>x.addColorStop(t,c));return x
 }
 const graph=(u,v,fn)=>Array.from({length:58},(_,i)=>fn(mix(u,v,i/57),i/57))
 g.save()
 g.globalAlpha=k
 glow(g,Q[0],Q[1],740,'#5B3CF5',.36)
 glow(g,Q[0],Q[1],245,'#7290FF',.39)
 glow(g,orange[0],orange[1],264,'#E93626',.17)
 // The tangent is the x ruler. It ranges well beyond both frame edges.
 const A=shift(Q,-2100,0),B=shift(Q,1250,0)
 path([A,B],grad(A,B,[[0,'#6551C9'],[.46,'#EFE3FF'],[.63,'#A591FF'],[1,'#705DF300']]),2.7)
 const last=p(0,-2200),first=p(0,2200)
 path([first,last],'#AD98FF',1.6,.48)
 const x1=p(0,112)
 text(g,'1',x1[0]+22,x1[1]-11,{size:32,color:'#CDC8FF',alpha:.94})
 for(let j=-50;j<=50;j++)if(abs(j)>1){
    const v=p(0,j*34),d=j%5?5:13
    path([[v[0],v[1]],[v[0]+d* Math.cos(roll),v[1]+d*sin(roll)]],'#AB98FF',1.6,j%5?.42:.78)
 }
 const gradation=[]
 for(let n=1;n<=9;n++){
    const step=M*10**(-n)
    if(step>2.7||step<.0025)continue
    for(let j=1;j<=9;j++){
       const u=step*j
       if(u>2.7)break
       const v=axis(u),away=hypot(v[0]-Q[0],v[1]-Q[1])
       if(away>2080)continue
       const major=j===1,mid=j===5||j===2,active=S(.84,1.11,u/r)
       const z=v[2],h=(major?38:mid?22:10)*min(4,z**.84)
       const opacity=S(19,71,away)*(1-S(1400,1940,away))
       const c='rgb('+[228,222,255].map((x,i)=>Math.round(mix(x,[255,171,117][i],active))).join(',')+')'
       path([shift(v,0,-h),shift(v,0,h*.21)],c,(major?3.9:2)*min(2,z**.49),opacity*(major?1:mid?.82:.61))
       // Exposure on the fast ticks only, in the direction of their motion.
       const u0=u*rem/remaining(f-.28-.24*flux)
       const d=axis(u0)
       if(away>310){
          const i=shift(v,0,-h),l=shift(d,0,-h)
          path([i,l],grad(i,l,[[0,c],[1,'rgba(236,200,230,0)']]),2.5,opacity*(.53+.23*flux))
       }
       if(major||mid){
          const size=min(117-19*flux,(major?34:27)*z**.83)
          const str=(1-j*10**(-n)).toFixed(n)
          const t=shift(v,0,-h-12*z**.7)
          gradation.push({v,t,size,str,major,away,c,opacity:opacity*S(major?37:130,major?122:308,away)*(major?1:.86)})
       }
       // A tenth of the next scale gradually emerges between adjacent marks.
       for(let i=1;i<10;i++){
          const u2=u+i*step/10
          if(u2>2.6)break
          const m=axis(u2),p1=axis(u2-.1*step)
          const sep=hypot(p1[0]-m[0],p1[1]-m[1])
          const mh=(i===5?11:5.4)*min(3,m[2]**.71)
          path([shift(m,0,-mh),m],c,1.8,.79*S(3,10,sep)*S(24,78,hypot(m[0]-Q[0],m[1]-Q[1])))
       }
    }
 }
 gradation.sort((u,v)=>v.major-u.major||v.opacity-u.opacity)
 const labels=[]
 for(const l of gradation){
   const {t,size,str,major,c,opacity,away}=l,w=width(str,size)
   if(opacity<.01)continue
   const ok=labels.reduce((m,x)=>min(m,S(-18,42,abs(x.away-away)-(x.w+w)*.5)),1)
   const d=hypot(t[0]-(orange[0]-104),t[1]-(orange[1]-64))
   const blue=hypot(t[0]-(Q[0]+85),t[1]-(Q[1]-72))
   const dx=abs(a)*w*.52+abs(b)*size,dy=abs(b)*w*.52+abs(a)*size
   const safe=S(0,90,min(t[0]-dx,1600-t[0]-dx,t[1]-dy,900-t[1]-dy))
   const weight=E(764,782,f)*ok*opacity*safe*S(.25*w,.5*w+65,d)*S(.5*w+28,.5*w+76,blue)
   if(weight<.025)continue
   text(g,str,t[0],t[1],{size,angle,align:'center',alpha:weight,color:major?c:'#B7A5FB'})
   labels.push({away,w})
 }
 const foot=axis(r)
 g.setLineDash([7,10])
 path([foot,orange],'#FFB989',2.2,.74)
 g.setLineDash([])
 path([shift(foot,-7,-8),shift(foot,0,0),shift(foot,7,-8)],'#FFCDA0',3.5)
 // A narrow luminous wake on the function itself, without an extruded face.
 // During the bank, inherit the old curve rather than drawing an
 // extrapolated tangent over the fading measurement. Both strokes use
 // the very same parabola until the original wire is out of sight.
 const far=r+mix(1.57,.64,E(762,790,f))
 const main=graph(far,r,u=>curve(-u))
 const tail=main[0]
 const size=(94+610*flux)/max(1,hypot(tail[0]-orange[0],tail[1]-orange[1]))
 const from=[mix(orange[0],tail[0],size),mix(orange[1],tail[1],size)]
 const trail=grad(from,orange,[[0,'#FE380400'],[.56,'#FF5520B1'],[1,'#FFCA90']])
 path(main,trail,25+16*flux,.36+.19*flux)
 path(main,trail,9+6*flux,.93)
 path(main,'#FFF1DC',3.8,.79)
 path(main,grad(from,orange,[[0,'#FFDEA500'],[.68,'#FFD595'],[1,'#FFFDF7']]),4+3*flux,.98)
 const front=graph(r,0,u=>curve(-u))
 path(front,'#AA95FF',11,.24)
 path(front,'#E1D8FF',3.6,.94)
 g.restore()
}
module.exports.camera=({f,drift,final})=>{
 // Leave room in front of the runner during the slower first half.
 const lead=E(786,821,f)*(1-E(821,849,f))
 return {
 yaw:-1.216-.10*drift+.09*final,pitch:-.028+.074*drift-.086*final,
 angle:-.105-.23*E(748,786,f)+.485*drift-.344*final,
 ox:1154-176*drift+72*final+86*lead,oy:262+136*drift-48*final-57*lead,
 lens:753-49*drift+131*final,aspect:.235+.105*drift+.052*final
 }
}
