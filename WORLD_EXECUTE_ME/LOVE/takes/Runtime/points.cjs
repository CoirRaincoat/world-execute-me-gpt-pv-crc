'use strict'
// Search the projected catalogue on its own plane, not in screen space.
// Its radius, flash and launch times are the same function of the playhead.
const {sin,cos,PI,abs,hypot,exp,max,min,atan2}=Math,T=2*PI
const {nova}=require('../../src/nebula10.cjs')
const {glyph}=require('./glyph.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const K='#13121E',W='#FAF7EF',L='#C4B5FF',V='#8663EE',hot='#FF9568',cold='#B5A0FF'
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t))
const E=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
const polar=(a,r,z=0)=>[r*sin(a),-r*cos(a),z]
function rnd(i){
 let x=Math.imul(i^0x48d83e3f,0x7feb352d)
 x=Math.imul(x^(x>>>16),0x846ca68b)
 return ((x^(x>>>16))>>>0)/4294967296
}
function light(rgb){
 const c=createCanvas(96,96),g=c.getContext('2d')
 const q=g.createRadialGradient(48,48,0,48,48,48)
 for(let j=0;j<=10;j++)q.addColorStop(j/10,rgb+Math.round(255*(1-j/10)**2.4).toString(16).padStart(2,'0'))
 g.fillStyle=q;g.fillRect(0,0,96,96);return c
}
const violet=light(V),blue=light(L),amber=light('#FF5429')
// Each crest carries the front farther. A star cannot escape being queried
// just because the front travelled past its address between two frames.
function radius(f){
 return 548*(.36*E(13,120,f)+.18*E(12,38,f)+.16*E(39,66,f)+.15*E(67,92,f)+.15*E(94,121,f))
}
function passage(distance){
 let lo=10,hi=122
 for(let i=0;i<22;i++){
   const m=(lo+hi)*.5
   if(radius(m)<distance)lo=m;else hi=m
 }
 return hi
}
const N=64
const members=Array.from({length:N},(_,i)=>{
 const rho=i?74+459*Math.pow(((i*37)%63+.42)/63,.66):316
 const lag=i?1.33+1.37*rnd(i+82):2.14
 const hit=passage(rho),release=hit+4,land=release+(i?47+13*rnd(i+139):73)
 return {i,rho,lag,hit,release,land,depth:(i%2?1:-1)*(68+87*rnd(i+110)),large:i%4===0}
})
// Reserve a little air around the sender and its projected instruction.
// Change azimuth only, preserving the measured distance and hit instant.
const anchors=[]
for(const m of members){
 let best=-1
 for(let i=0;i<26;i++){
    const lag=i===0?m.lag:1.08+1.89*rnd(980+m.i*31+i)
    const p=polar(m.i*T/N-lag,m.rho)
    if(!m.i){anchors.push(p);break}
    const left=p[0]-anchors[0][0],top=p[1]-anchors[0][1]
    if((left>-193&&left<140&&abs(top+69)<39)||hypot(left,top)<72)continue
    let spacing=1e6
    for(const q of anchors)spacing=min(spacing,hypot(p[0]-q[0],p[1]-q[1]))
    if(spacing>best){m.lag=lag;best=spacing}
    if(spacing>66)break
 }
 if(m.i)anchors.push(polar(m.i*T/N-m.lag,m.rho))
}
function position(m,t){
 const u=E(m.release,m.land,t),drift=.61*(1-E(81,194,t))
 const angle=m.i*T/N-mix(m.lag,drift,u)
 const radius=mix(m.rho,292,u)+(m.rho<292?24:-17)*sin(PI*u)
 return polar(angle,radius,m.depth*sin(PI*u))
}
// These samples lie beyond the maximum radius. Some are close enough
// to pass in front of the lens, others stay in the distant star field.
const outer=[]
for(let i=0;i<124;i++){
 const a=i*2.3999632297+(.5-rnd(i+201))*.31
 const r=580+760*rnd(i+221)
 const z=i%6===0?200+510*rnd(i+321):i%3===0?0:-960*rnd(i+421)
 outer.push({at:polar(a,r,z),id:i})
}
for(const at of [[-714,303,475],[-520,476,455],[-590,229,430],[510,319,480],[449,407,330],[39,604,550]])outer.push({at,id:outer.length})
const alphabet='{}()[]<>;=+*xy01'
module.exports=function points(g,f){
 const e=(a,b)=>E(a,b,f),opening=e(0,53),orbit=e(60,156),turn=e(93,165),square=e(163,214)
 const start=position(members[0],0)
 const yaw=-.58+.89*opening-.55*orbit+.24*square
 const pitch=.37+.44*e(5,95)-.36*turn-.45*square
 const roll=-.29+.4*opening+.21*turn-.32*square
 const focus=1-e(0,52),dolly=e(5,77),focal=1330+450*e(54,165)
 const zoom=2.22-1.34*dolly+.12*e(113,166)
 const cx=800-146*e(3,52)+203*e(54,102)-57*turn
 const cy=450+38*e(8,63)-38*turn-89*e(73,114)*(1-e(120,173))
 const u=cos(yaw),v=sin(yaw),a=cos(pitch),b=sin(pitch),c=cos(roll),d=sin(roll)
 function cam([x,y,z]){
   x-=focus*start[0];y-=focus*start[1]
   const X=x*u-z*v,D=x*v+z*u,Y=y*a-D*b,Z=y*b+D*a
   const k=zoom*focal/max(270,focal-Z)
   return [cx+k*(X*c-Y*d),cy+k*(Y*c+X*d),Z,k]
 }
 const rim=(theta,r,z=0)=>cam(polar(theta,r,z))
 const at=(m,t=f)=>cam(position(m,t))
 const centre=cam([0,0,0]),sender=at(members[0])
 g.save();g.fillStyle=K;g.fillRect(0,0,1600,900)
 function haze(texture,p,r,alpha){
    if(alpha<.002||r<=1)return
    g.globalAlpha=clamp(alpha);g.drawImage(texture,p[0]-r,p[1]-r,2*r,2*r)
 }
 function disc(p,r,col,alpha=1){
    if(alpha<.002||r<.04)return
    g.globalAlpha=clamp(alpha);g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],r,0,T);g.fill()
 }
 function stroke(fn,n,w,col,alpha=1){
    if(alpha<.002||w<.05)return
    g.beginPath()
    for(let j=0;j<=n;j++){
       const p=fn(j/n)
       j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])
    }
    g.globalAlpha=clamp(alpha);g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 const line=(p,q,w,col,alpha)=>stroke(t=>t?q:p,1,w,col,alpha)
 const arc=(r,z,start,sweep,w,col,alpha)=>stroke(t=>rim(start+sweep*t,r,z),Math.ceil(abs(sweep)*28)+1,w,col,alpha)
 function letter(p,ch,size,col,alpha,angle=0){
   if(alpha<=.005)return
   g.globalAlpha=1
   glyph(g,ch,p[0],p[1],size,col,clamp(alpha),angle)
 }
 function curveText(text,position,size,opacity,style){
   for(let i=0;i<text.length;i++){
     const p=position(i),l=position(i-1),r=position(i+1)
     const dx=r[0]-l[0],dy=r[1]-l[1]
     letter(p,text[i],min(size*p[3],.83*hypot(dx,dy)),style(i),opacity(i),atan2(dy,dx))
   }
 }
 const find=e(3,29),search=e(12,32)*(1-e(121,161)),darken=1-e(157,213)
 const r=radius(f)
 haze(violet,centre,821,.235+.24*search)
 haze(blue,[centre[0]+104,centre[1]-43],469,.079)
 haze(amber,sender,302,(1-e(10,60))*.31)
 const eyeX=focus*start[0]+focal*v*a,eyeY=focus*start[1]+focal*b,eyeZ=focal*u*a
 function field(front){
   for(const {at,id} of outer){
     const p=cam(at)
     if((p[2]>170)!==front||p[0]<-90||p[0]>1690||p[1]<-90||p[1]>990)continue
     const free=E(53,166,min(hypot(p[0]-centre[0],p[1]-centre[1]),hypot(p[0]-sender[0],p[1]-sender[1])))
     const t=eyeZ/(eyeZ-at[2])
     const dist=hypot(mix(eyeX,at[0],t),mix(eyeY,at[1],t))
     const outside=E(r+12,r+137,dist)
     const close=id>=124
     const alpha=(close?.81:.44+.45*rnd(id+401))*darken*free*min(1,3.22/p[3])*outside
     const size=min(138,(close?31:12+12*rnd(id+831))*p[3])
     const char=id%5===1||id>=124
     if(char){
       letter(p,close?['{','}','+','[',']','*'][id-124]:alphabet[(id*7+3)%alphabet.length],size,p[2]<-225?V:L,alpha*.85,roll*.63)
     }else{
       haze(violet,p,size*1.47,.52*alpha)
       disc(p,size*.103,p[2]<-182?'#9680EF':L,alpha*.84)
     }
   }
 }
 field(false)
 // A shallow, lenticular light sheet travels outwards on the same
 // inclined plane as the catalogue. The outside lip is the test radius.
 if(search>.001){
   for(let i=12;i>0;i--)arc(r*(1-i*.017),0,0,T,r*.018*zoom+.5,V,search*(13-i)*.011)
   arc(r,0,0,T,18,V,search*.16)
   arc(r,0,0,T,3.8,'#D6CFFF',search)
   const az=-.93+2.45*e(13,123)
   const cursor=rim(az,r)
   line(centre,cursor,2.3,L,.86*search)
   arc(r,0,az-.62,.62,5.1,W,search)
   haze(blue,cursor,106,search*.85)
   disc(cursor,6.3*cursor[3],W,search)
   const rp=rim(az,min(.63*r,r-33))
   letter([rp[0]+14,rp[1]-24],'r',min(42,33*rp[3]),W,search*e(27,44),roll*.5)
   for(let j=0;j<24;j++){
      const x=T*j/24
      line(rim(x,r+3),rim(x,r+(j%3===0?19:9)),j%3===0?2.3:1.4,L,search*.77)
   }
 }
 // Completed orbit inherits the depth rings and stroke lengths of the
 // next shot. There is no crossfade to an unrelated background.
 const resolve=e(157,213)
 if(resolve>.001){
   for(let j=0;j<3;j++){
     const rho=[86,143,356][j],z=[-48,-80,-96][j],rotation=f*.0013*(j%2?1:-1)
     arc(rho,z,0,T,1.03,L,.42*resolve)
     for(let i=0;i<6;i++){
       const start=T*(i/6+rotation),p=rim(start,rho,z)
       arc(rho+6,z,start,.101*T,i%3?2.5:1.5,i%2?V:L,.22*resolve)
       disc(p,(i%3?2.3:4.1)*p[3],i%2?L:W,resolve)
     }
   }
   stroke(t=>{
     const q=t*.34,last=polar(T*.407,292)
     return cam([last[0]*q,mix(-292,last[1],q),-49*sin(PI*q)])
   },19,3,'#FF5429',.83*resolve)
 }
 // The orbital trace is drawn by the arrivals. Unclaimed places stay
 // empty until their actual particle has reached this neighbourhood.
 const rotation=.61*(1-E(81,194,f))
 const join=e(93,147),lock=e(165,217)
 for(const m of members){
   const edge=E(m.land-12,m.land+4,f)
   if(edge>0)arc(292,0,(m.i-.5)*T/N-rotation,T/N+.0004,2.6+2.4*lock,W,edge*join*(.47+.53*lock))
   const active=E(m.release,m.release+10,f)*(1-E(m.land-10,m.land+2,f))
   if(active<.001)continue
   const life=m.i===0?15:m.large?10:6
   const tail=t=>at(m,max(m.release,f-life*(1-t)))
   stroke(tail,12,m.large?10:5,m.i===0?hot:V,.19*active)
   stroke(tail,12,m.large?2.4:1.65,m.i===0?hot:L,.56*active)
 }
 const ordered=members.map(m=>({m,p:at(m)})).sort((a,b)=>a.p[2]-b.p[2])
 for(const {m,p} of ordered){
   const age=f-m.hit
   const flash=E(-1.5,1.8,age)*(1-E(2,14,age))
   const captured=E(-1,4,age),land=E(m.land-12,m.land+1,f)
   const a=.63+.37*captured,scale=p[3]
   const char=m.i%3===2
   if(p[0]<-90||p[0]>1690||p[1]<-90||p[1]>990)continue
   if(flash>.001){
     haze(amber,p,101*scale,flash*.89)
     stroke(t=>[p[0]+(9+21*E(-1,14,age))*scale*cos(T*t),p[1]+(9+21*E(-1,14,age))*scale*sin(T*t)],32,2.1,hot,.79*flash)
   }
   if(m.i===0)continue
   const size=m.large?6.5:4
   const ink=flash>.36?'#FFDEBE':captured>.52?W:m.large?'#E3DAFF':L
   const bead=char?E(3,19,age):1
   haze(blue,p,(m.large?54:37)*scale,(.27+.35*captured)*(1-lock))
   if(char)letter(p,alphabet[m.i%alphabet.length],(m.large?29:22)*scale,ink,(1-bead)*a,roll)
   disc(p,scale*mix(size+flash*4,5,land),ink,bead*a)
 }
 const target=cam([0,0,-46*resolve])
 g.globalAlpha=find
 nova(g,target[0],target[1],17*target[3],false)
 const pulse=[4,28,55,82,110,138,165,193].reduce((k,h)=>k+e(h,h+3)*(1-e(h+3,h+19)),0)
 const radiusMe=18*mix(sender[3],1,lock)+7*(1-e(192,209))*e(192,198)
 haze(amber,sender,136,.67*pulse+.65*resolve)
 g.globalAlpha=1
 nova(g,sender[0],sender[1],radiusMe,true)
 const intro='me.find(you);'
 const location=i=>cam([start[0]-146+19*i,start[1]-69,0])
 curveText(intro,location,34,i=>e(i*1.2,8+i*1.2)*(1-e(31+i*.3,49+i*.3)),i=>i<2?hot:i>=8&&i<11?cold:W)
 const token='me.orbit(you);',rot=.19*e(157,234)
 curveText(token,i=>rim(-1.26+rot+.072*i,377,62),45,i=>e(157,192)*e(156+i*2.4,166+i*2.4),i=>i<2?hot:i>=9&&i<12?cold:W)
 field(true)
 g.restore()
}
