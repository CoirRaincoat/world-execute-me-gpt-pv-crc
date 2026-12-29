'use strict'
// Two brackets of WRITE_DENIED carry the negative acknowledgement
// down the old bit lines. They are the contacts of the next write gate.
const {S,E,gate,rand,fade,grad,line,path,star,glow,mix,clamp}=require('../Refract/paint.cjs')
const {family,width}=require('../Runtime/type.cjs')
const {abs,exp,cos,sin,PI,max,min,hypot,pow}=Math
const hit=(x,t,k)=>exp(-(((x-t)/k)**2))
const pitch=width('0',47)
const cv='#ff925f',white='#fff3c8',violet='#c6aeff'
function mark(g,x,y,ch,r,a,col,tilt=0){
 if(a<.005||r<3||x<-620||x>1600+2*r||y<-420||y>900+2*r)return
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(r/48,r/48)
 g.globalAlpha*=min(a,1);g.fillStyle=col;g.fillText(ch,0,0);g.restore()
}
function approach(g,n){
 if(n<=-113||n>78)return
 const f=941+n
 const az=136*(1-E(867,937,f))
 const d=.54*(1-E(829,934,f))
 const C=cos(d),V=sin(d)
 const leg=E(-54,13,n),hold=1-S(35,71,n)
 const h=215-az
 const origin=8.5*pitch
 const old=1-E(-51,-6,n)
 const point=(s,t)=>{
   const rise=E(.14,.88,t)
   const xx=mix(origin,origin+69,S(0,.13,t))+104*E(-48,41,n)*rise
   const yy=h-(320+120*leg)*rise
   const x=s*(xx-67*S(.72,.99,t)),y=yy-52*S(.75,.99,t)
   return [800+C*x-V*y,450+V*x+C*y]
 }
 g.save()
 g.font='bold 48px "'+family+'"';g.textBaseline='middle';g.textAlign='center'
 // The attempted assignment and the diagnostic are readable together.
 // Its operand is pulled back into the same vertical stroke as the caret.
 if(n<-18){
   g.save()
   g.translate(800,450);g.rotate(d)
   const u=E(-46,-22,n),r=.84+.14*E(874,997,f)
   const y=-az+u*r*(100-196*E(893,956,f))
   const on=S(-109,-96,n),keep=1-S(-39,-26,n)
   const x=237*(1-u)
   glow(g,x,y,98,118,'#ff5516',on*(1-S(-37,-20,n))*.37)
   const put=(dx,dy,c,ink,a)=>mark(g,dx*(1-u),y+dy*(1-.72*u),c,21-8*u,on*a,ink)
   for(let i=0;i<8;i++){
     for(let s of [-1,1])put(83+10*i,s*16,'#',white,.92*keep)
     put(-175+12*min(i,7-i),(i-3.5)*15,'>',violet,keep)
   }
   for(let j=-6;j<=6;j++)for(let i=-4;i<=4;i++){
      const m=(i/4.1)**2+(j/6.8)**2
      if(m<.38||m>1.02)continue
      put(237+i*11,j*11,'0',m>.69?'#ff9767':'#ffcf9e',1-S(-30,-20,n))
   }
   for(let j of [0,1,2,5,6,7,8,9])for(let i of [-1,0,1]){
     put(329+i*10-max(0,j-7)**2*6,-9+j*10,'#',white,keep)
   }
   g.restore()
 }
 for(const s of [-1,1]){
   const tip=S(-62,8,n),first=E(-42,32,n)*.94
   const p0=point(s,0),b=point(s,tip)
   const ahead=gate(-66,-53,8,39,n)
   const lo=S(-46,36,n),e=E(-12,46,n)
   // The outgoing contacts are generated at the same width and angle
   // as the original terminal cells. Pin their other ends to the rails.
   fade(g,ahead,()=>{
     glow(g,b[0],b[1],85,65,'#f85421',.76)
     glow(g,b[0],b[1],88,4,'#ffbb82',.89)
     mark(g,...b,s===1?']':'[',46-21*leg,1,white,d)
   })
   for(let i=0;i<39;i++){
     const v=i/39,x=point(s,v),hit0=hit(v,tip,.105)
     const a=S(v-.14,v+.04,tip)*(1-S(v-.16,v+.27,first-.09))*hold*S(-64,-47,n)
     const y=point(s,v+.026)
     fade(g,a*.59,()=>line(g,x,y,hit0>.36?white:cv,1.12))
     mark(g,...x,i===0?(s===1?']':'['):i%8===0?'+':i<6?'=':i%4===0?'1':':',18+3*hit0,a*(.59+hit0),hit0>.35?white:cv,d)
   }
   // Differently spaced instances turn into parallel wire runs as the
   // view straightens. They retain the amber at the last written bit.
   for(let i=0;i<7;i++){
     const vis=gate(-40+i*3,-12+i*4,30+i,47+i*4,n)
     if(vis<.005)continue
     const a=E(-31+i*2,42,n),X=800+s*(262+41*i+115*a*(1+.15*i))
     const yy=682+34*i+55*a
     for(let j=0;j<19;j++){
       const t=j/18,y0=mix(yy,97-22*i,t)
       const x0=X-42*s*E(.71,1,t)
       const x=x0-(y0-450)*V
       const b=hit(t,1.38*a-i*.039,.13)
       mark(g,x,y0,(j+i)%8===7?'1':(j+i)%2?':':'0',14+6*b,(.32+.64*b)*vis,b>.36?white:i%2===0?violet:cv,d)
     }
   }
 }
 g.restore()
}
// The last contact of the wordline bends onto the central read bus.
// Waypoints, light and trailing glyphs use the nave's 3-D camera.
// The read pulse flows along a three-dimensional conductor. Choose the
// critical contacts in camera space, then project the moving pulse, the
// bit lines and prior locations using the current lens.
const points=new Map()
function route(t){
 const key=Math.round(t*1000)
 if(points.has(key))return points.get(key)
 const a=require('./cathedral.cjs').pose(t),[x0,y0]=require('./entry.cjs').point(210)
 const x=x0+(614-x0)*E(210,254,t)+389*E(245,301,t)-203*E(294,358,t)-24*gate(314,364,364,390,t)
 const y=y0+(622-y0)*E(212,244,t)-341*E(231,288,t)+253*E(278,335,t)-104*E(330,390,t)
 const depth=918+159*E(212,240,t)-396*E(237,281,t)+308*E(278,342,t)-237.39130434782612*E(329,390,t)
 const p=a.ray(x,y,depth)
 points.set(key,p)
 return p
}
function relay(g,f,pose){
 const P=pose.P,projected=t=>P(...route(t))
 const [x,y,k]=projected(f),[wx,wy,wz]=route(f)
 const launch=S(210,230,f),exit=E(348,390,f)
 const fog=gate(210,233,365,390,f)
 const {filters,collect}=require('./pickup.cjs')
 const pulse=filters.reduce((v,q)=>v+.63*hit(f,q.time+23,5.5),0)
 g.save()
 glow(g,x,y,429,267,'#0c051f',.69*fog)
 glow(g,x,y,182,158,'#0c061b',.62*fog)
 if(f<231){
   const a=require('./entry.cjs').aperture(f),c=cos(a.h),s=sin(a.h)
   const h=88-38*E(210,242,f)
   const X=a.x+a.k*(273*c-h*s),Y=a.y+a.k*(h*c+273*s)
   fade(g,gate(210,213,218,231,f),()=>{
     line(g,[X,Y],[x,y],'#ff653847',19)
     line(g,[X,Y],[x,y],grad(g,X,Y,x,y,'#ffd49559','#ffb56d','#fff9db'),4.8)
   })
 }
 collect(g,f,pose,route,projected)
 // Red carrier, continuously tapering into the projector.
 for(let n=0;n<46;n++){
    const t=f-n*.71
    if(t<210)break
    const [x0,y0,s,d]=projected(t),[x1,y1,u,e]=projected(t-.71)
    if(d<120||e<120)break
    const strength=max(0,1-n/(46-36*S(216,246,f)))**1.2*launch*(1-S(264,303,f))
    const A=[x0,y0],B=[x1,y1]
    fade(g,strength,()=>{
      line(g,A,B,'#ff512939',17*s)
      line(g,A,B,'#ff6b3d',5*s)
      line(g,A,B,'#fff8d0',1.8*s)
    })
    if(f<240&&n%2===0&&hypot(x1-x0,y1-y0)>5){
      const angle=Math.atan2(y0-y1,x0-x1)
      const h=29*s
      g.font='bold 48px "'+family+'"';g.textBaseline='middle';g.textAlign='center'
      mark(g,x0+sin(angle)*h,y0-cos(angle)*h,n%16===14?'1':'0',min(43,24*s),strength*.53*(1-S(219,240,f)),cv,angle)
    }
 }
 const [bx,by]=P(wx,501,wz)
 glow(g,bx,by,201,46,'#fd6438',fog*.39)
 glow(g,x,y,224,142,'#ff642f',fog*(.24+.47*pulse))
 glow(g,x,y,495,5,'#ffd073',pulse*.69+.34*S(377,390,f))
 star(g,x,y,12+8*S(210,220,f)+7*launch+13*pulse-exit,true)
 g.restore()
}
function carry(g,f,P){
  if(f>=390&&f<=415)require('./pickup.cjs').collect(g,f,{P},route,t=>P(...route(Math.min(390,t))))
}
module.exports={approach,relay,carry,route}
