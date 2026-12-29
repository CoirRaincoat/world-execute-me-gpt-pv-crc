'use strict'
// The rising rim reads as a sun. Yaw exposes the cut and its five seed chambers.
// The red juice runs into a film over the sea. Under load the film gives way,
// then releases the fifth bit. The emptied rind stays in frame as the moon.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {PI,sin,cos,max,min,pow,sqrt,atan2}=Math, TAU=2*PI
const sat=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){const k=sat((t-a)/(b-a));return k*k*(3-2*k)}
const pulse=(a,b,c,f)=>ease(a,b,f)*(1-ease(b,c,f))
function tint(g,x,y,X,Y,...stops){
 const q=g.createLinearGradient(x,y,X,Y)
 stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c))
 return q
}
function haze(g,x,y,w,h,color,alpha){
 if(alpha<.001||w<=0||h<=0)return
 g.save()
 g.globalAlpha*=alpha
 g.translate(x,y)
 g.scale(w,h)
 const q=g.createRadialGradient(0,0,0,0,0,1)
 q.addColorStop(0,color);q.addColorStop(.55,color+'49');q.addColorStop(1,color+'00')
 g.fillStyle=q
 g.fillRect(-1,-1,2,2)
 g.restore()
}
function paint(g,p,c,w){
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
 else{g.fillStyle=c;g.fill(p)}
}
function arch(g,x,y,r,c,w,a=0,b=TAU){
 g.beginPath();g.arc(x,y,r,a,b)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function sweep(g,points,c,w=1){
 if(points.length<2)return
 g.beginPath();g.moveTo(...points[0])
 for(let i=1;i<points.length;i++)g.lineTo(...points[i])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.closePath();g.fillStyle=c;g.fill()}
}
function elliptical(g,x,y,rx,ry,c,a=0){
 g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fillStyle=c;g.fill()
}
function letters(g,t,x,y,theta,size,c){
 g.save()
 g.translate(x,y);g.rotate(theta)
 g.fillStyle=c;g.font='bold '+size+'px Consolas'
 g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0)
 g.restore()
}

