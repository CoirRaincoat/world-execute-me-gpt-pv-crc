'use strict'
// The cursor is now the conductive spine of the call stack. On return,
// each live shelf conducts the fault outward, shedding its instruction.
// Once inside the split, the edges of the same shelves become the shaft.
const {S,E,gate,rand,fade,glow,line,path,star,dot,clamp,mix}=require('../Refract/paint.cjs')
const {family}=require('../Runtime/type.cjs')
const {sin,cos,abs,min,max,exp,sqrt,PI,pow,floor}=Math
const pitch=385
const rise=f=>.00868*(f-110)+5.1*pow(max(0,(f-181)/262),3.9)
const hot=(u,r)=>exp(-u*u/(r*r))
function point(f){
 const a=E(80,142,f), b=E(143,234,f), c=E(221,335,f), d=E(302,441,f)
 return [800-88*a+243*b-203*c+48*d,
   430+68*a-125*b+105*c-48*d-42*gate(274,328,343,410,f)]
}
function camera(f){
 const height=rise(f),h=height*pitch
 const back=S(68,208,f), climb=S(210,398,f), roll=E(251,420,f)
 const dist=1148+367*back-1098*climb-232*S(388,462,f)
 const az=-.055+.425*E(68,218,f)-.53*E(207,326,f)+.81*roll
 const tilt=.012+.19*S(78,199,f)+1.35*E(175,398,f)
 const bank=.104*gate(81,147,153,222,f)-.175*gate(175,255,286,380,f)+.092*gate(310,369,370,430,f)
 const [u,v]=point(f),ct=cos(tilt),st=sin(tilt),ca=cos(az),sa=sin(az),cb=cos(bank),sb=sin(bank)
 const scale=1075-349*climb+40*back
 const project=(x,y,z)=>{
   const a=x*ca-z*sa,b=x*sa+z*ca,c=h-y
   const depth=dist-c*st-b*ct
   const dy=c*ct+b*st, k=scale/max(40,depth)
   return [u+k*(a*cb-dy*sb),v+k*(a*sb+dy*cb),depth,k,u,v]
 }
 return {project,h,height,eye:h-dist*st,dx:dist*sa*ct,dist}
}
const near=85
function clip(ps,closed){
 let qs=[]
 const cross=(a,b)=>{
   const t=(near-a[2])/(b[2]-a[2])
   return [a[4]+mix((a[0]-a[4])*max(a[2],40),(b[0]-b[4])*max(b[2],40),t)/near,a[5]+mix((a[1]-a[5])*max(a[2],40),(b[1]-b[5])*max(b[2],40),t)/near]
 }
 for(let i=0;i<ps.length;i++){
   let a=ps[i],b=ps[(i+1)%ps.length]
   if(a[2]>=near)qs.push(a)
   if((i+1<ps.length||closed)&&((a[2]>=near)!==(b[2]>=near)))qs.push(cross(a,b))
 }
 return qs
}
function ink(g,ps,c,w=0){
 if(ps.every(p=>p[2]<near))return
 if(ps.some(p=>p[2]<near))ps=clip(ps,!w)
 if(ps.length<2||ps.every(p=>p[0]<-7)||ps.every(p=>p[0]>1607)||ps.every(p=>p[1]<-7)||ps.every(p=>p[1]>907))return
 g.beginPath();g.moveTo(ps[0][0],ps[0][1])
 for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else{g.fillStyle=c;g.fill()}
}
function glyph(g,P,x,y,z,size,ch,c){
 let p=P(x,y,z),q=P(x+1,y,z),s=P(x,y-1,z)
 if(p[2]<near||p[0]<-180||p[0]>1780||p[1]<-180||p[1]>1080||p[3]*size<7)return
 const zscale=size/48
 g.save();g.transform((q[0]-p[0])*zscale,(q[1]-p[1])*zscale,(s[0]-p[0])*zscale,(s[1]-p[1])*zscale,p[0],p[1])
 g.fillStyle=c;g.fillText(ch,0,0);g.restore()
}
function pillar(g,C,x,z,r){
 const P=C.project
 const h0=C.eye-490,h1=8*pitch+360
 ink(g,[P(x,h0,z),P(x+r,h0,z),P(x+r,h1,z),P(x,h1,z)],'#39235e84')
 for(let k of [0,.14,.9])ink(g,[P(x+r*k,h0,z),P(x+r*k,h1,z)],k?'#c0a6fd59':'#ffab8966',k?.91:1.5)
}
function deck(g,C,i,s,f){
 const P=C.project,Y=i*pitch,front=235
 const diff=C.height-i
 const p=(x,y=0,z=front)=>P(x*s,y+Y,z)
 const lo=Y>C.eye?-1:1
 const live=gate(-.88,-.18,.055,.425,diff)
 const rim=hot(diff-.05,.19), away=S(.03,.65,diff)
 
 const k=min(3,max(.45,p(176)[3]))
 const tint=live>.1?'#faad88':'#9881dc'
 // Release a departing layer before the near face crosses the lens.
 const frontFade=1-S(285,350,f)*(1-S(98,430,Y-C.eye))
 const alpha=frontFade*(1-S(3.2,6.9,abs(diff)))*(.99-(.82-.39*S(223,316,f))*away)
 if(alpha<.02)return
 g.save();g.globalAlpha*=min(1,alpha)
 // Chamfered shelves. The scene is open down its front, so we can
 // go from seeing the fascia to reading the copperwork on its underside.
 const t=lo*59
 const q=(x,z)=>p(x,t,z)
 const shaft=S(223,304,f)*S(.8,2.8,i)
 const encircle=(r,colour,width,fill=null)=>{
   let ps=[[181,112],[135,168],[0,168],[0,292],[254,292],[404,157],[404,-367],[253,-521],[0,-521],[0,-216],[105,-216],[181,-133],[181,112]]
   const pts=ps.map(([x,z])=>q(x*r,z*r))
   if(fill)ink(g,pts,fill)
   if(width)ink(g,pts,colour,width*k)
 }
 if(shaft>.005){
   fade(g,shaft,()=>{
      encircle(1,'#c0a6ff',1.2,'#2a1f52')
      encircle(.96,'#ac7cda',1)
      encircle(.91,'#ffad69',1.4)
      encircle(.88,'#ffc99d',1.4)
      for(let j=0;j<=4;j++){
        let y=175+j*6
        ink(g,[q(0,y),q(102,y),q(135+j*2,y-28)],'#8f7fcf98',1.1*k)
        ink(g,[q(0,-260-j*7),q(113,-260-j*7),q(168,-205-j*7)],'#8f7fcf98',1.1*k)
      }
      for(let j=0;j<12;j++){
        let x=j*12
        ink(g,[q(x,263),q(x,j%4?254:241)],'#ceafb9',1.2*k)
        ink(g,[q(x,-329),q(x,j%4?-318:-299)],'#9276df',1.2*k)
      }
      fade(g,.22+.77*hot(diff-.11,.54),()=>{
        encircle(.865,'#f4663a3d',34)
        encircle(.865,'#ff9d7648',18)
        encircle(.865,'#ffc481',3.2)
        encircle(.865,'#fff8e1',1.6)
      })
   })
 }
 const outline=[[156,111],[280,235],[1050,235],[1175,110],[1175,-478],[1010,-645],[286,-645],[156,-514]]
 const cross=outline.map(([x,z])=>q(x,z))
 const bend=(c,w,...pts)=>ink(g,pts.map(([x,z])=>q(x,z)),c,w*k)
 const face=(x,y,z,a,b,c,col)=>ink(g,[p(x,y,z),p(a,y,c),p(a,b,c),p(x,b,z)],col)
 const lum=lo===1?'#493470':'#291e57'
 const dye=g.createLinearGradient(...q(156,-200).slice(0,2),...q(850,0).slice(0,2))
 dye.addColorStop(0,'#80558a')
 dye.addColorStop(.07,'#493171')
 dye.addColorStop(.19,lum)
 dye.addColorStop(1,'#160f31')
 ink(g,cross,dye)
 ink(g,[...cross,cross[0]],'#a78df0',1.55*k)
 // Tight concentric engraving / paired contacts on the dielectric.
 for(let j of [0,7,42,75,83,145]){
   bend(j===42?'#b29dffb5':'#b58aff66',j===75?2.25:1,[999-j,210-j],[288+j,210-j],[176+j,98-j],[176+j,-506+j],[291+j,-620+j],[999-j,-620+j])
 }
 for(let j=0;j<12;j++){
   const a=220+j*59
   const b=-122+j*6
   bend('#9280d68c',1.2,[a+54,163],[a+54,131],[a+90,95],[a+90,b],[a+131,b-41],[a+131,-363])
 }
 for(let j=0;j<22;j++){
   const z=56-j*24
   ink(g,[q(189,z),q(189,z-9),q(208+(j%4===0?32:6),z-9),q(208+(j%4===0?32:6),z)],j%4===0?'#f4b38e':'#a581dc')
 }
 fade(g,live,()=>{
   bend('#fc71474a',27,[1081,173],[307,173],[212,78],[212,-486],[312,-586],[1011,-586])
   bend('#ff9858',4.5,[1081,173],[307,173],[212,78],[212,-486],[312,-586],[1011,-586])
   bend('#fff0c0',1.8,[1081,173],[307,173],[212,78],[212,-486],[312,-586],[1011,-586])
 })
 // The machine word engraved beside each bus is the row we attempted
 // to zero. Its least significant bit stays high on every return.
 if(i>0&&shaft>.008){
   const show=shaft*gate(-2.3,-1,.48,1.9,diff)
   fade(g,show,()=>{
     const cx=396*s,cz=-57
     const from=(x,z)=>P(cx+x,Y+t,cz+z)
     const tile=(a,b,c,d,col)=>ink(g,[from(a,c),from(b,c),from(b,d),from(a,d)],col)
     tile(-140,140,-42,42,'#210f38cb')
     tile(-140,140,-44,-40,'#ab87ec85')
     tile(-140,140,40,44,'#ab87ec85')
     tile(92,132,-33,33,'#ff914a82')
     for(let j=0;j<8;j++){
       const X=(j-3.5)*32
       const a=from(X,0),b=from(X+1,0),d=from(X,1)
       if(a[2]<near+18||a[0]<-75||a[0]>1675||a[1]<-90||a[1]>990)continue
       g.save()
       g.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1])
       g.fillStyle=j===7?'#fff5bb':'#e1d5ff'
       g.fillText(j===7?'1':'0',0,0)
       g.restore()
     }
   })
 }
 // Visible facets.
 if(C.dx*s<156)face(156,-59,-514,156,59,111,'#302256')
 face(156,-59,111,280,59,front,'#52376f')
 face(280,-59,front,1050,59,front,'#21183d')
 face(1050,-59,front,1175,59,110,'#342458')
 const rimPath=(y,c,w)=>ink(g,[p(156,y,-509),p(156,y,111),p(280,y),p(1050,y),p(1175,y,110)],c,w*k)
 for(let j of [57,49,-45,-51,-59])rimPath(j,'#af94eeac',j===57?2:1.2)
 for(let j=0;j<8 && i!==0 && i!==1;j++){
   const x=773+j*31
   const one=(j===7)
   ink(g,[p(x,-28),p(x+21,-28),p(x+21,28),p(x,28)],one?'#dd985989':'#926ec853')
   glyph(g,P,s*(x+10),Y,235,23,String(+one),one?'#ffe7c8':'#bda9ed')
 }
 // A travelling contact moves through the via first, then the trace.
 if(shaft>.01){
   const wave=hot(diff-.12,.55)
   fade(g,shaft,()=>{
     const c=q(165,99)
     if(c[2]>near&&abs(c[0]-800)<1100&&abs(c[1]-450)<750){
       glow(g,c[0],c[1],205*k,196*k,'#ff885d',.14+.38*wave)
     }
     const p0=q(150,-157)
     if(p0[2]>near&&abs(p0[0]-800)<1100&&abs(p0[1]-450)<720){
       glow(g,p0[0],p0[1],114*k,130*k,'#ff955e',.22+.35*wave)
     }
   })
 }
 const reach=S(-.23,.1,diff)
 const glowAt=(x,y,z,w,h,c,a)=>{
   const v=p(x,y,z)
   if(v[2]<near||v[0]<-250||v[0]>1850||v[1]<-250||v[1]>1150)return
   glow(g,v[0],v[1],w*k,h*k,c,a)
 }
 fade(g,live,()=>{
   for(let j of [48,-48]){
     rimPath(j,'#fa753c43',16)
     rimPath(j,'#ff995e',3.4)
     rimPath(j,'#ffebbb',1.2)
   }
   glowAt(156,0,111,202,119,'#ff5935',.41*live)
 })
 const run=(y,c,w)=>ink(g,[P(0,Y+y,0),p(67,y,0),p(141,y,74),p(156,y,74)],c,w*k)
 run(0,'#cab0fa79',1.5)
 fade(g,live,()=>{
   run(0,'#ff725336',15);run(0,'#ff7849',3.6);run(0,'#fffad1',1.36)
   run(9,'#ffca77',.81);run(-9,'#ffca77',.81)
 })
 glowAt(158,0,75,105,48,'#ff7933',.81*rim)
 glowAt(mix(286,1040,reach),0,front,184,92,'#fc6b32',.49*rim)
 const isCode=(i===0&&s===1)||(i===1&&s===-1)
 if(isCode){
   const str=i===0?'write(I,0)':'erase(I)'
   const size=i===0?61:79, advance=size*.583
   
   for(let j=0;j<str.length;j++){
     const u=j/(str.length-1)
     const ph=S(.042+.063*abs(2*u-1),.38+.242*abs(2*u-1),diff)
     let x=s*464+(j-(str.length-1)*.5)*advance, y=Y
     const txtCol=/[0I]/.test(str[j])?'#ff9165':/[(),]/.test(str[j])?'#c2b0ff':'#fff5df'
     const opacity=(.43+.57*S(-1,-.48,diff))*(1-S(.58,1,ph))
     fade(g,opacity,()=>{
       const depth=235+ph*(93+84*rand(j))
       x+=ph*(rand(j+37)-.5)*124
       y-=ph*(67+109*rand(j+131))
       glyph(g,P,x,y,depth,size*(1-.32*ph),str[j],txtCol)
     })
   }
 }else if(i===0||i===1){
   // Bus view of I. Drive the low-order contact toward zero and let the
   // same amber one spring back as the command breaks up, twice.
   const seat=s*460,fac=59,space=43
   const press=gate(-.209,-.149,-.019,.045,diff)
   const back=hot(diff-.078,.071)
   const read=gate(-.67,-.24,.29,.76,diff)
   g.globalAlpha*=.29+.71*read
   const v=(x,y)=>P(seat+x,Y+y,front+1)
   const x7=3.5*space
   const p0=v(x7,0)
   if(p0[2]>near && abs(p0[0]-800)<1630 && abs(p0[1]-450)<1150){
     for(let b=0;b<8;b++){
       const x=(b-3.5)*space
       const xy=v(x,0)
       const last=b===7
       const cell=[v(x-19,-36),v(x+19,-36),v(x+19,36),v(x-19,36)]
       ink(g,cell,last?(press>.52?'#ce302c':'#bd6a35'):'#6045917a')
       if(last){
         const contact=back+.49*press
         glow(g,xy[0],xy[1],122*k,95*k,press>.52?'#ff3019':'#ff7432',contact*.86)
         ink(g,[...cell,cell[0]],press>.52?'#ff7246':'#ffcc89',1.8*k)
         const dy=12*sin(PI*press)-back*3.4
         fade(g,1-press,()=>glyph(g,P,seat+x,Y+dy,front+2,fac+6+back*13,'1','#fff8c8'))
         fade(g,press,()=>glyph(g,P,seat+x,Y-11*(1-press),front+2,fac+6,'0','#ffdcc0'))
       }else glyph(g,P,seat+x,Y,front+2,52,'0','#c1ace9')
     }
     fade(g,back,()=>{
        ink(g,[v(-180,42),v(178,42)],'#ffbe80',3.7*k)
        ink(g,[v(-180,-42),v(178,-42)],'#ffbe80',3.7*k)
     })
   }
 }else{
   // Embedded line engraving, stepped as it wraps the front ledge.
   for(let j=-2;j<=2;j++){
     const u=278+31*abs(j)
     ink(g,[p(178,j*10,133),p(279,j*10),p(u+41,j*10),p(u+61,j*10+9),p(649+j*20,j*10+9),p(679+j*20,j*10-6),p(741,j*10-6)],j?'#9980d89d':tint,(j?1:2.15)*k)
   }
 }
 g.restore()
}
function stack(g,f){
 if(f<48||f>474)return
 const C=camera(f),P=C.project,[x,y]=point(f)
 const wake=1,enter=E(332,445,f)
 const far=P(0,8*pitch,0)
 g.save();g.textAlign='center';g.textBaseline='middle'
 g.font='600 48px "'+family+'"';g.lineJoin='round'
 fade(g,wake,()=>{
   glow(g,x,y,919,637,'#583bad',.29)
   glow(g,far[0],far[1],490+310*enter,580,'#ffd697',.18+.5*enter)
   for(let s of [-1,1])for(let k=0;k<7;k++)pillar(g,C,s*(112+k*172),-821-169*sin(k),19+8*k)
   for(let s of [-1,1])for(let k=0;k<2;k++)pillar(g,C,s*(191+k*65),-229-k*33,13)
   const floors=[]
   for(let i=-2;i<=8;i++)floors.push(i)
   floors.sort((a,b)=>abs(C.eye-b*pitch)-abs(C.eye-a*pitch))
   for(let i of floors){
     if(i*pitch<C.eye-950)continue
     for(let s of [-1,1])deck(g,C,i,s,f)
   }
   const high=P(0,C.h+3380,0)
   ink(g,[P(0,C.h,0),high],'#faac8398',1.6)
   const tail=d=>P(0,C.h-d,0)
   ink(g,[tail(0),tail(1120)],'#fd9232a3',1.57)
   ink(g,[tail(0),tail(432)],'#ff582742',8.7)
   ink(g,[tail(0),tail(386)],'#ffac68',3.1)
   ink(g,[tail(0),tail(206)],'#fff5d3',1.55)
   for(let i=-1;i<9;i++){
     const z=P(0,i*pitch,0),d=C.height-i
     if(z[2]<near)continue
     fade(g,hot(d,.15),()=>{
       glow(g,z[0],z[1],145,53,'#ff562a',.67)
       glow(g,z[0],z[1],183,6,'#ffca81',.88)
     })
   }
   fade(g,enter,()=>{
     glow(g,x,y,518,375,'#ffa94a',.26)
     glow(g,x,y,35+76*enter,39+176*enter,'#ffc889',.67)
   })
 })
 if(f>=80)star(g,x,y,19+7*gate(201,286,390,442,f)+9*enter,true)
 g.restore()
}
stack.point=point
module.exports=stack
