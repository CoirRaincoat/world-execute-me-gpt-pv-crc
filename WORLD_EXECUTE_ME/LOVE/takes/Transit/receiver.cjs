'use strict'
// A single return pulse. The position of the pendulum is evaluated from
// the same local transformation that moves the jewel on the portrait.
const {createCanvas}=require('@napi-rs/canvas')
const dragon=require('../../src/dragon.cjs'), art=require('../../src/blossom7.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {sin,cos,PI,sqrt,exp,min,max,abs,pow,hypot}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',L='#C4B5FF',V='#8663EE',R='#FF5429'
const clamp=u=>max(0,min(1,u)), mix=(a,b,t)=>a+(b-a)*t
function E(a,b,t){const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
function S(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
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
const ripples=Array.from({length:570},()=>[rnd(),rnd(),rnd()-.5,rnd(),rnd()])
// Time-dependent camera: establish, look towards the source, then crane
// into the receiver. The final descent to the water reverses this move.
function geometry(f){
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const t=(f-1126)/27.6923
 // Stagger the horizon, the moon and the closer earring. In the old rig
 // the three stopped together and then had to spring back up to speed.
 const sky=s(1126,1214),nearby=s(1181,1304),inward=s(1293,1360),spring=s(1344,1421),depart=s(1385,1488)
 const rear=s(1445,1522),fly=s(1483,1555)
 // Match the old off-screen height at f1126, then take most of the
 // travel out before the waterline enters frame.
 const sea=mix(1400,1010,s(1126,1155))-489*s(1136,1211)+65*nearby+58*inward-113*depart+910*s(1457,1554)
 const bank=-.054*sin(PI*sky)+.028*sky-.088*nearby+.162*inward-.045*spring-.176*depart+.259*rear-.14*fly
 const x=mix(800,450,s(1126,1197))-128*nearby-695*inward+973*depart+200*rear
 const y=mix(450,308,sky)+58*nearby-139*inward+181*depart+42*rear
 const r=mix(318,254,sky)-58*nearby+191*inward-232*depart+90*rear+1460*pow(fly,2)
 const scale=1.23-.17*nearby+1.19*inward-.32*spring-.66*depart
 const ax=1330-101*sky-55*nearby-217*inward+117*spring+1098*depart
 const ay=543+21*sky+10*nearby-94*inward+38*spring-193*depart
 const b=t*.78+.22*sin(t*PI/2)
 const a=.09*(sin(b*PI/4)+.26*sin(b*PI/2))
 const jew=[ax+scale*(cos(a)-169*sin(a)),ay+scale*(sin(a)+169*cos(a)-169)]
 return {x,y,r,bank,sea,ax,ay,jew,scale,b,sky,t,nearby,inward,depart,rear,fly,spring}
}
// Render the next scene's actual far field, even while the moon is still
// visible. This helper is also used by lookup so no second catalogue needs
// to be dissolved in or re-seeded when the foreground changes hands.
function backdrop(g,f,show=E(1571,1604,f),close=0){
 g.save()
 g.fillStyle=K;g.fillRect(-400,-400,2400,1700)
 if(f>1464){
   const pull=1-E(1464,1604,f)
   const depth=141+34*(1-show)+42*(1-E(1464,1540,f))
   g.translate(800,450)
   const scale=1.15-.15*close-.14*pull
   g.scale(scale,scale);g.rotate(.17*(close-1)+.11*pull);g.translate(-800,-450)
   require('../Rush/dust.cjs')(g,depth)
 }
 g.restore()
}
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
 if(f>=1140&&f<1560)require('./tides.cjs').sky(g,q,f)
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
function water(g,q,f){
 const {sea,x,y,r,t,inward}=q
 if(sea>1180)return
 const e=(a,b)=>E(a,b,f),A=1-e(1477,1524)
 alpha(g,A,()=>{
  g.save();g.beginPath();g.rect(-370,sea,2380,1300);g.clip()
  g.fillStyle=grad(g,0,sea,0,sea+540,'#6757B9','#3C2B82','#25194F','#120D2B')
  g.fillRect(-370,sea,2380,1300)
  const lens=1+.58*inward
  glow(g,x,sea,r*2.1,238,'#FBADD1',.9)
  for(let i=0;i<104;i++){
   const v=i/104,d=v*v*600,k=1+d/242
   const off=12*k*sin(v*40+t*1.42)+7*k*sin(v*75-t*.63)
   const z=(sea-y-d*.85)/r
   const width=r*sqrt(max(0,1-z*z))*.86
   if(width>0){
    const dr=mix(.01,.75,phase(f))
    const dx=x+off+width*dr
    line(g,[[dx-width*(1-dr),sea+d],[dx+width*(1-dr),sea+d]],'#FFDCCF6A',.6+v*6)
   }
  }
  for(const [u,v,l,h,d] of ripples){
   const z=v*v,py=sea+z*612,k=(.42+z*3)*lens
   const cx=800+l*2600+sin(t*1.54+T*d)*k*9
   const xl=cx+k*68*pow(h,2)+7*k
   if(cx>1890||xl<-300)continue
   const light=1-S(1.02,1.78,abs(x-cx)/r+z*.5)
   const cold=d<.61?'#AD99FF75':'#2519668C',warm=d<.45?'#FFF2DBCC':'#FFBFCA94'
   const color=light<.002?cold:light>.998?warm:mixcol(cold,warm,light)+Math.round(mix(parseInt(cold.slice(7),16),parseInt(warm.slice(7),16),light)).toString(16)
   line(g,[[cx,py],[xl,py-.35*k]],color,(.45+u*1.23)*k)
  }
  const hit=e(1233,1241),fade=1-e(1270,1358)
  for(let i=0;i<5;i++){
   const radius=(f-1236-i*7)*12
   if(radius<0)continue
   const py=sea+77
   alpha(g,fade*(1-E(190,960,radius)),()=>{
    // Projection of circles on a plane, not nested identical ellipses.
    const ring=a=>{const X=radius*cos(a),Z=radius*sin(a),k=1920/(1920-Z);return [x+X*k,sea+(py-sea+Z*.134)*k]}
    curve(g,p=>ring(p*T),100,i===0?W:'#CFCEFF',i?1.5:3.1)
   })
  }
  glow(g,x,sea+77,302,67,'#CAB5FF',hit*fade)
  g.restore()
  line(g,[[-375,sea],[1925,sea]],'#FBEEFF',2.1)
  glow(g,x,sea,820,12,'#FFE4C7',.69)
 })
}
const portrait=createCanvas(1920,1080),pg=portrait.getContext('2d')
function heroine(g,q,f){
 const {ax,ay,scale,b,jew,bank}=q
 const e=(a,b)=>E(a,b,f),birth=e(1140,1226)
 if(birth<=0||f>=1476)return
 const rim=e(1275,1358),blast=e(1340,1348)*(1-e(1348,1410))
 pg.resetTransform();pg.clearRect(0,0,1920,1080)
 pg.save();pg.scale(1.2,1.2);pg.translate(800,450);pg.rotate(bank);pg.translate(-800,-450)
 pg.translate(ax,ay);pg.scale(scale,scale);pg.translate(-920,-567)
 const palette=['#1F183D','#483481','#8367D2','#100F25'].map((c,i)=>mixcol(c,[W,L,V,K][i],.022*rim+.014*blast))
 const luminous=clamp(.12+1.3*birth)*(1-.42*rim*(1-e(1390,1416)))
 dragon.withPin(pg,ctx=>alpha(ctx,luminous,()=>art.pin(ctx)),()=>dragon(pg,b,palette))
 pg.restore()
 // Source-atop limits the first sweep of the detector to the silhouette.
 pg.save();pg.globalCompositeOperation='source-atop'
 pg.scale(1.2,1.2);pg.translate(800,450);pg.rotate(bank);pg.translate(-800,-450)
 const A=1008*birth+868
 pg.fillStyle=grad(pg,A-435,0,A+95,176,'#8F7CE100','#B39EFF32','#C1AEFF74','#EFE9FFBD','#C7B5F500')
 pg.globalAlpha=.45*(1-e(1197,1225));pg.fillRect(-240,-240,2200,1500)
 const ca=1-e(1284,1392)
 pg.globalAlpha=.3*ca;pg.fillStyle=grad(pg,0,50,0,860,'#8B76E8A0','#A879DA10','#180D49C0');pg.fillRect(-260,-260,2300,1600)
 pg.globalAlpha=1
 glow(pg,jew[0]-75,jew[1],219,268,'#979BFF',.41*rim*(1-e(1344,1357)))
 const bead=socket(q)
 glow(pg,bead[0],bead[1],254,309,'#FF744F',.51*blast)
 glow(pg,bead[0]+72,bead[1]-48,77,276,'#FFAD6B',.2*blast)
 if(f<1215){
  pg.globalCompositeOperation='destination-in'
  const edge=580+1450*E(1137,1210,f)
  pg.fillStyle=grad(pg,edge-335,0,edge+108,98,'#13121E','#13121EDE','#13121E24','#13121E00')
  pg.fillRect(-260,-260,2300,1600)
 }
 pg.restore()
 g.save();g.translate(800,450);g.rotate(-bank);g.translate(-800,-450)
 g.drawImage(portrait,0,0,1600,900)
 g.restore()
}
function socket(q){
 const t=q.b*PI/4,angle=.09*(sin(t)+.26*sin(2*t))
 return [q.jew[0]+67*q.scale*sin(angle),q.jew[1]-67*q.scale*cos(angle)]
}
// Store the return in the shared world of the two attachment points.
// Every sample of its wake is transported by the current camera.
function returning(q,f){
 const {x,y,jew}=q
 const rise=S(1347,1389,f),sling=S(1390,1459,f),chase=E(1455,1540,f)
 const bead=socket(q)
 const initial=[bead[0]+141*sin(rise*PI*1.3),bead[1]-66*rise]
 const Q=[mix(initial[0],x+54,sling)-344*sin(PI*sling),mix(initial[1],y+96,sling)-124*sin(T*sling)]
 return [mix(Q[0],800,chase)+135*sin(PI*chase),mix(Q[1],450,chase)-88*sin(T*chase)]
}
function transmit(g,q,f){
 const {x,y,r,sea,t,jew,scale}=q
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const fall=e(1174,1237),swirl=e(1158,1192)
 const hit=e(1234,1237)*(1-e(1237,1264))
 const send=s(1244,1339),wake=e(1343,1349)
 const h=sea+77
 const from=u=>[x+r*(.94*sin(PI*u)-.87*cos(u*PI/2))*(1-u),mix(y-.5*r,h,u)]
 const flight=(u,offset=0)=>{
  const arc=sin(PI*u),base=mix(h,jew[1],u)
  return [mix(x,jew[0],u)+offset*arc*cos(u*T-.2*t),base-(47+114*cos(PI*u)+18*cos(PI*t*.47))*arc+offset*arc*sin(u*T-.2*t)]
 }
 const target=send>0?flight(send):from(fall)
 require('./resonator.cjs').read(g,q,f,target,socket(q))
 const startStar=e(1175,1197)
 const absorb=e(1336,1346)
 alpha(g,startStar*(1-e(1348,1363)),()=>{
  const drain=e(1226,1252)
  alpha(g,1-drain,()=>curve(g,v=>from(fall*mix(.24+.76*v,1,drain)),44,'#ECF4FFCE',2.1))
  for(let j=-2;j<=2;j++){
   if(send<.001)break
   const travelled=max(0,send-.55),p=v=>flight(mix(travelled,send,v),j*9)
   curve(g,p,54,j?'#EDE9FF85':W,j?1.1:2.55)
  }
  if(send>0)for(let i=0;i<59;i++){
   const u=send-.5*dust[i][3]
   if(u<0)continue
   const a=flight(u,dust[i][0]*32)
   disk(g,...a,.93+dust[i][2]*1.5,'#D2D7FF')
  }
  glow(g,...target,130,130,'#563DFF',.84)
  nova(g,...target,29+14*send+17*hit-32*absorb,false)
  star(g,...target,20+19*hit-14*absorb,W)
  if(hit>0)glow(g,...target,255,13,'#EFE6FF',hit)
 })
 // Blue signal fills the hollow lower crystal. A separate, warm source
 // ignites in the bearing 67 units above it, following the chain swing.
 const bead=socket(q)
 alpha(g,e(1331,1340)*(1-e(1351,1375)),()=>{
   const tx=(u,v)=>[jew[0]+scale*u+(bead[0]-jew[0])*v/67,jew[1]-scale*v]
   const shell=[tx(-3,44),tx(3,44),tx(22,-46),tx(-20,-46),tx(-3,44)]
   line(g,shell,'#AFBEFF70');line(g,shell,'#C2E1FF',3.8)
   const a=e(1338,1347)
   line(g,[jew,lerpPair(jew,bead,a)],W,2.9)
   glow(g,...lerpPair(jew,bead,a),41,55,'#BAE2FF',.84)
   disk(g,...bead,scale*14*a,W,2.8)
   function lerpPair(b,c,u){return [mix(b[0],c[0],u),mix(b[1],c[1],u)]}
 })
 // Return begins at the actual contact. The arc diverges from its
 // incoming path as it overtakes the camera, then the iris fills frame.
 const flare=e(1343,1348)*(1-e(1348,1372))
 const sling=s(1390,1459),chase=e(1455,1540)
 const end=returning(q,f)
 alpha(g,wake,()=>{
  const life=(1-e(1515,1572))*e(1347,1360)
  const w=sin(PI*sling)
  const trail=(u,z)=>{
   const a=1-u
   const [X,Y]=returning(q,max(1347,f-(14+18*chase)*a))
   const phase=PI*(u*1.55-t*.72)
   const breadth=sin(PI*a)*(4+6*w+4*chase)
   return [X+z*breadth*cos(phase)*life,Y+z*breadth*sin(phase)*life]
  }
  alpha(g,life,()=>{
   for(let j=-3;j<=3;j++)curve(g,u=>trail(u,j),48,j?'#FF997A93':'#FF6928',j?1.45:5.7)
   curve(g,u=>trail(u,0),48,'#FFF3D7',2.3)
  })
  if(flare>.01){
    glow(g,...bead,364,26,'#FFA484',flare)
    glow(g,...bead,152,122,'#FF813F',flare)
    alpha(g,flare,()=>disk(g,...bead,25+103*e(1345,1370),W,2.2))
  }
  nova(g,...end,42+10*flare+15*w+17*sin(PI*chase),true)
 })
}
module.exports=function signal(g,f){
 const q=geometry(f)
 backdrop(g,f)
 g.save()
 g.translate(800,450);g.rotate(q.bank);g.translate(-800,-450)
 g.lineJoin='round';g.lineCap='round'
 background(g,q,f)
 require('./orbit.cjs')(g,q,f)
 require('./lunar.cjs').sky(g,q,f)
 water(g,q,f)
 require('./resonator.cjs').foreshore(g,q,f)
 if(f>=1140&&f<1560)require('./tides.cjs').tide(g,q,f)
 require('./resonator.cjs').keys(g,q,f)
 heroine(g,q,f)
 transmit(g,q,f)
 g.restore()
}
module.exports.geometry=geometry
module.exports.backdrop=backdrop
module.exports.returning=returning