// The texture is projected onto a circular cut. The curved glyphs follow the
// seed rows. The recurring 00001000 is the mask that will be ORed into 01000000.
let face
function cutFace(){
 if(face)return face
 face=createCanvas(930,930)
 const g=face.getContext('2d')
 g.translate(465,465);g.scale(1.5,1.5);g.lineCap='round';g.lineJoin='round'
 arch(g,0,0,300,tint(g,-85,-295,132,254,'#ff7947','#f7382c','#d82b3c','#ff6945'))
 arch(g,0,0,296,'#ffe0ac',3.4)
 arch(g,0,0,286,'#ffdbac73',1.5)
 arch(g,0,0,267,tint(g,0,-270,0,256,'#ff955e','#ff5f41','#ee363b','#ff744a'))
 arch(g,0,0,267,'#ffe5b368',2)
 const pocket=new Path2D('M-7 -41 C-32 -79 -163 -153 -134 -200 C-105 -248 15 -276 94 -235 C166 -198 140 -167 96 -132 C59 -102 32 -55 14 -40 Q3 -31 -7 -41Z')
 const pulp=new Path2D('M-27 -24 C-15 -61 -44 -92 -62 -113 C-92 -148 -111 -173 -80 -186 C-61 -196 -59 -159 -38 -169 C-22 -178 -48 -190 -28 -200 C-8 -209 -11 -186 4 -193 C20 -201 16 -217 35 -212 C57 -205 26 -173 49 -171 C64 -169 75 -192 89 -177 C107 -156 70 -131 49 -113 C26 -92 23 -59 24 -24Z')
 const pith=new Path2D('M-32 -31 C-3 -80 -29 -100 -54 -133 Q-61 -146 -45 -137 C-21 -122 -7 -119 -10 -153 Q-12 -173 1 -169 C13 -168 9 -138 18 -134 Q26 -126 41 -135 Q53 -141 46 -128 C20 -98 11 -74 30 -36Z')
 const kernel=new Path2D('M0 13 C-13 0 -7 -14 0 -14 C7 -14 10 -2 0 13Z')
 for(let j=0;j<5;j++){
  const t=TAU*j/5
  g.save();g.rotate(t)
  g.transform(1+.021*cos(j*5),0,.031*sin(j*3),.986+.019*sin(j*4),0,0)
  paint(g,pocket,tint(g,-25,-245,21,-33,'#96233e','#ce2136','#f54334','#ff7f49'))
  paint(g,pocket,'#ffe5ac',2.5)
  arch(g,0,-3,240,'#ffaf7d70',2,-2,-1.31)
  paint(g,pulp,tint(g,-82,-188,12,-28,'#ff6b37','#ff8e56','#f4472a'))
  paint(g,pulp,'#ffc377ad',1.2)
  paint(g,pith,'#ffc98699')
  // Each string of kernels hangs by a short filament from the white placenta.
  for(let k=0;k<9;k++){
   const theta=(k-4)*.105+.018*sin(7*j+2*k)
   const radius=213+7*sin(6*k+3*j)+7*cos(1.7*k+j)
   const x=sin(theta)*radius,y=-cos(theta)*radius
   g.beginPath();g.moveTo(2,-84);g.quadraticCurveTo(x*.72,y*.72,x,y)
   g.strokeStyle='#ffd49299';g.lineWidth=1.3;g.stroke()
   g.save();g.translate(x,y);g.rotate(theta+.41*sin(j+k*3.7))
   const sc=.83+.22*cos(k*2+j)
   g.scale(sc,sc)
   paint(g,kernel,'#fff0b6')
   elliptical(g,2,-3,1.8,6,'#ffb069',.11)
   g.restore()
  }
  const chest=['{ + + }','[ 0 1 ]','{ + + }','[ 1 0 ]','{ + + }'][j]
  for(let k=0;k<7;k++){
   let theta=(k-3)*.14
   letters(g,chest[k],147*sin(theta),-147*cos(theta),theta,25,'#fff5c3')
  }
  for(let k=-2;k<=2;k++){
   let theta=k*.16
   letters(g,k===0?'1':k%2?':':'0',110*sin(theta),-110*cos(theta),theta,20,'#c43e31')
  }
  for(let sign of [-1,1]){
   for(let k=0;k<5;k++){
    const x=sign*(57+k*11.7),y=-89-k*20
    letters(g,k%2?'·':sign>0?')':'(',x,y,.56*sign,17,'#ffb48d')
   }
  }
  g.restore()
 }
 for(let i=0;i<5;i++){
  g.save();g.rotate(TAU*(i+.5)/5)
  paint(g,new Path2D('M-26 -46 Q-6 -63 0 -170 Q6 -64 24 -43Z'),'#ffbb77')
  g.restore()
 }
 arch(g,0,0,61,tint(g,0,-60,3,61,'#ffc77d','#ffae69','#ffc27c'))
 arch(g,0,0,57,'#fff1b14d',1.7)
 for(let j=0;j<5;j++){
  const t=j*TAU/5
  arch(g,0,0,49,'#ffdf9779',1.7,t+.04,t+1.06)
  elliptical(g,20*sin(t),-20*cos(t),4,12,'#ffd792a8',t)
 }
 // The skin is a perforated rim of repeated byte masks.
 for(let i=0;i<8;i++){
  g.save();g.rotate(TAU*i/8)
  const row='00001000'
  for(let k=0;k<8;k++){
   const th=(k-3.5)*.062
   letters(g,row[k],277*sin(th),-277*cos(th),th,17,k===4?'#fffbd3':'#ffe8adcd')
  }
  arch(g,0,0,278,'#ffe1add4',2,.27,.50)
  arch(g,0,0,286,'#fff2ca',3,.30,.50)
  g.restore()
 }
 arch(g,0,0,292,'#fff4c5',5,-2.75,-1.95)
 arch(g,0,0,292,'#fff4c5',3.5,-1.84,-1.66)
 return face
}

