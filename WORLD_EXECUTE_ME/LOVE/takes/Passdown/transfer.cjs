'use strict'
// The printed cat flakes away. Its jewel holds, then becomes the
// earring of the second figure on a separate moving plane.
const {createCanvas}=require('@napi-rs/canvas')
const {sin,cos,abs,min,max,sqrt,hypot,PI}=Math
const {S,E,gate,mix,fade,grad,glow,dot,path,rand}=require('../Refract/paint.cjs')
const answer=require('./return.cjs')
const shore=require('../Genesis/shore.cjs')
const X=1000,Y=421,W=1920,H=1080,D=1.2
const native=createCanvas(W,H),q=native.getContext('2d')
const ink=createCanvas(W,H),i=ink.getContext('2d')
let dragon,catTimes,dragonTimes,catBits,dragonBits

// The gem is the origin of the rigid character plane. Each knot has
// a screen-space position, scale and incoming / outgoing velocity.
// Change the vertical direction before the horizontal one, so that the
// full vocal phrase (f663–759) follows an arc without parking on the beat.
const arc=[
  // f    dx    dy    zoom   vx     vy     zoom/frame
  [654,    0,    0,  1,      0,     0,      0],
  [669,   57,   60,   .917,  6.08,  4.08,  -.0085],
  [683,  122,  100,   .841,  3.14,  1.20,  -.0026],
  [697,  148,   96,   .846,   .28, -1.55,   .0024],
  [717,  129,   64,   .900, -1.75, -1.40,   .0028],
  [739,   75,   35,   .964, -3.23, -1.17,   .0031],
  [760,    3,   19,  1.022, -2.79,   .12,   .0023],
  [776,  -18,   27,  1.040,   .03,   .50,  -.0002],
  [820,   21,   24,   .991,   .67,  -.12,  -.0009],
  [874,   35,   21,   .9699321047526674, 0, 0, 0]
]
function camera(f){
  if(f<=654)return [0,0,1]
  if(f>=874)return arc.at(-1).slice(1,4)
  const n=arc.findIndex(k=>k[0]>=f)
  const a=arc[n-1],b=arc[n],span=b[0]-a[0],u=(f-a[0])/span,w=1-u
  return [1,2,3].map(k=>a[k]*w*w*(1+2*u)+b[k]*u*u*(1+2*w)
    +span*u*w*(w*a[k+3]-u*b[k+3]))
}
function project(f,x,y){
  const [dx,dy,z]=camera(f)
  return [X+dx+(x-X)*z,Y+dy+(y-Y)*z,z]
}
function mount(g,f){
  const [x,y,z]=project(f,X,Y)
  g.translate(x,y);g.scale(z,z);g.translate(-X,-Y)
}
// Arrival times in shot frames. The cat breaks up along the nap of the fur.
// The portrait, in contrast, spreads out from the shared jewel.
function times(isCat){
  const table=new Float32Array(W*H)
  let k=0
  for(let j=0;j<H;j++){
    const b=j/D-Y,vy=sin(b*.014),sy=sin(b*.039)
    for(let n=0;n<W;n++,k++){
      const a=n/D-X, r=sqrt(a*a+b*b)
      if(r<38){table[k]=isCat?661:660;continue}
      if(isCat){
        // Write the glyph and lift the ink on the same local clock.
        // Travel across the back first, curling around the lid and paw.
        const bow=1.34*sin(.010*b+.002*a)+.40*sin(a*.017+.025*b)
        const sweep=min(658.2,max(642.4,642.1+(600-a)*.010+j/D*.008+bow))
        table[k]=mix(660.1,sweep,S(38,116,r))
      }else{
        const t=(r-38)/max(r,1)
        const drift=a+(-.28*b+45*vy+12*sy)*t
        const h=b*(b<0?1.01:.69)
        const d=sqrt(drift*drift+h*h)*t
        table[k]=660.2+.023*d+1.9*S(305,440,b)-1.45*S(48,204,r)*(1-S(288,441,r))
      }
    }
  }
  return table
}
function grid(data,times,cat){
  const list=[]
  for(let j=cat?-2:0;j<48;j++)for(let m=cat?-2:0;m<116;m++){
    // Bend the printed rows around the cheek and flank, retaining the
    // original nose and lid as high-contrast landmarks.
    const row=5+19*j
    const x=6+14*m+(cat?17*sin(.010*row-.65):0)
    const y=row+(cat?22*sin(x*.008-.9)+9*cos(.012*x-.004*row):0)
    if(x<4||x>=1596||y<5||y>=895)continue
    const dx=x-X,dy=y-Y,r=hypot(dx,dy)
    if(r<53)continue
    const n=Math.floor(x*D),k=Math.floor(y*D)
    let density=0,bright=0,tone=0
    for(let a=-4;a<=4;a+=4)for(let b=-6;b<=6;b+=4){
      const u=((k+b)*W+n+a)*4,alpha=data[u+3]/255
      density+=alpha
      bright=max(bright,alpha*(data[u]+data[u+1])*.5)
      tone+=alpha*(data[u]+data[u+1])*.5
    }
    if(density<2.1)continue
    const id=m+(cat?119:116)*j,sh=rand(id*5+323)
    const v=tone/density
    const code='01001001'
    let ch=code[(m+Math.floor(j/2)+16)%8]
    if(cat&&sh<.43)ch=sh<.12?':':sh<.32?')':'('
    if(!cat&&sh<.22)ch=sh<.12?'/':'>'
    if(bright>154)ch=cat?'_':'+'
    else if(v>101)ch=':'
    const c=bright>141?'#ffe1ae':v>75?'#975588':v>46?'#623c94':sh<.25?'#3c245e':'#1d133c'
    const time=times[k*W+n]
    const angle=cat?.176*cos(x*.008-.9)-.108*sin(.012*x-.004*row):0
    const calm=cat?Math.exp(-(((x-634)/229)**2+((y-256)/101)**2)):0
    const weight=min(1,density/9)*(1-.67*calm)
    list.push({x,y,dx,dy,r,sh,c,id,ch,time,angle,weight,h:bright>141})
  }
  return list
}
// Change the opacity of the carrier only. The edge detail holds the
// sleeping eyelid, whiskers and jaw while the rest resolves into type.
function separate(data,table,f,cat){
  const out=i.createImageData(W,H),dst=out.data
  const free=cat?S(651,655,f):0

  for(let n=0,k=0;n<table.length;n++,k+=4){
    if(!data[k+3])continue
    const t=table[n]
    const v=cat?t-f:f-t
    if(v<=-1.8)continue
    const keep=cat&&t===661
    const edge=cat&&data[k+1]>105
    const paper=cat&&!keep&&!edge?1-S(.0,2.4,v):0
    const a=cat?(keep?S(-1.6,1.6,v):S(-.75,1.15,v)*(1-.26*paper)):
      S(-1.4,1.55,v)
    if(a<.001)continue
    const rim=cat?0:max(0,1-abs(v-.07)/.96)*.88
    const shade=.61+min(1,data[k+1]/100)*.28
    dst[k]=mix(mix(data[k],221*shade,paper),255,rim)
    dst[k+1]=mix(mix(data[k+1],204*shade,paper),168,rim)
    dst[k+2]=mix(mix(data[k+2],246*shade,paper),84,rim)
    // Leave the red jewel, but release the dark fur under the loop
    // with a soft edge so it doesn't turn into a black round badge.
    let coverage=a
    if(cat&&free&&t>648){
      const dx=n%W/D-X,dy=Math.floor(n/W)/D-Y,r2=dx*dx+dy*dy
      if(r2<14500){
        const jewel=S(70,175,data[k]-data[k+2])*(1-S(1550,2550,r2))
        const fur=1-S(75,2950,r2)
        coverage*=1-free*(1-S(5500,14500,r2))*(1-max(jewel,fur*.81))
      }
    }
    dst[k+3]=data[k+3]*coverage
  }
  i.putImageData(out,0,0)
}
// A short local drift after release. The print stays registered to the
// plate while attached, then lifts away in the coordinates of the page.
function loosen(b){
  const jitter=n=>rand(143.87*b.id+7.21*n+12.8)
  const wind=sin(b.x*.017+b.y*.014)+.54*cos(b.x*.022-b.y*.041)
  const [x,y,z]=project(b.time,b.x,b.y)
  return {...b,life:4.1+1.65*jitter(2),x0:x,y0:y,z,
    vx:wind*.85+2.45*(jitter(3)-.5)-1.5,
    vy:1.75*jitter(5)+.51*wind,
    gravity:.24+.25*jitter(4),turn:(jitter(8)-.5)*.13,
    accent:jitter(6)>.80}
}
function shed(g,list,f){
  g.save()
  g.font='bold 22px Consolas';g.textAlign='center';g.textBaseline='middle'
  for(const b of list){
    const age=f-b.time
    if(age<=-2.25||age>=b.life)continue
    const a=max(0,age)
    const [x,y,z]=age<0?project(f,b.x,b.y):[b.x0,b.y0,b.z]
    const light=S(-2.25,-.1,age)*(1-S(.45,b.life,age))
    const alpha=b.weight*light*(1-S(610,723,y))*S(53,104,b.r)
    if(alpha<.014)continue
    const drift=a*S(0,2.6,a)
    g.save()
    g.translate(x+drift*b.vx,y+drift*b.vy+b.gravity*a*a)
    g.rotate(b.angle+drift*b.turn)
    g.scale(z,z)
    g.globalAlpha=alpha
    g.fillStyle=b.accent&&age>.7?'#be632c':b.h&&age>1?'#714383':b.c
    g.fillText(b.ch,0,0)
    g.restore()
  }
  g.restore()
}
function form(g,list,f){
  g.save()
  g.font='bold 22px Consolas';g.textAlign='center';g.textBaseline='middle'
  for(const b of list){
    const t=f-b.time
    const alpha=gate(-6.4,-3,.45,1.4,t)*S(659,663,f)
    if(alpha<.01)continue
    const flight=S(0,9,-t),curl=-.14*flight,k=1-.13*flight
    const x=X+(b.dx*cos(curl)-b.dy*sin(curl))*k
    const y=Y+(b.dx*sin(curl)+b.dy*cos(curl))*k
    const clear=1-S(702,826,b.y)*(1-S(665,669,f))
    g.globalAlpha=alpha*b.weight*.84*clear
    g.fillStyle=b.sh<=.5&&t<-.13?(b.sh<.36?'#b45522':'#d98130'):b.c
    g.fillText(b.ch,x,y)
  }
  g.restore()
}
// The long whisker and two companion arcs leave the last ink behind.
function filament(g,f){
  const a=gate(648,653,665,676,f)
  if(!a)return
  const h=E(650,663,f),out=E(661,677,f)
  for(let j=-1;j<=1;j++){
    const span=(705-225*out)*(1-.74*h+.66*out)
    const p=[]
    for(let n=0;n<=48;n++){
      const u=n/48
      const x=X-span*u
      const bend=sin(u*PI)
      const y=Y+(88+44*out)*u-207*bend*(1-h)+j*(16+21*h)*bend+
        sin(PI*(.5*h+.5))*80*bend-43*out*bend
      p.push([x,y])
    }
    fade(g,a*(j?.47:.83),()=>{
      const paint=grad(g,X,Y,...p[48],'#ffcc75','#c46629','#8653a9','#a77cb000')
      path(g,p,paint,j?1.4:2.4)
    })
  }
}
function catPlate(f,e){
  q.setTransform(D,0,0,D,0,0)
  q.clearRect(0,0,1600,900)
  q.lineCap=q.lineJoin='round'
  shore(q,f,e)
  return q.getImageData(0,0,W,H).data
}
function cat(g,f,e){
  if(!catBits){
    catTimes=times(true)
    const ref=catPlate(646,require('../Genesis/atlas.cjs').environment(646))
    catBits=grid(ref,catTimes,true).map(loosen)
  }
  if(f<=663){
    separate(catPlate(f,e),catTimes,f,true)
    g.save()
    mount(g,f)
    g.drawImage(ink,0,0,1600,900)
    g.restore()
  }
  shed(g,catBits,f)
  answer(g,f,e)
}
function reveal(g,f,portrait){
  if(f<647)return
  g.save();mount(g,f)
  filament(g,f)
  if(f>=658&&f<683){
    if(!dragon){
      dragon=portrait.getContext('2d').getImageData(0,0,W,H).data
      dragonTimes=times(false)
      dragonBits=grid(dragon,dragonTimes,false)
    }
    form(g,dragonBits,f)
    separate(dragon,dragonTimes,f,false)
    g.drawImage(ink,0,0,1600,900)
  }else if(f>=683){
    g.imageSmoothingQuality='high'
    g.drawImage(portrait,0,0,1600,900)
  }
  const charge=gate(651,657,663,674,f)
  glow(g,X,Y,155,131,'#ff7931',.33*charge)
  glow(g,X,Y,78,75,'#f1420e',.41*charge)
  glow(g,X,Y,131,4,'#ffd59b',.73*charge)
  glow(g,X,Y,18,19,'#fff3b7',.74*charge)
  g.restore()
}
module.exports={cat,reveal,project}
