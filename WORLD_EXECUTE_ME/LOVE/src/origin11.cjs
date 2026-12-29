'use strict'
const {createCanvas,Path2D,K,V,L,W,R,PI,T,cos,sin,abs,hypot,pow,exp,min,max,floor,sqrt,sat,mix,S,E,hit,wave,pts,fade,line,dot,grad,flood,star,type,lens,silk,field,halo,sea,nova,glow,rnd}=require('./relay11.cjs')
const solo=require('./solo10.cjs'),pin=require('./blossom7.cjs')
// Launch a probe and watch it come back. The exact three-lobed envelope
// used here is reused after the breakdown, where the delay is unmasked.
function pulse(x){
 return exp(-x*x*.87)*(.77*cos(4.7*x)+.23*cos(8.5*x))
}
function paths(g,b){
 const roll=E(1.88,4.15,b),rise=E(4.9,8.12,b),close=E(9.91,12.18,b)
 const spread=S(-.7,1,b),spin=E(7.3,10.02,b),light=1-S(11.7,12.35,b)
 const p=lens(-.58+.74*roll-.85*rise+.69*close,.06+.71*rise-.77*close,
   -.16+.21*roll-.51*rise+.46*close,1.3-.42*roll+.24*rise-.12*close,800+145*roll-203*rise+58*close,450+54*rise-54*close)
 field(g,b,false,rise)
 const pad=228*(1-close)
 const lead=mix(-512,493,S(.12,3.94,b)),echo=mix(493,-512,S(3.94,7.95,b))
 const U=mix(lead,-512,E(8,10.22,b)),B=E(8.48,11.92,b)
 fade(g,.67*roll*(1-close),()=>{
   for(let j=-3;j<=3;j++){
     const k=j*80
     line(g,[p(-1300,k,-71),p(1280,k,-71)],'#CDBBFF39',1.3)
   }
   for(let j=-18;j<=18;j++){
     const x=j*80
     line(g,[p(x,-240,-71),p(x,240,-71)],j%4===0?'#E0CEFF5C':'#D3C3FF23',1.4)
     if(j%4===0){
       const a=p(x,240,-71)
       star(g,a[0],a[1],5*a[2])
     }
   }
 })
 const q=p(493,0)
 fade(g,S(1.8,3.2,b)*(1-close),()=>{
    glow(g,q[0],q[1],401,V,.4+.55*hit(b,4,2))
    const shape=[p(493,-500,-351),p(493,-500,284),p(493,500,284),p(493,500,-351)]
    line(g,shape,grad(g,q[0]-160,0,q[0]+120,0,'#A079FC12','#D6B4FF5D','#AC9AFF25'))
    line(g,[...shape,shape[0]],L,1.35)
    line(g,[p(493,-500),p(493,500)],W,2.4)
    for(let n=0;n<4;n++){
      const a=S(3.94+n*.35,7.68+n*.24,b)
      fade(g,(1-a)*S(.002,.1,a),()=>{
        const r=536*a
        silk(g,pts(108,t=>p(493,r*sin(t),r*cos(t)),0,T),n%2?L:W,1.94)
      })
    }
 })
 for(let j=0;j<2;j++){
   const sign=j===1?-1:1,a=j?echo:U
   const reach=j?S(3.81,4.54,b):1
   const z0=sign*pad*rise
   const expand=S(3.8,6.25,b)
   const d=sign*118*expand*(1-close)
   const color=j?'#8576FF':'#FF623D'
   const fn=(x,k)=>{
      const z=sign*pad*rise*(.5+.09*k)
      const v=(x-a)/104
      const y=d+sign*pulse(v)*161*(.97-.15*abs(k))*(1-close)+k*(5.2+17*rise)*cos(.006*x+b*.43)*(1-close)
      return p(x,y,z)
   }
   fade(g,reach*light,()=>{
     for(let k=-5;k<=5;k++){
       const path=pts(300,x=>fn(x,k),-1450,1450)
       if(k===0)silk(g,path,W,2.1)
       else line(g,path,k%3?color+'83':'#F9E2FFA5',k%3?1.15:1.67)
     }
     const fixed=p(a,d,.5*z0)
     const r=109+58*wave(b)
     for(let k=-1;k<=1;k++){
       const u=pts(84,y=>p(a,(k+1)*6+d+r*cos(y),.5*z0+r*sin(y)),0,T)
       line(g,u,k?'#D6BEFF6F':color,1.7)
     }
     const loc=fn(a,0),source=blendPt(loc,p(mix(-512,0,B),0),j?close:close)
     nova(g,source[0],source[1],(24+8*wave(b))*source[2],!j)
     if(j===0){
       const t=fn(a-80,0)
       fade(g,spread*(1-rise),()=>star(g,t[0],t[1],8,W))
     }
   })
 }
}
const blendPt=(a,b,u)=>a.map((x,j)=>mix(x,b[j],u))
function title(g,b){
 const enter=E(11.61,14,b),leave=E(23.61,27.91,b)
 const a=E(12.06,15.89,b),open=E(14.58,16.43,b),dip=E(19.93,22.95,b)
 const turn=-.58+.58*a+.3*dip-1.72*leave
 const roll=.063*(1-a)-.088*dip+.32*leave
 const p=lens(turn,.1-.1*a+.27*leave,roll,1.47-.47*a-.13*dip+.5*leave,800,450)
 field(g,b,false,open+leave)
 glow(g,800,455,840,V,.42)
 // The two packet histories unfurl around the same axis. Their nodes
 // are multiplied and their difference determines the braid width.
 for(let j=0;j<2;j++){
   const sign=j?-1:1,ang=sign*(b-11.8)*.45
   const orb=(u,k)=>{
     const r=195*(1+.23*cos(2*u+ang*.52))*(.2+.8*enter)
     const z=(r+12*k)*sin(u+ang*.5)
     return p(698*cos(u),sign*(r+10*k)*sin(u)*(1-.36*closePulse(u,b)),z)
   }
   for(let k=-8;k<9;k++){
     const P=pts(111,u=>orb(u,k),0,T)
     line(g,P,k===0?(j?L:'#FCAC94'):k%4?'#BEABFA3D':'#F7E8FF72',k===0?2.53:1.06)
   }
   for(let m=0;m<44;m++){
      const u=m/44*T+ang*.19,v=orb(u,0)
      dot(g,v[0],v[1],max(1.1,2.62*v[2]),m%4===0?W:L)
      if(!(m%4))line(g,[orb(u,-8),orb(u,8)],'#E7E1FF53',1.3)
   }
   const c=orb(.7*ang+1.66+PI*j,0)
   nova(g,c[0],c[1],(24+7*wave(b))*c[2],!j)
 }
 fade(g,.87*enter,()=>{
   for(let i=0;i<2;i++)halo(g,p,0,0,-220-i*135,494+105*i,.033*b*(1-i*2),false,i?96:144)
 })
 const w=S(11.6,13.42,b)*(1-S(24.25,27.8,b))
 // A narrow band of frosted glass, with the title composed on its face.
 const y=108+39*open
 const A=p(-1240,-y,71),B=p(1240,-y,71),C=p(1240,y,71),D=p(-1240,y,71)
 fade(g,w,()=>{
   line(g,[A,B,C,D],grad(g,0,A[1],0,D[1],'#35305DF7','#121120FA','#1D1931FA','#393168F5'))
   line(g,[A,B],L,2.4);line(g,[C,D],L,1.75)
   const msg='world.execute(me);',sty='italic 128px Georgia'
   g.font=sty
   const total=g.measureText(msg).width
   for(let j=0;j<msg.length;j++){
     const x=g.measureText(msg.slice(0,j)).width-total/2
     const v=E(12.2+j*.183,12.93+j*.183,b),s=p(x,31+68*(1-v),77)
     fade(g,v,()=>{
       g.translate(s[0],s[1]);g.rotate(roll)
       g.scale(s[2]*cos(turn),s[2]*v)
       type(g,msg[j],0,0,sty,j===17||j===5?R:W,'left')
     })
   }
   const top=p(0,-84,77)
   fade(g,open,()=>{
      g.translate(top[0],top[1]);g.rotate(roll);g.scale(top[2]*cos(turn),top[2])
      type(g,'M   I   L   I',0,0,'26px Georgia',L)
      for(const z of [-1,1]){line(g,[[z*96,0],[z*253,0]],L,1.7);star(g,260*z,0,7)}
   })
 })
}
function closePulse(u,b){return exp(-pow(cos(u+b*.36)*5,2))}
const {dancer}=require('./duet11.cjs').tools
// Triangulation. The two stations are placed by the protagonist. The next
// pulse reveals both intersections, including the reflection below zero.
function observatory(g,b){
 const rise=E(27.9,32.04,b),up=E(31.95,35.76,b),inward=E(35.93,40.15,b)
 const cross=E(39.9,43.86,b),shift=E(43.83,47.95,b),ex=E(47.92,52.05,b)
 const breath=.5-.5*cos(b*PI/4)
 const size=(.57+.32*(1-rise)+.032*up+.49*inward-.32*cross+.19*shift)
 const X=1082+238*(1-rise)-140*up+136*inward-367*cross-206*shift-1011*ex
 const Y=178+174*(1-rise)+17*breath+154*inward-66*cross+42*shift+80*ex
 const ot=.11-.17*up+.06*inward-.14*cross+.13*shift
 const stance=1+S(31.41,34.12,b)+S(35.55,38,b)+S(40.13,43.5,b)
 const curl=.92-.57*E(30.1,34.8,b)+.26*inward-.56*cross+.71*shift
 const opt={time:b*.462,phase:3.32-2.33*E(32,39.6,b)+.46*shift,attempt:2,tense:1,release:1,fold:curl,returning:true,heart:1-S(34.76,36.34,b),dark:true}
 const pr=solo.anchor(opt)
 const place=([u,v])=>[X+(u*cos(ot)-v*sin(ot))*size,Y+(u*sin(ot)+v*cos(ot))*size]
 const hand=place(pr.hand)
 const p=lens(.59-.91*rise+.68*inward-.51*cross,-.12+.32*up-.52*cross,.16-.21*rise+.19*inward-.12*cross,1-.23*up+.33*inward-.17*cross,415+141*up-114*inward+465*cross+219*shift,417-21*inward)
 field(g,b,true,cross*3)
 const sky=p(0,0)
 const sun=315+15*sin(.77*b)+12*wave(b/2)
 glow(g,sky[0],sky[1],615,L,.71)
 for(let j=0;j<3;j++){
   const radius=sun+49*j
   line(g,pts(126,t=>p(radius*cos(t),radius*sin(t),j*42),0,T),j===0?V:'#9274E882',j===0?2.25:1.5)
 }
 halo(g,p,0,0,0,sun+10,.08*b,true,108)
 // Daylight falls through the rotating aperture.
 for(let i=0;i<18;i++){
   const a=i*T/18+.144*b,z=26*sin(3*a+b)
   const stripe=pts(24,u=>p((sun-51*u)*cos(a+u*.68),(sun-51*u)*sin(a+u*.68),z+u*76))
   line(g,stripe,'#8C6CDD66',2.15)
   const t=stripe[24]
   if(i%3===0)star(g,t[0],t[1],9,V)
 }
 for(let j=0;j<4;j++){
    const a=-.24+.19*j
    const pair=pts(128,u=>p(1000*cos(u),202*sin(u)+310*a*cos(u),341*sin(u+a+b*.11)),0,T)
    line(g,pair,j===1?'#5B4485BC':'#956ED474',1.55)
 }
 sea(g,b,582-42*cross,sky[0],true)
 function actor(){
   g.save();g.translate(X,Y);g.rotate(ot);g.scale(size,size);dancer(g,opt,b,stance);g.restore()
 }
 const foot=Y+989*size
 if(foot<925){
    fade(g,.24,()=>{g.translate(0,2*foot);g.scale(1,-1);actor()})
    for(let i=0;i<9;i++){
      const q=(i+.42*b)%9/9
      fade(g,(1-q)*.76,()=>line(g,pts(96,u=>[X-39+q*633*cos(u),foot+q*87*sin(u)],0,T),V,2.1))
    }
 }
 actor()
 const a=S(31,36.28,b),launch=S(35.87,39.7,b)
 const from=blendPt([X,Y],hand,a),Ax=485+85*cross-89*inward+257*shift,Ay=384-11*up+70*cross
 const A=[Ax,Ay],B=[1135+60*shift,450]
 from[1]+=size*110*sin(a*PI)
 const pulsePos=blendPt(from,A,launch)
 pulsePos[1]-=119*sin(PI*launch)
 fade(g,S(31.6,35.92,b)*(1-S(36,37.6,b)),()=>{
   silk(g,pts(48,u=>[mix(X,hand[0],u),mix(Y,hand[1],u)+size*110*sin(PI*u)]),V,2)
 })
 fade(g,launch,()=>{
    const T0=pts(80,u=>[mix(from[0],Ax,u*launch),mix(from[1],Ay,u*launch)-119*sin(PI*u*launch)])
    if(b<40)fade(g,1-S(39.03,40,b),()=>silk(g,T0,R,2.74))
    for(let j=0;j<3;j++){
      const r=sat((b-39.17-j*.89)/3)
      fade(g,(1-r)*S(0,.06,r),()=>dot(g,Ax,Ay,19+r*712,V,2.48))
    }
 })
 const sense=S(39.43,43.59,b)
 fade(g,sense,()=>{
   const thread=pts(106,u=>[mix(Ax,B[0],u),mix(Ay,B[1],u)-sin(u*PI)*(148-85*shift)])
   line(g,thread,'#8A5BDA77',1.78)
   const q=thread[min(106,floor(106*sense))]
   nova(g,q[0],q[1],26+5*hit(b,44),false)
   for(let j=0;j<2;j++){
     const r=sat((b-43.45-j*1.41)/3.34)
     fade(g,(1-r)*S(0,.05,r),()=>dot(g,...B,19+435*r,V,3.1))
   }
 })
 fade(g,S(30.76,32.15,b),()=>nova(g,...pulsePos,22+8*wave(b)*(1-launch),true))
 if(cross>.5)fade(g,.42*shift,()=>{
    for(let j=0;j<12;j++){
      const a=(b*.045+j/12)*T,r=243
      const x=B[0]+cos(a)*r,y=B[1]+sin(a)*r
      line(g,[[x,y],[x+cos(a)*10,y+sin(a)*10]],K,1.85)
    }
 })
}
// Equal travel times yield a perpendicular bisector. A second station
// makes the two otherwise identical returns visibly ambiguous.
function locate(g,b){
 const turn=E(48,52.15,b),rise=E(51.91,56.06,b),pitch=E(55.87,60.22,b),go=E(60.1,63.96,b)
 const d=305, goal=286, radius=hypot(d,goal), r=radius*S(49.29,55.2,b)
 const z=1+.18*sin(PI*turn)-.22*rise+.29*pitch+.39*go
 const p=lens(-.54+.75*turn-.53*rise+.32*pitch,1.12-.87*turn-.25*rise+.91*pitch-.91*go,
   -.18+.25*turn-.34*rise+.27*go,z,800+91*(1-turn),427+23*turn+goal*z*go)
 flood(g,K)
 const center=p(0,-goal,0)
 const vanish=1-S(60.95,63.98,b)
 fade(g,vanish,()=>{
    field(g,b,false,turn+2*pitch)
    halo(g,p,0,0,-124,606,b*.012,false,120)
    for(let s of [-1,1]){
       const col=s<0?'#FF764F':'#BFAAFF'
       const station=p(d*s,0)
       glow(g,station[0],station[1],367,s<0?'#EF4621':V,.27)
       for(let j=0;j<15;j++){
         const rad=r-j*11
         if(rad<=3)continue
         const curve=pts(130,u=>{
           const f=j*2.5*cos(u*6+b)
           return p(s*d+rad*cos(u),rad*sin(u),f-j*4.2)
         },0,T)
         if(j===0)silk(g,curve,col,3.15)
         else line(g,curve,col+(j%3===0?'9E':'47'),1.43)
       }
       line(g,[p(0,0),station],col,2.15)
       nova(g,...station.slice(0,2),(24+wave(b)*5)*station[2],s<0)
       for(let j=0;j<4;j++){
         const v=sat((b-49-j*1.43)/3.5)
         if(!v)continue
         const sr=r*v
         fade(g,(1-v)*.62,()=>line(g,pts(96,t=>p(d*s+sr*cos(t),sr*sin(t)),0,T),col,1.75))
       }
    }
    if(r>d){
       const y=sqrt(r*r-d*d)
       const q=p(0,y),Q=p(0,-y)
       line(g,[p(0,-y*1.61),p(0,y*1.61)],L,1.8)
       for(let j=-1;j<=1;j+=2){
          const c=p(0,j*y)
          for(let i of [-1,1])line(g,[p(i*d,0),c],'#DDD3FFAE',1.83)
          star(g,...c.slice(0,2),17*c[2])
       }
       fade(g,S(54.49,56.32,b)*(1-S(58,60,b)),()=>{
          for(const Y of [-1,1]){
            for(let i=0;i<13;i++){
              const pos=p(0,Y*y*i/12),width=i%3===0?12:5
              line(g,[[pos[0]-width,pos[1]],[pos[0]+width,pos[1]]],W,1.23)
            }
          }
          type(g,'±',q[0]+43,q[1],'italic 37px Georgia',L)
       })
       nova(g,q[0],q[1],21*q[2],false)
    }
 })
 if(r>d){
    const q=p(0,-sqrt(r*r-d*d))
    nova(g,q[0],q[1],mix(24*q[2],30,go),true)
 }
}
function wipe(g,k,x,y,draw){
 if(k>=1){draw();return}
 if(k<=0)return
 g.save();g.beginPath();g.arc(x,y,k*1784,0,T);g.clip();draw();g.restore()
 dot(g,x,y,k*1784,W,3.2)
}
module.exports=function origin(g,f){
 const b=(f/60-.304)*13/6
 const a=E(11.3,12.36,b),c=E(26.93,28.77,b),d=E(47.5,49.79,b)
 if(a<1)paths(g,b)
 if(a>0&&c<1)wipe(g,a,800,450,()=>title(g,b))
 if(c>0&&d<1)wipe(g,c,563,435,()=>observatory(g,b))
 if(d>0)wipe(g,d,1195,450,()=>locate(g,b))
}
