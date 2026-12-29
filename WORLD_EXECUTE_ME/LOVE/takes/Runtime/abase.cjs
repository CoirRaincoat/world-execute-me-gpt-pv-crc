'use strict'
const prelude=require('./aloom.cjs')
const {nova,clock}=require('../../src/nebula10.cjs')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const {sin,cos,PI,exp,pow}=Math,TAU=2*PI
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  t=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return t*t*t*(10+t*(6*t-15))
}
module.exports=function dimension10(g,f){
 clock(f)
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

 // This is a *finite* two-sided limit with a missing centre. Reflecting the
 // parabola about x=1 lets both branches respond to the same epsilon.
 const D=require('./type.cjs'),hot='#FF9365',ice='#C0B2FF'
 const X=578,Y=408
 const error=x=>(x-1)**2, ordinate=x=>1-error(x)
 const enter=e(623,688),lift=e(680,742),track=e(718,776)
 const macro=e(772,819),exit=e(825,874)
 const yaw=.18*enter-.34*lift+.16*track,pitch=-.26*enter+.40*lift-.14*track
 const roll=-.124*enter+.19*lift-.066*track-.59*macro+.59*exit
 const zoom=mix(1-.075*enter+.11*lift+.49*track+6.87*macro,19/15,exit)
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 const ox=mix(mix(800-572*enter,831+175*macro,track),331,exit)
 const oy=mix(mix(450+239*enter,383-111*macro,track),686,exit)
 const centerX=track*X,centerY=-track*Y
 function p(x,y,z=0){
   x-=centerX;y-=centerY
   const u=cy*x-sy*z,d=sy*x+cy*z,v=cp*y-sp*d
   const k=zoom*2350/Math.max(380,2350-sp*y-cp*d)
   return [ox+k*(u*cr-v*sr),oy+k*(u*sr+v*cr),k]
 }
 const A=(x,y,z=0)=>p(x*X,-y*Y,z)
 const O=A(0,0),Q=A(1,1)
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

 const axes=1-e(742,777),rise=e(636,674)
 const face=e(657,684)*(1-e(806,841))
 const violet='#AD97FF',rod='#FFC8A3'
 const ink=(p,value,size,col,alpha,dx=0,dy=0,angle=0)=>D.text(g,value,p[0]+dx,p[1]+dy,{size,color:col,align:'center',angle,alpha})
 function poly(points,c,w,a=1){
    if(a<.001)return
    g.save();g.globalAlpha=a
    g.beginPath();for(const pt of points)g.lineTo(pt[0],pt[1])
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
    g.restore()
 }
 function ring(pt,r,c,w,a){
    if(a<.001)return
    g.save();g.globalAlpha=a;g.beginPath();g.arc(pt[0],pt[1],r,0,TAU)
    g.lineWidth=w;g.strokeStyle=c;g.stroke();g.restore()
 }
 function dash(a,b,c,w,alpha){
    g.save();g.setLineDash([15,12]);line(a,b,c,w,alpha);g.restore()
 }
 const span=e(662,694)
 // Each change of tolerance advances down to the x-axis. The vertical
 // wall is rebuilt from the live intersection of the curve and y=1−ε.
 const eps=.36-.20*e(693,709)-.0975*e(721,737)-.04*e(749,765)
 const d=Math.sqrt(eps),lo=1-d,hi=1+d
 const u=e(675,699),drop=e(683,704)
 const lit=e(680,705)*(1-e(785,822))
 const send=e(666,707)*.56+.166*e(703,729)+.104*e(730,756)+.066*e(756,789)+.023*e(790,839)
 const orange=A(send,ordinate(send))
 if(face>.001){
   bloom(Q,825,V,.255*face)
   // The bands have a thin cut-glass edge and a common projection plane.
   const l=-.2,r=mix(0,2.14,e(658,686))
   const film=(a,b,c,h,z,color,opacity)=>poly([A(a,c,z),A(b,c,z),A(b,h,z),A(a,h,z)],color,0,opacity)
   const bottom=1-eps,top=1+eps
   film(l,r,bottom,top,0,V,face*.205)
   for(const v of [top,bottom]){
      poly([A(l,v),A(r,v),A(r,v,-23),A(l,v,-23)],violet,0,face*.18)
      line(A(l,v),A(r,v),ice,2.3,face*.91)
   }
   film(lo,hi,mix(bottom,-.15,drop),mix(bottom,1.6,u),0,'#FF784C',.147*u*face)
   const eyelet=Math.min(.018,12/(X*zoom))
   for(const x of [lo,hi]){
      const q=A(x,bottom)
      const lower=mix(bottom,-.15,drop),upper=mix(bottom,1.6,u)
      poly([A(x,lower),A(x,upper),A(x,upper,28),A(x,lower,28)],hot,0,face*.19*u)
      line(A(x,lower),A(x,upper),hot,2.6,face*u)
      bloom(q,54,hot,.63*face*u);disc(q,9,K,face*u);ring(q,9,rod,3,face*u)
      disc(A(x,lower),5,W,u*face)
   }
   dash(A(1,-.08),A(1,1.62),hot,2,face*.64*u)
   const y=mix(.10,.77,track),labelAlpha=lit*(1-e(761,785))
   for(const sign of [-1,1]){
      const x=1+sign*d,b=A(x,y),a=A(1+sign*eyelet,y)
      line(a,b,rod,3,labelAlpha)
      for(const h of [x,1+sign*eyelet])line(A(h,y-.022),A(h,y+.022),hot,3.4,labelAlpha)
      ink(A(1+sign*d*.5,y),'δ',41,rod,labelAlpha,0,-13,roll)
   }
   const s=1.86-.43*track
   const ax=A(s,1),bx=A(s,1+eps)
   line(ax,bx,W,3,face)
   for(const h of [1,top])line(A(s-.017,h),A(s+.017,h),W,3,face)
   ink(A(s,1+eps/2),'ε',46,W,face,31,10,roll)
 }
 if(axes>.001){
    if(f>=665)line(baseline(-1700),baseline(2100),W,4.95*zoom,axes*(1-.47*span))
    for(const [a,b] of [[-.45*rise,-.064*(1-span)],[.064*(1-span),rise*1.55]]){
       if(a<b)line(A(0,a),A(0,b),ice,3.3,axes*rise)
    }
    const ticks=e(649,684)*axes
    for(let j=1;j<=40;j++){
       const h=j%10===0?.051:.019
       line(A(j/20,0),A(j/20,-h),W,j%10?1.45:3.3,ticks*.9)
       if(j<=30)line(A(0,j/20),A(-h*.66,j/20),ice,j%10?1.6:3.3,ticks*.95)
    }
    ink(O,'0',29,L,ticks,-21,34);ink(A(0,1),'1',32,W,ticks,-36,9)
    ink(A(1,0),'1',34,W,ticks,0,44);ink(A(2,0),'2',31,L,ticks,0,44)
 }
 const wire=e(773,823)
 dash(A(-3,1),A(3,1),W,2.8,(1-wire)*rise*.84)
 if(f>=665){
    const fade=1-e(820,854)
    const gap=(14+macro*13)/(X*zoom)
    const graph=(a,b,color,w,alpha)=>{
       if(a>=b||alpha<.001)return
       const pts=Array.from({length:121},(_,i)=>{const x=mix(a,b,i/120);return A(x,ordinate(x))})
       poly(pts,color,w,alpha)
    }
    for(const [a,b] of [[-.18,1-gap],[1+gap,2.16]]){
       graph(a,b,L,3.3,span*fade*.68)
       graph(Math.max(lo,a),Math.min(hi,b),'#9B7DFD',24,lit*.27)
       graph(Math.max(lo,a),Math.min(hi,b),W,6.2,lit)
    }
    graph(-.002,send,V,24,fade*.32)
    graph(-.002,send,W,5+4*macro,fade)
    if(f<835){
       const a=e(752,790)*(1-e(800,834))
       line(orange,A(send,1),hot,2.4,a)
       dash(A(send,1),Q,hot,3.8,a)
       ink(orange,'me',40,'#FFC09B',a,-54,59)
       ink(Q,'you',38,ice,a,34,-57)
    }
    g.save();g.globalAlpha=fade;nova(g,...orange.slice(0,2),18+11*macro,true);g.restore()
 }
 if(wire)line(A(-4,1),Q,W,5+5*macro*(1-exit),wire)
 // Keep the limit visibly punctured, even under the most extreme magnification.
 const hole=e(653,684)*(1-e(816,853)),rr=13+14*macro
 if(hole){
    bloom(Q,137+59*macro,'#7053EE',hole)
    bloom(Q,58+44*macro,'#AAA3FF',.88*hole)
    disc(Q,rr,K,hole);ring(Q,rr,'#EAE7FF',4.6,hole)
 }
 const footer=e(677,699)*(1-e(754,778))
 if(footer){
    const y=839
    const shelf=g.createLinearGradient(0,y-79,0,y+30)
    shelf.addColorStop(0,'#12111E00');shelf.addColorStop(.48,'#12111EF2');shelf.addColorStop(1,'#12111EF2')
    g.save();g.globalAlpha=footer;g.fillStyle=shelf;g.fillRect(-4,y-79,1610,150);g.restore()
    D.text(g,'|f(x) − 1| < ε',786,y,{size:43,color:ice,align:'right',alpha:footer})
    poly([[825,y-29],[810,y-14],[825,y+1]],W,3.2,footer)
    for(const h of [y-18,y-10])line([816,h],[852,h],W,2.9,footer)
    D.text(g,'0 < |x − 1| < δ',872,y,{size:43,color:rod,alpha:footer})
 }
 if(f>=816){g.save();g.globalAlpha=e(816,853);nova(g,Q[0],Q[1],19+11*(1-exit),false);g.restore()}
 g.restore()
}
