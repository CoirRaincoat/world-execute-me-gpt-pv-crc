'use strict'
// The disk rotates about its equator. Two peroxyls are intercepted at the
// same points that indent the film and darken the five chambers of the fruit.
// The five chambers retain the contour from Refract. Their seeds, rind, film
// and free radicals are made of the same glyphs that operate on the register.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {PI,sin,cos,max,min,exp,atan2}=Math, TAU=2*PI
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
const mask='00001000'
const cursors=['(00001000)','{00001000}','[00001000]']
const impressions=[]
function cutFace(spent=false){
 const ix=Number(spent)
 if(impressions[ix])return impressions[ix]
 const face=impressions[ix]=createCanvas(930,930)
 const g=face.getContext('2d')
 g.translate(465,465);g.scale(1.5,1.5);g.lineCap='round';g.lineJoin='round'
 arch(g,0,0,300,tint(g,-85,-295,132,254,'#f74b28','#d32a38','#b11d36','#f64d32'))
 arch(g,0,0,296,'#ffe0ac',3.4)
 arch(g,0,0,261,tint(g,0,-270,0,256,'#ff955e','#ff5f41','#ee363b','#ff744a'))
 arch(g,0,0,261,'#ffe5b391',2)
 const pocket=new Path2D('M-7 -41 C-32 -79 -163 -153 -134 -200 C-105 -248 15 -276 94 -235 C166 -198 140 -167 96 -132 C59 -102 32 -55 14 -40 Q3 -31 -7 -41Z')
 const pulp=new Path2D('M-27 -24 C-15 -61 -44 -92 -62 -113 C-92 -148 -111 -173 -80 -186 C-61 -196 -59 -159 -38 -169 C-22 -178 -48 -190 -28 -200 C-8 -209 -11 -186 4 -193 C20 -201 16 -217 35 -212 C57 -205 26 -173 49 -171 C64 -169 75 -192 89 -177 C107 -156 70 -131 49 -113 C26 -92 23 -59 24 -24Z')
 const pith=new Path2D('M-32 -31 C-3 -80 -29 -100 -54 -133 Q-61 -146 -45 -137 C-21 -122 -7 -119 -10 -153 Q-12 -173 1 -169 C13 -168 9 -138 18 -134 Q26 -126 41 -135 Q53 -141 46 -128 C20 -98 11 -74 30 -36Z')
 for(let j=0;j<5;j++){
  const t=TAU*j/5
  g.save();g.rotate(t)
  g.transform(1+.021*cos(j*5),0,.031*sin(j*3),.986+.019*sin(j*4),0,0)
  paint(g,pocket,tint(g,-25,-245,21,-33,'#711535','#b41632','#e1382a','#ff7f49'))
  paint(g,pocket,'#ffe5ac',2.5)
  paint(g,pulp,tint(g,-82,-188,12,-28,'#d23626','#ff7041','#ff5329'))
  paint(g,pith,'#ffc9866b')
  // Eight kernels form 0x08. The spent half no longer contains an active bit.
  for(let k=0;k<8;k++){
   const theta=(k-3.5)*.125+.005*sin(7*j+2*k)
   const radius=213+5*sin(6*k+3*j)+5*cos(1.7*k+j)
   const x=sin(theta)*radius,y=-cos(theta)*radius
   const hot=k===4&&!spent
   const a=theta+.11*sin(j+k*3.7)
   g.save();g.translate(x,y);g.rotate(a)
   elliptical(g,0,0,12.1,17.1,hot?'#ffd274':'#a11b2e')
   letters(g,hot?'1':'0',0,.5,0,hot?35:36,hot?'#901627':'#fff4ba')
   g.restore()
  }
  // Curved rows of text actually shape the five wedges of the pith.
  for(const [r,row,size,d,shade] of [
   [169,spent?'(:---:)':'(:+++:)',32,.158,'#ffdc98'],
   [132,spent?'{ - }':'{ # }',40,.19,'#fff2be'],
   [94,spent?'.:.':'+:+',30,.224,'#ac2930']
  ]){
   for(let k=0;k<row.length;k++){
     const theta=(k-(row.length-1)*.5)*d
     if(row[k]!==' ')letters(g,row[k],r*sin(theta),-r*cos(theta),theta,size,shade)
   }
  }
  for(const sign of [-1,1]){
    for(let k=0;k<4;k++){
      const y=-86-k*28,x=sign*(51+k*17)
      letters(g,k%2?':':sign>0?')':'(',x,y,.56*sign,25,'#ffab76')
    }
  }
  g.restore()
 }
 for(let i=0;i<5;i++){
  g.save();g.rotate(TAU*(i+.5)/5)
  paint(g,new Path2D('M-26 -46 Q-6 -63 0 -170 Q6 -64 24 -43Z'),'#ffbb77')
  g.restore()
 }
 arch(g,0,0,61,tint(g,0,-60,3,61,'#ffd079','#ffaa55','#ffcc83'))
 arch(g,0,0,54,'#fff2ad96',1.7)
 letters(g,spent?'-':'*',0,spent?0:21,0,104,'#cf392d')
 // The skin is a perforated rim of repeated byte masks.
 for(let i=0;i<5;i++){
  g.save();g.rotate(TAU*i/5)
  const row=spent?'[--------]':cursors[i%3]
  for(let k=0;k<10;k++){
   const th=(k-4.5)*.091
   letters(g,row[k],278*sin(th),-278*cos(th),th,29,k===5?'#fffbd3':'#ffdfac')
  }
  letters(g,'+',278*sin(PI/5),-278*cos(PI/5),PI/5,37,'#ffb578')
  g.restore()
 }
 arch(g,0,0,292,'#fff4c5',5,-2.75,-1.95)
 arch(g,0,0,292,'#fff4c5',3.5,-1.84,-1.66)
 return face
}


