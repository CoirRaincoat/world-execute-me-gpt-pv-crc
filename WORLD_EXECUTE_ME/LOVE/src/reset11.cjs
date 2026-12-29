'use strict'
const {createCanvas,Path2D,K,V,L,W,R,PI,T,cos,sin,abs,hypot,pow,exp,min,max,floor,sqrt,sat,mix,S,E,hit,wave,pts,fade,line,dot,grad,flood,star,type,lens,silk,field,halo,sea,nova,glow,rnd}=require('./relay11.cjs')
const solo=require('./solo10.cjs'),pin=require('./blossom7.cjs')
const {dancer}=require('./duet11.cjs').tools
const profile=x=>exp(-.87*x*x)*(.77*cos(4.7*x)+.23*cos(8.5*x))
// Undo the delay before subtracting the two signals. They cancel because
// the "reply" is an exact, time shifted copy of the emitted light.
function nullTest(g,b){
 const up=E(-.02,3.55,b),combine=E(4.22,7.87,b),invert=E(7.93,9.69,b)
 const overlap=E(9.86,11.93,b),dissolve=E(11.98,14.36,b)
 const a=up-combine,ang=.18*a-.095*(invert-overlap)
 const p=lens(-.34*a,.285*a+.48*(invert-overlap),ang,1+.23*a+.29*(combine-overlap),800,450)
 const delay=225*(1-.5*E(2.75,4,b)-.25*E(4.59,5.87,b)-.25*E(6.58,7.85,b))
 const h=140+35*a-140*overlap
 field(g,b+33,false,b+8)
 const alpha=(1-S(10.36,12.11,b))*S(.09,1.27,b)
 
 fade(g,alpha,()=>{
    fade(g,1-S(7.45,8.2,b),()=>{
      const end=p(429,0)
      line(g,[p(319,0),end,p(414,-7)],L,2.5)
      line(g,[end,p(414,7)],L,2.5)
      const q=p(453,0)
      type(g,'t',q[0],q[1]+9,'italic 36px Georgia',W)
    })
    for(let j=-16;j<=16;j++){
      const x=j*73
      line(g,[p(x,-385,-120),p(x,387,-120)],j%4?'#DED0FF27':'#DED0FF52',1.37)
      for(let s of [-1,1])line(g,[p(x,s*h+13),p(x,s*h-14)],'#EBDFFF86',1.65)
    }
    for(let j=-6;j<=6;j++)line(g,[p(-1112,j*65,-120),p(1112,j*65,-120)],'#AE85E941',1.37)
    for(let j=0;j<2;j++){
       const d=1-2*j
       const q=[p(-960,h*d-115,-27),p(960,h*d-115,-27),p(960,h*d+96,-27),p(-960,h*d+96,-27)]
       line(g,q,j?'#A481FD13':'#FF835511')
       line(g,q.slice(0,2),j?'#C5B5FF8F':'#FFAF8084',1.63)
       line(g,q.slice(2),j?'#C5B5FF8F':'#FFAF8084',1.63)
    }
 })
 for(let s of [-1,1]){
    const y=h*s
    const Y=s===1?1:cos(PI*invert)
    const x=-s*delay,color=s===1?'#FF7651':'#BCA5FF'
    const get=(u,k=0)=>{
       const v=(u-x)/134,m=profile(v)
       const w=-109*m*(1-overlap)
       return p(u,y+w*Y+k*8*(1-overlap)*sin(v*.6-1),k*10*(1-overlap)+w*sin(invert*PI)*(s<0?1:0))
    }
    fade(g,1-dissolve,()=>{
      fade(g,.68*alpha,()=>{
        for(let j=-5;j<=5;j++)if(j)line(g,pts(166,u=>get(u,j),-946,946),color+'64',1.55)
      })
      const trace=pts(270,u=>get(u),-1290,1290)
      silk(g,trace,color,2.84)
      fade(g,alpha,()=>{
        const z=get(x)
        nova(g,z[0],z[1],19*z[2],s>0)
        const q=p(-418,y-64*s)
        g.save();g.globalAlpha*=1-S(9.87,10.61,b);g.translate(q[0],q[1]);g.rotate(ang);g.scale(q[2],q[2])
        type(g,s>0?'x (t)':b>=8.48?'− x (t)':b>7.5?'x (t)':'x (t − τ)',0,0,'italic 40px Georgia',s>0?'#FF997E':'#E7E1FF')
        g.restore()
        line(g,[get(x),p(x,0)],color,1.6)
      })
    })
 }
 if(delay>.1)fade(g,alpha*S(.6,48,delay),()=>{
    line(g,[p(-delay,0),p(delay,0)],W,2.43)
    for(let s of [-1,1])star(g,...p(s*delay,0).slice(0,2),10,W)
    const [x,y]=p(0,0)
    type(g,'τ',x,y+35,'italic 31px Georgia',L)
 })
 // Keep the null result in view long enough to recognize what vanished.
 fade(g,S(10.86,11.91,b),()=>{
    const k=E(12.13,14.73,b)
    const x0=mix(0,800,k),x1=1600-x0
    line(g,[[x0,450],[x1,450]],W,2.2)
    const r=13+148*E(13.21,15.9,b)
    dot(g,800,450,r,K);dot(g,800,450,r,L,3.04)
    glow(g,800,450,r*2.4,V,.19)
 })
}
function wake(g,b){
 const open=E(14,17.22,b),sway=E(17.06,20.3,b),rise=E(19.81,23.6,b)
 const flinch=hit(b,19,1.4),drop=E(23.52,26.84,b),look=E(26.66,29.13,b),last=E(28.82,31.79,b)
 const o={time:b*.456,heart:1-S(21.65,23.07,b),attempt:2,tense:1,release:1,returning:true,phase:2.92-1.59*rise+.62*drop,
   fold:.94-.10*sway-.57*rise+.28*drop+.22*look}
 const {pin:[px,py,pr],hand}=solo.anchor(o)
 const z=.52+.11*open+.52*sway-.47*rise+.93*drop
 const scale=z*pow((326/pr)/z,look)
 const theta=-.12+.06*open-.16*sway+.26*rise-.11*drop+.11*look
 const vx=1189-124*open-135*sway-178*rise+199*drop
 const vy=197+33*open+175*sway-143*rise+188*drop
 const x=mix(vx,800-(px*cos(theta)-py*sin(theta))*scale,look)
 const y=mix(vy,450-(px*sin(theta)+py*cos(theta))*scale,look)
 const pos=([u,v])=>[x+scale*(u*cos(theta)-v*sin(theta)),y+scale*(v*cos(theta)+u*sin(theta))]
 const artPos=pos([px,py])
 const exit=S(27.17,29.21,b)
 flood(g,K)
 if(exit<1){
    field(g,b,false,sway)
    const skyX=501-65*open-106*sway+278*rise
    glow(g,skyX,388,863,V,.83)
    const r=228+83*open+32*flinch+64*rise
    // The dark side of the receiver is empty. A vanishing crescent
    // takes its place as the last row of glass loses its reflection.
    dot(g,skyX,372,r,W)
    dot(g,skyX+42*(1-rise)+1,360+12*rise,r-2,grad(g,0,112,0,675,'#10112C','#231B48','#6B4CB6'))
    dot(g,skyX,372,r+18,'#D5CEFF85',1.85)
    for(let i=0;i<3;i++){
       const a=.23*b+T*i/3
       dot(g,skyX,372,r+29,L,2.5,a,a+1.12)
       star(g,skyX+(r+29)*cos(a),372+(r+29)*sin(a),10)
    }
    sea(g,b,545+41*sway-63*rise,skyX)
    const h=y+scale*992
    if(h<905){
       fade(g,.31,()=>{g.translate(0,h*2);g.scale(1,-1);g.translate(x,y);g.rotate(theta);g.scale(scale,scale);dancer(g,o,b,2*open+rise)})
       for(let j=0;j<5;j++){
         const t=((b*.86+j)%5)/5
         fade(g,1-t,()=>line(g,pts(83,u=>[x-38+477*t*cos(u),h+48*t*sin(u)],0,T),W,1.83))
       }
    }
    g.save();g.translate(x,y);g.rotate(theta);g.scale(scale,scale);dancer(g,o,b,open*2+rise);g.restore()
    // Twelve planes preserve only the outgoing pulse. They clear the
    // lens as she steps out, in order of increasing distance.
    for(let j=0;j<12;j++){
       const v=j/11,d=1-E(15.1+v*4.86,17.27+v*6.75,b)
       if(!d)continue
       const A=561-v*831+317*open-619*(1-d),Y=400
       const w=49+72*v
       const C=[[A+w,-37],[A+w+34,-37],[A-207,927],[A-211-w,927]]
       fade(g,.76*d,()=>{
          line(g,C,grad(g,A,-30,A-207,927,'#FFFFFF62','#9080D732','#5348AE60'))
          line(g,[C[1],C[2]],'#F0EBFF9A',1.05+1.89*v)
          line(g,[C[3],C[0]],'#B3A2FD87',1.38)
          if(j%3===0)star(g,A-87,Y+99*cos(v*13+b),11)
       })
    }
    if(exit>0)fade(g,exit,()=>flood(g,K))
 }
 if(exit>0){
   fade(g,S(.16,.94,exit),()=>pin.paint(g,...artPos,pr*scale))
 }
 const trace=S(21.5,23.74,b),back=S(23.89,26.68,b)
 const H=pos(hand)
 const shape=u=>{
   const o=blend([x,y],H,u)
   return [o[0]-22*sin(PI*u),o[1]+68*sin(PI*u)]
 }
 const v=trace*(1-back)
 const loc=blend(shape(v),artPos,S(26.22,28.95,b))
 const A=E(26.24,29.16,b)
 fade(g,S(20.91,21.89,b)*(1-E(26.68,29.37,b)),()=>{
   const d=pts(76,u=>shape(u*v))
   if(v>.01)silk(g,d,R,3)
   for(let j=0;j<3;j++){
     const age=sat((b-23.38-j*.43)/2.1)
     if(age>0&&age<1)fade(g,(1-age)**2,()=>dot(g,H[0],H[1],328*age,j%2?L:W,2.1))
   }
   if(A>0)silk(g,[[x,y],loc],R,3.4)
 })
 fade(g,S(21.47,22.1,b),()=>nova(g,...loc,20+10*hit(b,23.89,1.18)+6*hit(b,28.87,.8),true))
}
function blend(A,B,t){return [mix(A[0],B[0],t),mix(A[1],B[1],t)]}
module.exports=function reset(g,f,N){
 const b=f*13/360
 const k=E(13.45,16.42,b)
 if(k<1)nullTest(g,b)
 if(k>0){
   if(k<1){
     g.save();g.beginPath();g.arc(800,450,995*k,0,T);g.clip();wake(g,b);g.restore()
     dot(g,800,450,995*k,W,4.2)
   }else wake(g,b)
 }
}
