'use strict'
// Draw on the second pane, in pendant coordinates. The receiver itself
// is one plane nearer and is drawn by port() after the pane.
const {S,mix,clamp}=require('../../src/space5.cjs')
const {nova}=require('../C1-silhouette/light.cjs')
const {glow}=require('../../src/light6.cjs')
const {glyph}=require('./glyph.cjs')
const {min,max,PI}=Math
const T=2*PI
const hot='#FF5229',ice='#8063FF',ivory='#FFF8E8'
function pen(g,points,c,w,a=1){
 if(a<.002||points.length<2)return
 g.save()
 g.globalAlpha*=min(1,a)
 g.strokeStyle=c;g.lineWidth=w
 g.beginPath();g.moveTo(...points[0])
 for(let i=1;i<points.length;i++)g.lineTo(...points[i])
 g.stroke()
 g.restore()
}
function ripple(g,cx,cy,r,tone,weight,alpha){
 if(alpha<.002)return
 g.save()
 g.globalAlpha*=alpha
 g.strokeStyle=tone
 g.lineWidth=weight
 g.beginPath();g.arc(cx,cy,r,0,T);g.stroke()
 g.restore()
}
// Landmarks are horizontal distances from the target. Keep a long flat
// segment at both ends so neither the pendant nor the response masks the spike.
const marks=[[0,0],[86,0],[118,-2],[154,-26],[184,-27],[217,-3],[241,0],
 [261,0],[279,61],[314,-158],[343,28],[363,-7],[383,-8],[401,-23],
 [416,-9],[435,-9],[673,-14]]
function trace(x){
 for(let i=1;i<marks.length;i++){
   const [b,v]=marks[i]
   if(x>b)continue
   const [a,u]=marks[i-1]
   const s=clamp((x-a)/(b-a))
   const fraction=i>=8&&i<=11?mix(s,S(0,1,s),.29):S(0,1,s)
   return mix(u,v,fraction)
 }
 return -14
}
// A nearly constant optical velocity around the sharp R wave keeps the
// front visible for several frames on each edge, even at a small scale.
const distance=[0]
for(let x=1;x<=675;x++){
  distance.push(distance[x-1]+Math.hypot(1,.78*(trace(x)-trace(x-1))))
}
function locate(q){
  let a=0,b=675
  const s=(1-q)*distance[675]
  while(b-a>1){
    const mid=(a+b)>>1
    if(distance[mid]<=s)a=mid
    else b=mid
  }
  return a+(s-distance[a])/(distance[b]-distance[a])
}
// Use the trace's arc length. Stretch the recovery after the sharp
// R peak without slowing the last approach into the violet light.
const start=6.62
const q=x=>1-distance[x]/distance[675]
const stops=[[start*360/13,0],[195,q(314)],[202.4,q(279)],[221,1]]
function plan(f){
 const i=stops.findIndex(([x])=>x>f)
 if(i<0)return 1
 if(!i)return 0
 const [a,x]=stops[i-1],[b,y]=stops[i]
 const rate=j=>(stops[j+1][1]-stops[j][1])/(stops[j+1][0]-stops[j][0])
 const vel=j=>2*rate(j)*rate(j-1)/(rate(j)+rate(j-1))
 const u=(f-a)/(b-a),h=i===1?rate(0):vel(i-1),k=i===3?.64*rate(2):vel(i)
 return mix(x,y,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*h-u*k)
}
module.exports=function pulse(g,P,t,k){
 if(t<5.8||t>14.72)return
 const [x,y]=P.start
 const draw=plan(t*360/13),head=locate(draw)
 const arrive=S(7.956,8.055,t),retire=S(8.50,8.92,t)
 const memory=S(11.06,11.41,t)*(1-S(14.5,14.71,t))
 const strength=1-retire+.77*memory
 if(strength<.001)return
 g.save()
 g.lineJoin='round';g.lineCap='round'
 if(t<7.17){
   const warm=S(5.8,6.32,t)
   const pump=S(6.38,6.61,t)*(1-S(6.61,6.97,t))
   glow(g,x,y,140+39*pump,hot,warm*(.13+.28*pump)*(1-S(6.78,7.1,t)))
   for(const t0 of [5.90,6.42]){
     const q=(t-t0)/.69
     if(q<=0||q>=1)continue
     ripple(g,x,y,105+81*q,hot,3.1-q,S(0,.16,q)*(1-q)**2*.86)
   }
 }
 // In the first few frames the jewel eclipses the wake, then drifts
 // independently. Its horizontal displacement sets the exposed length.
 const tail=min(x-96,470+148*(1-S(6.62,7.05,t)))
 if(head<tail){
   const build=(a,b)=>{
     const first=Math.ceil(a),last=Math.floor(b)
     const n=max(1,last-first+2)
     return Array.from({length:n+1},(_,i)=>{
       const u=i===0?a:i===n?b:first+i-1
       const foot=S(399,max(415,tail),u)
       return [u,mix(trace(u),y,foot*.66)]
     })
   }
   const line=build(head,tail)
   const band=g.createLinearGradient(0,0,tail,0)
   band.addColorStop(0,'#FFAA70');band.addColorStop(.44,hot)
   band.addColorStop(.79,'#EE3E20');band.addColorStop(1,'#E4472400')
   pen(g,line,'#35245277',10,strength*.86)
   pen(g,line,ivory,8,strength*.92)
   pen(g,line,band,5.4,strength)
   const trail=build(head,min(head+89,tail))
   pen(g,trail,hot,17,(1-arrive)*.16)
   pen(g,trail,ivory,2.6,(1-arrive)*.93)
   // Each sample changes from an operator into a tick as the front passes.
   for(let n=0;n<15;n++){
     const at=62+n*26
     if(at<16||at>tail-5)continue
     const u=at-head
     const a=S(-38,-14,u)*(1-S(4,67,u))*(1-arrive)
     if(a>0)glyph(g,n%2?'+':'-',at,trace(at)+31,20,at<172?'#F6EAFF':'#632E80',a*.85)
   }
   // An answering deflection is a smaller, delayed copy. Its first
   // crest is emitted only once the outbound trace has hit the origin.
   if(t>7.944&&t<8.68){
     const v=clamp((t-7.944)/.357),span=303*v
     const echo=Array.from({length:110},(_,i)=>{
        const z=span*i/109
        return [z,trace(2.12*z)*-.42+14*S(0,40,z)]
     })
     const a=S(0,.12,v)*(1-S(8.24,8.68,t))
     pen(g,echo,'#FEF5FF',7,a*.93)
     pen(g,echo,ice,4.1,a)
     ripple(g,0,0,33+124*v,'#CAB7FF',2.8,a*(1-v))
   }
 }
 const before=t<start
 const tip=before?P.start:[head,trace(head)]
 const bead=before?S(5.80,6.06,t):1-arrive+memory
 if(bead>.001){
   const swell=S(6.38,6.62,t)*(1-S(6.62,6.97,t))
   g.save()
   g.globalAlpha*=bead
   glow(g,...tip,89,hot,.35)
   nova(g,...tip,18+7*swell+6*memory,true)
   g.restore()
 }
 g.restore()
}
