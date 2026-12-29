'use strict'
// The purr ends in a low bit. Its answer gathers the printed cat into the
// pendant. Both silhouettes pass through that one shared point.
const {createCanvas}=require('@napi-rs/canvas')
const {sin,cos,abs,min,max,sqrt,hypot,PI}=Math
const {S,E,gate,mix,fade,grad,glow,dot,path,rand}=require('../Refract/paint.cjs')
const answer=require('./return.cjs')
const shore=require('../Genesis/shore.cjs')
const X=1000,Y=421,W=1920,H=1080,D=1.2
const native=createCanvas(W,H),q=native.getContext('2d')
const ink=createCanvas(W,H),i=ink.getContext('2d')
let dragon,catTimes,dragonTimes,catBits,dragonBits

// A short retreat to take in her whole profile, a forward glide as she
// lifts the world, then a small sideways release to leave room for I.
function project(f,x,y){
  const relay=E(654,676,f)*(1-E(674,726,f))
  const leave=E(757,874,f)
  const z=1/(1+.105*relay+.031*leave)
  const dx=69*relay+35*leave,dy=58*relay+21*leave
  return [X+dx+(x-X)*z,Y+dy+(y-Y)*z,z]
}
function mount(g,f){
  const [x,y,z]=project(f,X,Y)
  g.translate(x,y);g.scale(z,z);g.translate(-X,-Y)
}
// Arrival times in shot frames. The eye, nose and near paw retreat before
// the new face appears. Shoulder and hair spread on different curved fronts.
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
      table[k]=isCat?660-min(5.75,.0095*d):660.4+.023*d+1.9*S(305,440,b)
    }
  }
  return table
}
function grid(data,times,cat){
  const list=[]
  for(let j=0;j<48;j++)for(let m=0;m<116;m++){
    const x=6+14*m,y=5+19*j
    if(x>=1600||y>=900)continue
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
    const id=m+116*j,sh=rand(id*5+323)
    const v=tone/density
    const code='01001001'
    let ch=code[(m+Math.floor(j/2))%8]
    if(cat&&sh<.43)ch=sh<.12?':':sh<.32?')':'('
    if(!cat&&sh<.22)ch=sh<.12?'/':'>'
    if(bright>154)ch=cat?'_':'+'
    else if(v>101)ch=':'
    const c=bright>141?'#ffe1ae':v>75?'#975588':v>46?'#623c94':sh<.25?'#3c245e':'#1d133c'
    const time=times[k*W+n]
    list.push({x,y,dx,dy,r,sh,c,id,ch,time,weight:min(1,density/9),h:bright>141})
  }
  return list
}
// Change the opacity of the carrier only. The edge detail holds the
// sleeping eyelid, whiskers and jaw while the rest resolves into type.
function separate(data,table,f,cat){
  const out=i.createImageData(W,H),dst=out.data
  for(let n=0,k=0;n<table.length;n++,k+=4){
    if(!data[k+3])continue
    const t=table[n]
    const v=cat?t-f:f-t
    if(v<=-1.8)continue
    const keep=cat&&t===661
    const edge=cat&&data[k+1]>105
    const paper=cat&&!keep&&!edge?1-S(4.2,10.7,v):0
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
function setType(g,list,f,cat){
  g.save()
  g.font='bold 22px Consolas';g.textAlign='center';g.textBaseline='middle'
  for(const b of list){
    const t=f-b.time
    const phase=cat?t:-t
    if(phase< -11||phase>10)continue
    const flight=cat?S(0,665-b.time,t):S(0,9,-t)
    const alpha=cat?gate(-10.3,-5,.5,6.8,t)*(1-S(657,662,f)):
      gate(-6.4,-3,.45,1.4,t)*S(660,664,f)
    if(alpha<.01)continue
    const converge=cat?S(-.75,662.5-b.time+.9*b.sh,t):0
    const curl=cat?converge*(1-converge)*(.67+.16*b.sh):-.14*flight
    const k=cat?1-.93*converge:1-.13*flight
    const x=X+(b.dx*cos(curl)-b.dy*sin(curl))*k
    const y=Y+(b.dx*sin(curl)+b.dy*cos(curl))*k*(1-.93*converge)+sin(2*PI*converge)*b.dx*.085
    const strength=cat?S(-1.5,1.6,t):1-S(-.4,.55,t)
    const pick=cat?strength:b.sh>.5?.1:strength
    const clear=!cat?1-S(702,826,b.y)*(1-S(665,669,f)):1
    g.globalAlpha=alpha*b.weight*(cat?1-.68*converge:.84*clear)
    g.fillStyle=pick>.64?(b.sh<.55?'#b45522':'#d98130'):b.c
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
function cat(g,f,e){
  if(f<644){shore(g,f,e);answer(g,f,e);return}
  g.save();mount(g,f)
  if(f<=663){
    q.setTransform(D,0,0,D,0,0)
    q.clearRect(0,0,1600,900)
    q.lineCap=q.lineJoin='round'
    shore(q,f,e)
    const data=q.getImageData(0,0,W,H).data
    if(!catTimes)catTimes=times(true)
    if(!catBits)catBits=grid(data,catTimes,true)
    separate(data,catTimes,f,true)
    g.drawImage(ink,0,0,1600,900)
    setType(g,catBits,f,true)
  }
  answer(g,f,e)
  g.restore()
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
    setType(g,dragonBits,f,false)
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