function fade(g,a,paint){
 if(a<=.001)return
 g.save()
 g.globalAlpha*=sat(a)
 paint()
 g.restore()
}
const sample=(n,point,a=0,b=1)=>Array.from({length:n+1},(_,i)=>point(mix(a,b,i/n)))
function oval(g,x,y,w,h,c,d=1,a=0,b=TAU){
 g.beginPath();g.ellipse(x,y,w,h,0,a,b)
 g.strokeStyle=c;g.lineWidth=d;g.stroke()
}
function curve(g,p,c,d){
 const a=new Path2D(p)
 paint(g,a,c,d)
}

// A fixed negative of the seed chambers. Spent sectors become an engraving
// with no red left in the pigment, then the whole plate rotates back to the desk.
let sepia
function etched(){
 if(sepia)return sepia
 const p=cutFace(true)
 sepia=createCanvas(p.width,p.height)
 const g=sepia.getContext('2d')
 g.drawImage(p,0,0)
 const img=g.getImageData(0,0,p.width,p.height)
 const a=img.data
 for(let i=0;i<a.length;i+=4){
   const v=a[i]*.24+a[i+1]*.62+a[i+2]*.14
   a[i]=79+v*.682
   a[i+1]=48+v*.773
   a[i+2]=47+v*.736
 }
 g.putImageData(img,0,0)
 return sepia
}
const fruitShape=new Path2D('M-300 0 C-302 -115 -236 -243 -129 -250 C-87 -274 -43 -261 -6 -244 C42 -259 99 -285 157 -245 C236 -235 301 -128 300 0 C297 165 180 278 32 273 Q0 265 -34 272 C-205 269 -301 136 -300 0Z')
function fruit(g,f,o){
 const {opening}=o
 const lift=ease(247,276,f)
 const cut=ease(239,264,f)
 // Before the incision the bottom half shares the same contour as the cap.
 const capPath=new Path2D('M-302 0 L-302 -389 L302 -389 L302 0')
 capPath.ellipse(0,0,302,28,.0,0,PI)
 capPath.closePath()
 function skin(){
  const spec=g.createRadialGradient(-128,-177,17,-68,-116,424)
  ;['#ffaa68','#ff7043','#f7412b','#d51e36','#831f3a'].forEach((c,i)=>spec.addColorStop(i/4,c))
  paint(g,fruitShape,spec)
  paint(g,fruitShape,'#af2941',3.2)
  g.save();g.clip(fruitShape)
  curve(g,'M-337 0 C-259 243 85 287 239 111 Q250 201 57 315 L-331 276Z','#9c1b392b')
  curve(g,'M42 -223 Q238 -205 258 -61 Q243 -177 219 -187 Q181 -228 42 -223Z','#ffe9a251')
  curve(g,'M-272 -77 Q-253 -152 -206 -186 Q-182 -198 -180 -185 Q-258 -107 -256 -52Z','#fff2b884')
  curve(g,'M-204 -100 Q-169 -172 -129 -171 Q-110 -163 -133 -149 Q-217 -64 -204 -100Z','#fff8d0ac')
  elliptical(g,-199,-67,9,14,'#fff5cc8d',.42)
  // Compress character advances at the limb, like a printed globe. Glyphs
  // are larger near the equator, where the cap is about to split.
  for(let k=-6;k<=6;k++){
    const lat=.153*k
    for(let j=-10;j<=10;j++){
      const lon=.139*j+.09*sin(f*.04-2)
      const x=300*sin(lon)*cos(lat),y=275*sin(lat)+18*cos(lon)
      if(k<0&&j<-3&&j>-9&&k<-1)continue
      if(k<-4&&j<7)continue
      const side=Math.abs(j)>8
      let c=side?(j<0?'(':')'):['0','1',':','+','.','+','0',':'][(j+2*k+32)%8]
      if(k===1&&j>=-4&&j<4)c=mask[j+4]
      if(k===0)c='-'
      const hot=c==='1'||c==='+'
      const col=k===1?'#fff7cd':k===0?'#ffc477':(hot?'#fff2bbbd':j>4?'#ffb397ab':'#ffdea6a1')
      g.save();g.translate(x,y);g.rotate(.63*lon*lat)
      g.scale(max(.4,cos(lon)),cos(lat))
      letters(g,c,0,0,0,k===1?42:39,col)
      g.restore()
    }
  }
  curve(g,'M-268 -116 C-235 -187 -201 -226 -145 -233','#ffe7b9a0',5)
  curve(g,'M55 -243 C148 -296 257 -172 285 -65','#ffc8909c',3)
  g.restore()
 }
 function sepals(){
  const leaf=tint(g,0,-361,22,-142,'#242236','#315157','#5b816b')
  elliptical(g,0,-217,111,25,'#8f213f85')
  curve(g,'M-13 -235 Q-40 -317 9 -349 Q21 -358 30 -347 L34 -335 Q-6 -321 10 -249Z',leaf)
  curve(g,'M-3 -250 Q-25 -310 17 -339','#bdc793cc',3)
  curve(g,'M-8 -235 C-63 -276 -113 -263 -157 -296 Q-149 -260 -70 -239 Q-167 -276 -210 -189 Q-162 -219 -79 -211 Q-59 -209 -39 -225 Q-82 -195 -62 -143 Q-44 -194 2 -204 Q51 -208 115 -155 Q101 -206 57 -224 Q103 -233 188 -212 Q160 -262 95 -252 L152 -282 C100 -282 40 -276 12 -242Z',leaf)
  curve(g,'M-8 -235 C-63 -276 -113 -263 -157 -296 Q-149 -260 -70 -239 Q-167 -276 -210 -189 Q-162 -219 -79 -211 Q-59 -209 -39 -225 Q-82 -195 -62 -143 Q-44 -194 2 -204 Q51 -208 115 -155 Q101 -206 57 -224 Q103 -233 188 -212 Q160 -262 95 -252 L152 -282 C100 -282 40 -276 12 -242Z','#26354c',2.5)
  for(const p of ['M-117 -276 Q-75 -250 -12 -238','M-187 -204 Q-125 -238 -21 -229','M-56 -171 Q-52 -205 -4 -224','M6 -229 Q70 -218 101 -173','M13 -238 Q112 -261 153 -229','M17 -242 Q45 -260 106 -274'])curve(g,p,'#c5cf8da3',2.7)
 }
 if(opening<.99){
   g.save()
   g.beginPath();g.rect(-316,-2,632,292);g.clip()
   g.scale(1,1-.82*opening)
   skin()
   g.restore()
 }
 fade(g,1-ease(251,274,f),()=>{
   g.translate(-58*lift,-65*lift)
   g.rotate(-.38*lift)
   g.scale(1,1-.55*lift)
   g.save();g.clip(capPath)
   skin()
   g.restore()
   sepals()
   if(cut>0){
     oval(g,0,0,300,28,'#a71f3a',4,0,PI)
     const t=PI*cut
     oval(g,0,0,300,28,'#ffbc57',8,PI-t,PI)
     oval(g,0,0,300,28,'#fffece',3.4,PI-t,PI)
     const x=-300*cos(t),y=28*sin(t)
     haze(g,x,y,100,59,'#ff7b28',.94)
     haze(g,x,y,92,4,'#fff1af',1)
     arch(g,x,y,6,'#fffadc')
   }
 })
}

