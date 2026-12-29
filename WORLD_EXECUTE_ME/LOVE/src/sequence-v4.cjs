// LINE / 44.611692 seconds into the local recording. 60 fps. No envelope
// multipliers. Every camera move has an independent start and destination.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dragon=require('./dragon.cjs')
const {PI,cos,sin,abs,pow}=Math
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const col=[W,L,V,K]
const clamp=x=>Math.min(1,Math.max(0,x)), mix=(x,y,t)=>x+(y-x)*t
function ease(a,b,f){const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
function fast(a,b,f){return 1-(1-clamp((f-a)/(b-a)))**3}
function fill(g,c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
function line(g,x1,y1,x2,y2,c,w=4){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function circle(g,x,y,r,c){
  g.beginPath();g.arc(x,y,Math.max(0,r),0,2*PI)
  if(c){g.fillStyle=c;g.fill()}
}
function port(g,x,y,r,c,bg){
  circle(g,x,y,r,c);circle(g,x,y,r*.63,bg)
}
function cubic(a,b,c,d,t){return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t*t*t*d}

// The four letters share an optical axis and weight. Each pair has the
// same outer bounds, so a repeated voice phrase recalls the first shot.
const glyph={
 A:'M-189 174 L-48 -174 H48 L189 174 H91 L70 116 H-70 L-91 174 Z M-44 42 H44 L0 -86 Z',
 B:'M-145 -174 H19 C94 -174 139 -141 139 -84 Q139 -24 88 -9 C133 2 158 31 158 77 C158 140 110 174 29 174 H-145 Z M-54 -102 V-37 H10 C60 -37 60 -102 10 -102 Z M-54 30 V102 H21 C79 102 79 30 21 30 Z',
 C:'M162 -88 C132 -149 78 -181 5 -181 C-107 -181 -178 -104 -178 0 C-178 105 -105 181 5 181 C77 181 132 151 164 88 L84 45 C66 80 42 98 6 98 C-49 98 -85 57 -85 0 C-85 -58 -48 -98 6 -98 Q59 -98 82 -45 Z',
 D:'M-152 -174 H-13 C106 -174 174 -107 174 0 C174 107 105 174 -13 174 H-152 Z M-59 -94 V94 H-13 C48 94 80 59 80 0 C80 -59 46 -94 -13 -94 Z'
}
for(let s in glyph)glyph[s]=new Path2D(glyph[s])
function letter(g,name,x,y,c,offset,dir=1){
 if(offset>=1||offset<=-1)return
 g.save();g.beginPath();g.rect(x-198,y-184,396,368);g.clip()
 g.translate(x,y+dir*offset*372);g.fillStyle=c;g.fill(glyph[name],'evenodd');g.restore()
}
function word(g,f,time){
 const arrive=time?554:111,second=time?609:166
 const shift=ease(second-8,second+3,f)
 const exit=time?ease(643,668,f):0
 const y=306
 const already=1-ease(arrive-11,arrive+3,f)
 const c1=time?K:W,c2=time?V:L
 const left=615,right=986
 letter(g,'A',left,y,c1,already-shift)
 letter(g,time?'B':'D',left,y,c1,1-shift-exit)
 if(time){
   const up=shift
   letter(g,'D',right,y,c2,1-ease(arrive+1,arrive+15,f)-up)
   letter(g,'C',right,y,c2,1-up-exit)
 }else letter(g,'C',right,y,c2,1-ease(arrive+1,arrive+15,f))
}

// The switch is anchored to the wire, even as the camera tracks the pulse.
function current(g,f){
  fill(g,K)
  const pan=ease(32,106,f)
  const x=1645*pan,y=686
  const on=ease(-2,17,f)
  const leverAngle=.52*(1-on)
  const origin=555, target=331
  const end=331-1176*ease(17,109,f)
  const p=x+end
  if(f<92){
    g.save();g.translate(x,y-530)
    line(g,-2020,530,target,530,W,5)
    line(g,origin,530,1210,530,W,5)
    line(g,origin,530,origin-224*cos(leverAngle),530-224*sin(leverAngle),R,13)
    port(g,origin,530,19,W,K);port(g,target,530,19,W,K)
    if(f>15){
      line(g,end,530,target,530,R,6)
      circle(g,end,530,18,R)
    }
    g.translate(1160,425-(y-530));g.scale(1.36,1.36);g.translate(-920,-428)
    dragon(g,f/88,col,ctx=>{
      line(ctx,921,523,921,534,K,4)
      port(ctx,921,552,20,K,W)
    })
    g.restore()
  }
  if(f>=92){
    // A constant non-zero level replaces the sinusoid at its crest.
    const rise=ease(96,115,f),flatten=ease(155,169,f)
    const amp=103*rise
    const phase=(f-166)*.052
    const wave=x=>y-amp*mix(cos((x-800)*PI/325-phase),1,flatten)
    const width=6+rise
    const base=(1-ease(196,211,f))*rise
    if(base>0){
      g.save();g.globalAlpha=.43*base;g.setLineDash([9,12]);line(g,0,y,1600,y,L,2.4);g.restore()
    }
    g.beginPath()
    for(let i=-4;i<=1604;i+=2){const yy=wave(i);i===-4?g.moveTo(i,yy):g.lineTo(i,yy)}
    g.strokeStyle=W;g.lineWidth=width;g.stroke()
    if(f<103){
      g.save();g.globalAlpha=1-ease(91,103,f)
      g.beginPath();g.moveTo(p,wave(p))
      for(let x=p+2;x<1605;x+=2)g.lineTo(x,wave(x))
      g.strokeStyle=R;g.stroke();g.restore()
    }
    const dotX=mix(p,800,ease(92,109,f))
    circle(g,dotX,wave(dotX),19,R)
    word(g,f,false)
  }
  if(f>197){
    // The DC line becomes the only visible slit. It closes on the verb.
    const q=ease(197,222,f),u=ease(210,227,f)
    const y0=mix(583,450,u)
    g.fillStyle=K
    const top=mix(-5,y0,q),bottom=mix(905,y0,q)
    g.fillRect(0,-1,1600,top+2);g.fillRect(0,bottom-1,1600,905-bottom)
    if(u>0){
      g.fillRect(0,570,1600,40)
      line(g,0,y0,1600,y0,W,6*(1-u)+.01)
      circle(g,800,y0,19*(1-u),R)
    }
  }
}

// The portrait and its one registration point turn as a single medallion.
// Its axis remains still. Two half-turns are the only rotations of the shot.
function lens(g,f,cx,cy,r){
  const theta=PI*(ease(311,352,f)+ease(366,407,f))
  g.save();g.translate(cx,cy);g.rotate(theta)
  circle(g,0,0,r,K)
  g.save()
  g.clip()
  const z=r/385
  g.scale(z,z);g.translate(-884,-405)
  dragon(g,2+f/93,col)
  g.restore()
  if(f<428)circle(g,r+27,0,19,R)
  g.restore()
}
function clock(g,f){
 fill(g,W)
 const travel=ease(428,539,f)
 const cx=800-1450*travel
 const y=450+(686-450)*travel
 const radius=352+20*ease(227,310,f)
 const red=mix(1199,800,ease(428,539,f))
 if(f<485){
   line(g,0,y,1600,y,K,4)
   lens(g,f,cx,y,radius)
   if(f>=428)circle(g,red,y,19,R)
   if(f<270){
     // Open the exact slit into a new exposure.
     const a=ease(232,270,f)*455
     g.fillStyle=K;g.fillRect(0,0,1600,450-a);g.fillRect(0,450+a,1600,450-a)
   }
   return
 }
 const toDate=ease(486,542,f)
 const swap=ease(568,642,f)
 const unlock=ease(640,686,f)
 const step=184
 const marker=red-1.5*step*unlock
 const axisY=y-236*unlock
 const middle=mix(800-1.5*step,800+1.5*step,swap)-1.5*step*unlock+935*(1-toDate)
 const mirror=middle+1.5*step
 line(g,0,axisY,1600,axisY,K,4.5)
 if(cx+radius>-5)lens(g,f,cx,y,radius)
 if(f>=485){
   const scale=toDate*(1-unlock)
   g.save()
   g.font='bold 32px Consolas';g.textAlign='center';g.textBaseline='middle'
   for(let i=-10;i<=10;i++){
     let x=middle+(i+.5)*step
     if(x< -70||x>1670)continue
     const year=i<0?-i:i+1
     const active=clamp(1-abs(x-marker)/step)
     g.globalAlpha=scale
     line(g,x,axisY,x,axisY+24*scale,K,3.3)
     g.fillStyle=active>.65?R:K
     g.fillText(String(year),x,axisY+63*scale)
   }
   // No year zero: the single divider is between year 1 BC and 1 AD.
   if(scale>0){
     g.globalAlpha=scale
     line(g,middle,axisY-40*scale,middle,axisY+41*scale,V,5)
     g.fillStyle=V;g.font='bold 25px Consolas'
     g.fillText('BC',middle-36,axisY-28)
     g.fillText('AD',middle+36,axisY-28)
   }
   g.restore()
 }
 if(f>=560)circle(g,mirror,axisY,19,K)
 circle(g,marker,axisY,19,R)
 if(f>=538)word(g,f,true)
}

// Follow the two ends of the timeline as they draw one shared figure.
// The same silhouette is mounted on the ear chain in the pullback.
function half(t){
  let a,b,c,d
  if(t<=.5){
    a=[0,-101];b=[117,-310];c=[350,-152];d=[225,38]
    t*=2
  }else{
    a=[225,38];b=[164,132];c=[55,179];d=[0,240]
    t=2*t-1
  }
  return [cubic(a[0],b[0],c[0],d[0],t),cubic(a[1],b[1],c[1],d[1],t)]
}
const route=Array.from({length:241},(_,i)=>half(i/240))
function heart(g,side,t,col,area=false,width=9){
  const n=Math.floor(t*240)
  g.beginPath();g.moveTo(0,-101)
  for(let i=1;i<=n;i++)g.lineTo(side*route[i][0],route[i][1])
  const [x,y]=half(t)
  g.lineTo(x*side,y)
  if(area){g.closePath();g.fillStyle=col;g.fill()}
  else{g.strokeStyle=col;g.lineWidth=width;g.stroke()}
  return [side*x,y]
}
function jewel(g){
 g.beginPath();g.moveTo(0,-101)
 for(let i=1;i<=240;i++)g.lineTo(-route[i][0],route[i][1])
 for(let i=239;i>=0;i--)g.lineTo(route[i][0],route[i][1])
 g.closePath();g.fillStyle=R;g.fill()
}
function join(g,f){
 fill(g,W)
 const t=ease(686,704,f)
 const spread=t
 const curve=ease(704,735,f)
 const solid=ease(734,748,f)
 const merge=ease(739,757,f)
 g.save();g.translate(800,450)
 if(t<1)line(g,-276*(1-t),-101*t,276*(1-t),-101*t,K,4.5)
 for(let s of [-1,1]){
   const color=s===-1?R:K
   const x=276*s*(1-spread),y=-101*t
   const end=(1-spread)*800*s
   if(t<1)line(g,end,0,x,y,K,4.5)
   const pos=curve>0?heart(g,s,curve,color,false,9*(1-solid)+.001):[x,y]
   circle(g,...pos,19*(1-solid),color)
   if(solid){
     g.save();g.beginPath();g.rect(-400,240-454*solid,800,460);g.clip()
     heart(g,s,1,color,true);g.restore()
   }
 }
 if(merge){
    g.save();g.beginPath();g.rect(-330,-300,660*merge,610);g.clip()
    jewel(g);g.restore()
 }
 g.restore()
}
function home(g,f){
  fill(g,K)
  const near=ease(758,796,f),far=ease(813,863,f)
  const scale=9.1*pow(3.8/9.1,near)*pow(1.36/3.8,far)
  const sx=mix(800,1148,far),sy=450+59*near+111*far
  // Same pendulum transform as the reference drawing. Use its actual
  // attachment point as a moving camera pivot on the first pullback.
  const beat=8+(f-758)/86
  const angle=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
  const ax=920+cos(angle)-154*sin(angle),ay=398+sin(angle)+154*cos(angle)
  g.save()
  g.translate(sx,sy);g.scale(scale,scale);g.translate(-mix(ax,921,far),-mix(ay,552,far))
  dragon(g,beat,col,ctx=>{
    line(ctx,921,523,921,544,K,4)
    ctx.save();ctx.translate(921,552);ctx.scale(1/9.1,1/9.1)
    // A continuous dark rim gives the pendant a legible edge against hair.
    jewel(ctx);ctx.strokeStyle=K;ctx.lineWidth=30;ctx.stroke();jewel(ctx)
    ctx.restore()
  })
  g.restore()
  // Match cut out of the paper field, holding the pendant in exactly the
  // same screen position. The emerging chain reveals what the heart is.
  if(f<778){
    const q=ease(758,778,f)
    g.save();g.translate(sx,sy)
    g.beginPath();g.rect(-2500,-2500,5000,5000)
    g.arc(0,0,1120*q,0,2*PI);g.fillStyle=W;g.fill('evenodd')
    g.rotate(angle);g.scale(scale/9.1,scale/9.1);jewel(g)
    g.restore()
  }
}
module.exports=function sequence(width=1920){
 const surface=createCanvas(width,width*9/16),g=surface.getContext('2d')
 return f=>{
    g.setTransform(width/1600,0,0,width/1600,0,0)
    g.save();g.lineJoin='round';g.lineCap='butt'
    if(f<228)current(g,f)
    else if(f<686)clock(g,f)
    else if(f<758)join(g,f)
    else home(g,f)
    g.restore()
    return surface
 }
}
