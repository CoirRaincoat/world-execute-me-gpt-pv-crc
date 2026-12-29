'use strict'
const {createCanvas,Path2D,K,V,L,W,R,PI,T,cos,sin,abs,hypot,pow,exp,min,max,floor,sqrt,sat,mix,S,E,hit,wave,pts,fade,line,dot,grad,flood,star,type,lens,silk,field,halo,sea,nova,glow,rnd}=require('./relay11.cjs')
const solo=require('./solo10.cjs'),pin=require('./blossom7.cjs')
// Each annular slice is a stored return. On the repeated command one
// sample is removed and its neighbours slide into the vacated space.
const profile=x=>exp(-.87*x*x)*(.77*cos(4.7*x)+.23*cos(8.5*x))
function archive(g,b){
 const unfold=E(0,2.5,b),entry=E(.12,4.62,b),bank=E(4.33,8.52,b),side=E(8.8,12.71,b),rise=E(12.84,16.97,b),dive=E(16.95,21.62,b),returning=E(21.69,25.38,b)
 const current=max(0,min(11,(b-.85)*.5)),n=floor(current),f=current-n
 const at=2*n+1,hit1=hit(b,at+.06,1.31)+hit(b,at+2.06,1.31)
 const hover=(n+.26*f+.74*E(.31,.93,f))
 const zoom=.91-.31*entry+.47*bank-.27*side+.33*rise-.23*dive+.096*hit1
 const roll=.09-.42*entry+.23*bank+.32*side-.61*rise+.55*dive-.16*returning
 const tilt=E(7.29,9.32,b)-E(11.69,13.48,b)
 const yaw=.64*tilt+.03+.86*entry-.48*bank-.56*side+.66*rise-.51*dive
 const p=lens(yaw,.22*entry-.49*bank+.32*side+.24*rise-.29*dive,roll,zoom,800+160*(bank-side)-183*(rise-dive),450+97*sin(.48*b)*(1-returning),2010)
 field(g,b,false,hover*.6)
 const t=1-S(22.89,25.76,b)
 fade(g,unfold*t,()=>{
    // An outer drum gives the camera a reference as it enters the cylinder.
    for(let j=0;j<36;j++){
       const a=j/36*T+.23*b*.24
       const x=836*cos(a),y=836*sin(a)
       line(g,[p(x,y,-4570),p(x,y,657)],j%4?'#9A81F344':'#DEC9FF88',j%4?1.1:2.32)
    }
    for(let j=0;j<6;j++){
      const z=-(j+1)*518+(hover%2)*248
      const arr=pts(77,u=>p(836*cos(u),836*sin(u),z),0,T)
      line(g,arr,'#9871F655',1.8)
    }
 })

 function plate(i){
    const age=b-(1+i*2),gap=E(.18,1.62,age),alpha=(1-S(.36,1.63,age))*S(-.7,2.09,b)*t
    if(alpha<=.001)return
    const z=(hover-i)*304+gap*203
    const r0=263+35*cos(i*2.7)+312*gap
    const angle=(i%2?1:-1)*(.44+.061*b+.136*age+.8*gap)+i*PI*.58
    const glowHit=hit(age,.16,.93)
    const R0=612+57*cos(i*2.72)+gap*289
    const at=(a,r,d=0)=>p(r*cos(a),r*sin(a),z+d)
    const arc=(r,x,y,d,num=42)=>pts(num,u=>at(u,r,d),x,y)
    const color=i%2===0?'#C5ADFF':'#9671FF'
    fade(g,alpha,()=>{
      // Two staggered open sectors, with the same pulse recorded radially.
      for(let s=0;s<2;s++){
        const a=angle+s*PI+.06+.91*gap,end=angle+(s+1)*PI-.06-.62*gap
        const ca=arc(R0,a,end,0),cb=arc(r0,end,a,0)
        const c=ca[0],q=ca[42]
        line(g,[...ca,...arc(R0,end,a,-17)],'#4D338F9D')
        line(g,[...cb,...arc(r0,a,end,-21)],'#A385E68C')
        const mat=grad(g,c[0],c[1],q[0],q[1],s?'#A592EE79':'#8970F391','#261452C9','#402D89BF','#A18FEE61')
        line(g,[...ca,...cb],mat)
        line(g,[...ca,...cb,ca[0]],color,1.37+glowHit*1.6)
        line(g,cb,s===0?L:W,1.7)
        if(i===n&&glowHit>0)fade(g,glowHit*.73,()=>silk(g,ca,s===0?R:W,4.6))
        line(g,arc(r0+23,a,end,0),L,1.34)
        line(g,arc(R0-28,a,end,0),'#E0DCFF85',1.17)
        for(let k=0;k<38;k++){
           const u=mix(a,end,k/38)
           line(g,[at(u,R0-28),at(u,R0-(k%4===0?71:43))],k%4?'#EEE7FF98':W,k%4?1.11:2.28)
        }
        const m=R0-r0
        for(let k=-1;k<2;k++){
          const wave=pts(93,u=>{
             const r=r0+(.54+.33*profile((u-.48)*9)*(.8+.11*k)+.022*k)*m
             return at(mix(a,end,u),r,6)
          })
          line(g,wave,k?'#D8C7FF85':s===0?'#FF9365':W,k?1.19:2.27)
        }
        const flash=at(mix(a,end,.48),r0+m*.82)
        if(i-n<=2){
          glow(g,flash[0],flash[1],100*flash[2],s?V:R,.51+.41*glowHit)
          star(g,flash[0],flash[1],13*flash[2],W)
        }
      }
      if(age>=-.5&&age<1.2){
        fade(g,glowHit,()=>{
           const dd=r0+184*S(-.12,1.27,age)
           const path=arc(dd,0,T,0,96)
           silk(g,path,'#FFD6BC',3)
        })
      }
    })
 }
 for(let i=min(11,n+6);i>=max(0,n-1);i--)plate(i)
 // One read-out per ring. Follow the stored red peak in perspective
 // from the active plate to the blue receiver on the cylinder axis.
 if (b>.2 && b<24.4) {
   const u=sat((b-.85)*.5-n)
   const age=b-(1+n*2),gap=E(.18,1.62,age)
   const angle=(n%2?1:-1)*(.44+.061*b+.136*age+.8*gap)+n*PI*.58
   const a=angle+.06+.91*gap+.48*(PI-.12-1.53*gap)
   const r0=263+35*cos(n*2.7)+312*gap
   const peak=r0+.82*(612+57*cos(n*2.72)+gap*289-r0)
   const k=E(.05,.64,u)
   const pos=v=>p(peak*(1-v)*cos(a),peak*(1-v)*sin(a),((hover-n)*304+gap*203)*(1-v))
   fade(g,(1-S(.55,.75,u))*S(.36,1,b)*t,()=>{
     const trail=pts(45,v=>pos(v),max(0,k-.4),k)
     if(k>.04)line(g,trail,'#FF9A7BD6',2.4)
     const [x,y,s]=pos(k)
     nova(g,x,y,22*s,true)
   })
 }
 const focus=p(0,0)
 const k=S(0,1.5,b)*(1-S(23,25.2,b))
 const x=mix(800,focus[0],k),y=mix(450,focus[1],k)
 fade(g,t*unfold,()=>{
    glow(g,x,y,292+210*hit1,V,.48)
    for(let j=0;j<12;j++){
       const a=j*T/12-PI/2
       const r=132+5*sin(b)
       line(g,pts(12,u=>[x+r*cos(u),y+r*sin(u)],a+.04,a+T/12-.04),j<n?'#7F77A640':j===n?W:L,j===n?6:2)
    }
 })
 nova(g,x,y,24+21*hit1*t,false)
}
// As the stack empties, remove one harmonic at each count. The surviving
// waveform is the probe that went out at the beginning, delayed by a beat.
function comb(g,b){
 const q=b-25,end=E(5.62,7.95,q)
 const a=.94-.74*E(0,4.1,q)-.20*end
 const k=1.31-.45*E(0,3.17,q)+.14*end
 const p=lens(a,-.21+.21*end,.17*sin(.84*q)*(1-end),k,800,450)
 const track=1-S(6.19,7.98,q)
 field(g,b,false,q)
 glow(g,800,450,728,V,.31*(1-end))
 for(let j=-3;j<=3;j++){
   const u=3+j,h=hit(q,u,.81),z=(3-j)*-127*track,x=j*176
   const release=S(u+.13,u+.96,q)
   const warm=j%2!==0
   const head=230+84*cos(j*.61)+h*88
   const v=1-release
   fade(g,v,()=>{
      const P=(X,Y)=>p(x+X,Y,z)
      const A=P(-48,-head),B=P(48,-head),C=P(48,head),D=P(-48,head)
      line(g,[A,B,C,D],grad(g,...A.slice(0,2),...C.slice(0,2),'#DDD4FF98','#805EEA47','#BCAEEF81'))
      line(g,[A,B,C,D,A],L,1.48)
      for(let m=-9;m<=9;m++)line(g,[P(-48,m*head/11),P(m%3?-34:-17,m*head/11)],'#FAF7EF99',1.6)
      const pos=P(0,0)
      if(h>.06)nova(g,pos[0],pos[1],34*h,warm)
      const wing=pts(72,t=>P(34*cos(t*PI*4),head*t/PI),-PI,PI)
      line(g,wing,W,1.35)
   })
 }
 for(let j=0;j<2;j++){
   const dir=j===0?1:-1
   const Y=140*dir*end
   const R=pts(270,u=>{
      let v=0
      for(let i=0;i<7;i++){
        const t=S(i,i+.29,q)*(1-S(i+.25,i+1.75,q))
        v+=t*profile((u+528-i*176)/107)*220
      }
      return p(u,dir*v+Y-109*profile((u+dir*225)/134)*end,0)
   },-1290,1290)
   silk(g,R,j===0?'#F88463':L,2.83)
 }
 fade(g,1-S(-.3,1.31,q),()=>nova(g,800,450,24,false))
}
module.exports=function stack(g,f,N){
 const b=f*13/360
 if(f===0){flood(g);nova(g,800,450,24,false);return}
 if(b<25.55){
    flood(g)
    fade(g,S(0,1.24,b),()=>archive(g,b))
    fade(g,1-S(0,1.24,b),()=>nova(g,800,450,24,false))
 }
 if(b>23.91)fade(g,S(23.91,25.55,b),()=>comb(g,b))
}
