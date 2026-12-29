'use strict'
const prelude=require('./loom9.cjs')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const {sin,cos,PI,exp,pow}=Math,TAU=2*PI
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  t=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return t*t*t*(10+t*(6*t-15))
}
module.exports=function dimension9(g,f){
 if(f<=620)return prelude(g,f)
 g.save()
 g.lineCap='butt';g.lineJoin='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 const e=(a,b)=>ease(a,b,f)
 function line(a,b,c,w,alpha=1){
   if(alpha<=0||w<=0)return
   g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])
   g.globalAlpha=alpha;g.lineWidth=w;g.strokeStyle=c;g.stroke();g.globalAlpha=1
 }
 function disc(p,r,c,alpha=1){
   if(alpha<=0||r<=.02)return
   g.beginPath();g.arc(p[0],p[1],r,0,TAU)
   g.globalAlpha=alpha;g.fillStyle=c;g.fill();g.globalAlpha=1
 }
 function bloom(p,r,col,a){
   if(r<1||a<=0)return
   const grad=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r)
   grad.addColorStop(0,col);grad.addColorStop(.32,col+'73');grad.addColorStop(1,col+'00')
   disc(p,r,grad,a)
 }
 function marble(p,r){
   if(r<.02)return
   const [x,y]=p,h=g.createRadialGradient(x-r*.34,y-r*.45,0,x,y,r)
   h.addColorStop(0,'#FFB589');h.addColorStop(.3,'#FF6838');h.addColorStop(.75,R);h.addColorStop(1,'#CD2819')
   disc(p,r,h);disc([x-r*.31,y-r*.43],r*.135,W)
 }
 // The point is P=(x,1-2^-x). Q is its projection on the asymptote,
 // never a finite intercept. The camera pushes in before the two finite
 // radii could touch. It magnifies a real gap, not a graphic cutout.
 const X=224,Y=520
 const ordinate=x=>1-pow(.5,x)
 const n=e(662,696)+e(689,724)+e(716,751)+.99*e(744,778)+.066*e(776,830)+.043*e(824,878)
 const enter=e(623,688),lift=e(671,742),track=e(713,772)
 const zoomIn=e(771,813),exit=e(824,873)
 const yaw=.18*enter-.36*lift+.18*track,pitch=-.26*enter+.40*lift-.14*track
 const roll=-.124*enter+.19*lift-.066*track-.54*zoomIn+.54*exit
 const zoom=mix(1-.075*enter+.08*lift+1.24*track+8.65*zoomIn,19/15,exit)
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 const ox=mix(mix(800-554*enter,1038-325*zoomIn,track),331,exit)
 const oy=mix(mix(450+298*enter,404-104*zoomIn,track),686,exit)
 const centerX=track*n*X,centerY=-track*Y
 function p(x,y,z=0){
   x-=centerX;y-=centerY
   const u=cy*x-sy*z,d=sy*x+cy*z,v=cp*y-sp*d
   const k=zoom*2350/Math.max(380,2350-sp*y-cp*d)
   return [ox+k*(u*cr-v*sr),oy+k*(u*sr+v*cr),k]
 }
 const A=(x,y,z=0)=>p(x*X,-y*Y,z)
 const O=A(0,0),Q=A(n,1),ball=A(n,ordinate(n))
 const radius=ball[2]*mix(18,14,e(665,701))*(1-e(830,864))
 const rim=15*Q[2]*e(658,680)
 // The old sine's tangent is the new horizontal ruler. Rotating about
 // the point keeps the last bead exactly at its new origin at the join.
 if(f<665){
   const a=p(1,0)
   g.save();g.translate(O[0],O[1]);g.rotate(Math.atan2(a[1]-O[1],a[0]-O[0]))
   g.scale(zoom,zoom);g.translate(-800,-450);prelude(g,f);g.restore()
 }
 // Continue the straightened sine beyond its finite end before the
 // chart is fully framed. Its direction is the projected x direction.
 const dx=p(1,0)[0]-O[0],dy=p(1,0)[1]-O[1],m=zoom/Math.hypot(dx,dy)
 const baseline=u=>[O[0]+dx*m*u,O[1]+dy*m*u]
 if(f>=656&&f<665)line(baseline(292*PI-.5),baseline(292*PI+860*e(656,669)),W,5*zoom)
 // The values on the solid trace are samples, not a decorative grid.
 // A pleated sheet spans the sampled discrepancies; only the edge on the
 // optical plane lies on the exact graph. Each new crease is half the
 // height of the preceding one. They remain suspended behind the emitter.
 const face=e(665,691)*(1-e(748,785))
 if(face>0){
    function sheet(P,col,alpha){
       g.globalAlpha=alpha
       g.beginPath()
       for(const q of P)g.lineTo(q[0],q[1])
       g.closePath();g.fillStyle=col;g.fill();g.globalAlpha=1
    }
    bloom(A(n*.62,.72,-120),690,V,.25*face)
    for(let j=0;j<n;j++){
       const u=Math.min(n-j,1)
       const pane=(v,s)=>{
         const x=j+v
         const z=-96*(j%2?-1:1)*sin(PI*v)*s*pow(.68,j)
         return A(x,1-pow(.5,x)*s,z)
       }
       const color=g.createLinearGradient(...A(j,1).slice(0,2),...A(j+1,ordinate(j+1)).slice(0,2))
       color.addColorStop(0,'#7E54FFAB');color.addColorStop(.22,'#A584FFC5');color.addColorStop(.80,'#936FFF60');color.addColorStop(1,'#F8EEFF')
       const uv=Array.from({length:37},(_,a)=>u*a/36)
       const flat=uv.map(v=>pane(v,0)),curve=uv.map(v=>pane(v,1))
       sheet(flat.concat(curve.slice().reverse()),color,.43*face)
       for(let i=1;i<9;i++){
          const v=i/9
          if(v>u)break
          line(pane(v,0),pane(v,1),L,i===5?2:1,.35*face)
       }
       for(const [k,a] of [[.5,.55],[.75,.28],[.25,.28]]){
          g.beginPath()
          for(const v of uv){const P=pane(v,k);g.lineTo(P[0],P[1])}
          g.lineWidth=k===.5?1.66:1.2;g.strokeStyle=L;g.globalAlpha=face*a;g.stroke()
       }
       const bright=Math.max(0,Math.min(1,1-(n-j-1)/.71))*e(683+j*27,697+j*27)
       if(u>.94){
          const point=pane(1,1)
          bloom(point,85,R,.4*bright*face)
          disc(point,7*point[2],W,.87*face)
          disc(point,4.5*point[2],R,bright*face)
       }
    }
    // The last chord is the one currently being tried.
    line(Q,ball,L,2.2,face*.76)
    const pulse=(f-665)/27.6923
    const s=pulse-Math.floor(pulse)
    const distance=Y*(1-ordinate(n)),reach=Math.max(0,Math.min(.71*distance,distance-26))
    const tip=A(n,ordinate(n)+reach/Y*sin(s*PI))
    bloom(tip,52,R,.65*face*sin(s*PI))
    disc(tip,5.5,R,face*sin(s*PI))
 }
 const axes=1-e(747,770)
 if(axes>.001){
   const rise=e(637,672),ticks=e(643,691),material=e(665,692)
   if(f>=665){
     line(baseline(-1500),baseline(2100),V,13,material*.16)
     line(baseline(-1500),baseline(2100),W,5*zoom,1-.51*material)
   }
   // Inlaid major and minor tick bars sit in the same inclined plane.
   // The raised silver edge lights up first as the ruler unfolds.
   const scaleBar=(x,y,dx,dy,major,a)=>{
     const start=p(x,y),end=p(x+dx,y+dy),base=p(x+dx,y+dy,-9)
     line(end,base,V,(major?5:2)*start[2],a*.55)
     line(start,end,major?W:L,(major?4:2.25)*start[2],a*(major?.98:.78))
   }
   const Yt=1.32*rise
   const clearance=.055*(1-e(665,677))
   for(const [y1,y2] of [[-.24*rise,-clearance],[clearance,Yt]])if(y1<y2){
     line(A(0,y1),A(0,y2),V,12*zoom,.14*rise)
     line(A(0,y1),A(0,y2),L,3*zoom,.74*rise)
   }
   const write=(value,p0,alpha)=>{
     if(alpha<=0)return
     g.save();g.translate(p0[0],p0[1]);g.rotate(roll)
     g.globalAlpha=alpha;g.font='500 '+Math.round(27*p0[2])+'px "Segoe UI", sans-serif'
     g.textAlign='center';g.textBaseline='middle';g.fillStyle=W;g.fillText(String(value),0,0)
     g.restore()
   }
   for(let i=-7;i<=32;i++){
     const x=i/4,m=i%4===0,t=ease(Math.abs(x)-.01,Math.abs(x)+.85,ticks*8)*axes
     if(t<=0)continue
     scaleBar(X*x,0,0,m?20:9,m,i===0?t*e(665,681):t)
     if(m&&i>=0&&i<=24)write(x,p(X*x-(i===0?26:0),47),t*.95)
   }
   for(let i=-3;i<=20;i++){
     const y=i/16,m=i%4===0,t=ease(Math.abs(y),Math.abs(y)+.11,i<0?.24*rise:Yt)*axes
     if(!i||t<=0)continue
     scaleBar(0,-y*Y,m?-21:-9,0,m,t)
     if(i===16)write(1,p(-46,-Y),t)
   }
 }
 const wire=e(754,796)
 const trace=e(659,699)
 if(trace>0){
   // The dashed asymptote turns into the lead of the switch. Its right
   // half is withdrawn only when the lens has committed to the gap.
   const end=trace*8,delta=.158
   for(let i=0;i<50;i++){
     const x=i*delta
     if(x>end)break
     const a=1-e(752,800)
     line(A(x,1),A(Math.min(x+delta*.56,end),1),L,3.4*Math.sqrt(zoom),a*.94)
   }
   if(wire>0){
     line(A(0,1),Q,L,16,wire*.16*(1-exit))
     line(A(0,1),Q,W,5+10*zoomIn*(1-exit),wire)
   }
 }
 if(f>=665){
   const tail=e(654,706),future=1-e(736,790),light=e(672,700)
   const strands=1-e(810,855)
   // The old silk separates into nested streamlines, all tending to
   // the same horizontal limit. The top filament is the exact graph.
   function path(last,j,w,color,alpha,start=0){
     if(alpha<=0||last-start<.0001)return
     const samples=Math.ceil(45*(last-start))
     const k=j/8
     g.beginPath()
     for(let i=0;i<=samples;i++){
       const x=mix(start,last,i/samples),a=ordinate(x)
       const fan=Y*a*(1-a)*.62*ease(0,.53,n-x)
       const h=fan*k*(1+.23*cos(x*3-k*2.4-f*.042))
       const pt=p(X*x,-Y*a+h,fan*.22*sin(3*k+2*x)*k)
       if(i===0)g.moveTo(pt[0],pt[1]);else g.lineTo(pt[0],pt[1])
     }
     g.globalAlpha=alpha;g.strokeStyle=color;g.lineWidth=w;g.stroke();g.globalAlpha=1
   }
   const fade=1-e(827,859)
   const width=1+1.85*zoomIn
   if(future>0){
     path(tail*7,0,2.7,L,future*.41,n)
     path(tail*7,0,14,V,future*.16,n)
   }
   if(fade>0){
     for(let i=1;i<=4;i++){
       const alpha=e(663+27*i,680+27*i)*(1-e(742,775))
       if(alpha<=0)continue
       const pos=A(i,ordinate(i)),top=A(i,1)
       line(top,pos,V,2.2,alpha*.83)
       line([top[0]-6,top[1]],[top[0]+6,top[1]],W,3,alpha)
       disc(pos,6.2*pos[2],L,alpha)
     }
     for(let j=8;j>=1;j--){
       const side=j===8||j===4
       path(n,j,(side?2.8:1.85)*width,side?L:V,(side?.83:.79)*strands*light)
     }
     path(n,0,28*width,V,.12*fade)
     path(n,0,12*width,L,.28*fade)
     path(n,0,5.1*width,W,.99*fade)
   }
 }
 if(rim>.001){
   const air=zoomIn*(1-exit)
   bloom(Q,3.8*rim,V,.163*air);bloom(ball,2.3*radius,R,.119*air)
   const glow=(1-exit)*e(669,693)
   bloom(Q,3*rim,V,.26*glow*(1-zoomIn))
   disc(Q,rim,W);disc(Q,.63*rim,K)
   const close=zoomIn*(1-exit)
   if(close>.001){
     // A single bevel catches light on the inside rim at macro scale.
     const glint=g.createLinearGradient(Q[0],Q[1]-.65*rim,Q[0],Q[1]+.65*rim)
     glint.addColorStop(0,L);glint.addColorStop(1,W)
     disc(Q,.695*rim,glint,close);disc(Q,.63*rim,K)
   }
 }
 if(f>=665&&radius>.01){
   const a=1-e(720,769)
   bloom(ball,radius*3.6,R,.31*a)
   marble(ball,radius)
 }
 g.restore()
}
