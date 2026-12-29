'use strict'
// Positive z goes into the nave. The three panes end at the east wall.
// All coordinates (including the floor and the keystones) use prism's units.
const {sin,cos,PI,min,max,abs,sqrt,hypot,acos,exp,atan2}=Math
const F=1100,Z=1280,STEP=900,W=612,SPRING=144,FLOOR=501
const clamp=t=>max(0,min(1,t))
function S(a,b,t){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const arc=(a,b,c,f)=>S(a,b,f)*(1-S(b,c,f))
const peak=(a,h,f)=>exp(-(((f-a)/h)**2))
const z0=STEP*6+F*W/540,zEnd=F*425/230
function lens(x,y,roll,eyeX,eyeY,d){
  const cr=cos(roll),sr=sin(roll)
  return (X,Y,z=Z)=>{
    const depth=d+z-Z, k=F/max(67,depth)
    const a=X-eyeX,b=Y-eyeY
    return [x+(cr*a-sr*b)*k,y+(sr*a+cr*b)*k,k,depth]
  }
}
function pose(f){
  const n=S(0,210,f), drift=arc(0,88,210,f)
  const left=arc(214,263,322,f), high=arc(264,318,377,f)
  const crest=arc(313,352,390,f)
  const roll=.025*drift-.157*left+.192*high-.041*crest
  const d=mix(STEP*6+F*W/410,z0,n)-(z0-zEnd)*S(210,390,f)
  const ex=-36*drift+235*left-216*high+38*crest
  const ey=-112+74.6666667*n+329*left-160*high+107*crest+37.3333333*S(353,390,f)
  const P=lens(800-18*drift+88*left-127*high,430+12*drift+150*left-84*high+57*crest,roll,ex,ey,d)
  const [x,y,k]=P(0,0,Z)
  return {x,y,r:k*425,roll,P}
}
function arch(f){
  const {P,roll}=pose(f), [x,y,k]=P(0,SPRING,Z-6*STEP)
  return {x,y,k:k*W/540,roll}
}

// Two circular arcs match the portal in entry. Past that first span the
// ribs get steeper but all the bosses remain on the same ridge.
const angle=acos(1/6),R=1.2*W
const crossing=f=>S(399,412,f)*(1-S(518,535,f))
const ribAt=(s,t,portal=false)=>portal?[s*(R*cos(t*angle)-W*.2),SPRING-R*sin(t*angle)]:
  [s*W*(1-t*t),SPRING-R*sin(angle)*t]
const violet='#a896ee',ice='#cebbff',honey='#ffc789',pearl='#fff0b6'
const digits='00000001'
function inFrame([x,y,k,d],margin=25){
  return d>63&&x>=-margin&&x<=1600+margin&&y>=-margin&&y<=900+margin
}
function brush(g,P,f){
  const G=g.globalAlpha
  g.font='bold 32px Consolas';g.textAlign='center';g.textBaseline='middle'
  function path(pts,color,w=0,alpha=1){
    if(alpha<.009||!pts.length)return
    let x0=1e5,x1=-1e5,y0=1e5,y1=-1e5,d=0
    for(const p of pts){
      if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0]
      if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];if(p[3]>d)d=p[3]
    }
    if(!d||x0>1608+w||x1< -8-w||y0>908+w||y1< -8-w)return
    g.globalAlpha=G*min(1,alpha);g.beginPath()
    g.moveTo(pts[0][0],pts[0][1])
    for(let j=1;j<pts.length;j++)g.lineTo(pts[j][0],pts[j][1])
    if(!w){g.closePath();g.fillStyle=color;g.fill()}
    else {g.strokeStyle=color;g.lineWidth=w;g.stroke()}
  }
  const line=(p,q,c,w,a)=>path([p,q],c,w,a)
  function glow(p,w,h,color,a){
    if(!inFrame(p,max(w,h))||w<1||h<1||a<.006)return
    g.save();g.globalAlpha=G*min(1,a);g.translate(p[0],p[1]);g.scale(w,h)
    const b=g.createRadialGradient(0,0,0,0,0,1)
    b.addColorStop(0,color);b.addColorStop(.38,color+'72');b.addColorStop(1,color+'00')
    g.fillStyle=b;g.fillRect(-1,-1,2,2);g.restore()
  }
  function ch(p,txt,size,c,a=1,turn=0){
    let h=p[2]*size
    if(h<4||h>148||a<.024||!inFrame(p,h))return
    const u=cos(turn)*h/32,v=sin(turn)*h/32
    g.save();g.globalAlpha=G*min(1,a)*S(4,8,h)*S(65,160,p[3])
    g.transform(u,v,-v,u,p[0],p[1])
    g.fillStyle=c;g.fillText(txt,0,0);g.restore()
  }
  function circ(Q,cx,cy,r,c,w,a,n=48){
    const pathPts=[]
    for(let i=0;i<=n;i++){
      const m=i*2*PI/n
      pathPts.push(Q(cx+cos(m)*r,cy+sin(m)*r))
    }
    path(pathPts,c,w,a)
  }
  function axis(p,q){return atan2(q[1]-p[1],q[0]-p[0])}
  return {P,path,line,ch,glow,circ,axis,f}
}
// Pointed lancets are inset into both faces of a bay, with a row of bits
// for each light. The same eighth rail is always the one that conducts.
function lancet(B,Q,cx,top,bottom,r,a,lit,detail=true){
  const {path,line,ch,circ,glow,axis}=B
  const foot=Q(cx,bottom),tip=Q(cx,top),p=Q(cx,(top+bottom)*.5)
  const left=Q(cx-r,(top+bottom)*.5),right=Q(cx+r,(top+bottom)*.5)
  const h=hypot(foot[0]-tip[0],foot[1]-tip[1])
  const w=hypot(left[0]-right[0],left[1]-right[1])
  if(!inFrame(p,.65*h+w)||w<2.5||h<13||a<.01)return
  const spring=top+1.56*r,hot=lit>.42,ink=hot?honey:ice
  const body=(s,t,off=0)=>Q(cx+s*(r-off)*(1-t*t),spring-(r-off)*1.56*t)
  let shape=[Q(cx-r,bottom)]
  for(let i=0;i<=9;i++)shape.push(body(-1,i/9))
  for(let i=9;i>=0;i--)shape.push(body(1,i/9))
  shape.push(Q(cx+r,bottom),shape[0])
  const tone=hot?'#aa4f65':'#634bbb'
  path(shape,tone,0,a*(.27+.27*lit))
  path(shape,ink,min(2.5,.78+.67*p[2]),a*.77)
  if(w<8)return
  const theta=axis(tip,foot)-PI/2
  for(const s of [-1,1]){
    const px=cx+.71*s*r
    line(Q(px,spring+r*.24),Q(px,bottom),ink,.86,a*.83)
    line(Q(cx+.86*s*r,spring),Q(cx+.86*s*r,bottom),ink,1,a*.44)
    const arcPts=[Q(px,spring+r*.27)]
    for(let i=0;i<=7;i++)arcPts.push(body(s,i/7,r*.29))
    path(arcPts,ink,.96,a*.69)
    if(w>=23&&detail){
      for(let j=0;j<=6;j++){
        const t=(j+.15)/7
        ch(body(s,t,r*.14),j%3?s<0?'(':')':'+',r*.37,ink,a*.91,theta+s*t*.62)
      }
    }
  }
  if(detail){
    const octTop=spring+.58*r,octBottom=bottom-r*.2
    for(let j=0;j<8;j++){
      const y=mix(octTop,octBottom,(j+.5)/8),l=j===7
      const mid=Q(cx,y)
      if(l)glow(mid,min(95,w*.9),min(123,h*.25),'#ff9945',a*(.23+.53*lit))
      line(Q(cx-r*.69,y),Q(cx+r*.69,y),l?honey:ink,l?1.35:.78,a*(l?.82:.32))
      if(w>15){
        ch(mid,digits[j],min(r*.74,(octBottom-octTop)*.154),l?pearl:ink,a*(l?1:.72),theta)
        if(w>49)for(const s of [-1,1])ch(Q(cx+s*r*.55,y),j%2?'|':':',r*.39,ink,a*.6,theta)
      }
    }
    if(w>13){
      const yy=spring-r*.12
      const cross=yy-r*.13
      circ(Q,cx,yy,r*.44,honey,1.17,a*.89,24)
      ch(Q(cx,cross),'+',r*.89,pearl,a,theta)
      line(Q(cx,cross),Q(cx,yy+r*.49),pearl,min(5,w*.039),a*.97)
      line(Q(cx,top),Q(cx,yy-r*.42),ink,.77,a)
    }
  }else line(Q(cx,spring),Q(cx,bottom),ink,.88,a*.6)
  if(w>20)glow(p,min(136,w*.84),min(375,h*.63),hot?'#fb9864':'#8463fe',a*(.16+.33*lit))
}
function wall(B){
  const {P,f,circ,ch,line,glow,path,axis}=B
  const Q=(x,y)=>P(x,y,Z)
  const ctr=Q(0,0), k=ctr[2]
  const turn=axis(ctr,Q(1,0))
  const heat=S(360,582,f)*.46+.52*peak(570,30,f)+.7*S(881,912,f)
  glow(ctr,k*792,k*771,'#6044d8',.28)
  // Recess and raised double fillet around the rose. Leave its glass to prism.
  for(const [r,c,w,a] of [[459,'#100b2a',18,.91],[428,violet,1.9,.71],[434,honey,1,.65],[453,ice,1.42,.54],[462,violet,1,.65]]){
    circ(Q,0,0,r,c,w*k+.31,a,104)
  }
  for(let i=0;i<64;i++){
    const a=i*PI/32,b=i%8===0,m=i%4===0,l=b?495:m?477:465
    const C=cos(a),D=sin(a)
    line(Q(C*426,D*426),Q(C*l,D*l),m?honey:ice,m?1.65:.93,m?.79:.35)
    if(m)ch(Q(C*l,D*l),b?'+':':',25,pearl,.95,turn+a)
  }
  for(const s of [-1,1]){
    for(let ix=0;ix<8;ix++){
      let x=s*(534+154*ix)
      const a=ix===0?.91:.54
      const h=ix===0?355:ix%2?488:613
      lancet(B,Q,x,-h,415,ix===0?54:62,a,.16+.26*(ix%2)+heat)
      for(let y of [429,436,474,487]){
        line(Q(x-75,y),Q(x+75,y),ice,.93,a*.81)
      }
      if(ix>0)line(Q(x-74*s,-816),Q(x-74*s,501),violet,1.42,.5)
      if(ix===0){
        for(const yy of [-370,445]){
          ch(Q(x,yy),'[01]',22,honey,.85,turn)
        }
      }
    }
    for(let j=0;j<4;j++){
      let x=s*(198+j*75),h=sqrt(464**2-x*x)
      if(h+50>490)continue
      lancet(B,Q,x,h,483,27,.75,.63,false)
      lancet(B,Q,x,-565+j*38,-h,28,.66,.26,false)
    }
  }
  for(let i=0;i<6;i++){
    const y=FLOOR-28+i*5,z=Z-i*19
    path([P(-274,y,z),P(274,y,z),P(274,y+4,z-13),P(-274,y+4,z-13)],'#443676',0,.64)
    line(P(-274,y,z),P(274,y,z),i%2?honey:ice,.93,.72)
  }
}
function pavement(B){
  const {P,line,path,f,axis,glow,ch}=B
  for(let i=0;i<9;i++){
    const a=Z-i*STEP,b=a-STEP,probe=P(0,FLOOR,a)
    if(probe[3]<-720||probe[1]>1650)continue
    const Q=(x,z)=>P(x,FLOOR,z)
    path([Q(-750,a),Q(750,a),Q(750,b),Q(-750,b)],'#100a24',0,.7)
    for(let j=0;j<6;j++){
      let t=mix(a,b,j/6)
      line(Q(-W,t),Q(W,t),violet,j?1:1.6,j?.17:.38)
    }
    for(let s of [-1,1]){
      const pair=(x,d,c,a)=>line(Q(s*x,d),Q(s*x,d-STEP),c,1.25,a)
      for(const x of [29,78,155,310,465,591])
        pair(x,a,x===29||x===310?honey:violet,x===310?.7:x===29?.46:.28)
      for(const x of [276,318,505])pair(x,a,ice,.42)
      path([Q(s*275,a),Q(s*302,a),Q(s*302,b),Q(s*275,b)],'#63408c',0,.24)
      for(let j=0;j<8;j++){
        const t=mix(a,b,(j+.5)/8)
        line(Q(s*281,t),Q(s*(j===7?326:305),t),j===7?honey:ice,1.1,.75)
        const p=Q(288*s,t)
        if(p[2]>.46)ch(p,digits[j],20,j===7?pearl:ice,.74,axis(p,Q(290*s,t))-(s<0?PI:0))
      }
      // Lengthwise slivers of light from the high windows in the dark floor.
      for(let j=0;j<3;j++){
        const m=.18+.32*j,d=a-STEP*m,x=s*556
        const q=Q(x,d)
        const ink=j===1?'#ed895d':'#8066ef'
        glow(q,138*q[2],122*q[2],ink,.15)
        path([Q(x,d+61),Q(x,d-61),Q(s*122,d-311),Q(s*122,d-213)],ink,0,.076)
      }
    }
  }
  const mid=P(0,FLOOR,Z)
  glow(mid,398*mid[2],211*mid[2],'#d26d72',.24)
  for(let s of [-1,1]){
    const q=P(s*378,FLOOR,Z)
    line(q,P(s*774,FLOOR,Z-1763),violet,1,.36)
    for(let j=0;j<8;j++)line(P(s*(j+1)*68,FLOOR,Z),P(s*(j+1)*68,FLOOR,Z-301),honey,.88,.45)
  }
  // Virtual image of the rose in the floor. Broken radial facets fade
  // separately to leave room for the signal travelling on the central bus.
  const reflect=(x,y)=>P(x,2*FLOOR-y,Z)
  for(let j=0;j<32;j++){
    const a=2*PI*(j+.5)/32,u=cos(a),v=sin(a),bit=j%2
    const pt=reflect(u*325,v*325)
    if(!inFrame(pt,200))continue
    const ink=bit?honey:ice
    path([reflect(u*96,v*96),reflect(u*389+24*v,v*389-24*u),reflect(u*389-24*v,v*389+24*u)],ink,0,.078)
    line(reflect(u*103,v*103),reflect(u*409,v*409),ink,1,.28)
    ch(pt,digits[j%8],39,ink,.41,a+PI/2)
  }
  for(let r of [201,390,417])B.circ(reflect,0,0,r,r===390?honey:ice,1.2,.23)
}
function aisle(B,j,s){
  const {P,line,path,ch,f,glow,axis}=B
  const z=Z-STEP*j,w=W+19
  const Q=(a,y)=>P(w*s,y,z-a)
  const p=Q(450,0)
  if(p[3]<-475)return
  // Pass through the open crossing to the transept on the orbit.
  const open=s===1?crossing(f):0
  const a=(1-open)*(.75+.25*S(190,252,f))*(1-.42*crossing(f))
  if(a<=.015)return
  const scale=Q(100,0)[2]
  path([Q(0,-660),Q(STEP,-660),Q(STEP,FLOOR),Q(0,FLOOR)],'#14102f',0,.83*a)
  // The high vault encloses two lights and a triforium.
  const peakY=-439
  const t=arc(211,367,405,f),lit=.17+.68*peak(p[3],530,1464)*t+.35*peak(894,21,f)
  const frame=[Q(38,414),Q(38,58)]
  for(let n=0;n<=20;n++){
    let x=(n-10)*.1
    frame.push(Q(450+412*x,58-(58-peakY)*sqrt(max(0,1-abs(x)))))
  }
  frame.push(Q(862,414))
  path(frame,'#342256',0,a*.37)
  path(frame,violet,min(3.2,1+.84*scale),a*.64)
  for(let i=0;i<3;i++){
    let h=i===1?-300:-91
    lancet(B,Q,228+i*222,h,303,95,a*(i===1?.98:.85),i===1?.46+lit:lit)
  }
  for(let y of [314,329,432,442,473]){
    line(Q(0,y),Q(STEP,y),y===329?honey:ice,y===329?1.6:.97,a*.52)
  }
  for(let n=0;n<8;n++){
    const u=(n+.5)*105+30
    lancet(B,Q,u,341,430,41,a*.64,0,false)
  }
  if(scale>.29){
    for(let n=0;n<32;n++){
      const u=(n+.5)*26+34,m=Q(u,458)
      if(!inFrame(m))continue
      const next=Q(u-26*s,458)
      const rot=axis(m,next)
      const font=min(22,hypot(next[0]-m[0],next[1]-m[1])/m[2]*1.47)
      ch(m,digits[n%8],font,n%8===7?pearl:violet,a*.71,rot)
    }
  }
  for(let d of [112,788]){
    const q=Q(d,103)
    glow(q,115*q[2],374*q[2],'#765de7',.19*a)
  }
}
// Ribs run diagonally between opposite springers and meet at the boss.
function web(B,j){
  const {P,line,path,ch,glow,f,axis}=B
  const z=Z-STEP*j,near=z-STEP
  const boss=P(0,SPRING-R*sin(angle),z-STEP/2)
  const flash=peak(1250,420,boss[3])*S(209,250,f)*(1-S(387,429,f))
  const q=P(0,SPRING-R*sin(angle),z)
  if(q[3]<-624||q[1]<-1200)return
  line(q,P(0,SPRING-R*sin(angle),near),honey,1.7,.52)
  for(let s of [-1,1])for(let end of [0,1]){
    const alpha=s===1?1-crossing(f):1
    if(alpha<.01)continue
    const pts=[]
    for(let n=0;n<=18;n++){
      let t=n/18,[x,y]=ribAt(s,t)
      const d=mix(end?near:z,z-STEP/2,1-abs(x/W))
      pts.push(P(x,y,d))
    }
    path(pts,'#211938',min(12,8*max(.4,q[2])),.98*alpha)
    path(pts,ice,1.03,(.54+.31*flash)*alpha)
    for(let n=1;n<18;n++){
      const m=pts[n]
      ch(m,n%4?'|':'+',27,n%4?ice:honey,(.56+.33*flash)*alpha,axis(pts[n-1],pts[n+1])+PI/2)
    }
  }
  if(inFrame(boss)){
    glow(boss,89*boss[2],89*boss[2],'#ef804b',.43+.34*flash)
    ch(boss,'+',58,pearl,.98)
  }
}
function arcade(B,j){
  const {P,line,path,ch,glow,f,axis}=B
  const z=Z-STEP*j,center=P(0,0,z)
  if(center[3]<-625)return
  const pre=j===6?S(209,238,f):1
  if(pre<.008)return
  const sky=S(196,263,f)*(1-S(378,438,f))
  const fire=sky*peak(1340,350,center[3])
  const apex=P(0,SPRING-R*sin(angle),z)
  if(inFrame(apex,45)){
    ch(apex,'+',47,pearl,pre*.98,axis(apex,P(1,SPRING-R*sin(angle),z)))
    glow(apex,apex[2]*64,apex[2]*64,'#f89c56',pre*(.23+.48*fire))
  }
  for(let s of [-1,1]){
    const sideOpen=s===1&&j>0?crossing(f):0
    const a=pre*(1-sideOpen)
    if(a<.01)continue
    const Q=(x,y)=>P(s*(W+x),y,z)
    const cap=Q(0,SPRING),k=cap[2],ink=j%3===0?honey:ice
    const turn=axis(cap,Q(0,SPRING+1))-PI/2
    if(inFrame(cap,500*k)){
      path([Q(-23,SPRING),Q(67,SPRING),Q(67,FLOOR),Q(-23,FLOOR)],'#110b29',0,a*.95)
      for(let i=-1;i<=3;i++){
        const x=i*17
        const hue=i===0?honey:violet
        path([Q(x,SPRING),Q(x+9,SPRING),Q(x+9,FLOOR),Q(x,FLOOR)],hue,0,a*(i===0?.19:.13))
        line(Q(x,SPRING),Q(x,FLOOR),hue,min(3.4,1+k),a*(i===0?.93:.54))
      }
      for(let d of [SPRING,FLOOR-26]){
        for(let i=0;i<4;i++){
          const w=(d===SPRING?3-i:i)*7+30,y=d+i*8
          line(Q(-w,y),Q(w+28,y),i===0?honey:ice,min(4,1.3+2*k),a*.78)
        }
      }
      for(let n=0;n<8;n++){
        const t=196+n*34,p=Q(25,t)
        ch(p,digits[n],32,n===7?pearl:ice,a,turn)
        ch(Q(-11,t),s<0?'{':'}',30,ink,.84*a,turn)
      }
      glow(cap,86*k,111*k,'#ef835b',(.24+.47*fire)*a)
      ch(Q(8,SPRING+9),'+',50,pearl,a,turn)
    }
    const A=(t,h)=>{
      const [x,y]=ribAt(s,t,j===6)
      const u=j===6?t*angle:atan2(2*t*W,R*sin(angle))
      return P(x+s*h*cos(u),y-h*sin(u),z)
    }
    const ring=h=>Array.from({length:29},(_,i)=>A(i/28,h))
    const i0=ring(-16),i1=ring(22),i2=ring(47)
    path([...i0,...i2.slice().reverse()],'#17102e',0,a*.88)
    path([...i1,...i2.slice().reverse()],'#61448b',0,a*.25)
    path(i0,ice,min(3.2,1.3+.84*k),a*.8)
    path(i1,ink,min(3.6,1.3+k),a*.73)
    path(i2,violet,min(2.4,.82+k),a*.68)
    for(let n=0;n<37;n++){
      const t=(n+.5)/37,p=A(t,1)
      if(!inFrame(p,54))continue
      const turn=axis(A(t+.001,1),p)-PI/2
      const symbol=n%6===0?'+':s===1?'}':'{'
      ch(p,symbol,32,fire>.5||n%6===0?pearl:ink,a*(.82+.18*fire),turn)
      if(k>.24)ch(A(t,33),digits[n%8],22,n%8===7?honey:violet,a*.85,turn)
    }
  }
}
function cathedral(g,f,rose=pose(f)){
  const {x,y,r,roll=0}=rose
  const P=rose.P||lens(x,y,roll,0,0,F*425/r)
  g.save()
  g.globalAlpha*=1-.41*S(394,418,f)+.34*S(500,553,f)-.31*S(680,743,f)
  const B=brush(g,P,f)
  pavement(B)
  wall(B)
  arcade(B,0)
  for(let j=0;j<9;j++){
    if(j>0&&P(0,0,Z-STEP*j)[3]<-652)break
    for(let s of [-1,1])aisle(B,j,s)
    web(B,j)
    arcade(B,j+1)
  }
  g.restore()
}
module.exports=Object.assign(cathedral,{pose,arch})