function pose(f){
 const emerging=ease(211,237,f)
 const opening=ease(252,297,f)
 const spin=ease(270,374,f)
 const close=ease(380,436,f)
 const angle=.093+1.457*opening-.35*spin-1.04*close
 const r=(192+75*opening-25*spin+64*close)*(.25+.75*emerging)
 const roll=-.62+.88*ease(253,365,f)
 const tilt=.166*(1-emerging)-.12+.208*opening-.088*close
 const x=763-64*emerging-108*opening-74*spin+147*close
 // The near edge is a hinge. It stays on the brass tabletop as the slice tips.
 const y=541-186*emerging-25*opening+8*spin+217*close-63*sin(PI*close)
 const scale=sin(angle)
 const spent=.43*ease(attacks[0].frame,352,f)+.57*ease(attacks[1].frame,387,f)
 return {x,y,r,roll,tilt,scale,emerging,opening,close,spent,angle}
}

// A reaction starts at the contact side and progresses through the flesh.
// The rim is always the intersection of that front with the projected cut.
function boundary(y,f,p){
 const r=1.09-p*2.18
 return r+.036*sin(17*y+f*.029)+.027*sin(y*7-f*.031)+.013*sin(y*44+f*.013)
}
function disk(g,f,o){
 const {roll,spent,opening,scale,angle,close}=o
 const thick=(47+9*opening)*cos(angle)*(1-.88*close)
 g.save()
 g.scale(1,scale)
 if(thick>.1){
   const dy=thick/scale
   const wall=new Path2D()
   wall.arc(0,dy,300,0,PI)
   wall.lineTo(-300,0)
   wall.arc(0,0,300,PI,0,true)
   wall.closePath()
   const shade=tint(g,-298,0,292,0,'#a51137','#f1392f','#ff7259','#b31932','#782339')
   if(spent<1)paint(g,wall,shade)
   fade(g,spent,()=>paint(g,wall,tint(g,-310,0,300,0,'#935347','#f7c5a6','#c77e63','#5c3844')))
   arch(g,0,dy,299,'#7f2835',2.5,0,PI)
   arch(g,0,.64*dy,298,'#ffc997b0',2,.1,2.81)
   arch(g,0,.34*dy,298,'#fff3c8ce',3,1.97,2.83)
 }
 g.save()
 g.beginPath();g.arc(0,0,300,0,TAU);g.clip()
 function redraw(img){
   g.save();g.rotate(roll)
   g.drawImage(img,-310,-310,620,620)
   g.restore()
 }
 if(spent>0)redraw(etched())
 if(spent<1){
   g.save()
   const rim=sample(113,u=>[boundary(u,f,spent)*300,u*300],-1,1)
   if(spent>0){
     g.beginPath();g.moveTo(-333,-303)
     for(const [x,y] of rim)g.lineTo(x,y)
     g.lineTo(-333,303);g.closePath();g.clip()
   }
   redraw(cutFace())
   g.restore()
   if(spent>0){
     sweep(g,rim,'#763634a1',13)
     sweep(g,rim,'#ffac60',4)
     sweep(g,rim,'#fff7ce',1.8)
     // A few oxidized capillaries, anchored in the spent side of the front.
     for(let j=0;j<15;j++){
       const v=(j-7)*.134
       const pts=sample(8,u=>[300*boundary(v,f,spent)+u*(18+34*cos(j)**2),300*v+u*(14*sin(j)+9*cos(j+5*u))])
       sweep(g,pts,'#56303caa',1.8)
     }
   }
 }
 g.restore()
 arch(g,0,0,300,'#8d2931',3)
 arch(g,0,0,296,'#fff0a8',2.2)
 g.restore()
}
function tomato(g,f,o){
 const {x,y,r,emerging,tilt,close,opening,spent}=o
 const visibility=ease(207,224,f)*(1-ease(413,448,f))
 const shadow=emerging*(1-.81*close)
 haze(g,x+55,560,324,62,'#522047',.29*shadow*visibility)
 haze(g,x-3,552,296,39,'#ed5438',.43*shadow*visibility*(1-.40*spent))
 // The physical compass line is left on the tabletop after its subject folds.
 const visible=ease(204,226,f)*(1-ease(427,464,f))
 fade(g,visible,()=>{
   const a=ease(204,239,f)
   const size=234+80*opening+8*close
   const b=1.18-.031*(f-204)
   const p=PI*1.91*a
   oval(g,x,555,size,size*.164,'#a8454380',1.3,b,b+p)
   oval(g,x,555,size+8,size*.164+2,'#c05d444d',1,b+.75,b+.75+p)
   oval(g,x,555,size,size*.164,'#f65b35',3.1+2.2*close,b,b+1.91*a)
   oval(g,x,555,size-5,size*.164-1,'#f9844f',1.6,b+1.98,b+3.85*a+1.98)
   const xx=x+size*cos(b),yy=555+size*.164*sin(b)
   haze(g,xx,yy,68,42,'#ff6831',.77)
   arch(g,xx,yy,4.2,'#fff8c9')
 })
 fade(g,visibility,()=>{
   g.translate(x,y);g.rotate(tilt);g.scale(r/300,r/300)
   if(f<275)fruit(g,f,o)
   if(f>=253)fade(g,ease(253,268,f)*(1-.72*close),()=>disk(g,f,o))
 })
}