// A free surface advances down the cut in world coordinates as juice leaves it.
function drain(g,f,r,u,c){
 const z=mix(-1.08,1.07,u)
 g.beginPath()
 for(let k=-44;k<=44;k++){
  const x=k/40,y=z+.029*sin(14*x-f*.15)+.027*cos(6*x+f*.063)-.035*x
  if(k===-44)g.moveTo(x*r,y*r)
  else g.lineTo(x*r,y*r)
 }
 if(c){g.strokeStyle=c;g.lineWidth=3;g.stroke();return}
 g.lineTo(r*1.1,1.2*r);g.lineTo(-1.1*r,1.2*r);g.closePath();g.clip()
}

function orbit(f,h){
 const rise=ease(216,284,f)
 const yaw=1-ease(220,293,f),settle=ease(310,405,f),pan=ease(417,443,f)
 const r=mix(299+43*rise-32*settle,235,pan)
 const x=mix(828-141*ease(215,330,f)-63*settle,430,pan)
 const y=mix(h+343-438*rise-26*ease(265,368,f),357,pan)
 const theta=1.21*yaw+.31*sin(PI*ease(292,390,f))
 const ratio=cos(theta),side=54*sin(theta),roll=-.69+.72*ease(219,346,f)+.13*ease(346,414,f)
 const tilt=-.24*yaw+.075*sin(PI*ease(288,408,f))
 const empty=ease(305,388,f)
 return {x,y,r,yaw,pan,ratio,side,roll,tilt,empty}
}
function solar(g,f,h,o){
 const {x,y,r,ratio,side,roll,tilt,empty}=o
 // The incoming backlight has the same silhouette. Keep its opaque interior
 // solid during the dissolve and compensate the translucent rim for overlap.
 const overlap=ease(443,461,f)
 g.save()
 g.beginPath();g.rect(-40,-40,1680,h+40);g.clip()
 const day=ease(209,252,f)*(1-empty)
 haze(g,x,h,960,576,'#ffa374',day*.68)
 haze(g,x,h-95,546,350,'#ff6039',day*.44)
 haze(g,x,y,1.6*r,1.6*r,'#fff3cd',empty*.32*(1-overlap))
 g.translate(x,y)
 g.rotate(tilt)
 // Visible side of the slice. Its width is thickness times sin(yaw).
 if(side>.1){
  g.save();g.scale(ratio,1);g.globalAlpha*=1-empty
  const d=side/ratio
  const wall=tint(g,0,-r,0,r,'#ffcf8c','#e43941','#941734','#ff6749')
  g.beginPath();g.arc(-d,0,r,PI/2,3*PI/2)
  g.lineTo(0,-r);g.arc(0,0,r,3*PI/2,PI/2,true)
  g.closePath();g.fillStyle=wall;g.fill()
  arch(g,-d,0,r,'#ffdfa3',2,PI/2,3*PI/2)
  arch(g,-d*.82,0,r,'#ff8e6e',3,PI/2,3*PI/2)
  arch(g,-d*.5,0,r,'#ffefe076',1,PI*.76,PI*1.39)
  g.restore()
 }
 g.scale(ratio,1)
 const ring=r*255/235
 g.save()
 g.globalAlpha*=(1-overlap)/(1-overlap*128/255)
 arch(g,0,0,ring,empty>.999?'#fff6df80':'#ffeabfa6',1.6)
 g.restore()
 if(day>.001){
  g.save();g.globalAlpha*=day
  arch(g,0,0,ring+6,'#ffdb9b',3,roll+3.1,roll+4.73)
  arch(g,0,0,ring+6,'#fff6dc',3.6,roll+4.91,roll+5.18)
  g.restore()
 }
 arch(g,0,0,r,tint(g,0,-r,0,r,'#fffbee','#ffb989'))
 if(empty<1){
  g.save()
  g.beginPath();g.arc(0,0,r,0,TAU);g.clip()
  if(empty>0){
   g.save()
   g.globalAlpha*=.19*(1-ease(.34,1,empty));g.rotate(roll)
   g.drawImage(cutFace(),-r*1.034,-r*1.034,r*2.068,r*2.068)
   g.restore()
   drain(g,f,r,empty)
  }
  g.save();g.rotate(roll)
  g.drawImage(cutFace(),-r*1.034,-r*1.034,r*2.068,r*2.068)
  g.restore()
  if(empty>0)drain(g,f,r,empty,'#fff9d9')
  g.restore()
 }
 g.restore()
}

