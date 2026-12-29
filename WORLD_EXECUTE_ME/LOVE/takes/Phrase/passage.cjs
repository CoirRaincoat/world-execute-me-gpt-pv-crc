'use strict'
// A shared return path through the last section of the lunar shot and the
// first candidate in the search. Outside this overlap, draw Legato directly.
const {createCanvas}=require('@napi-rs/canvas')
const {clock,nova}=require('../../src/nebula10.cjs')
const optics=require('../../src/optics9.cjs')
const {geometry,returning,backdrop}=require('../Legato/receiver.cjs')
const {sample}=require('../Legato/cadence.cjs')
const {S,E,clamp,mix,family}=require('../Rush/type.cjs')
const {sin,cos,PI,max,pow,hypot,sqrt,abs}=Math,T=PI*2
const original=require('../Legato/stage.cjs')
process.chdir(__dirname)

// Drift away from the old chase, then match the precise position and
// velocity of the turn that precedes the original impact.
const arc=[
 [1521,0,0,0,0], [1532,-29,-27,-4.28,-3.43],
 [1549,-104,-77,-4.63,0], [1572,-210,-17,-4.75,4.73],
 [1590,-294,84,-4.53,5.5],
 [1600,-342.413818359375,127.9132080078125,-5.203857421875,1.9439697265625]
]
const X=arc.map(([t,x,y,u])=>[t,x,u]),Y=arc.map(([t,x,y,u,v])=>[t,y,v])
function drift(q,t){
 const [x,y]=returning(q,t)
 const u=sample(X,t),v=sample(Y,t),c=cos(q.bank),s=sin(q.bank)
 return [x+u*c+v*s,y-u*s+v*c]
}
const redAt=t=>[800+sample(X,t),450+sample(Y,t)]

