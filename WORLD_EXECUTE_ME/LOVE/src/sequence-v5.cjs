// V5 middle reel. Frame numbers use the same vocal landmarks as V4.
const {cue}=require('./space5.cjs')
const coil=require('./current5.cjs'),vision=require('./vision5.cjs'),years=require('./years5.cjs')
const dragon=require('./dragon.cjs')
const {PI,cos,sin,abs,pow}=Math
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const col=[W,L,V,K]
const clamp=x=>Math.min(1,Math.max(0,x)), mix=(x,y,t)=>x+(y-x)*t
function ease(a,b,f){const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}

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

// The switch is anchored to the wire, even as the camera tracks the pulse.
function current(g,f){
  fill(g,K)
  const pan=cue(28,56,f,.28,.36)
  const x=1679*pan,y=686-152*pan
  const on=ease(-2,17,f)
  const leverAngle=.52*(1-on)
  const origin=555, target=331
  const end=331-1176*ease(17,56,f)
  
  {
    g.save();g.translate(x,y-530)
    line(g,-2020,530,target,530,W,5)
    line(g,origin,530,1210,530,W,5)
    line(g,origin,530,origin-224*cos(leverAngle),530-224*sin(leverAngle),R,13)
    port(g,origin,530,19,W,K);port(g,target,530,19,W,K)
    if(f>15){
      line(g,end,530,target,530,R,6+14*pan)
      circle(g,end,530,18+38*cue(43,56,f),R)
    }
    g.translate(1160,425-(y-530));g.scale(1.36,1.36);g.translate(-920,-428)
    dragon(g,f/88,col,ctx=>{
      line(ctx,921,523,921,534,K,4)
      port(ctx,921,552,20,K,W)
    })
    g.restore()
  }
}

// Inset facets only become visible on the close shot, across the match cut.
function facets(g,f){
 const strength=cue(747,758,f)*(1-cue(792,836,f))
 if(strength<=0)return
 g.save()
 g.globalAlpha=strength
 const at=[0,9],corners=[0,.063,.14,.205,.28,.37,.50,.64,.81,1]
 const color=['#FF9263','#FF6940','#FFAF7A','#FF8B58','#EE4622','#FF632E','#D72825','#E43522','#FF612D']
 for(let s of [-1,1]){
   for(let i=0;i<9;i++){
     const a=half(corners[i]),b=half(corners[i+1])
     g.beginPath();g.moveTo(0,9);g.lineTo(s*a[0]*.985,9+(a[1]-9)*.985);g.lineTo(s*b[0]*.985,9+(b[1]-9)*.985)
     g.fillStyle=color[s===1?(i+6)%9:i];g.closePath();g.fill()
   }
 }
 g.beginPath();g.moveTo(0,-66);g.lineTo(161,-78);g.lineTo(143,30)
 g.lineTo(0,159);g.lineTo(-143,30);g.lineTo(-161,-78);g.closePath()
 const q=g.createLinearGradient(0,-82,0,159);q.addColorStop(0,'#FA4614');q.addColorStop(1,'#FF7945')
 g.fillStyle=q;g.fill();g.clip()
 const pass=(f-757)*17-400
 g.fillStyle='#FFFFFA60';g.transform(1,0,-.52,1,pass,0);g.fillRect(-49,-250,45,500);g.fillRect(3,-250,11,500)
 g.restore()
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
    jewel(g);facets(g,f);g.restore()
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
    jewel(ctx);ctx.strokeStyle=K;ctx.lineWidth=30;ctx.stroke();jewel(ctx);facets(ctx,f)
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
    g.rotate(angle);g.scale(scale/9.1,scale/9.1);jewel(g);facets(g,f)
    g.restore()
  }
}

module.exports=function scene(g,f){
  if(f<56)current(g,f)
  else if(f<228)coil(g,f)
  else if(f<=428)vision(g,f)
  else if(f<686)years(g,f)
  else if(f<758)join(g,f)
  else home(g,f)
}