const attacks=[{frame:333,theta:-.44,start:281},{frame:354,theta:.32,start:304}]
const stretch=(f,j)=>pulse(attacks[j].frame,attacks[j].frame+7,attacks[j].frame+20,f)
function bent(theta,f){
 let a=0
 for(let j=0;j<2;j++)a+=(j?64:42)*stretch(f,j)*exp(-((theta-attacks[j].theta)**2)*5.6)
 return a
}
function membrane(star,t,f,d=0){
 const skew=bent(t,f)
 return [star[0]+(164+d)*cos(t)-skew,star[1]+(144+d)*sin(t)]
}
function pathAt(u,d,f,o,star){
 const [x,y]=star
 const {x:a,y:b,r,scale,tilt}=o
 const p=.35
 const x0=a+r*(cos(p)*cos(tilt)-sin(p)*scale*sin(tilt))
 const y0=b+r*(cos(p)*sin(tilt)+sin(p)*scale*cos(tilt))
 if(u>.44)return membrane(star,PI/2-(u-.44)/.56*4.05,f,d)
 const m=u/.44,n=1-m
 const dx=3*m*n*n,dy=3*m*m*n
 return [x0*n*n*n+(x0+61)*dx+(x-107)*dy+x*m*m*m,
  y0*n*n*n+(y0+104)*dx+(y+144)*dy+(y+144)*m*m*m+d*(.32+.68*m)]
}
function film(g,f,o,star){
 if(f<284||f>=408)return
 const head=ease(284,329,f),tail=ease(369,406,f)
 const alpha=ease(284,300,f)*(1-ease(381,408,f))
 const stretch0=stretch(f,0),stretch1=stretch(f,1)
 const warm=stretch0+.81*stretch1
 const coat=(21+16*ease(299,331,f)-8*warm)*(1-.72*tail)
 const width=u=>coat*(.5+.5*sin(u*PI))*(1-ease(head-.07,head,u))*ease(tail-.09*(1-ease(369,375,f)),tail+.08,u)
 const ribbon=(offset,a=tail,b=head)=>sample(126,u=>pathAt(u,width(u)*offset,f,o,star),a,b)
 const [sx,sy]=star
 const [x,y]=pathAt(0,0,f,o,star)
 const [a,b]=pathAt(head,0,f,o,star)
 fade(g,alpha,()=>{
   const lip=ribbon(1),side=ribbon(-1)
   const body=[...lip,...side.slice().reverse()]
   haze(g,x,y,105,72,'#f84e12',.44*(1-tail))
   haze(g,sx,sy+144,162,32,'#fe4516',.26*head)
   haze(g,a,b,58,46,'#ff672d',.64)
   sweep(g,body,tint(g,x,y,sx+130,sy-130,'#ff702b','#e63021','#c9242a','#e63728','#ff833b'),0)
   sweep(g,lip,'#ae2532',2.35);sweep(g,side,'#e24a2d',2)
   sweep(g,ribbon(1.25),'#bd4f3a9e',1.4)
   sweep(g,ribbon(-1.38),'#dc553a9b',1.3)
   sweep(g,ribbon(-.82),'#fff6b4',4+warm*2)
   sweep(g,ribbon(.63),'#ffb565',2.2)
   const charLine='[00001000]{00001000}(00001000)'
   for(let k=0;k<charLine.length;k++){
     const u=(k/charLine.length+(f-284)*.0028)%1
     if(u>head-.04||u<tail+.032)continue
     const [x,y]=pathAt(u,0,f,o,star)
     const [X,Y]=pathAt(u+.001,0,f,o,star)
     const turn=atan2(Y-y,X-x)
     const foreshorten=u>.44?1:cos(turn)*(.32+.68*u/.44)
     const size=min(35,width(u)*1.21*foreshorten,Math.hypot(X-x,Y-y)*38)
     if(size>7)letters(g,charLine[k],x,y,turn,size,'#fff7c9')
   }
   for(let j=0;j<2;j++){
     const {frame,theta}=attacks[j],t=f-frame
     if(t<0)continue
     const c=.44+.56*(PI/2-theta)/4.05
     const v=ease(0,21,t)
     const lo=max(tail,c-v*.175),hi=min(head,c+.187*v)
     if(lo>hi)continue
     const sector=(d,e=0)=>sample(70,u=>pathAt(u,width(u)*(d+e*sin(420*u)*sin(86*u)),f,o,star),lo,hi)
     const near=sector(1),back=sector(.87-v*(j?1.72:1.53),.14)
     sweep(g,[...near,...back.slice().reverse()],tint(g,sx+83,sy-80,sx+190,sy+110,'#8e4938','#503041','#ac694b'),0)
     sweep(g,back,'#ffb765',2)
     sweep(g,near,'#3a213a',2.2)
     for(let k=0;k<10;k++){
       const u=c+(k-4.5)*.03
       if(u<lo+.01||u>hi-.01||j===1&&u>.705)continue
       const [x,y]=pathAt(u,0,f,o,star)
       const [X,Y]=pathAt(u+.001,0,f,o,star)
       fade(g,ease(.58,.8,v),()=>letters(g,k%3?'-':'x',x,y,atan2(Y-y,X-x),min(31,width(u)*1.16),'#f4cc9a'))
     }
   }
 })
}

