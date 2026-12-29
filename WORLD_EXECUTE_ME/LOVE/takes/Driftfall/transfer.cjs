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
      const t=(r-38)/max(r,1)
      const drift=isCat? a+(.14*b+39*vy+10*sy)*t:a+(-.28*b+45*vy+12*sy)*t
      const h=isCat?b*1.14:b*(b<0?1.01:.69)
      const d=sqrt(drift*drift+h*h)*t
      if(isCat){
        const wave=1.37*sin(.019*a+.022*b)+.79*cos(.037*a-.016*b)
                    +.48*sin(.047*a-.051*b)
        const last=3.7*(1-S(40,125,r))
        table[k]=655.4 + .78*wave - 1.7*S(376,652,d) - 1.3*(1-S(12,127,j/D)) + last
      }else{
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
    let ch=code[(m+Math.floor(j/2))%8]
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
  const onset=S(643,650,f)
  for(let n=0,k=0;n<table.length;n++,k+=4){
    if(!data[k+3])continue
    const t=table[n]
    const v=cat?t-f:f-t
    if(v<=-1.8)continue
    const keep=cat&&t===661
    const edge=cat&&data[k+1]>105
    const paper=cat&&!keep&&!edge?onset*(1-S(4.1,11.3,v)):0
    const a=cat?(keep?S(-1.6,1.6,v):S(-1.65,1.8,v)*(1-.08*paper)):
      S(-1.4,1.55,v)
    if(a<.001)continue
    const rim=cat?0:max(0,1-abs(v-.07)/.96)*.88
    const shade=.61+min(1,data[k+1]/100)*.28
    dst[k]=mix(mix(data[k],221*shade,paper),255,rim)
    dst[k+1]=mix(mix(data[k+1],204*shade,paper),168,rim)
    dst[k+2]=mix(mix(data[k+2],246*shade,paper),84,rim)
    dst[k+3]=data[k+3]*a
  }
  i.putImageData(out,0,0)
}
// A few islands of print loosen at once. The row and column are a seed,
// never a destination. A detached letter remains in the coordinates of
// the instrument, independent of the dolly on the emerging portrait.
function loosen(b){
  const jitter=n=>rand(143.87*b.id+7.21*n+12.8)
  const {x,y}=b
  const wind=sin(x*.017+y*.014)+.54*cos(x*.022-y*.041)
  const falling=jitter(1)
  const outer=S(140,370,b.r)
  const light=falling>.945 && b.r>210
  const flutter=light||falling>.805
  const start=b.time-1.3+3.9*(jitter(0)-.50)+(light?-1.1:0)
  const life=light?26+8*jitter(2):flutter?11+9*jitter(2):4.2+3.5*jitter(2)
  Object.assign(b,{
    start,life,light,flutter,
    vx:wind*2.4+9*(jitter(3)-.5)+(x<900?-3.15:1.55),
    vy:(light?-2:-.8)+jitter(5)*6.2+wind*1.75,
    g:(flutter?.39:.7)+jitter(4)*(flutter?.48:1.05),
    turn:(jitter(8)-.5)*.40,phase:jitter(9)*2*PI,
    accent:jitter(6)>.74,
    clarity: .37+.63*outer
  })
  return b
}
function shed(g,list,f){
  g.save()
  g.font='bold 22px Consolas';g.textAlign='center';g.textBaseline='middle'
  for(const b of list){
    if(f<b.time-10.3||f>=b.start+b.life)continue
    const a=max(0,f-b.start),t=a/b.life
    const roll=S(0,4,a),detach=S(0,2.8,a)
    const flutter=sin(b.phase+a*.24)-sin(b.phase)
    const x=b.x+b.vx*a*(.72+.28*roll)+(b.flutter?14:4.7)*flutter*roll
    const y=b.y+b.vy*a*detach+.5*b.g*a*a+roll*4*flutter
    if(y>723||x<0||x>1600)continue
    const late=S(655,664,f)
    const base=S(643,650,f)*S(b.time-10.3,b.time-5.3,f)*b.weight
    const fadeSky=1-S(610,723,y)
    const gap=1-late*(1-S(85,232,hypot(x-1020,y-452)))
    const alpha=base*fadeSky*gap*(1-S(b.light?.49:b.flutter?.18:.03,1,t))
      *(1-late*(1-b.clarity))*(1-S(676,688,f))
    if(alpha<.014)continue
    const size=1+roll*(b.light?.48:b.flutter?.01:-.31)*sin(PI*t)-.22*t*t
    g.save()
    g.translate(x,y)
    g.rotate(b.angle+roll*(a*b.turn+.37*flutter))
    g.scale(size*(1-.33*roll*abs(sin(a*.28+b.phase))),size)
    g.globalAlpha=alpha
    g.fillStyle=a>.7&&b.accent?'#c76022':b.h&&a>2?'#714383':b.c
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
  if(f<644){shore(g,f,e);answer(g,f,e);return}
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
