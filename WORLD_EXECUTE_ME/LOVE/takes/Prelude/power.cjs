'use strict'
const {PI,sin,cos,hypot,min,max,abs,exp}=Math
const {E,S,mix,clamp,family}=require('../Rush/type.cjs')
const {nova}=require('../../src/nebula10.cjs')
const K='#13121E',I='#211B3C',W='#FAF7EF',L='#C6B8FC',V='#8862FA',A='#FF572D',T=2*PI
const band=(x,y,w,h,b=0)=>[[x+b,y],[x+w-b,y],[x+w,y+b],[x+w,y+h-b],[x+w-b,y+h],[x+b,y+h],[x,y+h-b],[x,y+b]]
const ring=(x,y,r,n=84,p=0)=>Array.from({length:n},(_,i)=>[x+r*cos(p+i*T/n),y+r*sin(p+i*T/n)])
const loop=(fn,n=48)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function grad(g,x,y,u,v,cols){
 const s=g.createLinearGradient(x,y,u,v)
 cols.forEach((c,i)=>s.addColorStop(i/(cols.length-1),c))
 return s
}
function glow(g,x,y,r,col,a){
 if(a<.001)return
 const q=g.createRadialGradient(x,y,0,x,y,r)
 q.addColorStop(0,col);q.addColorStop(.24,col+'73');q.addColorStop(1,col+'00')
 g.save();g.globalCompositeOperation='screen';g.globalAlpha*=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
module.exports=(g,f)=>{
 const e=(a,b)=>E(a,b,f), hit=e(1,18), contact=hit+.023*sin((f-18)*.53)*e(17,21)*(1-e(21,39))
 const arc=e(32,128), run=S(19,118,f), approach=e(86,153), level=e(120,205)
 const d=mix(128,1380,run), cx=mix(14,1380,.69*arc+.31*run), cy=0
 const zoom=1.61-.58*e(15,72)+.38*e(66,104)-.53*approach+.28*e(151,193)+1.91*e(192,232)
 const tilt=.91-.43*e(12,70)+.43*e(81,132)-.91*level
 const roll=-.24+.32*e(0,78)-.33*e(75,147)+.25*level
 const yaw=-.22+.4*e(15,82)-.18*e(84,148)
 const co=cos(roll),si=sin(roll),ca=cos(tilt),sa=sin(tilt),cb=cos(yaw),sb=sin(yaw)
 function project(x,y,z=0){
  x-=cx;y-=cy
  let u=cb*x-sb*z,D=sb*x+cb*z,v=y*ca+D*sa,t=zoom*1640/max(130,1640+y*sa-D*ca)
  return [800+(u*co-v*si)*t,450+(v*co+u*si)*t,t]
 }
 function paint(pts,c,w=0,opacity=1,close=false){
   if(opacity<=.001)return
   g.beginPath();for(let i=0;i<pts.length;i++){const a=pts[i];i?g.lineTo(...a.slice(0,2)):g.moveTo(a[0],a[1])}
   if(close)g.closePath();const prev=g.globalAlpha;g.globalAlpha*=clamp(opacity)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
   g.globalAlpha=prev
 }
 const flat=(ps,z)=>ps.map(([x,y,h=0])=>project(x,y,h+z))
 const line=(ps,z,c,w=1,a=1,close=false)=>paint(flat(ps,z),c,w*zoom,a,close)
 const fill=(ps,z,c,a=1)=>paint(flat(ps,z),c,0,a)
 function raised(ps,z,t,face,side,outline,w=1){
    const top=flat(ps,z),bot=flat(ps,z-t)
    paint(bot,side)
    for(let j=0;j<ps.length;j++){
      let k=(j+1)%ps.length
      paint([top[j],top[k],bot[k],bot[j]],side)
    }
    paint(top,face)
    if(outline)paint(top,outline,w*zoom,1,true)
 }
 function mark(str,x,y,z,size,col,a=1,spacing=0){
    if(a<=.005)return
    const p=project(x,y,z),q=project(x+1,y,z),r=project(x,y+1,z)
    g.save();g.transform(q[0]-p[0],q[1]-p[1],r[0]-p[0],r[1]-p[1],p[0],p[1])
    g.font='bold '+size+'px "'+family+'"';g.textAlign='center';g.textBaseline='middle'
    g.globalAlpha*=clamp(a);g.fillStyle=col
    if(spacing)[...str].forEach((ch,i)=>g.fillText(ch,(i-(str.length-1)/2)*spacing,0))
    else g.fillText(str,0,0)
    g.restore()
 }
 const base=grad(g,0,0,1480,930,['#151123','#261C4A','#120E21','#17152A'])
 g.fillStyle=base;g.fillRect(0,0,1600,900)
 glow(g,1000-350*run,300+120*run,840,'#7456DD',.36)
 // Etched traces fan out from the powered copper line on two separate planes.
 for(let l of [-1,1]){
   for(let i=0;i<13;i++){
    let y=l*(125+i*24),j=(i%4)*21,k=(i%3)*125
    const p=[[-1550,y,l*6],[-370+k,y],[120+k,y+l*(410+j)],[630+j*4,y+l*(410+j)],[1010+j*4,y+l*(82+j)],[1450+k,y+l*(82+j)],[1900+k,y+l*491],[3200,y+l*491]]
    line(p,-156,L,i%4===0?1.85:.96,.18)
    line(ring(120+k,y+l*(410+j),i%3?4:11,16),-154,L,1.5,.42,true)
    if(i%4===0)line(p,-154,A,1.95,.45*e(20+i,38+i)*(1-e(75,140)))
   }
 }
 // Fine index marks and an etched physical legend, visible only in macro.
 for(let j=0;j<4;j++){
   const r=232+j*43
   line(ring(-279,0,r,128),-82,j?L:W,j===1?2.5:1,.35,true)
 }
 for(let i=0;i<80;i++){
   let a=i*T/80,u=cos(a),v=sin(a),r=i%5===0?311:294
   line([[-279+u*278,v*278],[-279+u*r,v*r]],-81,L,i%5===0?2:1,.6)
 }
 // The receiving capsule has the same footprint as the central world "seed".
 const card=band(894,-365,1230,730,135)
 fill(card,-89,K,.92);line(card,-88,V,5,.67,true)
 for(let i=0;i<4;i++)line(band(924+12*i,-334+12*i,1110-24*i,668-24*i,110),-83,L,1,.19,true)
 for(let i=0;i<12;i++){
   const r=216+(i%3)*26,j=i*T/12
   line(loop(t=>[1380+r*cos(j+t*.41),r*sin(j+t*.41)],22),-68,i%3?L:V,i%3?2:11,.76)
 }
 // Inset bus and conductor. Direction is indicated by the travelling code.
 for(const [x,end] of [[-1650,-279],[89,1380]]){
   raised(band(x,-62,end-x,124,20),-23,35,'#2E2156',K,V,2)
   for(let s of [-1,1]){
    line([[x,s*48],[end,s*48]],-17,L,2,.8)
    line([[x,s*55],[end,s*55]],-16,W,1,.5)
    for(let n=x+18;n<end-21;n+=22)line([[n,s*48],[n,s*39]],-14,L,1.6,.72)
   }
   fill(band(x,-29,end-x,58,8),-16,K)
   line([[x,0],[end,0]],-10,L,3,.52)
   if(x<0||f>=18){
     const hi=x<0?end:min(d,end)
     line([[x,0],[hi,0]],-9,A,16,.47)
     line([[x,0],[hi,0]],-8,'#FF9B58',6,.92)
     line([[x,0],[hi,0]],-7,W,2)
   }
 }
 if(f<134){
  // Two enamel pivot contacts. The blade really rotates on the left bearing.
  for(const x of [-279,89]){
   raised(ring(x,0,115),-16,35,grad(g,380,350,830,650,['#8571D7','#433587','#927BDB']),K,L,1)
   fill(ring(x,0,96),-14,K);line(ring(x,0,87),-13,L,2,1,true)
   raised(ring(x,0,64),9,22,W,'#8272C4',I,2)
   fill(ring(x,0,46),10,x<0||f>=18?A:V)
   fill(ring(x,0,29),11,K)
   line(ring(x,0,23),12,W,3,1,true)
  }
  const a=-.609*(1-contact)
  const arm=(u,y,z)=>[-279+u*cos(a)-z*sin(a),y,u*sin(a)+z*cos(a)+16]
  // Positive display Y is near the lens. Raise the blade away from the contact.
  const xy=band(-40,-38,454,76,26).map(([x,y])=>arm(x,y,0))
  raised(xy,0,23,W,'#7464B8',K,2)
  line([arm(42,0,4),arm(333,0,4)],0,K,28)
  line([arm(42,0,6),arm(333,0,6)],0,A,5)
  for(const x of [0,368]){
   const q=ring(x,0,26,42).map(([u,y])=>arm(u,y,6))
   fill(q,2,I);line(q,3,L,2,1,true)
   const p=arm(x,0,10)
   const b=project(...p);nova(g,b[0],b[1],x?16+20*e(12,18)*(1-e(19,32)):13,true)
  }
  mark('power.on()',-45,206,-39,34,W,1-e(36,54))
  const p=project(89,0,25)
  glow(g,p[0],p[1],340,'#FF5730',.86*e(13,18)*(1-e(19,41)))
  for(let i=0;i<3;i++)line(ring(89,0,62+(168+i*35)*S(16+i*3,52,f)),28,W,2,.85*e(15,18)*(1-e(18+i*3,48,f)),true)
 }
 if(f>=18){
   const text='power.on();'
   for(let i=0;i<text.length;i++){
     let x=d-65-(text.length-1-i)*26
     if(x<200)continue
     const lit=E(200,315,x)*(1-e(97,124))
     fill(band(x-14,-24,28,48),-6,K,lit)
     mark(text[i],x,0,-5,37,i<5?'#FFA26E':W,lit)
   }
   let [x,y,t]=project(d,0,20)
   nova(g,x,y,26*t*(1-e(102,121)),true)
 }
 // Interlocking glass covers: a physical pair of braces around the new signal.
 const seal=E(110,155,f), latch=E(151,185,f), lock=E(180,195,f)
 const br=307-70*seal-32*latch
 for(let sign of [-1,1]){
  const off=sign*((1-seal)*460+(1-latch)*72)
  g.save();g.globalAlpha*=e(44,89)
  function pts(r,yy=0){
   let p=[[0,-r],[.55*r,-r],[r,-r*.56],[r,r*.56],[.55*r,r],[0,r]]
   return p.map(([x,y])=>[1380+off+sign*x,y+yy])
  }
  const thick=pts(br).concat(pts(br-34).reverse())
  raised(thick,50,34,sign<0?'#D6CAFF':W,'#6750AD',I,2)
  line(pts(br-12),51,K,2,.82)
  line(pts(br+14),31,L,1,.65)
  line(pts(br-54),42,V,6,.94)
  fill(pts(br-36),36,sign<0?'#CBBFFF':'#AC91FD',.19)
  line(pts(br-39),52,W,2,.81)
  for(let j=0;j<19;j++)line([[1380+off+sign*(br-30),-85+j*9.4],[1380+off+sign*(br-(j%3?23:15)),-85+j*9.4]],53,K,1.7,.82)
  for(const l of [-1,1])fill(ring(1380+off+sign*(br-23)*.53,l*(br-20),6,12),54,l>0?V:A)
  g.restore()
 }
 const [x,y,t]=project(1380,0,0)
 if(f>=86){
    const stable=E(191,217,f)
    for(let i=0;i<3;i++){
     const a=f*.021+i*T/3,r=101+35*seal+22*(1-latch)
     line(loop(u=>[1380+r*cos(a+u*1.71),r*sin(a+u*1.71)]),33,L,1.3,seal)
    }
    for(const sign of [-1,1]){
     const r=87+55*(1-latch)
     mark(sign===-1?'{':'}',1380+sign*r,0,39,103,W,e(103,149)*(1-e(191,209)))
    }
    mark('seal(me)',1380,305,29,36,W,e(126,155)*(1-e(183,204)))
    glow(g,x,y,480,'#FF7E4E',.48*lock)
    const rr=(35+6*sin(f*.115))*t
    nova(g,x,y,rr*e(98,118),true)
    // Light propagates from inside the capsule to the unexposed paper.
    if(f>=187){
      const r=1440*E(187,219,f)
      g.save();g.beginPath()
      for(const [u,v] of band(-r,-r,2*r,2*r,.44*r))g.lineTo(x+u,y+v)
      g.closePath();g.clip()
      g.fillStyle=W;g.fillRect(0,0,1600,900)
      for(let j=0;j<3;j++)paint(band(x-r+j*8,y-r+j*8,2*r-16*j,2*r-16*j,.44*r),V,j===1?5:1,.82,true)
      for(let i=0;i<5;i++)line(ring(1380,0,32+15*i+18*lock),0,'#AE9CC9',.65,.61*(1-e(195,221)),true)
      nova(g,x,y,mix(rr,39,stable),true);g.restore()
    }
 }
}