// Two free radicals travel down distinct star-chart rulings. At contact the
// large glyphs scatter into the same punctuation used by the spent ribbon.
function reagent(g,f,star,j){
 const {frame,theta,start}=attacks[j]
 if(f<=start||f>=frame+39)return
 const t=f-frame,u=sat((f-start)/(frame-start))
 const touch=membrane(star,theta,f,33-8*stretch(f,j))
 const dx=(1-u)*(375+119*(1-u))
 const yr=j?1:-1
 const phi=theta+yr*(j?.044:.14)*(1-u)
 const x=touch[0]+dx*cos(phi),y=touch[1]+dx*sin(phi)
 const force=stretch(f,j)
 const q=ease(0,20,t)
 const size=1-.25*force
 const brightness=ease(start,start+14,f)*(1-ease(frame+13,frame+39,f))
 fade(g,brightness,()=>{
   g.translate(x,y);g.rotate(theta+yr*(j?.16:.31)*(1-u))
   const c=tint(g,0,0,349,0,'#594195','#8166ac','#83689c13')
   for(let k of [-1,1]){
    const curve=sample(56,z=>[z*412+17+59*q,k*(13+28*z)+yr*7*z*z])
    sweep(g,curve,c,1.6)
   }
   fade(g,1-q,()=>{
     g.scale(size,1+force*.4)
     const body=new Path2D('M0 0 Q48 -32 136 -25 L327 0 L197 17 Q62 38 0 0Z')
     paint(g,body,tint(g,0,0,335,5,'#271746','#301a53','#59418b','#9479b807'))
     for(let dir of [-1,1]){
       const row='<O-O-OO---'
       for(let n=0;n<row.length;n++){
         const x=32+n*29
         const y=dir*(19+24*sin(n*.35+.24))
         const scale=26+13*sin(n*.35)
         letters(g,row[n],x,y,-dir*.27*cos(n*.32),scale,n<4?'#362259':n<7?'#503671':'#805facb8')
       }
       const out='<<-o-o-o-'
       for(let n=0;n<out.length;n++){
         const x=77+n*24
         const y=dir*(54+17*sin(.46*n))
         letters(g,out[n],x,y,.32*dir*cos(.46*n),28-n*.85,n<3?'#452f70':'#7d5ba5c4')
       }
     }
     letters(g,'<',20,0,0,30,'#e4cafd')
     letters(g,'ROO·',97,-1,0,43,'#fef7ff')
     letters(g,'--O--',202,0,0,34,'#ded2ff')
   })
   if(t>=0){
     const k=sat(t/34)
     for(let i=0;i<14;i++){
       const ang=1.65*sin(i*4.57)
       const d=(51+116*cos(i*14.29)**2)*(1-(1-k)**2)
       const X=d*cos(ang)+k*(15+18*(i%5)),Y=d*sin(ang)+yr*k*k*34
       const r=(14+11*sin(i)**2)*(1-.68*k)
       const rot=ang+k*(i%2?-2.1:2.6)
       g.save();g.translate(X,Y);g.rotate(rot)
       letters(g,'o:x-+'[i%5],0,0,0,r*1.95,i%4?(t<11?'#412962':'#8d5e61'):'#ed6a36')
       g.restore()
     }
     haze(g,0,0,124,110,'#fb713b',force*.82)
     haze(g,0,0,81,57,'#fff6b4',force)
     haze(g,0,0,7,104,'#ffdd86',force)
     arch(g,0,0,12*force+.1,'#fffccc')
     fade(g,1-k,()=>oval(g,0,0,13+k*48,23+k*112,'#f37247',2.2,-1.29,1.29))
   }
 })
}

