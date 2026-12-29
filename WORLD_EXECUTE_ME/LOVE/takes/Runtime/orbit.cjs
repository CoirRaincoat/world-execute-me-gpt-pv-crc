'use strict'
// A final revolution starts at the measured gap. Each of the three
// co-located returns casts two filaments into the six-part ornament.
const {PI,sin,cos,max,min,abs}=Math,T=PI*2
const {S,mix,clamp}=require('../../src/space5.cjs')
const {glow}=require('../../src/light6.cjs')
const {hero}=require('../../src/filament7.cjs')
const art=require('../../src/blossom7.cjs')
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function E(a,b,t){const u=clamp((t-a)/(b-a));return u**3*(10+u*(6*u-15))}
function fade(g,a,fn){
 if(a<.001)return
 g.save();g.globalAlpha*=min(1,a);fn();g.restore()
}
function path(g,P,c,w=0){
 g.beginPath();g.moveTo(P[0][0],P[0][1])
 for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else{g.closePath();g.fillStyle=c;g.fill()}
}
function ramp(g,a,b,c,d){
 const l=g.createLinearGradient(a[0],a[1],b[0],b[1])
 l.addColorStop(0,c);l.addColorStop(1,d);return l
}
// Keep the contact, recoil and slow macro intact. The camera's virtual
// beat clock accelerates near the end. Invert it so the three cores move
// with continuous angular velocity and can be followed in screen time.
function frameAt(t){
 const {story}=require('./chorus.cjs')
 let lo=620,hi=705.01
 for(let j=0;j<18;j++){
   const m=(lo+hi)*.5
   if(story(m*13/360)<t)lo=m;else hi=m
 }
 return (lo+hi)*.5
}
function contact(g,q,t,h,f){
 const {ribbon,journey,signal,ball,hit}=h
 const unite=1-S(16.02,16.29,t),w=E(14.6,15.37,t)
 const recover=E(627,643,f)
 for(let j=0;j<6&&recover<1;j++){
    const i=j%3,s=j<3?1:-1
    const strength=signal(t,i),r=(2.1+q.macro*2.88)*(1+.18*i)
    function strand(u){
       const v=strength*(1-u*(1-recover))
       const [x,y]=journey(q,t,i,s,v)
       const [a,b]=journey(q,t,i,s,strength)
       const m=E(627,636,f)
       return [x+m*(800-a),y+m*(450-b)]
    }
    if(strength>.003)fade(g,w*.44*(1-recover),()=>ribbon(g,strand,r,1,(t-18.1-.19*i)*.37,0,t*1.2+j))
 }
 if(t<16.11)for(let i=0;i<3;i++){
    const k=signal(t,i),len=[.112,.165,.3][i]
    const tail=sample(38,u=>journey(q,t,i,1,max(0,k-u*len)))
    fade(g,S(0,.24,k)*(1-S(.79,1,k)),()=>{
       path(g,tail,ramp(g,tail[0],tail[38],'#FF5429','#FF713300'),6.7)
       path(g,tail.slice(0,17),'#FFE8C882',2.65)
    })
 }
 if(unite>0)for(let i=0;i<2;i++){
    const [x,y,s]=journey(q,t,i,1,signal(t,i))
    fade(g,S(14.5,14.86,t)*unite,()=>ball(g,x,y,s*21))
 }
 const [x,y,s]=journey(q,t,2,1,signal(t,2)),m=E(627,636,f)
 const cx=mix(x,800,m),cy=mix(y,450,m)
 fade(g,1-S(631,638,f),()=>{
   g.translate(cx,cy);g.rotate(q.roll*(1-m))
   ball(g,0,0,(21*s+5.7*(1-q.edge))*(1-.49*S(628,637,f)),hit)
 })
 return [cx,cy]
}
// Integrate a smooth velocity ramp. Two and a half turns leave the
// outer tips of the plasma tangential to the actual pin paths.
function revolutions(f){
 function ramp(a,b){
   if(f<=a)return 0
   if(f>=b)return f-.5*(a+b)
   const u=(f-a)/(b-a)
   return (b-a)*u**3*(1-.5*u)
 }
 return T*2.5*((ramp(629,641)-ramp(681,701))/56-1)
}
function orbitSpace(f,x,y){
 const fan=E(628,646,f),land=E(670,692,f)
 const theta=revolutions(f)
 const bank=(1-land)*(-.86+1.48*S(640,675,f))
 const tilt=(1-land)*(.92+.19*cos(.154*(f-647)))
 const span=fan*(366+29*sin((f-644)*.19)-59*S(653,679,f))
 const cx=x+51*fan*(1-land),cy=y+12*fan*sin(.17*(f-649))*(1-land)
 // z is positive towards the camera. A physically tilted ring changes
 // apparent speed, core size, and tail width at the near and far limbs.
 function point(i,u=0,side=0,delta=0,dz=0,radial=1){
   const a=theta-1.395+T*i/3-2.34*u-side*(.16*sin(PI*u)+PI/3*S(662,683,f))
   const r=(span+delta+side*(22-48*u)*(1-land))*radial
   const ax=r*cos(a),ay=r*sin(a),depth=ay*sin(tilt)+dz
   const k=1430/(1430-depth),v=ay*cos(tilt)-dz*sin(tilt)
   return [cx+k*(ax*cos(bank)-v*sin(bank)),cy+k*(ax*sin(bank)+v*cos(bank)),k,depth]
 }
 return {point,theta,fan,land}
}
// A plume consists of a diffuse volume and a few coherent moving
// strands. All follow the same orbit as their source, even when tilted.
function plume(g,space,f,i){
 const {point,fan}=space
 const alive=S(630,644,f)*(1-S(676,692,f))
 if(alive<=.001)return
 const flare=sin(PI*clamp((f-634)/54))
 const extent=(.63+.123*flare)*fan
 const at=(u,v=0,d=0)=>point(i,u*extent,0,v,d)
 const base=at(0),tip=at(1)
 fade(g,alive,()=>{
   // Volume samples move with the spiral, independently of the
   // screen-space chord between head and tail. This keeps the far side
   // from turning into a sharp wedge at the apex of the projection.
   for(let j=32;j>=0;j--){
      const u=j/32,phase=u*11-.17*f+i*2.3
      const envelope=sin(PI*u)**.65
      const drift=sin(phase)*envelope,curl=cos(phase)*envelope
      const [x,y,k]=at(u,27*drift,39*curl)
      const [a,b,l]=at(u,-24*drift,-31*curl)
      const fall=(1-u)**1.25,width=(64+34*envelope)*(1+.21*curl)
      glow(g,x,y,width*k,j%2?'#F42E57':'#FF6738',fall*.25)
      glow(g,a,b,width*l*1.2,'#B949E5',fall*.103)
      const [p,q,r]=at(u,6*drift)
      glow(g,p,q,(38+26*envelope)*r,'#FF893C',fall*.45)
   }
   const gas=sample(66,u=>at(u,6*sin(8*u-f*.17)*sin(PI*u),8*sin(11*u+f*.08)*sin(PI*u)))
   path(g,gas,ramp(g,base,tip,'#FF975693','#FF662100'),9.2)
   path(g,gas,ramp(g,base,tip,'#FFFFC9CF','#FF985200'),3.6)
   for(let j=-4;j<=4;j++){
      const wave=sample(54,u=>{
        const a=9.6*u+.94*j-.26*f
        const r=(8+9*abs(j))*sin(PI*u)**.73
        return at(u,r*sin(a),r*cos(a))
      })
      const c=j%3===0?'#FCE3FF88':j%2===0?'#FF884EAB':'#FFCE9176'
      path(g,wave,ramp(g,base,tip,c,'#BEA9FF00'),1.4+(j%3===0?.73:0))
   }
   for(let j=0;j<7;j++){
      const u=j*.09,[x,y,k]=at(u)
      glow(g,x,y,(118-80*u)*k,'#FF5636',.34*(1-u*1.46))
   }
 })
}
function weave(g,space,f,h,white){
 const {point,theta}=space,{ribbon,knot}=h
 const align=E(667,694,f),show=S(634,649,f)
 if(show<.001)return
 const hot=E(688,704,f)
 fade(g,show*(1-white*white),()=>{
   for(let i=0;i<3;i++)for(const side of [0,1]){
     const j=2+2*i-side
     const form=E(667+i*.74+side*1.9,693+i*.46+side*1.7,f)
     const arc=u=>{
        const [x,y]=point(i,u,side)
        const [a,b]=knot(j,u,theta)
        return [mix(x,a,form),mix(y,b,form)]
     }
     const r=mix(side?3.4:5.6,19.09,align)
     const electric=S(674,692,f)
     fade(g,mix(.17,.99,align),()=>ribbon(g,arc,r,1-align,electric,hot,f*.084+j))
   }
 })
}
module.exports=function orbit(g,q,t,h){
 const f=t<18.2?620:frameAt(t)
 const [x,y]=contact(g,q,t,h,f)
 if(f<628)return
 const space=orbitSpace(f,x,y)
 const white=E(688,704,f)
 const order=[0,1,2].sort((a,b)=>space.point(a)[3]-space.point(b)[3])
 for(const i of order)plume(g,space,f,i)
 weave(g,space,f,h,white)
 if(white>0){
   g.save();g.translate(800,450);g.rotate(space.theta)
   fade(g,white,()=>art.paint(g,0,0,hero,white));g.restore()
 }
 const inward=E(682,700,f)
 for(const i of order){
    const [cx,cy,k]=space.point(i,0,0,0,0,1-inward)
    const size=mix(48,31,space.fan)*(1-.4*inward)*k
    fade(g,S(629,637,f)*(1-S(692,700,f)),()=>{
       glow(g,cx,cy,3.45*size,'#FF5735',.74)
       h.ball(g,cx,cy,size)
    })
 }
 fade(g,S(692,700,f),()=>h.ball(g,800,450,20+6*(1-E(697,704,f))))
}