function water(g,f,h,o){
 const {x,y,r,ratio,empty,pan}=o
 const brightness=ease(216,265,f)*(1-.64*empty)*(1-pan)
 if(brightness<.001)return
 const r0=r*ratio*sqrt(1-Math.min(1,pow((h-y)/r,2)))
 g.save()
 g.globalAlpha*=brightness
 g.beginPath();g.rect(0,h,1600,680-h);g.clip()
 haze(g,x,h,r0*1.86,178,'#ff592f',.97*(1-empty))
 haze(g,x,h,r0*1.86,178,'#ffbc85',.6*empty)
 haze(g,x,h,r0*1.24,98,'#ffb24b',.5)
 for(let i=0;i<95;i++){
  const m=(i+.35)/95,z=m*m
  const b=h+z*max(7,678-h)
  const a=x+r0*(.73+.16*cos(7*i))*(sin(i*29.13)*.97+.08*sin(f*.09+i))
  const w=(17+45*(1+sin(4.79*i)))*(1+z)
  const d=.91+1.56*sin(17*i)**2+1.89*z
  g.save();g.globalAlpha*=pow(1-z,.76)
  sweep(g,[[a-w*.5,b],[a+w*.3,b-d*.36],[a+w*.5,b],[a-w*.29,b+d]],i%4?'#ffe4a697':'#fff1c6cb',0)
  g.restore()
 }
 g.restore()
 haze(g,x,h,1.7*r0,9,'#fff8ce',brightness)
 sweep(g,[[x-r0*1.36,h],[x+r0*1.36,h]],tint(g,x-r0*1.36,h,x+r0*1.36+1,h,'#fff5d100','#ffefd1','#fff5d100'),2.5*brightness)
}

// The forward lip of the tide and the film use one collision point. A wider
// dent takes over from the small one as the wave's mass catches up to its lip.
function loadAt(f){
 const attack=ease(282,334,f),retreat=ease(367,404,f)
 const bent=33*pulse(333,341,350,f)+53*pulse(342,359,376,f)
 return {attack,retreat,bent}
}
function front(g,f,star,load){
 if(f<282||f>=404)return
 const [sx,sy]=star
 const {attack,retreat,bent}=load
 // Rise on the right, catch the barrier at the waterline, curl over, rebound.
 const x=sx+148-bent+525*(1-attack)+599*retreat
 const y=sy+6+42*(1-attack)+54*retreat
 const roll=ease(294,354,f)*(1-retreat)
 const curl=150*roll
 g.save()
 g.translate(x,y)
 g.scale(1,(.46+.54*ease(286,330,f))*(1-.65*retreat))
 const base=80+roll*8
 haze(g,240,base,436,85,'#1d1339',.84)
 for(let k=0;k<13;k++){
  const row=base+7+k*4
  const x0=19+63*(1+cos(k*3.5)) + 12*sin(f*.12+k)
  sweep(g,[[x0,row],[x0+52+76*(1+cos(k*6)),row+1.8]],k%4?'#170f2c74':'#e2b4fc64',1+k%3)
 }
 {
  const jitter=sin(f*.05)
  const r=new Path2D()
  r.moveTo(-41,base)
  r.bezierCurveTo(-5,base-26,-6,16,0,-4)
  r.bezierCurveTo(44,-132+jitter*15,105-curl,-251+jitter*12,28-curl,-162-21*roll)
  r.bezierCurveTo(30-curl,-273,142-curl,-341+12*jitter,242-curl*.65,-290)
  r.bezierCurveTo(401-curl*.5,-220+30*jitter,432,-168,800,-187)
  const deep=tint(g,0,-290,88,base,'#5a488c','#2c2159','#181433','#110f29')
   const body=new Path2D(r)
   body.lineTo(800,base+38)
   body.bezierCurveTo(419,base+52,207,base-42,-41,base)
   body.closePath()
   paint(g,body,deep)
   paint(g,r,'#dec8ff',3.7)
   // Project the stroke stack onto the face of the breaker.
   g.save();g.clip(body)
   for(let k=1;k<=11;k++){
    const d=k*13
    const w=new Path2D()
    w.moveTo(-41+d,base)
    w.bezierCurveTo(-5+d,base-26,-6+d,16,0+d,-4)
    w.bezierCurveTo(48+d,-132+jitter*15,64-curl*.56+d,-209+jitter*9+d*.44,185-curl*.42+d,-199+d*.75)
    w.bezierCurveTo(335+d,-182+d*.84,490,-114+d,800,-129+d)
    paint(g,w,k===1?'#af8bffb0':k%3?'#b8adfb63':'#a895f0ad',k%3?1.3:2.5)
   }
   for(let k=1;k<=4;k++){
    const d=k*14
    const w=new Path2D()
    w.moveTo(28-curl,-162-21*roll)
    w.bezierCurveTo(30-curl,-273+d*1.18,142-curl,-341+12*jitter+d,242-curl*.65,-290+d)
    w.bezierCurveTo(401-curl*.5,-220+30*jitter+d,432,-168+d*.8,800,-187+d*.8)
    paint(g,w,k===1?'#d5c5ffbf':'#b5a4ee92',k===1?3.2:1.7)
   }
   g.restore()
 }
 // A few arcs of spindrift carried forward by the curling lip.
 g.save()
 g.globalAlpha*=roll
 for(let k=0;k<6;k++){
  const t=(k*.167+f*.019)%1
  const dx=171-curl-269*t,dy=-298+142*t*t-73*sin(t*PI)
  g.save();g.globalAlpha*=ease(0,.08,t)*(1-ease(.68,1,t))
  elliptical(g,dx,dy,(1-t)*12+2,(1-t)*3+1,'#d6bcff',.34-t*1.54)
  g.restore()
 }
 g.restore()
 // Curved, receding negative signs aimed at the point of contact.
 for(let j=0;j<4;j++){
  for(let i=0;i<6;i++){
   const t=((i*.167+j*.053+(f-277)*.008)%1)
   const px=28+24*j+515*(1-t)**1.65,py=-14-j*23-114*sin(t*PI)+j*2
   g.save();g.globalAlpha*=sin(t*PI)*.85
   letters(g,'−',px,py,.55*cos(t*PI),j%2?19:28,'#dfcbff')
   g.restore()
  }
 }
 g.restore()
}

