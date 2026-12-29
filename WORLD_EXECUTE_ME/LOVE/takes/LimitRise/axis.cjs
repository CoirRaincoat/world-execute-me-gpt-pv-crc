'use strict'
const prelude=require('../Bloom/aloom.cjs')
const {nova,clock}=require('../../src/nebula10.cjs')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const {sin,cos,PI,exp}=Math,TAU=2*PI
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){
  t=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return t*t*t*(10+t*(6*t-15))
}
// Integrate a rising closing speed. Only the last twelve frames settle
// onto the terminal of the switch. Distance and speed agree at the join.
function pursuit(f){
 const rise=65,brake=12,power=2.32
 const t=Math.max(0,f-792),u=Math.min(1,t/rise)
 const b=Math.max(0,Math.min(1,(t-rise)/brake))
 return (rise/power*u**power+brake*(b-b**3+.5*b**4))/(rise/power+.5*brake)
}
module.exports=function axisPreview(g,f,variant){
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

 // x=1 is excluded. Use units of the remaining neighbourhood: on the
 // parabola, resolving a horizontal interval 1/M resolves 1/M² in y.
 // Both rulers, the glass edges and the ray use these same coordinates.
 const D=require('../Bloom/type.cjs'),hot='#FF9365',ice='#C0B2FF',rod='#FFC8A3'
 const X=578,Y=408
 const open=e(664,682),pan=e(680,707),lift=e(696,723),bank=e(723,764)
 // The x ruler is also the tangent passed on from the windows.
 // Bank its actual screen direction. Yaw and pitch must not inadvertently
 // accelerate its tilt when the lens gets close to the tangent.
 const exit=e(837,871),flight=e(745,793),track=e(754,790)
 const drift=e(783,828),final=e(820,863),sweep=flight*(1-exit)
 const cam=variant.camera({f,drift,final})
 const yaw=mix(mix(-.23*open+.46*lift-.68*bank,cam.yaw,flight),0,exit)
 const pitch=mix(mix(.10*open-.36*lift+.51*bank,cam.pitch,flight),0,exit)
 const tilt0=-.032*open+.21*lift-.40*bank
 const phase=Math.atan2(sin(pitch)*sin(yaw),cos(yaw))
 const roll=mix(tilt0,cam.angle*(1-exit)+phase,e(745,777))
 const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 const slip=e(695,718)-e(722,748),slip2=e(753,775)-e(777,801)
 const follow=e(746,788)
 const ox=mix(mix(800+X-428*open+96*pan-32*lift+30*bank+84*slip,cam.ox,follow),331,exit)
 const oy=mix(mix(450-Y+232*open+41*pan-29*lift+12*bank+67*slip,cam.oy,follow),686,exit)
 const lens=mix(1550+290*open-470*bank,cam.lens,flight)
 function p(x,y,z=0){
   const u=cy*x-sy*z,d=sy*x+cy*z,v=cp*y-sp*d
   const k=lens/Math.max(135,lens-sp*y-cp*d)
   return [ox+k*(u*cr-v*sr),oy+k*(u*sr+v*cr),k]
 }
 // Each sprint gets shorter in world space. Its tail remains in the
 // previous camera's neighbourhood until the new ruler runs past it.
 // From the third window on, focus follows the runner. The absolute
 // distance shrinks smoothly while a unit on the x ruler expands by 1/r.
 const baseM=1+.08*pan+2.60*e(698,723)+.32*e(717,750)
 const aspect=mix(1-.42*slip,cam.aspect,track)*(1-exit)
 const early=t=>1-.63*ease(671,706,t)-.083*ease(689,729,t)-.181*ease(723,750,t)-.035*ease(739,779,t)
 const remaining=t=>{
    // Accelerate through progressively smaller neighbourhoods. The
    // final term keeps graduations advancing as the view turns broadside.
    const u=Math.max(0,t-761),late=Math.max(0,t-833)
    return early(t)*exp(-.00047*u*u-.00000426*u*u*u-.0028*late*late)
 }
 const rem=remaining(f)
 // Instead of stacking two lens moves, solve one magnification from
 // the projected chord. The graph and its divisions use the same scale.
 let M=baseM
 if(f>748){
   const target=225+343*e(751,792)-498*pursuit(f)-35*e(868,888)
   let lo=0,hi=1.6
   for(let j=0;j<28;j++){
     const mid=(lo+hi)/2
     const [x,y]=p(-X*mid,Y*mid*mid*aspect)
     if(Math.hypot(x-ox,y-oy)<target)lo=mid
     else hi=mid
   }
   M=mix(baseM,(lo+hi)/(2*rem),e(748,758))
 }
 const s=-rem*M
 const A=(u,v,z=0)=>p(X*u,-Y*v*aspect,z)
 const curve=x=>A(x,-x*x)
 const O=A(-M,-M*M),Q=A(0,0),orange=curve(s)
 const enter=e(663,687),axes=1-e(695,710),fade=1-e(850,869),face=e(668,688)*(1-e(753,781))
 const wire=e(843,868),macro=e(711,802)
 if(f<665){
   const a=A(-M+.001,-M*M)
   g.save();g.translate(O[0],O[1]);g.rotate(Math.atan2(a[1]-O[1],a[0]-O[0]))
   g.scale(O[2],O[2]);g.translate(-800,-450);prelude(g,f);g.restore()
 }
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
 // ε = δ² exactly. Translate ±δ and ±ε into the two current ruler scales.
 const delta=.60-.40*e(693,706)-.15*e(747,761)-.04*e(795,807)
 const d=delta*Math.min(M,24)*(1-e(754,783)),h=d*d
 const span=e(677,695),lit=span*face
 const pulse=exp(-Math.abs(s+d)*14)*lit
 const film=(a,b,c,v,z,color,opacity)=>poly([A(a,c,z),A(b,c,z),A(b,v,z),A(a,v,z)],color,0,opacity)
 if(f>747)variant(g,{f,p,X,Y,aspect,curve,rem,M,remaining,Q,orange,roll,flight,track,sweep})
 if(face>.001){
   bloom(A(0,0,-375),813,V,.28*face)
   // The last intersection remains on the outgoing pane of glass.
   // Its calibrated edge runs past the lens as we enter the next band.
   for(const [r,start] of [[.6,693],[.2,747],[.05,795]]){
      const u=r*M,z0=e(start,start+9),strength=z0*(1-e(start+19,start+30))
      if(strength<.001)continue
      const z=281*u*(1-e(752,777)),tone=hot
      const v=-u*u
      poly([A(-u,3,0),A(-u,-5,0),A(-u,-5,z),A(-u,3,z)],tone,0,strength*.075)
      line(A(-u,-5),A(-u,3),rod,2.4,strength*.45)
      line(A(-u,-5,z),A(-u,3,z),rod,4.1,strength*.55)
      for(let i=-15;i<=10;i++){
         const vy=i*u*u*.32
         line(A(-u,vy,z),A(-u,vy,z-(i%5?34:85)*u*(1-e(752,777))),rod,2.6,strength*.75)
      }
      if(v>-3){
         line(A(-u,v),A(-u,v,z),rod,3.2,strength*.72)
         ring(A(-u,v),10,rod,2.5,strength)
         line(A(-2.8,v,-104*u),A(2.4,v,-104*u),ice,2.3,strength*.53)
      }
   }
   const l=-2.9,r=2.3
   film(l,r,-h,h,0,V,face*.205)
   for(const v of [h,-h]){
      poly([A(l,v),A(r,v),A(r,v,-72),A(l,v,-72)],ice,0,face*.104)
      line(A(l,v),A(r,v),ice,2.7,face*.91)
      line(A(l,v,-72),A(r,v,-72),ice,1.3,face*.33)
   }
   const lower=mix(-h,-5,span),upper=mix(-h,3,span)
   film(-d,d,lower,upper,0,'#FF784C',.132*lit)
   for(const x of [-d,d]){
      const q=curve(x)
      poly([A(x,lower),A(x,upper),A(x,upper,112*(1-e(753,777))),A(x,lower,112*(1-e(753,777)))],hot,0,lit*.14)
      line(A(x,lower),A(x,upper),hot,2.8,lit)
      line(A(x,lower,112*(1-e(753,777))),A(x,upper,112*(1-e(753,777))),hot,1.35,lit*.44)
      bloom(q,61+63*pulse,hot,(.56+.35*pulse)*lit)
      disc(q,9,K,lit);ring(q,9,rod,3,lit)
   }
   dash(A(0,-2.15),A(0,1.62),hot,2,lit*.63)
   const a=lit*(1-e(751,766)),y=-.85+.015*lift-.58*slip2-.54*slip
   for(const sign of [-1,1]){
      const x=sign*d,eyelet=sign*.018
      line(A(eyelet,y),A(x,y),rod,3,a)
      for(const u of [x,eyelet])line(A(u,y-.024),A(u,y+.024),hot,3.5,a)
      ink(A(x*.5,y),'δ',42,rod,a,0,-13,roll)
   }
   const xpos=Math.max(.09,d-.13)
   line(A(xpos,0),A(xpos,h),W,3,a)
   for(const v of [0,h])line(A(xpos-.018,v),A(xpos+.018,v),W,3,a)
   ink(A(xpos,h/2),'ε',47,W,a,-33,mix(-39,10,ease(.095,.21,h*aspect)),roll)
 }
 if(axes>.001&&f>=665){
    line(A(-3,-M*M),A(2.7,-M*M),W,4.95,axes*(1-.53*enter))
    line(A(-M,-1.5),A(-M,.67),ice,3.4,axes*enter)
    const ticks=enter*axes
    for(let j=1;j<=40;j++){
       const h=j%10===0?.051:.019
       line(A((j/20-1)*M,-M*M),A((j/20-1)*M,-M*M-h),W,j%10?1.45:3.3,ticks*.9)
       if(j<=30)line(A(-M,(j/20-1)*M*M),A(-M-h*.66,(j/20-1)*M*M),ice,j%10?1.6:3.3,ticks*.95)
    }
    ink(O,'0',29,L,ticks,-21,34);ink(A(-M,0),'1',32,W,ticks,-36,9)
    ink(A(0,-M*M),'1',34,W,ticks,0,44);ink(A(M,-M*M),'2',31,L,ticks,0,44)
 }
 dash(A(-3,0),A(3,0),W,2.8,(1-wire)*enter*.74*(1-track))
 if(wire)line(A(-4,0),Q,W,5+3*macro*(1-exit),wire)
 const rr=14+15*macro
 const hole=e(665,688)*(1-e(754,781))
 if(hole){
    bloom(Q,143+44*macro,'#7053EE',hole*.86)
    bloom(Q,59+35*macro,'#AAA3FF',.78*hole)
 }
 if(f>=665){
    const gap=rr/X
    const graph=(a,b,color,w,alpha)=>{
       if(a>=b||alpha<.001)return
       const pts=Array.from({length:97},(_,i)=>curve(mix(a,b,i/96)))
       poly(pts,color,w,alpha)
    }
    for(const [a,b] of [[-1.95,-gap],[gap,1.94]]){
       graph(a<0?mix(a,Math.max(a,s),track):a,b,L,3.8,enter*fade*.74*(a>0?1-.87*track:1))
       graph(Math.max(-d,a),Math.min(d,b),'#9B7DFD',23,lit*.26)
       graph(Math.max(-d,a),Math.min(d,b),W,6.4,lit)
    }
    graph(Math.max(-1.95,-M),s,V,21,fade*.34*(1-track))
    graph(Math.max(-1.95,-M),s,W,5+3*macro,fade*(1-track))
    // Marks live at fixed abscissae (tenths, hundredths and thousandths).
    // Their separation makes the real change of scale visible in motion.
    for(const unit of [.1,.025,.005,.001]){
       const step=unit*M
       const weight=ease(.023,.068,step)*(1-ease(.146,.28,step))*enter*(1-e(759,779))
       if(weight<.002)continue
       for(let j=1;j*step<1.94;j++){
          const x=-j*step,a=weight*ease(.085,.19,-x)*ease(.028,.085,Math.abs(x-s))
          const p=curve(x),p2=curve(x+.001)
          const maxLen=(j%4===0?16:8)*p[2]
          const k=maxLen/Math.hypot(p[0]-p2[0],p[1]-p2[1])
          const nx=(p[1]-p2[1])*k,ny=(p2[0]-p[0])*k
          line([p[0]-nx,p[1]-ny],p,x<s?rod:ice,j%4?2.3:3,a*.95)
       }
    }
    // Motion exposure samples actual prior positions in the current
    // projection. The flare rolls over the glass as the point crosses it.
    const total=Math.min(.58,(remaining(f-9)-rem)*M)
    const speed=Math.min(1,total/.21)*(1-track)
    if(speed>.001&&fade>.001){
       const tail=curve(s-total)
       const flare=g.createLinearGradient(tail[0],tail[1],orange[0],orange[1])
       flare.addColorStop(0,'#FF3B1000');flare.addColorStop(.55,'#FF5B2978');flare.addColorStop(1,'#FFBD79')
       graph(s-total,s,flare,22+10*macro,.70*speed*fade)
       graph(s-total,s,flare,9+3*macro,speed*fade)
       bloom(orange,101+52*speed,R,.26*speed*fade)
    }
    const id=e(770,789)*(1-e(832,848))
    ink(orange,'me',37,'#FFC09B',id,-104,-64)
    ink(Q,'you',36,ice,id,85,-72)
    if(f>842){
       const strength=e(842,856)*(1-e(866,886))
       const trail=curve(s-.37)
       const flame=g.createLinearGradient(trail[0],trail[1],orange[0],orange[1])
       flame.addColorStop(0,'#FF572100');flame.addColorStop(1,'#FF6B38')
       graph(s-.37,s,flame,6+10*(1-exit),strength)
    }
    g.save()
    g.globalAlpha=1-.12*e(863,882)
    nova(g,...orange.slice(0,2),18+12*macro+5*speed+33*sweep-15*exit-3*e(873,886),true)
    g.restore()
 }
 if(hole){
    disc(Q,rr,K,hole);ring(Q,rr,'#EAE7FF',4.6,hole)
 }

 const footer=e(677,699)*(1-e(745,764))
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
 if(f>754){
    g.save();g.globalAlpha=e(754,781)
    nova(g,Q[0],Q[1],19+19*(1-exit),false);g.restore()
 }
 if(f>=863){
   require('../Bloom/contact.cjs').hinge(g,f-886,true)
   require('../Bloom/b.cjs')(g,f-886,D)
 }
 g.restore()
}
