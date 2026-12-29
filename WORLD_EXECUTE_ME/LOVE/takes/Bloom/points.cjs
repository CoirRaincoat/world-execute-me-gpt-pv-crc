'use strict'
// One Euclidean query in a spatial catalogue. The boundary, the time of
// impact and the corresponding marker are all computed in world space.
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

const run=require('./motion.cjs')
const N=256,cap=516
const ice=light('#91A6FF'),honey=light('#FFAE56')
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const norm=p=>{const d=hypot(...p);return p.map(v=>v/d)}
function radius(f){
 return cap*(.62*run(10,57,115,f)+.12*E(10,32,f)+.10*E(32,61,f)+.08*E(61,88,f)+.08*E(88,114,f))
}
function passage(distance){
 if(distance>cap)return Infinity
 let lo=10,hi=115
 for(let i=0;i<24;i++){
   const m=(lo+hi)/2
   if(radius(m)<distance)lo=m;else hi=m
 }
 return hi
}
function sphere(r,a,h){
 const k=r*cos(h)
 return [k*sin(a),-k*cos(a),r*sin(h)]
}
const members=[]
for(let i=0;i<N;i++){
 // Stratified radii so the sweep always has another contact ahead.
 const rho=i?49+461*((i*73%(N-1)+.66)/(N-1))**.70:307
 let s=0,keep=null
 for(let j=0;j<70;j++){
   const key=6213+i*91+j
   const az=i*T/N+1.77+(i?(rnd(key)-.5)*.64:0)
   const lat=i?Math.asin(1.91*(rnd(55734+key)-.5)):-.43
   const at=sphere(rho,az,lat)
   let d=1e5
   for(const m of members){
     const [x,y,z]=m.at
     d=min(d,hypot(at[0]-x,at[1]-y,at[2]-z))
   }
   if(d>s){s=d; keep={at,az,lat}}
   if(s>144)break
 }
 const hit=passage(hypot(...keep.at))
 const release=106+14*(rho/cap)+6*rnd(i+224)
 const land=150+24*rho/cap+8*rnd(i+112)
 members.push({i,...keep,rho,hit,release,land})
}
function position(m,f){
 if(f<=m.release)return m.at
 const s=run(m.release,m.release+24,m.land,f)
 const phase=.56*(1-E(127,194,f))
 const dock=E(168,204,f)
 const theta=mix(m.az,mix(m.i,4*Math.round(m.i/4),dock)*T/N+phase,s)
 const r=mix(m.rho,292,s)+39*sin(PI*s)
 const lat=m.lat*(1-s)
 return sphere(r,theta,lat)
}
const outer=[]
for(let i=0;i<1630;i++){
 const a=i*2.399963+.29*rnd(i+461)
 const h=Math.asin((rnd(4211+i)-.5)*1.98)*(.74+.26*rnd(i+8811))
 const r=536+712*rnd(i+2992)
 const at=sphere(r,a,h)
 outer.push({at,i:i+N,hit:passage(hypot(...at)),rho:r})
}
const alphabet='{}()[]<>;=+*xy01'
function rig(f){
 const e=(a,b)=>E(a,b,f)
 const start=members[0].at,focus=1-run(0,14,51,f)
 const yaw=-3.41+.59*run(0,27,55,f)+1.47*run(33,86,130,f)+1.35*run(111,151,199,f)
 const pitch=.043+.42*run(3,54,98,f)-.29*e(93,152)-.173*e(151,208)
 const roll=-.15+.33*e(0,74)-.38*e(77,155)+.2*e(143,210)
 const zoom=2.23-.95*run(0,22,53,f)-.56*run(29,55,95,f)+.28*run(113,165,197,f)
 const focal=1480+300*e(114,203)
 const cx=800-117*e(3,52)+205*e(52,106)-88*e(103,184)
 const cy=450+36*e(6,55)-49*e(48,102)+13*e(102,168)
 const u=cos(yaw),v=sin(yaw),a=cos(pitch),b=sin(pitch),c=cos(roll),d=sin(roll)
 const eye=[v*a,b,u*a].map((k,j)=>k*focal+focus*start[j])
 function cam([x,y,z]){
   x-=focus*start[0];y-=focus*start[1];z-=focus*start[2]
   const X=x*u-z*v,D=x*v+z*u,Y=y*a-D*b,Z=y*b+D*a
   const k=zoom*focal/max(280,focal-Z)
   return [cx+k*(X*c-Y*d),cy+k*(Y*c+X*d),Z,k]
 }
 return {cam,eye,roll,zoom}
}
module.exports=function points(g,f){
 const e=(a,b)=>E(a,b,f)
 const {cam,eye,roll,zoom}=rig(f)
 const rim=(theta,r,z=0)=>cam(polar(theta,r,z))
 const at=(m,t=f)=>cam(position(m,t))
 const centre=cam([0,0,0]),sender=at(members[0])
 g.save();g.fillStyle=K;g.fillRect(0,0,1600,900)
 require('./dust.cjs')(g,f)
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

 function ring(p,r,w,c,a){
    if(a<=.002)return
    g.beginPath();g.arc(p[0],p[1],r,0,T);g.globalAlpha=clamp(a)
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 const hold=e(8,24)*(1-e(115,153))
 const r=radius(f),resolve=e(167,213)
 const dim=1-e(126,205)
 haze(violet,centre,841,.24+.16*hold)
 haze(blue,[centre[0]+103,centre[1]-43],463,.074)
 haze(amber,sender,280,(1-e(10,60))*.24)
 const r2=r*r
 const distant=outer.map(m=>({m,p:cam(m.at)}))
 const ordered=members.map(m=>({m,p:at(m)}))
 const byDepth=(a,b)=>a.p[2]-b.p[2]
 ordered.sort(byDepth);distant.sort(byDepth)
 const inFrame=p=>p[0]>-90&&p[0]<1690&&p[1]>-90&&p[1]<990
 function off(m,p,alpha=1){
    const mag=rnd(m.i+1331)
    const factor=min(2.2,p[3]**.70)
    const span=(4.2+mag*mag*5.4)*factor
    const size=max(2.8,span)
    const fade=m.i<N?1:.95
    const color=mag>.79?'#DECEFF':'#B9A5FF'
    if(m.i%10===1){
       letter(p,alphabet[(m.i*3)%alphabet.length],max(15,size*3.0),color,.98*alpha,.62*roll)
    }else if(mag>.89||m.i<N&&mag>.46){
       haze(ice,p,3.65*size,.35*alpha)
       ring(p,size*.88,max(1.9,size*.32),color,.98*alpha)
       disc(p,.174*size,W,alpha)
    }else{
       haze(ice,p,4.7*size,.68*alpha)
       disc(p,size*.68,'#A38EFF',alpha)
       disc(p,size*.42,'#F3F0FF',alpha*fade)
    }
 }
 function field(front){
   for(const {m,p} of distant){
     if((p[2]>r)!==front||!inFrame(p))continue
     const away=E(62,141,min(hypot(p[0]-centre[0],p[1]-centre[1]),hypot(p[0]-sender[0],p[1]-sender[1])))
     const free=1-(1-e(35,50))*E(223,155,abs(p[0]-sender[0]+27))*E(55,21,abs(p[1]-sender[1]+80))
     const offset=hypot(p[0]-centre[0],p[1]-centre[1])
     const projected=E(zoom*r-21,zoom*r+41,offset)
     const separation=mix(1,.09+.91*projected,e(8,24)*(1-e(155,199)))
     const alpha=dim*away*free*separation*min(1,2.9/p[3])*(.45+.47*rnd(m.i+248))
     if(alpha<.004)continue
     off(m,p,alpha)
   }
 }
 field(false)

 // Projection of the exact tangent circle: n·eye = radius. The front
 // arcs occlude the point cloud and the reverse arcs shine through it.
 function shell(front){
   if(r<4||hold<.002)return
   const n=norm(eye),u=norm(cross([0,1,0],n)),v=cross(n,u)
   const shift=r2/hypot(...eye),len=Math.sqrt(max(0,r2-shift*shift))
   const silhouette=t=>cam(n.map((q,j)=>q*shift+len*(cos(T*t)*u[j]+sin(T*t)*v[j])))
   const cc=cam(n.map(q=>q*shift)),rad=hypot(silhouette(.25)[0]-cc[0],silhouette(.25)[1]-cc[1])
   if(!front){
      const tint=g.createRadialGradient(cc[0],cc[1],0,cc[0],cc[1],rad*1.009)
      for(const [x,c] of [[0,'#5B30D01F'],[.57,'#7036FF21'],[.82,'#8654FF39'],[.97,'#8967FF77'],[1,'#E3DCFFCE']])tint.addColorStop(x,c)
      disc(cc,rad,tint,hold)
      ring(cc,rad,33,V,.12*hold)
   }
   function route(fn,w,col,alpha){
      g.beginPath()
      let pen=false
      for(let j=0;j<=144;j++){
        const p=fn(T*j/144)
        if((dot(p,eye)>r2)!==front){pen=false;continue}
        const q=cam(p);pen?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);pen=true
      }
      g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=alpha*hold*(front?1:.42)
      g.stroke()
   }
   const details=e(18,44)
   for(let j=-2;j<=2;j++){
      const phi=PI*j/6
      route(t=>sphere(r,t,phi),j?1.34:2.5,j?L:W,j?details*.48:.77)
   }
   for(let j=0;j<5;j++){
      route(t=>sphere(r,j*PI/5,t),1.42,L,.43*details)
   }
   if(!front)return
   stroke(silhouette,150,8,'#8A66FA',hold*.62)
   stroke(silhouette,150,2.9,'#F2EDFF',hold)
   for(let j=0;j<64;j++){
      const theta=j*T/64,x=r*sin(theta),y=-r*cos(theta)
      const face=dot([x,y,0],eye)>r2
      if(!face)continue
      const k=j%8===0?17:j%4===0?10:5
      line(rim(theta,r),rim(theta,r+k),j%4===0?2.6:1.6,W,.92*details*hold)
   }
   const az=-1.08+2.21*run(9,70,135,f)
   const end=rim(az,r)
   const tick=rim(az,.68*r)
   const visible=e(16,37)*(1-e(93,118))
   line(centre,end,2.4,W,.72*visible)
   disc(end,5.5,W,visible)
   letter([tick[0]-7,tick[1]-21],'r',32,W,visible,roll)
 }
 shell(false)
 for(const {m,p} of ordered){
   if(!m.i||!inFrame(p)||f>=m.hit)continue
   const free=E(39,83,hypot(p[0]-sender[0],p[1]-sender[1]))*(1-(1-e(35,50))*E(223,155,abs(p[0]-sender[0]+27))*E(55,21,abs(p[1]-sender[1]+80)))
   off(m,p,free)
 }
 // The actual contact has a brief white flare. Afterwards the hot amber
 // core persists until its arrival in the ring. Distant samples stay hollow.
 const phase=.56*(1-E(127,194,f))
 const lock=e(167,217)
 for(const {m,p} of ordered){
   const edge=E(m.land-8,m.land+9,f)
   if(edge>0)arc(292,0,(m.i-.5)*T/N+phase,T/N+.0004,2.6+2.4*lock,W,edge*(.56+.44*lock))
   const active=E(m.release,m.release+9,f)*(1-E(m.land-7,m.land+4,f))
   if(active<.001)continue
   const life=m.i===0?15:m.i%5===0?8:5
   const tail=t=>at(m,max(m.release,f-life*(1-t)))
   stroke(tail,11,m.i?4:11,'#FF5330',.18*active)
   stroke(tail,11,m.i?1.65:3.3,m.i?'#FFAD6D':W,(m.i%4===0?.81:.44)*active)
 }
 for(const {m,p} of ordered){
   if(!inFrame(p)||!m.i||f<m.hit)continue
   const age=f-m.hit
   const flash=1-E(0,9,age)
   const cool=E(m.land-3,m.land+13,f)
   const unit=min(1.48,p[3]**.67)*(.51+.39*rnd(m.i+553))
   const size=(8.7+2.4*(m.i%4===0)+4.2*flash)*unit
   haze(amber,p,(50+46*flash)*unit,(.59+.35*flash)*(1-cool)*(1-.71*E(151,179,f)))
   haze(honey,p,(27+18*flash)*unit,.54*(1-cool)*(1-.77*E(151,179,f)))
   if(flash>.005&&m.i%3===0){
      ring(p,(10+24*E(0,13,age))*unit,2.9,hot,flash)
      const k=(19+24*flash)*unit
      line([p[0]-k,p[1]],[p[0]+k,p[1]],1.9,'#FFBD9D',flash)
   }
   const slot=m.i%4===0?5:3.1*(1-E(174,204,f))
   disc(p,mix(size,slot,cool),'#FF622E',1-cool)
   disc(p,mix(size*(.39+.38*flash),slot,cool),cool>.68?W:'#FFE9C3')
   haze(blue,p,31,cool*.2*(1-resolve))
 }
 shell(true)
 field(true)
 // Completed orbit inherits the depth rings and stroke lengths of the
 // next shot. There is no crossfade to an unrelated background.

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
 const target=cam([0,0,-46*resolve])
 g.globalAlpha=e(5,24)
 nova(g,target[0],target[1],17*target[3],false)
 const pulse=[4,28,55,82,110,138,165,193].reduce((k,h)=>k+e(h,h+3)*(1-e(h+3,h+19)),0)
 const radiusMe=18*mix(sender[3],1,lock)+7*(1-e(192,209))*e(192,198)
 haze(amber,sender,136,.67*pulse+.65*resolve)
 g.globalAlpha=1
 nova(g,sender[0],sender[1],radiusMe,true)
 const intro='me.find(you);'
 const location=i=>[sender[0]-182+27*i,sender[1]-80,0,1.38]
 curveText(intro,location,34,i=>e(i*1.2,8+i*1.2)*(1-e(31+i*.3,49+i*.3)),i=>i<2?hot:i>=8&&i<11?cold:W)
 const token='me.orbit(you);',rot=.19*e(157,234)
 curveText(token,i=>rim(-1.26+rot+.072*i,377,62),45,i=>e(157,192)*e(156+i*2.4,166+i*2.4),i=>i<2?hot:i>=9&&i<12?cold:W)
 g.restore()
}
module.exports.model={rig,position,members,outer,radius}