// Flow from the cut to a rim around the receiver. The tip of the film first
// runs along the surface, then climbs into the sky against the current.
function filmPath(u,offset,o,h,star,load){
 const [sx,sy]=star, {bent}=load
 const start=o.x+o.r*.14
 if(u<=.52){
  const t=u/.52
  const k=t*t*(3-2*t)
  return [start+(sx-start)*t,mix(h,sy+121,k)+offset*(.05+.95*sin(t*PI*.5))]
 }
 const th=PI*.5-(u-.52)/.48*3.76
 const indent=bent*Math.exp(-th*th*3.2)
 return [sx+(148+offset)*cos(th)-indent,sy+(121+offset)*sin(th)]
}
function barrier(g,f,h,star,o,load){
 if(f<293||f>=399)return
 const head=ease(293,332,f),out=ease(361,397,f)
 const a=ease(293,306,f)*(1-ease(380,399,f)),impact=pulse(331,336,352,f)+.85*pulse(351,357,371,f)
 const [sx,sy]=star
 const size=(23+11*ease(312,337,f)-12*impact)*(1-.72*out)
 const sample=(u,v)=>filmPath(u,v*size*(.59+.41*sin(u*PI))*(1-ease(head-.09,head,u)),o,h,star,load)
 function strokeAt(offset,start=0,end=head){
  const ps=[]
  for(let i=0;i<=88;i++)ps.push(sample(mix(start,end,i/88),offset))
  return ps
 }
 g.save();g.globalAlpha*=a
 const lip=strokeAt(1),back=strokeAt(-1)
 const glow=tint(g,o.x,h,sx+150,sy-88,'#ff8d6000','#ff543a','#ff322c','#ff9c4a')
 const start=filmPath(0,0,o,h,star,load)
 haze(g,...start,208,27,'#ff623c',.76*(1-out))
 haze(g,sx,sy+118,225,58,'#ff5527',.75*head)
 if(head>.68){
  const u=ease(.68,.84,head)
  haze(g,sx+142-load.bent,sy,80,137,'#ff6941',.82*u)
  haze(g,sx+142-load.bent,sy,53,90,'#ffce80',.56*u)
 }
 sweep(g,[...lip,...back.slice().reverse()],glow,0)
 sweep(g,lip,'#ffe399',2)
 sweep(g,back,'#ffd1a3',3)
 sweep(g,strokeAt(1.47),'#ffb479',1.6)
 sweep(g,strokeAt(-1.52),'#ff9765',1.7)
 sweep(g,strokeAt(-.69),'#fff0b8',4+impact*2)
 sweep(g,strokeAt(.66),'#ffba78',1.5)
 for(let i=0;i<36;i++){
  const u=(i/36+f*.0036)%1
  if(u>head-.04||u<.05)continue
  const [x,y]=sample(u,0),[x2,y2]=sample(u+.001,0)
  const erode=.87*ease(332,380,f)
  const strength=ease(.14,.21,u)*(1-ease(.88-erode,.98-erode,u))*(1-ease(head-.1,head,u))
  g.save();g.globalAlpha*=strength
  letters(g,'00001000'[i%8],x,y,atan2(y2-y,x2-x),min(21,.86*size)*(.5+.5*ease(.14,.26,u)),'#fff3c8')
  g.restore()
 }
 const tip=sample(head,0)
 haze(g,...tip,52,39,'#ff934b',1-out)
 haze(g,...tip,18,13,'#fff8bb',1-out)
 if(impact>0){
  const x=sx+148-load.bent
  haze(g,x,sy,94,132,'#ffb467',impact)
  haze(g,x,sy,38,63,'#fff6c7',impact)
  for(let j=0;j<2;j++){
   const t=sat((f-331-j*20)/19)
   if(t>=1||t<=0)continue
   g.save()
   g.globalAlpha*=sin(PI*t)
   for(let i=0;i<9;i++){
    const th=-1.59+i*.29
    const d=(65+63*sin(i*3.73)**2)*t
    const a=x+d*cos(th),b=sy+d*sin(th)+54*t*t
    elliptical(g,a,b,12*(1-t)+1,2.35,i%2?'#fff1be':'#ff8b55',th+.28*t)
   }
   g.restore()
  }
 }
 g.restore()
}


