'use strict'
// Keep the last maximum in view as the sampling interval shrinks.
// 2(1-cos(kx))/k² = x² sinc²(kx/2), well-conditioned even at k=0.
// The y coordinate points down, so the limiting chart is 1 - x².
const {sin,PI,abs,sqrt}=Math,T=PI*2
const {cue}=require('../../src/space5.cjs')
const {nova}=require('../../src/nebula10.cjs')
const mix=(a,b,q)=>a+(b-a)*q, clamp=t=>Math.min(1,Math.max(0,t))
const warm='#FF9365',white='#FAF7EF',ice='#C4B5FF',violet='#8663EE'
module.exports=function crest(g,{f,e,cam,point,first,span,chart,active,run,glow,haze,ember,wash,skin,thread,line,disc,ring}){
 const Y=408,A=183,k0=sqrt(2*Y/A),X0=292*span*k0
 const phase=t=>((run(t)-first)*T/span-4*T-1.32+PI/2)/k0
 const present=phase(f),zoom=e(630,664),k=k0*(1-e(630,661))
 const slide=time=>cue(636,665,time,.45,.34)
 const release=slide(f),t=mix(present,-1,release)
 const v=x=>{
   const w=k*x*.5,s=abs(w)<1e-6?1:sin(w)/w
   return x*x*s*s
 }
 const world=(x,y)=>{
   const old=cam([X0*(x-present),Y*y-A,0]),next=chart.A(x,-y)
   return [mix(old[0],next[0],zoom),mix(old[1],next[1],zoom),mix(old[3],next[2],zoom)]
 }
 const graph=x=>world(x,v(x)),peak=graph(0),p=graph(t)
 chart.peak=peak
 const start=e(626,641),thin=e(644,679)
 const kelvin=start*(1-e(651,666))
 const radius=e(642,662)*14/578
 const maxX=3.5-1.66*e(635,659)
 const range=(a,b)=>u=>graph(mix(a,b,u))
 const ink=(a,b,col,w,amount)=>wash(amount,()=>thread(174,range(a,b),col,w))
 glow(haze,peak,781,.285*kelvin)
 glow(haze,p,385,.24*kelvin)
 // The last crest has a horizontal tangent. Its contact becomes the
 // excluded point. The radius of the aperture is measured in chart units.
 const width=3*start
 wash(.74*start*mix(1,chart.enter,e(647,665)),()=>{
   g.setLineDash([15,12])
   line(world(-width,0),world(width,0),white,2.8)
   wash(1-e(650,665),()=>line(peak,world(0,1.42),ice,1.72))
   g.setLineDash([])
 })
 // Each station is paired with a point of identical height on the other
 // side. Drop the two legs together to make the glass interval readable.
 const reveal=e(624,648),grid=reveal*(1-e(650,665))
 const wide=.25+1.11*reveal
 for(let i=-48;i<48;i++){
   const a=i*wide/48,b=(i+1)*wide/48
   const u=abs(i+.5)/48,em=1-u*u
   skin([world(a,0),world(b,0),graph(b),graph(a)],violet,grid*em*.275)
   if(i%2===0)wash(grid*em*(i%8===0?.79:.37),()=>{
     line(world(a,0),graph(a),ice,i%8===0?2.0:1.25)
     if(i%8===0)disc(world(a,0),3.6,white)
   })
 }
 // The last set of sampling marks decays on the moving wave.
 if(active>.001){
   const center=first+(4+(1.32-PI/2)/T)*span
   const station=Math.floor(point*20)
   for(let i=station-28;i<=station+28;i++){
     const x=(i/20-center)*T/span/k0
     if(abs(x)>maxX)continue
     const h=graph(x),rad=i%2?4.2:6.6,opacity=clamp(abs(i/20-point)/.036)
     wash(active*.65*opacity,()=>{
        disc(h,rad,'#13121E');ring(h,rad,x<t?ice:violet,i%2?1.7:2.34)
     })
   }
 }
 const sides=[[-maxX,-radius],[radius,maxX]]
 for(const [a,b] of sides){
    ink(a,b,violet,21,.19*(1-e(635,660)))
    ink(a,b,ice,3.8+.95*(1-thin),mix(1,chart.enter*.74,thin))
    ink(a,b,white,4.95,1-e(639,665))
 }
 if(t<0)ink(-maxX,t,white,4.95,e(632,644)*(1-e(646,665)))
 const measure=e(643,655)
 wash(measure,()=>{
   const other=graph(-t),right=world(-t,0)
   line(p,other,'#FFBD8E',2.47);line(other,right,ice,1.95)
   wash(1-e(655,665),()=>line(p,world(t,0),ice,1.95))
   ring(other,8.1,white,2.37);disc(other,4,ice)
   skin([p,other,right,world(t,0)],violet,.135)
 })
 // Motion exposure follows the actual rolling contact on the same graph.
 const before=f-4
 const q=slide(before)
 const tail=mix(phase(before),-1,q)
 const strength=clamp(abs(t-tail)*4)*(1-e(658,665))
 if(strength>.001){
    const a=graph(tail),c=g.createLinearGradient(a[0],a[1],p[0],p[1])
    c.addColorStop(0,'#FF542900');c.addColorStop(.64,'#FF773BDC');c.addColorStop(1,'#FFE1AE')
    ink(tail,t,c,21,strength*.32);ink(tail,t,c,7.5,strength)
 }
 const spark=e(630,640)*(1-e(640,650))
 glow(ember,p,132+52*spark,.72*active+.68*kelvin)
 wash(spark,()=>ring(p,9+43*e(635,650),'#FFBF8A',2.77))
 nova(g,p[0],p[1],18*mix(p[2],1,zoom)*(1+.26*spark),true)
 disc(p,7.3*active,'#FFD5AC')
}