// One surviving kernel uncoils along the lower edge and leaves tangentially.
function transfer(g,f,{star,port}){
 if(f<366||f>=424)return
 const [sx,sy]=star,[px,py]=port
 const t=sat((f-372)/43),tip=t*(.30+.70*t*(3-2*t))
 function path(u){
   if(u<.44)return membrane(star,.212+(PI/2-.212)*u/.44,f,-15*(1-u/.44))
   const a=(u-.44)/.56,b=1-a
   return [sx*b*b*b+3*(sx-153)*b*b*a+px*a*a*(3-2*a),
    (sy+144)*b*b*(1+2*a)+3*(py-99)*b*a*a+py*a*a*a]
 }
 const [x,y]=path(tip)
 const [x1,y1]=path(min(1,tip+.001))
 const trail=sample(55,path,max(0,tip-.49),tip)
 fade(g,ease(366,377,f)*(1-ease(414,424,f)),()=>{
   sweep(g,trail,'#ff441765',13)
   sweep(g,trail,'#df4522',5)
   sweep(g,trail.slice(15),'#fff7bb',2.8)
   if(f<=415){
     haze(g,x,y,92,92,'#ff4319',.71)
     haze(g,x,y,100,4,'#ffb659',.91)
     haze(g,x,y,40,40,'#ff3f1f',.96)
     const angle=atan2(y1-y,x1-x)
     elliptical(g,x,y,17,10,'#da3725',angle)
     elliptical(g,x,y,14,7.5,'#ffb244',angle)
     arch(g,x,y,5.6,'#fffde6')
   }
 })
}
module.exports=function(g,f,e){
 if(f<204||f>464)return
 const o=pose(f)
 g.save()
 g.lineCap='round';g.lineJoin='round'
 tomato(g,f,o)
 film(g,f,o,e.star)
 reagent(g,f,e.star,0)
 reagent(g,f,e.star,1)
 transfer(g,f,e)
 g.restore()
}