// The end of Legato/receiver, retaining the same dust seed and the moon's
// projection. Only the travel and length of the red wake are changed.
const signal=(()=>{
const W='#FAF7EF',V='#8663EE'
function alpha(g,a,fn){if(a<=.001)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function line(g,pts,c,w=0){
 if(pts.length<2)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else{g.fillStyle=c;g.closePath();g.fill()}
}
function curve(g,fn,n,c,w){const p=[];for(let i=0;i<=n;i++)p.push(fn(i/n));line(g,p,c,w)}
function disk(g,x,y,r,c,w=0){
 if(r<.001)return
 g.beginPath();g.arc(x,y,r,0,T)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else{g.fillStyle=c;g.fill()}
}
function grad(g,x,y,X,Y,...cols){
 const gr=g.createLinearGradient(x,y,X,Y)
 cols.forEach((c,i)=>gr.addColorStop(i/(cols.length-1),c));return gr
}
function glow(g,x,y,r,h,c,a=1){
 alpha(g,a,()=>{
  g.translate(x,y);g.scale(1,h/r)
  const q=g.createRadialGradient(0,0,0,0,0,r)
  for(const [u,a] of [[0,'fa'],[.21,'aa'],[.48,'48'],[.74,'19'],[1,'00']])q.addColorStop(u,c+a)
  disk(g,0,0,r,q)
 })
}
function star(g,x,y,r,c){
 line(g,[[x,y-r*1.6],[x+.15*r,y-.13*r],[x+r,y],[x+.15*r,y+.13*r],[x,y+r*1.6],[x-.15*r,y+.13*r],[x-r,y],[x-.15*r,y-.13*r]],c)
}
let seed=45791
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const dust=Array.from({length:1400},()=>[rnd()*2-1,rnd()*2-1,rnd(),rnd(),rnd(),rnd()])

function phase(f){
 return S(1151,1242,f)-S(1375,1455,f)+S(1455,1523,f)
}
function background(g,q,f){
 const {x,y,r,sky,sea,inward,depart,rear,fly,t}=q
 const e=(a,b)=>E(a,b,f),sun=1-S(1450,1534,f)
 // The dark face carries the probability dial away as attention moves to
 // the pin. Let the returning light restore the moon before the deep dive.
 const exposure=1-.74*S(1292,1344,f)*(1-S(1389,1442,f))
 const dawn=S(1117,1202,f)
 alpha(g,dawn*sun,()=>{
  g.fillStyle=grad(g,0,-100,0,sea+40,'#151129','#251951','#5442A8','#B294ED','#F6B8B6')
  g.fillRect(-400,-400,2400,1800)
 })
 glow(g,x,y,1.91*r,1.91*r,'#B399FF',.38*sun*exposure)
 glow(g,700,365,1250,392,'#584ABC',.18*(1-sun)*(1-e(1513,1569)))
 // The last scattered foreground stars clear to reveal the deeper plate.
 const opacity=1-S(1502,1568,f)
 for(const [a,b,d,p,k,l] of dust){
  if(opacity<=0)break
  const speed=(.38+d*d),z=(1+.021*t*speed+.34*inward*speed+.84*speed*fly)
  const u=800+(1380*a+199*depart-296*inward)*z,v=450+820*b*z
  const X=u,Y=v
  if(X<-230||X>1830||Y<-200||Y>1120)continue
  const A=(.24+.52*p+.18*sin(T*(l+.05*t)))*(.74+.26*sky)
  g.globalAlpha=A*opacity
  const sz=.42+.9*d+1.68*pow(k,7),tint=p<.33?'#B2AAFF':p<.88?'#F6EFFF':'#FFDCC2'
  if(k>.976)star(g,X,Y,sz*2.32,tint)
  else disk(g,X,Y,sz,tint)
  if(k>.955)glow(g,X,Y,sz*7,sz*6,V,.83)
 }
 g.globalAlpha=1
 if(f>=1140&&f<1560)require('../Legato/tides.cjs').sky(g,q,f)
 const eclipse=phase(f)
 const erase=S(1468,1526,f)
 if(f<1544){
  // Sea and sky share the same crescent, horizon and orbital phase.
  alpha(g,(1-erase)*exposure,()=>{
   g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip()
   g.fillStyle=grad(g,x,y-r,x,y+r,W,'#FFF8E9',mixcol('#FAF7EF','#FFAD83',sky))
   g.fillRect(x-r-2,y-r-2,r*2+4,r*2+4)
   const shade=grad(g,x,y-r,x,y+r,'#282051','#5F46AF','#9E74CC')
   disk(g,x-r*(2.29-2.08*eclipse),y-r*(.23-.14*eclipse),r*1.06,shade)
   for(let i=0;i<35;i++){
    const p=dust[i]
    const py=y+p[0]*r
    g.globalAlpha*=.35
    line(g,[[x+p[1]*r,py],[x+p[1]*r+p[2]**2*r*.61,py]],'#FFF4E6',.8+1.7*p[4]);g.globalAlpha/=.35
   }
   g.restore()
  })
  alpha(g,sky*(1-e(1512,1544))*exposure,()=>{
   disk(g,x,y,r,W,2.15)
   disk(g,x,y,r*1.046,'#EADFFA97',1.2)
   for(let i=0;i<4;i++){
    const phase=f*.003*(i%2?1:-1)+i*T/4
    g.beginPath();g.arc(x,y,r*1.09,phase,phase+1.02);g.strokeStyle=i%2?'#E7DAFEA5':'#FFF3DA85';g.lineWidth=i%2?1.5:3.1;g.stroke()
   }
   for(let i=0;i<24;i++){
    const a=(i+t*.27)*T/24,h=i%6===0?.066:.028
    line(g,[[x+cos(a)*r*1.045,y+sin(a)*r*1.045],[x+cos(a)*r*(1.045+h),y+sin(a)*r*(1.045+h)]],W,i%6?1.2:2.4)
   }
  })
 }
}
function mixcol(a,b,t){
 let s='#';for(let k=1;k<=5;k+=2)s+=Math.round(mix(parseInt(a.slice(k,k+2),16),parseInt(b.slice(k,k+2),16),clamp(t))).toString(16).padStart(2,'0')
 return s
}

return function signal(g,f){
 const q=geometry(f),chase=E(1455,1540,f)
 backdrop(g,f)
 g.save()
 g.translate(800,450);g.rotate(q.bank);g.translate(-800,-450)
 g.lineJoin='round';g.lineCap='round'
 background(g,q,f)
 require('../Legato/lunar.cjs').sky(g,q,f)
 if(f<1560)require('../Legato/tides.cjs').tide(g,q,f)
 const life=1-E(1534,1575,f)
 const span=14+18*chase-15*E(1521,1556,f)
 const trail=(u,z)=>{
   const [x,y]=drift(q,f-span*(1-u))
   const turn=PI*(u*1.55-q.t*.72)
   const b=sin(PI*u)*(4+4*chase)*life
   return [x+z*b*cos(turn),y+z*b*sin(turn)]
 }
 alpha(g,life,()=>{
   for(let j=-3;j<=3;j++)curve(g,u=>trail(u,j),48,j?'#FF997A93':'#FF6928',j?1.45:5.7)
   curve(g,u=>trail(u,0),48,'#FFF3D7',2.3)
 })
 nova(g,...drift(q,f),42+17*sin(PI*chase),true)
 g.restore()
}
})()

// Project only the first crystal. The original lookup takes over
// before the burst, with the same camera, scale, slope and exposure.
const launch=(()=>{
const W='#FAF7EF',L='#CEC3FF',V='#8B78FF'
function sprite(col){
 const b=createCanvas(144,144),g=b.getContext('2d'),q=g.createRadialGradient(72,72,0,72,72,72)
 for(const n of [0,.045,.12,.26,.53,.78,1])q.addColorStop(n,col+Math.floor(255*(1-n)**3.18).toString(16).padStart(2,'0'))
 g.fillStyle=q;g.fillRect(0,0,144,144);return b
}
const blue=sprite('#856CFF'),orange=sprite('#FF7246')
function stroke(g,list,c,w,a,close=false){
 if(a<.002)return
 g.globalAlpha=clamp(a);g.beginPath()
 for(let i=0;i<list.length;i++){
   const [x,y]=list[i];i?g.lineTo(x,y):g.moveTo(x,y)
 }
 if(close)g.closePath()
 if(w>0){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const mag=p=>hypot(...p)
const sMul=(v,k)=>v.map(x=>x*k)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const phi=(1+sqrt(5))/2,corners=[]
for(let j=0;j<3;j++)for(let a of [1,-1])for(let b of [1,-1]){
   let v=[0,a,b*phi];v=[...v.slice(j),...v.slice(0,j)]
   corners.push(sMul(v,1/mag(v)))
}
const edges=[],faces=[]
const near=(a,b)=>mag(sub(corners[a],corners[b]))<1.1
for(let j=0;j<12;j++)for(let k=0;k<j;k++)if(near(k,j)){
 edges.push([k,j])
 for(let m=0;m<k;m++)if(near(k,m)&&near(j,m))faces.push([k,j,m])
}

function rotate(v,j){
 let [x,y,z]=v,c=cos(j),s=sin(j)
 return [x*c-y*s,x*s+y*c,z]
}
return function launch(g,f){
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 // Each candidate in the optical return resolves into twelve more.
 const show=e(1571,1604),split=e(1620,1668)
 const split2=e(1651,1709),blast=e(1695,1774)
 const aim=e(1579,1610),close=e(1670,1778)
 const strike=e(1614,1624)*(1-e(1625,1653))
 const baseX=800+248*aim-248*e(1613,1676),baseY=450-71*aim+71*e(1613,1676)
 const yaw=.48+1.46*s(1565,1650)+1.81*e(1630,1716)+.78*close
 const pitch=.24+.34*s(1570,1648)-.9*e(1643,1734)
 const bank=-.32*e(1566,1613)+.54*e(1608,1685)-.37*close
 const focus=1+.11*show-.21*split+.36*e(1674,1733)+1.3*e(1702,1777)
 function cam([x,y,z]){
   let u=x*cos(yaw)-z*sin(yaw),d=x*sin(yaw)+z*cos(yaw)
   let v=y*cos(pitch)+d*sin(pitch),w=d*cos(pitch)-y*sin(pitch)
   const scale=focus*1290/max(165,1290-w)
   return [baseX+(u*cos(bank)-v*sin(bank))*scale,baseY+(v*cos(bank)+u*sin(bank))*scale,w,scale]
 }
 const haze=([x,y],r,tex,a)=>{
   if(a<.004||r<1)return
   g.globalAlpha=clamp(a);g.drawImage(tex,x-r,y-r,2*r,2*r)
 }
 const line=(l,c,w,a)=>stroke(g,l,c,w,a)

 g.save()
 backdrop(g,f,show,close)
 const radius=(85*show+243*split+44*split2)*(1+.056*strike+.23*blast)
 const raw=corners.map(p=>sMul(p,radius)),P=raw.map(cam)
 const origin=[baseX,baseY,0,1]

 const red=redAt(f)
 // The crystal flares on contact, its edges survive as search branches.
 haze(origin,483+140*strike,blue,.82*show*(1-.71*split))
 if(show>.003){
   const sorted=faces.map(ids=>ids.map(j=>P[j])).sort((a,b)=>a.reduce((s,p,i)=>s+p[2]-b[i][2],0))
   for(const [i,ps] of sorted.entries()){
     const [a,b,c]=ps
     let h=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/max(1,radius*radius)
     const tone= g.createLinearGradient(a[0],a[1],c[0]+1,c[1]+1)
     tone.addColorStop(0,'#D8E8FF');tone.addColorStop(.53,V);tone.addColorStop(1,'#715DFF33')
     stroke(g,ps,tone,0,show*(1-e(1625,1680))*(.12+.23*clamp(h)+strike*.26),true)
   }
   for(let [i,j] of edges){
     const [a,b]=[P[i],P[j]]
     line([a,b],L,1.4+1.9*(1-split),show*(1-e(1640,1727))*(.53+.13*sin(i*j+f*.06))*(1-.75*e(1616,1624)*(1-e(1644,1657))))
   }
   if(f<1660){
     for(let j=0;j<2;j++){
        const w=j===0?1:-1
        let a=(f-1570)*.045*w
        line(seq(74,t=>cam(rotate([(radius+41)*sin(T*t+a),.14*radius*cos(T*t+a),(radius+41)*cos(T*t+a)],w*.76))),W,1.55,show*(1-e(1620,1659))*.72)
     }
     g.globalAlpha=e(1590,1601)*(1-e(1622,1639))
     g.font='bold 46px "'+family+'"';g.textAlign='center';g.fillStyle=L
     g.fillText('you?',baseX,baseY-radius-86)
   }
 }

 g.globalAlpha=show
 nova(g,baseX,baseY,38,false)
 haze(red,309,orange,.28)
 g.globalAlpha=1
 nova(g,red[0],red[1],42-8*show,true)
 g.restore()
}
})()

const canvas=createCanvas(1920,1080),other=createCanvas(1920,1080)
const g=canvas.getContext('2d'),h=other.getContext('2d')
function paint(c,layer,t){
 c.save()
 c.setTransform(1.2,0,0,1.2,0,0)
 c.fillStyle='#13121E';c.fillRect(0,0,1600,900)
 c.lineJoin='round';c.lineCap='butt'
 layer(c,t)
 c.restore()
}
module.exports=function passage(n){
 if(n<=1521||n>=1600)return original(n)
 clock(n-1791)
 paint(g,n<1579?signal:launch,n)
 if(n>=1570&&n<1579){
   paint(h,launch,n)
   g.save();g.resetTransform();g.globalAlpha=E(1570,1579,n)
   g.drawImage(other,0,0)
   g.restore()
 }
 optics(g,canvas)
 return canvas
}
