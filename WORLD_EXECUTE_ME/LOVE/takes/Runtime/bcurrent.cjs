'use strict'
// Charge travels back and forth with the waveform until the circuit switches.
const {glyph}=require('./glyph.cjs')
const {PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}=require('../../src/space5.cjs')
const {reset,grain,mist,deposit,glow,random}=require('../../src/light6.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {sin,cos,abs,sqrt,min,max,pow}=Math
module.exports=function beam(g,f){
 const pull=cue(58,110,f,.28,.46),orbit=cue(133,166,f,.37,.29)
 const dc=cue(161,190,f,.19,.48), out=S(190,222,f)
 const roll=-.34*(1-pull)+.084*sin(PI*orbit)
 const az=mix(1.39,.42,pull)*(1-orbit),el=mix(-.115,-.20,pull)-(PI/2-.20)*orbit
 const zoom=1/(1-.991*cue(146,167,f))
 const d=(mix(1680,2310,pull)-160*sin(PI*orbit)+90*orbit-95*dc)*zoom
 const track=mix(-600,-126,pull)+126*orbit+527*out
 const focal=(1960-76*orbit)*zoom
 const {p,path}=set(g,{az,el,roll,d,at:[track,0,0],focal})
 const amp=211*cue(70,104,f,.6,.25)
 const moving=1.8*S(56,110,f)+1.38*S(109,159,f)
 const wave=x=>amp*sin(x*PI/394+moving-2.25)
 const alternating=145*sin((f-82)*PI/27.7)*(1-orbit)
 const signal=mix(-1190,-104,pull)+104*S(109,142,f)+527*dc+alternating*S(87,105,f)
 const spread=S(39,72,f)
 const gather=S(37,56,f)
 const along=S(43,62,f)
 const pan=cue(28,56,f,.28,.36),u=clamp((f-17)/39)
 const px=1679*pan+331-1176*u**3*(10+u*(6*u-15)),py=686-152*pan
 const q=p(signal,wave(signal)-15,57*(1-orbit))
 const sx=mix(px,q[0],along),sy=mix(py,q[1],along)
 const m=1-out*.98
 const exposure=S(191,215,f)
 reset()
 // 20 lanes in a flattened, twisted ellipse. Constant particle identities,
 // dense brushed edges and a few wider separated threads at the perimeter.
 const lo=-2280,hi=4300,dist=hi-lo
 const paths=[],letters=[]
 const drift=(f-39)*3.4*(1-S(62,90,f))+S(62,90,f)*(134+alternating+19*max(0,f-158))
 const alongCurrent=S(52,74,f)*(1-S(188,208,f))
 function collect(str,j,a,b,size,col,bright){
   if(a[3]<165||a[0]<-82||a[0]>1682||a[1]<-82||a[1]>982)return
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const scale=min(2.25,a[2]**.73)
   const space=Math.hypot(b[1]-a[1],b[0]-a[0])
   const alpha=S(.22,.85,space)*S(165,550,a[3])*alongCurrent*bright
   if(alpha<.025)return
   letters.push([str[j%str.length],a[0],a[1],size*scale,col,alpha,angle,a[3]])
 }
 function filament(x,l,fuzz,tint){
    const a=l*2.55+.68*sin(x*.0059+f*.025)+x*.0013-.019*f
    const z=cos(a)*98*(1-.94*orbit)+fuzz*(31-6*orbit)
    const y=wave(x)+sin(a)*(58+13*sin(.006*x-f*.05))*(1-.6*orbit)+fuzz*16
    const b=p(x,y,z)
    const dx=b[0]-q[0],dy=b[1]-q[1]
    return [sx+mix((x-signal)*.91,dx,spread),sy+dy*spread*m,b[2],b[3]]
 }
 for(let j=0;j<20;j++){
   const l=(j-9.5)/9.5,br=.35+random(61+j)*1.6
   const n=222
   const fib=[]
   for(let i=0;i<n;i++){
     const id=i+j*n
     const x=lo+(((i+random(id+341)*.72)/n+(drift*(.82+random(675+j)*.36))/dist)%1)*dist
     const a=filament(x,l,(random(id+83)-.5)*.22)
     if(a[3]<140||a[0]<-120||a[0]>1720||a[1]<-120||a[1]>1020)continue
     const s=a[2],b=.75+.25*cos(6*l-x*.004+f*.043)
     const light=br*b*(.9+.45*l)*(.42+random(id+93)*.78)
     const rear=clamp((a[3]-140)/300)
     const r=min(4.7,1.78*s**.6*(.73+random(id+31)*.72)+.37)
     grain(a[0],a[1],r,(.34+spread*1.31)*light*rear)
     if(!((i+j*3)%5))mist(a[0],a[1],42*min(s,1.8)+13,.021*light*rear)
   }
   if(j%2===0){
     for(let i=0;i<=600;i++){
       const x=lo+dist*i/600
       const pos=filament(x,l,0)
       if(pos[3]>135)fib.push(pos)
     }
     paths.push([fib,j%6===0?.9:.18+.22*br])
   }
 }
 // Only selected filaments resolve into operators. They are sampled at
 // the same depth and tangent as the fine glass threads around them.
 for(let j=0;j<3;j++){
   const lane=[-.66,.33,.95][j],fuzz=[-3.2,.45,3.45][j]
   const str=[f<157?'+ - + - ':'> > > > ','power.on();','  power.use(AC);'][j]
   const step=[39,26,36][j]
   for(let i=0;i<216;i++){
      const x=lo+i*step+drift*(1-.09*j)
      const v=fuzz+.34*sin(x*.011+f*.037+j)
      const a=filament(x,lane,v),b=filament(x+2,lane,v)
      const live=1-S(175,295,abs(x-signal))
      const cmd=str.replace('AC',f>=157?'DC':'AC')
      const light=j===1?.53*(1-.83*orbit):.91
      collect(cmd,i,a,b,j===1?21:34,j===0?'#C7B8FF':'#FFF9EF',light*(1-live))
      collect(cmd,i,a,b,j===1?21:34,'#FFAF88',light*live)
   }
 }
 // The annuli are crossed helical orbits. Their winding, not a wireframe
 // cylinder, determines which areas of the surface appear to catch light.
 const fold=cue(141,172,f,.28,.40)*PI/2
 const c=cos(fold),s=sin(fold)
 const rings=S(45,76,f)
 for(const side of [-1,1]){
    const x=side*(645-118*orbit)
    const r=316*(.35+.65*rings)*(1-(side===1?.046:.997)*out)
    const zeta=side*f*.017
    const pos=(a,rad,w)=>p(x+side*s*rad*sin(a)+c*w,c*rad*sin(a)-side*s*w,rad*cos(a))
    for(let k=0;k<60;k++){
      const a=T*k/60+zeta
      const sample=u=>pos(u,r*1.085+18*sin(2*u+zeta),32*cos(2*u+zeta))
      const A=sample(a),B=sample(a+.007)
      collect(side<0?'<>+-':'[](){}',k,A,B,28,side<0?'#FFB094':'#E9E0FF',rings*.82*(1-out))
    }
    for(let j=0;j<10;j++){
      const l=(j-4.5)/4.5
      const fib=[]
      for(let i=0;i<=196;i++){
        const id=j*197+i+6000
        const a=T*(i+.2*random(id))/196+zeta+l*.42
        const t=2*a+3.1*l-zeta*3
        const fringe=j%5===0
        const rad=r*(1+(.082+.044*l)*sin(t)+.021*l+random(id+2)*(fringe?.134:.021))
        const w=(42*cos(t)+18*l)*(1-out)
        const b=pos(a,rad,w)
        const lit=(.59+.39*cos(a*3-zeta)+.19*cos(8*a+t))*(side===-1?.82:1.14)
        const depth=clamp((2500-b[3])/1400)
        grain(b[0],b[1],(1.46+random(id+7)*1.1)*b[2]**.57,rings*lit*(1.15+random(id+33)+depth))
        if(!(i%5))mist(b[0],b[1],38*b[2]+10,rings*.026*lit)
        if(!fringe&&j%2===0)fib.push(b)
      }
      if(fib.length)paths.push([fib,rings*(.46+.18*cos(l*5+zeta))])
    }
 }
 // Detached dust shares the motion of the carrier and drifts back into it.
 for(let i=0;i<116;i++){
   const x=lo+(random(i+234)+(f-39)*.00086)%1*dist
   const b=filament(x,random(i+372)*2-1,(random(i+114)-.5)*10)
   if(b[3]<130)continue
   grain(b[0],b[1],(.8+random(i+31)*1.64)*sqrt(b[2]),(.26+random(i+195)*1.18)*spread)
 }
 deposit(g,false,gather*(.2+1.30*spread)*(1-S(192,212,f)))
 // Each rising trough leaves a structural ghost at the zero crossing.
 // The two suspended circumferences remain attached to their local axles.
 const fields=cue(53,91,f)*(1-S(181,204,f))
 if(fields>0){
   g.save()
   const fade=(k,fn)=>{g.save();g.globalAlpha=fields*k;fn();g.restore()}
   const datum=(x,y,z)=>p(x,y,z)
   fade(.32*(1-orbit),()=>{
     const chine=Array.from({length:121},(_,i)=>datum(-1260+i*21,0,-164))
     path(chine,L,1.6)
     for(let i=-38;i<=38;i++){
       const x=i*30
       const len=wave(x)
       if(abs(len)>6){
         const foot=datum(x,0,-164),cap=datum(x,len,-164)
         path([foot,cap],V,1.04)
         if(i%4===0)path([foot,datum(x,0,-126)],L,2.12)
       }
     }
     path(Array.from({length:121},(_,i)=>datum(-1260+i*21,wave(-1260+i*21),-164)),L,1.54)
   })
   for(let j of [-1,1]){
     const x=j*(645-118*orbit)
     const spoke=(a,r)=>p(x+j*s*r*sin(a),c*r*sin(a),r*cos(a))
     fade(.68,()=>{
       const a0=j*f*.009
       for(let k=0;k<4;k++){
         path(Array.from({length:43},(_,i)=>spoke(a0+k*PI/2+i*PI/92,373)),j<0?L:'#DBD4FF',1.4)
       }
       for(let k=0;k<72;k++){
          const a=a0+k*T/72,major=k%6===0
          path([spoke(a,379),spoke(a,major?399:385)],major?W:L,major?2.8:1.2)
       }
     })
   }
   g.restore()
 }
 g.save()
 for(let [arr,v] of paths){g.globalAlpha=v*(1-exposure)*spread;path(arr,W,v>.8?2.47:1.45)}
 g.restore()
 letters.sort((a,b)=>b[7]-a[7])
 for(const [ch,x,y,size,col,level,angle] of letters){
   glyph(g,ch,x,y,size,col,level,angle)
 }
 const sr=mix(18+38*cue(43,56,f),q[2]*22,along)
 if(f<66){
   g.save();g.globalAlpha=1-along
   path([[0,py],[1600,py]],W,5);path([[px,py],[1600,py]],R,6+14*pan);g.restore()
 }
 for(let i=0;i<14;i++){
   const x=signal-i*4.8*(1-2*S(96,109,f)*(1-S(121,130,f))),b=p(x,wave(x)-15,57*(1-orbit))
   const a=along*(1-i/14)
   glow(g,sx+(b[0]-q[0]),sy+(b[1]-q[1])*m,sr*1.15,R,.37*a)
 }
 // Keep one cool light on the positive carrier. The light
 // reaches this exact point when the ellipse comes to rest in plan view.
 const receive=S(84,116,f)*(1-S(190,201,f))
 if(receive>0){
   const dest=p(645-118*orbit,0,0),rr=24*dest[2]*(1+.27*S(178,191,f))
   const scale=receive*(.62+.38*orbit)
   g.save();g.globalAlpha=scale
   nova(g,dest[0],dest[1],rr,false)
   g.restore()
 }
 if(f<192)nova(g,sx,sy,sr,true)
}