// The light first runs down the film, then peels off tangentially for bit 5.
function transfer(g,f,{star,port}){
 if(f<369||f>=424)return
 const [sx,sy]=star,[px,py]=port
 const t=sat((f-375)/40),tip=t*(.35+.65*t*(3-2*t))
 function path(u){
  if(u<.47){
   const theta=.5*PI*u/.47
   return [sx+148*cos(theta),sy+121*sin(theta)]
  }
  const a=(u-.47)/.53,b=1-a
  return [sx*b*b*b+3*(sx-119)*b*b*a+px*a*a*(3-2*a),
   (sy+121)*b*b*(1+2*a)+3*(py-96)*b*a*a+py*a*a*a]
 }
 const [x,y]=path(tip)
 const trail=[]
 for(let i=0;i<=55;i++)trail.push(path(mix(max(0,tip-.54),tip,i/55)))
 g.save();g.globalAlpha*=ease(369,379,f)*(1-ease(414,424,f))
 sweep(g,trail,'#ff421d70',12)
 sweep(g,trail,'#ff8452',5)
 sweep(g,trail.slice(15),'#fff2bf',3.6)
 if(f<=415){
  haze(g,x,y,107,107,'#ff4c1e',.72)
  haze(g,x,y,131,5,'#ffba75',.91)
  haze(g,x,y,46,40,'#ff3f1f',.96)
  haze(g,x,y,24,19,'#ffaf66',.96)
  haze(g,x,y,14,14,'#fff4b9',1)
  arch(g,x,y,5,'#fffbea')
 }
 g.restore()
}
module.exports=function(g,f,env){
 if(f<211||f>461)return
 const {h,star}=env
 const o=orbit(f,h),load=loadAt(f)
 g.save();g.lineJoin='round';g.lineCap='round'
 solar(g,f,h,o)
 water(g,f,h,o)
 front(g,f,star,load)
 barrier(g,f,h,star,o,load)
 transfer(g,f,env)
 g.restore()
}

