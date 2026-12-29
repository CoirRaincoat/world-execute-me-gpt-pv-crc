'use strict'
// The contact from the switch turns a sentence drum. A travelling cutter lifts
// the types in order, but the fourth one turns face down on a separate spindle.
// Its socket never reaches the four rotary lookups. Each lookup carries the
// same vocabulary matrix. A matching address releases one strip of eight cells.
const { nova } = require('../../src/nebula10.cjs')
const { vocab, tokens, target, corpus, steps } = require('./trace.json')
const bank = steps[0].E, embedding = steps[0].embedding
const words = [...tokens, target], ids = words.map(w => vocab.indexOf(w))
const { sin, cos, exp, abs, max, min, PI } = Math, TAU = 2 * PI
const paper='#FAF7EF', ink='#171321', black='#100F1B', plum='#392B65', violet='#7955E3',
      warm='#FF5429', lilac='#B9A5FF', pearl='#FFFDF6', blue='#6450C2'
const clamp=x=>min(1,max(x,0)), lerp=(a,b,t)=>a+t*(b-a)
function E(a,b,f) {
  const t=clamp((f-a)/(b-a))
  return t*t*(3-2*t)
}
const tint=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(k))).toString(16).padStart(2,'0')).join('')
const xy=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const ring=(r,a=0,b=TAU,n=50)=>xy(n,t=>[r*cos(lerp(a,b,t)),r*sin(lerp(a,b,t))])
const bevel=(w,h,b=5,x=0,y=0)=>[
  [x-w/2+b,y-h/2],[x+w/2-b,y-h/2],[x+w/2,y-h/2+b],[x+w/2,y+h/2-b],
  [x+w/2-b,y+h/2],[x-w/2+b,y+h/2],[x-w/2,y+h/2-b],[x-w/2,y-h/2+b]
]
const idx=i=>('0'+i).slice(-2)
const offset=(plane,dx,dy,dz=0)=>(x,y,z=0)=>plane(x+dx,y+dy,z+dz)
const strip=(p,arr,z=0)=>arr.map(v=>p(v[0],v[1],z))
const spinX=(p,x,y,z,a)=>{
  const s=sin(a),c=cos(a)
  return (u,v,w=0)=>p(x+u,y+v*c-w*s,z+v*s+w*c)
}
const spinY=(p,x,y,z,a)=>{
  const s=sin(a),c=cos(a)
  return (u,v,w=0)=>p(x+u*c+w*s,y+v,z-u*s+w*c)
}
const spinZ=(p,a)=>{
  const s=sin(a),c=cos(a)
  return (u,v,w=0)=>p(u*c-v*s,u*s+v*c,w)
}
// Lens path. The optical centre follows the physical cut, then swings around
// the right end to get below the first three types as they meet the lookups.
// frame, target xyz, yaw, inclination, roll, magnification.
const path = [
 [210,    0,  65,  30, -.55, .30,-.54,.35],
 [222, -150,  35,  -6, -.40, .24,-.31,.96],
 [232,  -60,  18,  30, -.22, .16,-.16,1.31],
 [245, -218,   0,  57, -.43, .31,-.16,1.59],
 [257, -248, -11,  91, -.34, .33,-.08,1.96],
 [269, -156,   5,  90, -.12, .27, .04,1.84],
 [283,   20,  15,  93,  .20, .14, .16,1.68],
 [294,   36,   4,  90,  .29, .28, .14,1.39],
 [305,  -38,   0,  54,  .11, .38, .00,1.10],
 [315,  150,  -5,  75,  .00, .26,-.18,1.39],
 [325,  366,  -8, 105, -.32, .07,-.24,2.12],
 [336,  422, -42, 148, -.41,-.16,-.16,2.28],
 [347,  244, -63,  99, -.32,-.22,-.03,1.14],
 [356,   24, -96,  22,  .10,-.04, .08,1.03],
 [371, -189,-158, -52,  .49, .34, .18,1.41],
 [381, -244,-211, -90,  .58, .42, .18,1.82],
 [393,  -16,-139, -88,  .43, .36, .08,1.67],
 [405,  221,-137, -91,  .16, .24,-.16,1.69],
 [417,  345, -42, -60, -.31, .12,-.26,1.83],
 [428,  201,  36, -35, -.48, .06,-.18,1.37],
 [442,   15,   0,   0, -.18, .18,-.06,.93],
 [461,    0,   0,   0,  .00, .00, .00,1.00],
 [478,    0,   0,   0,  .06,-.09, .03,1.24]
]
function lens(f) {
  let i=0
  while(i<path.length-2 && path[i+1][0]<f) ++i
  const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)]
  const k=c[0]-b[0], t=clamp((f-b[0])/k)
  const [x,y,z,yaw,tilt,roll,zoom]=b.map((v,j)=>{
    const h=k*(c[j]-a[j])/(c[0]-a[0]),m=k*(d[j]-v)/(d[0]-b[0])
    return lerp(v,c[j],t*t*(3-2*t))+t*(1-t)*(h*(1-t)-m*t)
  }).slice(1)
  const cy=cos(yaw),sy=sin(yaw),cx=cos(tilt),sx=sin(tilt),cr=cos(roll),sr=sin(roll)
  return (X,Y,Z=0)=>{
    const u=(X-x)*cy+(Z-z)*sy,v=(Z-z)*cy-(X-x)*sy
    const p=(Y-y)*cx-v*sx,q=(Y-y)*sx+v*cx
    const sc=zoom*1760/max(430,1760-q)
    return [800+(u*cr-p*sr)*sc,450+(u*sr+p*cr)*sc,sc,q]
  }
}
function draw(g,f) {
  const world=lens(f),e=(a,b)=>E(a,b,f)
  function withAlpha(k,fn) {
    if(k<.002)return
    g.save();g.globalAlpha*=clamp(k);fn();g.restore()
  }
  function paint(ps,fill,stroke,width=1,close=true){
    const [p,...rest]=ps
    g.beginPath();g.moveTo(p[0],p[1])
    for(let i=0;i<rest.length;i++)g.lineTo(rest[i][0],rest[i][1])
    if(close)g.closePath()
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke && width>.02){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  const line=(ps,c,w=1)=>paint(ps,null,c,w,false)
  const edge=(p,a,b,c,w=1)=>line([p(...a),p(...b)],c,w*p(0,0)[2])
  const shape=(p,pairs,c,b,w=1,z=0)=>paint(strip(p,pairs,z),c,b,w*p(0,0,z)[2])
  const circle=(p,x,y,r,fill,stroke,w=1,z=0,n=18)=>shape(offset(p,x,y,z),ring(r,0,TAU,n),fill,stroke,w)
  function grad(a,b,colors) {
    const gr=g.createLinearGradient(a[0],a[1],b[0],b[1])
    colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c))
    return gr
  }
  function haze([x,y],r,hex) {
    if(r<.1)return
    const q=g.createRadialGradient(x,y,0,x,y,r)
    q.addColorStop(0,hex);q.addColorStop(1,hex.slice(0,7)+'00')
    g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function pen(p,x,y,str,font,color,w=0,z=0,centred=true){
    const a=p(x,y,z),b=p(x+1,y,z),c=p(x,y+1,z)
    const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1]
    if(ux*vy-uy*vx<.014||a[0]<-550||a[0]>2150||a[1]<-250||a[1]>1150)return
    g.save()
    g.transform(ux,uy,vx,vy,a[0],a[1])
    g.fillStyle=color;g.font=font;g.textBaseline='middle';g.textAlign=centred?'center':'left'
    if(w>0)g.fillText(str,0,0,w)
    else g.fillText(str,0,0)
    g.restore()
  }
  // Expose only the walls that face the lens, including the bevel corners.
  function die(p,arr,depth,cols,c,b=ink,bw=1.35) {
    const a=strip(p,arr),d=strip(p,arr,-depth),s=p(0,0)[2]
    for(let i=0;i<arr.length;i++){
      const j=(i+1)%arr.length,L=a[i],R=a[j],B=d[i]
      if((R[0]-L[0])*(B[1]-L[1])-(R[1]-L[1])*(B[0]-L[0])>=0)continue
      const side=cols[i%cols.length]
      paint([L,R,d[j],B],side,ink,s*.93)
      if(depth>15)line([p(...arr[i],-depth*.75),p(...arr[j],-depth*.75)],'#AB93FF',s*1.4)
    }
    paint(a,c,b,s*bw)
  }
  function base() {
    g.fillStyle=paper;g.fillRect(0,0,1600,900)
    withAlpha(e(210,230),()=>{
      const desk=offset(world,0,60,-495)
      haze([800,470],870,'#BBA6FF69')
      const mid=desk(0,0)
      haze(mid,700*mid[2],'#7152BC3B')
      for(const s of [-1,1]) {
        const q=offset(desk,580*s,0)
        for(const r of [285,378,421,465,591,778])circle(q,0,0,r,null,'#56429F42',r===421?1.3:.83,0,96)
        for(let j=0;j<108;j++){
          const a=j*TAU/108+.009*f, r=j%9?447:424
          edge(q,[r*cos(a),r*sin(a)],[465*cos(a),465*sin(a)],'#57439463',j%3?1:1.7)
        }
      }
      for(let j=-2;j<=2;j++){
        const y=j*184
        edge(desk,[-1850,y],[1850,y],'#49376F30',.9)
        for(let i=-6;i<=6;i++)circle(desk,i*180,y,2.5,'#49376F77')
      }
    })
  }

  const lift=e(332,365),rack=e(342,378),bare=e(414,445)
  const R=444, step=TAU/corpus.length
  const feed=-1.56*(1-e(209,232))+.25*lift
  const hub=offset(world,0,-510*lift,-R-535*lift)
  const row=(a,r=R,x=0)=>spinX(hub,x,r*sin(a),r*cos(a),-a)
  const widths=[206,125,260,283,232], xs=[-565,-387.5,-195,76.5,334]
  const beats=[350,240,268,295,323]
  const buttons=words.map((w,i)=>{
    const beat=beats[i], hit=e(beat-11,beat),life=e(beat-6,beat+11), force=sin(PI*e(beat-6,beat+8))
    const press=e(beat-12,beat)*(1-e(beat+1,beat+8))
    const y0=(R+2)*sin(feed)-18*life-12*force, z0=(R+2)*cos(feed)-R
    const separate=105*life-14*press+28*sin(PI*life)
    const shift=xs[i]*(1+.22*life)-(i&&i!==4?50*e(284,299)*(1-e(317,333)):0)
    const unfold=i===4?0:rack
    let x=lerp(shift,-420+280*i,unfold),y=lerp(y0,-307,unfold),z=lerp(z0+separate,0,unfold)
    let pitch=-feed-.15*life+.28*sin(PI*life)
    let turn=life*(i-2.5)*-.07-.14*sin(PI*life), roll=sin(PI*life)*.07
    if(i===0){
      x=lerp(-1040,x,life);y=lerp(-338,y,life);z=lerp(-95,z,life)
      turn-=1.3*(1-life)
    }
    pitch*=1-unfold;turn*=1-unfold;roll*=1-unfold
    if(i===4){
      const lock=e(323,344),away=e(359,378)
      x+=64*lock+708*away;y-=155*lock+340*away;z+=119*lock-295*away
      turn+=PI*lock;roll-=.22*lock
    }
    let p=spinZ(spinY(spinX(world,x,y,z,pitch),0,0,0,turn),roll)
    const width=lerp(widths[i]-2,206,unfold),h=lerp(125,86,unfold)
    return {w,i,hit,life,press,p,width,h,force}
  })
  function cylinder() {
    const ramp=e(210,228),shadow=1-e(329,367)
    withAlpha(ramp*shadow,()=>{
      const origin=hub(0,0)
      haze([origin[0]+30,origin[1]+76],770*origin[2],'#48347F68')
      // A single scroll, indexed by its printed sentence. Narrower lacquers
      // reflect neighbouring sentences towards the edges of the cylinder.
      const rows=corpus.map((s,i)=>{
        const a=feed+i*step,p=row(a),m=p(0,0),u=p(1,0),v=p(0,1)
        return {s,i,a,p,m,front:(u[0]-m[0])*(v[1]-m[1])-(u[1]-m[1])*(v[0]-m[0])}
      }).filter(r=>r.front>-.12).sort((a,b)=>a.m[3]-b.m[3])
      for(const {s,i,a,p,m,front} of rows){
        const light=clamp(cos(a-.12)*.7+.28),hi=tint('#8C7CAB',pearl,light)
        const face=grad(p(-490,-67),p(418,96),[tint(hi,plum,.14),hi,tint(hi,plum,.06)])
        shape(p,bevel(1070,135,0),face,'#867FA1',.86)
        edge(p,[-535,-65],[535,-65],pearl,1.3)
        if(front<.01)continue
        for(const side of [-1,1]){
          const at=side*481
          edge(p,[at,-65],[at,65],'#51478465',1)
          shape(p,bevel(28,11,4,side*509,0),plum,pearl,1.1)
          for(const sg of [-1,1])circle(p,side*509,sg*40,3.5,plum)
        }
        if(i===0) {
          shape(p,bevel(929,128,5),ink,plum,1.7)
          for(const item of buttons.slice(1)){
            const j=item.i,q=row(a,R,xs[j]),w=widths[j]
            shape(q,bevel(w-5,120,6),grad(q(0,-61),q(0,62),[black,plum,ink]),lilac,1)
            for(let k=-1;k<2;k++){
              const t=offset(q,k*w*.26,0)
              edge(t,[0,-52],[0,52],black,19);edge(t,[0,-49],[0,49],blue,2)
              circle(t,0,0,9,lilac)
              circle(t,0,0,5,ink)
            }
          }
        } else {
          const sz=49-9*E(.76,.93,abs(sin(a)))
          const gutter=grad(p(-455,0),p(455,0),['#61597B','#827B97','#61597B'])
          const faceInk=tint('#4F4368','#9A90AC',e(228,247))
          pen(p,0,1,s,'italic '+sz+'px Georgia',faceInk,716)
          for(const sign of [-1,1]) {
            pen(p,sign*420,0,idx(i),'bold 17px Consolas',gutter)
            edge(p,[sign*455,-42],[sign*392,-42],'#47307559',1.3)
            edge(p,[sign*455,42],[sign*392,42],'#47307559',1.3)
          }
          for(const y of [-44,43])edge(p,[-355,y],[355,y],'#5D517F3F',.9)
        }
        for(const sign of [-1,1]){
          const a=sign*559
          shape(p,bevel(50,136,1,a,0),ink,lilac,1.5)
          shape(p,bevel(26,126,1,a,0),grad(p(a,-60),p(a,60),[plum,violet,plum]))
          for(let h=-4;h<=4;h++)edge(p,[a-10,h*12],[a+(h%4?-3:8),h*12],lilac,h%4?1:2)
        }
      }
      // Lateral bearings are real end planes. Show the disc on the side that
      // faces the lens, including the input shaft through its central boss.
      for(const sign of [-1,1]){
        const cap=spinY(hub,sign*586,0,0,sign*PI/2)
        const m=cap(0,0),r=cap(1,0),v=cap(0,1)
        if((r[0]-m[0])*(v[1]-m[1])-(r[1]-m[1])*(v[0]-m[0])<0)continue
        for(const [rad,col] of [[450,ink],[437,lilac],[428,plum],[398,paper],[382,plum],[378,ink],[315,blue],[294,ink],[221,lilac],[212,paper],[166,plum],[122,black]]){
          circle(cap,0,0,rad,col,null,0,0,76)
        }
        for(let i=0;i<corpus.length;i++){
          const dial=spinZ(cap,feed*sign+i*step)
          edge(dial,[355,0],[419,0],lilac,3.6);circle(dial,337,0,7,paper)
          edge(dial,[253,0],[277,0],violet,12)
        }
        die(offset(cap,0,0,127),ring(92),127,[plum,plum,blue,black],ink,lilac)
        circle(cap,0,0,67,lilac,null,0,127);circle(cap,0,0,51,plum,null,0,127)
      }
      const under=row(feed,R+18)
      for(const s of [-1,1]){
        const at=offset(under,0,s*81)
        die(at,bevel(1135,25,3),15,[ink,violet,plum,plum],ink,plum,.8)
        edge(at,[-540,0],[540,0],blue,3)
        for(let j=-24;j<=24;j++){
          edge(at,[22*j,3*s],[22*j,(j%5?7:11)*s],lilac,j%5?1.2:2.1)
        }
      }
    })
  }
  function printKey(item) {
    const {p,hit,life,press,i,w,width:a,h,force}=item
    const O=p(0,0),A=p(1,0),B=p(0,1)
    const back=(A[0]-O[0])*(B[1]-O[1])-(A[1]-O[1])*(B[0]-O[0])<0
    if(i===0 && life<.001 || i===4 && f>362 || (back && i!==4))return
    const hasTarget=i===4
    const d=lerp(56,26,rack),s=back?spinY(p,0,0,-d,PI):p
    const pts=bevel(a,h,4+6*life)
    const stamp=lerp(0,1,hit), mark=hasTarget?violet:plum
    const baseInk=hasTarget?'#5C35C7':ink
    const lin=grad(s(-a*.42,-h*.59),s(a*.4,h*.6),back?[blue,plum,ink]:[
      tint(paper,hasTarget?'#DFD0FF':'#E3DCFA',stamp),pearl,
      tint(paper,hasTarget?'#B8A5F7':'#DBD4ED',stamp)])
    if(!hit)shape(s,bevel(a+3.7,h,0),paper,paper,1)
    else die(s,pts,d,[violet,blue,plum,black,ink,plum,blue,plum],lin,tint('#D8CFE8',ink,stamp),lerp(.5,1.7,stamp))
    const left=a*.5,top=h*.5
    if(back) {
      shape(s,bevel(a-17,h-17,5),null,lilac,1.35)
      for(const sign of [-1,1]) {
        shape(s,bevel(17,46,4,(left-20)*sign,0),black,lilac)
        edge(s,[sign*(left-20),-17],[sign*(left-20),17],violet,4)
      }
      shape(s,bevel(a-32,h-30,6),'#A083F9',lilac,1.3)
      pen(s,-3,-20,'target','bold 28px Consolas',ink,a-72)
      pen(s,0,17,'you','italic bold 50px Georgia',paper,a-66)
      return
    }
    withAlpha(stamp,()=>{
      const d=top-8
      edge(s,[-left+15,-d],[left-16,-d],mark,1)
      edge(s,[-left+16,d],[left-16,d],mark,1)
      for(const sign of [-1,1]){
        circle(s,sign*(left-13),-d+1.2,3.2,plum)
        circle(s,sign*(left-13),d-1.2,3.2,plum)
      }
      const addr=offset(s,-left+26,top-14)
      shape(addr,bevel(41,22,2),mark)
      pen(addr,0,0,idx(ids[i]),'bold 17px Consolas',paper)
      for(let t=0;t<5;t++){
        const bit=(ids[i]>>t)&1
        circle(s,left-21-t*10.6,d-7.5,3.25,bit?warm:'#BBB1CE',bit?ink:'#A899C8',.85)
      }
    })
    const ey=-.055*h,sz=i===0?47:lerp(86,54,rack)
    const style=(i===0?'bold '+sz+'px Consolas':(hasTarget?'italic bold ':'bold ')+sz+'px Georgia')
    const maxWidth=a-34
    if(life>.01){
      pen(s,2*life,ey+5*life,w,style,'#BCAFD6',maxWidth,0)
      pen(s,life,ey+2.8*life,w,style,hasTarget?'#A08AF6':'#67588F',maxWidth,1)
    }
    pen(s,0,ey,w,style,baseInk,maxWidth,life*3.4)
    if(press>0)haze(s(0,top),148*O[2],'#FF6F4142')
    if(force>0)edge(s,[-left+4,top-1],[left-4,top-1],warm,3*force)
  }

  const onRail=e(210,232), rider=-386+191*e(242,267)+272*e(270,295)+258*e(297,322)
  function cutter() {
    const track=row(feed,R+22),s=track(rider,80),edgeLen=sr=>[lerp(800,s[0],sr),lerp(450,s[1],sr)]
    const pos=edgeLen(onRail)
    withAlpha(onRail*(1-e(319,341)),()=>{
      for(const sign of [-1,1]){
        const t=offset(track,rider,sign*81)
        edge(t,[-524-rider,0],[0,0],warm,4.2)
        shape(t,bevel(82,26,5),ink,lilac,1.4)
        edge(t,[-36,0],[36,0],warm,6.1)
        shape(t,[[-9,sign*15],[9,sign*15],[0,sign*28]],warm)
      }
    })
    const hot=buttons.reduce((v,t)=>max(v,t.force),0)
    return ()=>{
      const take=e(340,359)
      const incoming=buttons[0].p(0,46)
      const control=world(-100,-483,48)
      const arc=t=>[0,1].map(i=>lerp(lerp(pos[i],control[i],t),lerp(control[i],incoming[i],t),t))
      if(take>0){
        const at=arc(take),tail=arc(max(0,take-.29))
        const glint=grad(tail,at,['#FF501400','#FFA769BB',warm])
        line(xy(18,t=>arc(max(0,take-.29*(1-t)))),glint,3)
      }
      const r=lerp(lerp(39,18*s[2],onRail)+hot*7,14.5*incoming[2],take)
      nova(g,...arc(take),r,true)
    }
  }

  // Four views of the very same 18 × 8 table. The engraved decimal and
  // punched binary IDs on the preceding type identify the facet to release.
  function indexWheel(j) {
    const id=ids[j],pitch=TAU/bank.length,rad=111,wheelWidth=2*rad*Math.tan(pitch*.5)
    const hit=[378,388,398,406][j], entry=e(340+4*j,369+2*j)
    const lock=e(hit-4,hit+1)
    const angle=-(1-e(346+3*j,hit))*(4.1+j*.36)+.045*sin(.59*max(0,f-hit))*exp(-.18*max(0,f-hit))
    const x=-420+280*j,y=680*(1-entry)+435*bare
    const core=offset(world,x,y,-206-190*(1-entry)-335*bare)
    const tooth=(a,r=rad)=>spinY(core,sin(a)*r,0,cos(a)*r,a)
    const fall=e(419+j*3,446+j*2)
    const shine=t=>t<0?'#FF5D39':'#7458EC'
    const salt=t=>t<0?'#FFBDA5':'#BEAEFF'
    const narrow=(a,b,t)=>tint(a,b,min(1,abs(t)*1.75))
    const shell=()=> {
      // Each tyre is made of faceted end bands, an inset copper conductor
      // and one address above each column of eight real cells.
      const view=bank.map((values,k)=>{
        const a=(k-id)*pitch+angle,p=tooth(a)
        const o=p(0,0),s=p(1,0),t=p(0,1)
        return {a,k,p,o,values,front:(s[0]-o[0])*(t[1]-o[1])-(t[0]-o[0])*(s[1]-o[1])}
      }).filter(el=>el.front>-.18).sort((a,b)=>a.o[3]-b.o[3])
      const ends=[]
      for(const side of [-1,1]){
        const cap=spinX(core,0,side*290,0,-side*PI*.5)
        const o=cap(0,0),t=cap(1,0),v=cap(0,1)
        if((t[0]-o[0])*(v[1]-o[1])-(v[0]-o[0])*(t[1]-o[1])<=0)continue
        ends.push(()=>{
          circle(cap,0,0,119,ink,plum,2,0,48)
          circle(cap,0,0,103,lilac,null,0,0,48)
          circle(cap,0,0,97,plum,null,0,0,48)
          circle(cap,0,0,77,black,paper,1,0,48)
          die(offset(cap,0,0,22),ring(60,0,TAU,32),22,[ink,plum],violet,lilac)
          circle(cap,0,0,41,ink,lilac,1.2,22)
        })
      }
      for(const {a,k,p,o,values,front} of view){
        const wide=wheelWidth+1.1, lit=clamp(front*.84/(o[2]*o[2]))
        const rim=tooth(a,118),chosen=k===id
        shape(p,bevel(wide,549,0),grad(p(0,-266),p(0,267),[plum,black,'#221941']),ink,.7)
        for(const sign of [-1,1]){
          shape(rim,bevel(wide*1.07,24,0,0,sign*278),tint(ink,blue,lit),ink,1.3)
          edge(rim,[-wide*.54,sign*272],[wide*.54,sign*272],lilac,1.5)
          edge(rim,[-wide*.54,sign*286],[wide*.54,sign*286],ink,3)
          edge(rim,[0,sign*276],[0,sign*282],paper,1.8)
        }
        if(front<0)continue
        shape(p,bevel(34,32,3,0,-247),chosen?warm:'#514378')
        pen(p,0,-247,idx(k),'bold 21px Consolas',paper,29)
        for(let r=0;r<8;r++){
          const display=values[r],yy=(r-3.5)*58
          shape(p,bevel(34,49,2,0,yy),chosen?ink:tint(ink,'#9578E2',.1+.26*lit),black,1)
          if(chosen && lock>.995)continue
          shape(p,bevel(26,40,1.3,0,yy),tint(ink,narrow(salt(display),shine(display),display),.32+lit*(chosen?.85:.48)))
          edge(p,[-10,yy],[10,yy],ink,1.4)
          edge(p,[0,yy],[0,yy-18*display],paper,4)
        }
        for(let q=-1;q<=1;q++){
          edge(p,[9*q,234],[9*q,q===0?255:245],lilac,1.55)
        }
      }
      for(const paintCap of ends)paintCap()
      // A fixed comb sits over the moving drum. Stop when both addresses agree.
      for(const sign of [-1,1]){
        const finger=offset(core,0,sign*276,129)
        die(finger,bevel(81,23,4),12,[black,plum,blue,ink],ink,lilac,1.3)
        edge(finger,[-34,0],[34,0],lock>.5?warm:lilac,6)
        shape(finger,[[-7,sign*8],[7,sign*8],[0,-19*sign]],warm)
      }
      if(lock>.04){
        for(const sign of [-1,1]){
          const left=tooth(.187*sign,119)
          const end=-226+451*e(hit,hit+15)
          edge(left,[0,-225],[0,end],warm,3)
        }
        haze(tooth(0,129)(0,-247),62*core(0,0)[2],'#FF63358C')
      }
    }
    withAlpha(entry*(1-fall),shell)
    if(lock<.01)return
    for(let r=0;r<8;r++){
      const v=embedding[j][r],sign=v<0?-1:1, tone=shine(v),pal=salt(v)
      const yy=(r-3.5)*58,lag=hit+r*1.65
      const rise=e(lag,lag+14),expand=e(lag+4,lag+18),charge=e(lag+7,lag+22)
      const bounce=sin(PI*rise)*32
      const p=spinX(spinY(world,x+sin(angle)*(rad+1)*(1-rise),yy+y*(1-rise),(-205-335*bare+cos(angle)*(rad+1))*(1-rise)+bounce,angle*(1-rise)),0,0,0,-.3*sin(PI*expand))
      const w=lerp(26,206,expand),h=lerp(40,46,expand)
      const plinth=bevel(w,h,2.5+expand*3)
      const edgeInk=v<0?'#93374C':'#3E2D87',light=tint(pal,pearl,.52-.39*min(1,abs(v)))
      const material=grad(p(-w*.5,0),p(w*.5,0),[
        tint(pal,tone,.34),light,tint(light,paper,.43),pal])
      withAlpha(lock,()=>{
        die(p,plinth,lerp(2,19,rise),[edgeInk,plum,ink,edgeInk],material,ink,1.25)
        if(expand<.18)return
        const range=(w-15)*.5
        withAlpha(e(lag+6,lag+14),()=>{
          const label=(sign<0?'-':'+')+abs(v).toFixed(4)
          pen(p,0,-3,label,'bold 25px Consolas',edgeInk,w-20)
          edge(p,[-range,14],[range,14],edgeInk,1.05)
          edge(p,[0,14],[abs(v)*sign*range*charge,14],tone,7)
          edge(p,[0,9],[0,19],ink,1.3)
          for(const side of [-1,1]){
            const q=range*side
            edge(p,[q,-h*.28],[q,-h*.04],edgeInk,1.2)
            edge(p,[q-side*4,-h*.28],[q-side*4,-h*.20],edgeInk,1.2)
          }
        })
      })
    }
  }
  function dispatch(){
    // As the four addresses latch, one shuttle reflects light from each stop.
    // It leaves on the last selected column, ready to enter the model.
    const attach=e(359,375)
    const positions=[378,388,398,406]
    const sx=-420+280*(e(379,388)+e(389,398)+e(398,406))
    const sy=-279+559*e(406,462)
    const from=buttons[0].p(0,46),to=world(sx+109*sin(PI*e(406,462)),sy,-56+56*e(406,430))
    const x=lerp(from[0],to[0],attach)-107*sin(PI*attach)
    const y=lerp(from[1],to[1],attach)+71*sin(PI*attach)
    const radius=positions.reduce((v,t)=>v+4*e(t-3,t)*(1-e(t,t+5)),14.5+e(424,449))
    withAlpha(e(416,442),()=>{
      for(let i=0;i<4;i++){
        const at=offset(world,280*i-420,0,-34)
        for(let sign of [-1,1]){
          const a=sign*90
          edge(at,[a,-327],[a,235],plum,1.8)
          edge(at,[a+sign*6,-327],[a+sign*6,235],lilac,2)
        }
        shape(at,bevel(132,12,3,0,239),plum,ink)
      }
    })
    return ()=>nova(g,x,y,radius*to[2],true)
  }
  g.save();g.lineJoin='round';g.lineCap='butt'
  base()
  cylinder()
  const fire=f<359?cutter():null
  const flow=f>=359?dispatch():null
  if(f>=340){
    const order=[0,1,2,3].sort((a,b)=>world(280*a-420,0)[3]-world(280*b-420,0)[3])
    for(const i of order)indexWheel(i)
  }
  if(f>=218)withAlpha(e(218,225),()=>{
    for(const b of buttons.slice().sort((a,b)=>a.p(0,0)[3]-b.p(0,0)[3]))printKey(b)
  })
  if(fire)fire()
  if(flow)flow()
  g.restore()
}
module.exports=draw
module.exports.bridge=draw
