'use strict'
// LOVE / Learn · 0–117 @ 60 Hz
// 起初，机柜上只有一束红光。它沿机房地板掠出，依次唤醒两排机柜。
// 镜头追进接头，沿同一束光侧转，接到光电转换处。投影及光照共用一条轨迹。
// Frame zero is the first picture. The caller owns the clock and optics.
const { PI, sin, cos, abs, min, max, exp } = Math
const { E, S, mix, clamp, family } = require('../Rush/type.cjs')
const { nova } = require('../../src/nebula10.cjs')
const PAPER = '#FAF7EF', INK = '#110E21', LILAC = '#C7BBFF', HOT = '#FF552B'
const T = 2*PI, X = -56, Y = 232, Z = 5850, pitch = 235
// A fixed exit velocity lets the following shot take over at any frame
// from 110 onward without a second moving light or a jump in speed.
const sweep = track(96,0,103,-174,106,-147,109,-44,110,0,117,308,118,352)
const ring = (x,y,r,n=76) => Array.from({length:n},(_,i)=>[x+r*cos(i*T/n),y+r*sin(i*T/n)])
const on = (x,c) => c + Math.round(255*clamp(x)).toString(16).padStart(2,'0')
function gradient(g,a,b,...stops) {
  const h = g.createLinearGradient(a[0],a[1],b[0],b[1])
  stops.forEach((c,i) => h.addColorStop(i/(stops.length-1),c))
  return h
}
function light(g,[x,y],r,c,a,s=1,angle=0){
  if (a < .005 || r < 2 || x < -r || x > 1600+r || y < -r || y > 900+r) return
  g.save()
  g.translate(x,y); g.rotate(angle); g.scale(1,s)
  const q = g.createRadialGradient(0,0,0,0,0,r)
  q.addColorStop(0,c); q.addColorStop(.3,c+'82'); q.addColorStop(1,c+'00')
  g.globalCompositeOperation='screen'
  g.globalAlpha=clamp(a); g.fillStyle=q
  g.fillRect(-r,-r,2*r,2*r)
  g.restore()
}
// Shape-preserving Hermite interpolation. Flat points are rests, never cuts.
function track(...points){
  const p = [], d = [], m = []
  for(let i=0;i<points.length;i+=2) p.push([points[i],points[i+1]])
  for(let i=1;i<p.length;i++) d.push((p[i][1]-p[i-1][1])/(p[i][0]-p[i-1][0]))
  for(let i=0;i<p.length;i++){
    const a=d[i-1], b=d[i]
    m.push(a*b>0 ? 2*a*b/(a+b) : 0)
  }
  return f => {
    if(f <= p[0][0]) return p[0][1]
    for(let i=1;i<p.length;i++){
      const [r,v]=p[i]
      if(f>r) continue
      const [l,u]=p[i-1], h=r-l, t=(f-l)/h, q=1-t
      return mix(u,v,t*t*(3-2*t))+h*q*t*(q*m[i-1]-t*m[i])
    }
    return p[p.length-1][1]
  }
}
const sparkZ = track(18,269,25,329,32,642,46,2312,58,4310,67,5457,74,5755,80,Z,93,Z+161,100,Z+392)
const cameraZ = track(0,-287,18,-112,25,-36,32,122,46,1448,58,3416,67,5055,74,Z-481,81,Z-316,90,Z-111,96,Z-1,102,Z+135)
const cameraX = track(0,106,18,68,28,19,41,-83,53,-6,63,126,71,139,78,89,85,-27,91,X)
const cameraY = track(0,297,18,205,25,139,35,59,46,24,59,31,68,68,74,129,85,225,91,Y)
const tilt = track(0,.016,18,.119,32,.077,47,.223,57,.168,66,.128,74,.193,85,.022,91,0)
const yaw = track(0,-.215,18,-.279,32,.035,44,.108,56,-.024,67,-.162,74,-.381,80,-.36,87,-.055,91,0)
const roll = track(0,-.076,18,-.148,34,.073,48,.124,60,-.048,69,-.201,77,-.12,89,.023,98,0)
const lens = track(0,891,21,824,42,663,57,689,71,796,91,795,110,775)
const sparkX = t => -222+222*E(18,33,t)+43*sin((t-30)*.22)*S(27,37,t)*(1-S(52,65,t))+X*S(56,76,t)
const sparkY = t => 205-196*S(18,34,t)+(Y-9)*E(58,77,t)
const sigma = t => exp(-t*t)
function movie(g,f){
  const e=(l,r)=>E(l,r,f)
  const cx=cameraX(f), cy=cameraY(f), cz=cameraZ(f), FL=lens(f)
  const ca=cos(tilt(f)),sa=sin(tilt(f)),cb=cos(yaw(f)),sb=sin(yaw(f))
  const co=cos(roll(f)),si=sin(roll(f)),lead=sparkZ(f)
  const P=(x,y,z)=>{
    x-=cx; y-=cy; z-=cz
    const u=cb*x-sb*z, b=sb*x+cb*z, v=b*sa-y*ca, depth=b*ca+y*sa, s=FL/max(8,depth)
    return [800+s*(u*co-v*si),450+s*(u*si+v*co),s,depth]
  }
  function draw(ps,c,w=0,close=false){
    if(!ps.length) return
    let xmin=1601,xmax=-1,ymin=901,ymax=-1,front=false
    for(const [x,y,s,z] of ps) {
      xmin=min(xmin,x); xmax=max(xmax,x); ymin=min(ymin,y); ymax=max(ymax,y)
      if(z===undefined||z>6) front=true
    }
    if(!front||xmin>1600+w||xmax<-w||ymin>900+w||ymax<-w) return
    g.beginPath(); g.moveTo(ps[0][0],ps[0][1])
    for(let i=1;i<ps.length;i++) g.lineTo(ps[i][0],ps[i][1])
    if(close) g.closePath()
    if(w>0){ g.strokeStyle=c; g.lineWidth=w; g.stroke() }
    else { g.fillStyle=c; g.fill() }
  }
  const poly=(ps,c,w=0,loop=false)=>draw(ps.map(([x,y,z])=>P(x,y,z)),c,w,loop)
  function mark(str,x,y,z,size,col,axis='z'){
    const p=P(x,y,z),q=axis==='z'?P(x,y,z-Math.sign(x)):P(x+1,y,z),r=P(x,y-1,z)
    if(p[3]<65 || size*p[2]<6 || abs(p[1]-450)>510 || abs(p[0]-800)>1140) return
    g.save(); g.transform(q[0]-p[0],q[1]-p[1],r[0]-p[0],r[1]-p[1],p[0],p[1])
    g.font='bold '+size+'px "'+family+'"'
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col
    g.fillText(str,0,0)
    g.restore()
  }
  const enamel=gradient(g,[121,31],[1250,817],'#E4DCFF','#FFFCF0','#BAAEF4','#FDFBF8')
  const purple=gradient(g,[0,290],[1600,630],'#372B71','#8770F8','#6148BD','#37215E')
  const metal=gradient(g,[0,0],[1560,700],'#322859','#463988','#29234F','#1C183A')
  g.fillStyle='#151124'
  g.fillRect(0,0,1600,900)
  // Light travels along the actual floor. Each bay senses the wave crossing
  // its foot, with the return bank powering up half a bay later.
  function rack(i,side){
    const z=269+i*pitch, x=side*229, H=759
    const a=P(x,0,z)
    if(z-cz<-205 || a[3]<-110) return
    const k=min(4,a[2]),depth=S(960,3650,z-cz)
    const start=side<0?0:101
    const elapsed=(lead-z-start)/pitch
    const lit=S(-.08,.47,elapsed)*S(14,18,f)
    const burst=sigma((elapsed-.13)*1.55)*S(12,18,f)
    const fill= (l,b,r,t,c,u=0) => {
      const v=x-side*u
      poly([[v,b,z+l],[v,b,z+r],[v,t,z+r],[v,t,z+l]],c)
    }
    const panel=(b,h,c,u=0)=>fill(-103,b,103,b+h,c,u)
    const face=(l,b,r,t,c)=>poly([[side*l,b,z-114],[side*r,b,z-114],[side*r,t,z-114],[side*l,t,z-114]],c)
    // Mirror the lamp shapes under their own feet. Glass darkens reflections.
    fill(-109,-H,109,-2,'#201943')
    fill(-105,-H,105,-3,on(.17*lit,'#9180FF'))
    fill(-92,-H,-86,-1,on(.56*lit,'#D8D1FF'))
    fill(82,-H,93,-1,on(.59*lit,'#9A87FF'))
    if(lit>.01) for(let j=0;j<8;j++){
      const y=92+72*j
      panel(-y,8,on(.41*lit,j===0?'#FFE8B4':'#9385F7'))
      fill(-67,-y-16,38,-y-13,on(.47*lit,LILAC))
    }
    fill(-109,-23,109,-17,on(.7*lit,PAPER))
    if(burst>.01) fill(-109,-460,109,-1,on(.23*burst,HOT))
    // Service gap, raised side, tall steel posts and recessed trays.
    face(227,0,618,H,'#141125')
    face(235,12,249,H-8,'#3B2D63')
    face(252,12,255,H-8,on(.44,LILAC))
    if(i===0){
      // Vertical anodised louvers frame the shot from outside the aisle.
      face(263,0,612,H,metal)
      for(let k=0;k<18;k++){
        const w=266+k*19
        face(w,0,w+17,H,'#0F0D20')
        face(w,0,w+2,H,'#473A71')
      }
      face(283,113,433,349,'#100D21')
      face(288,118,428,344,'#2A234B')
      face(290,120,426,342,'#161329')
      face(298,129,301,335,'#A78EF4')
      face(305,128,307,335,'#635596')
      mark(side<0?'A':'B',side*365,243,z-116,91,'#8676B1','x')
      mark('TENSOR',side*365,185,z-116,19,'#AB9ED1','x')
      for(let j=0;j<6;j++){
        const n=326+j*14
        face(n,155,n+9,159,on(.77,j?'#72608A':'#A76446'))
      }
    }
    fill(-113,0,113,H,'#0A091C')
    fill(-110,3,110,H-4,metal)
    fill(-103,18,103,H-11,'#131025')
    panel(0,13,'#141026')
    panel(15,10,lit>.5?'#9283E6':'#4B4076')
    panel(26,4,on(.93*lit,'#EEE9FF'))
    for(const r of [-1,1]){
      const p=r*101
      fill(p-5,24,p+6,H-11,'#473D71',3)
      fill(p-4,25,p-2,H-11,on(.38,LILAC),3)
      fill(p-6,24,p-2,25+697*lit,on(lit*.91,PAPER),3)
      fill(p+1,24,p+5,25+684*lit,on(lit*.91,'#8B64FF'),3)
    }
    fill(-92,39,92,H-22,'#09081A')
    fill(-89,43,89,H-35,'#201A3A')
    const mask=lit*(1-.64*depth)
    const hotFloor=burst*S(16,21,f)
    fill(-88,43,88,H-34,on(.48*mask,'#7153C6'))
    if(hotFloor>.01) fill(-87,45,87,707,on(hotFloor*.35,'#FD5924'))
    for(let j=0;j<9;j++){
      const y=74+j*67
      const lamp= S(-.09,.39,elapsed-j*.055)*S(14,18,f)
      const hit=sigma((elapsed-.17-j*.055)*3)*S(13,18,f)
      fill(-82,y,82,y+59,'#0D0A22')
      fill(-80,y+2,80,y+56,on(.67,'#2F2852'))
      fill(-79,y+5,79,y+7,'#4F4284')
      fill(-77,y+8,77,y+18,on(.99*lamp,'#8062FD'))
      fill(-77,y+11,77,y+15,on(.98*lamp,'#EEE9FF'))
      if(hit>.02) fill(-77,y+9,77,y+17,on(.95*hit,'#FFAF72'))
      if(k>.25) {
        fill(-73,y+21,73,y+48,'#110E25')
        for(let h=0;h<6;h++){
          const w=-71+h*24
          fill(w,y+24,w+20,y+44,'#2B224A')
          if((h+j+i)%4===0) continue
          fill(w+2,y+26,w+10,y+30,on(lamp*.88,(i+h+j)%7?'#C8BBFF':'#FF9A67'))
          if(k>.61) fill(w+2,y+33,w+18,y+35,on(.5,LILAC))
        }
      }
      if(k>.64) for(const p of [-1,1]){
        fill(81*p-3,y+9,81*p+3,y+51,'#7F6EAC',5)
        fill(81*p-2,y+13,81*p+1,y+45,on(.67*lamp,PAPER),5)
      }
    }
    for(const y of [40,691]){
      fill(-86,y,86,y+28,on(.85,'#3B2C6E'))
      fill(-86,y,86,y+28,on(mask,PAPER))
      fill(-83,y+3,-80,y+24,on(.92*mask,HOT))
      if(k>.31) mark((side<0?'A':'B')+' / '+String(i+1).padStart(2,'0'),x,y+13,z,22,lit>.5?INK:'#8676BF')
    }
    fill(-110,31,110,H-4,on(.46*(1-lit)*(1-burst),'#090715'),6)
    if(i%4===0){
      // Paired structural ribs bring the foreground briefly across the lens.
      const q=z-112
      poly([[side*190,0,q],[x,0,q],[x,H,q],[side*190,H,q]],metal)
      poly([[side*195,0,q-1],[side*200,0,q-1],[side*200,H,q-1],[side*195,H,q-1]],on(.69,'#806DB4'))
      poly([[side*199,16,q-1],[side*201,16,q-1],[side*201,H*lit+16,q-1],[side*199,H*lit+16,q-1]],on(.94*lit,PAPER))
      poly([[side*190,0,q],[side*190,0,q+17],[side*190,H,q+17],[side*190,H,q]],'#17122B')
    }
    // A wide violet pool makes the low rail read as reflected light.
    const base=P(x,23,z)
    if(lit>.01) light(g,base,145*k,'#8461FA',.48*mask,.68,roll(f))
    if(burst>.04) light(g,P(x,142,z),206*k,HOT,.56*burst)
    if(depth>.01) fill(-117,0,117,H,on(.9*depth,'#362855'),10)
  }
  function hall(){
    g.fillStyle=gradient(g,[0,0],[80,920],'#0E0B1C','#201739','#16142B')
    g.fillRect(0,0,1600,900)
    const van=P(0,0,999999)
    light(g,van,830,'#8267CD',.34)
    poly([[-850,0,cz-60],[850,0,cz-60],[850,0,Z+830],[-850,0,Z+830]],
      gradient(g,van,[van[0],van[1]+610],'#483764','#251B4B','#18152F','#281F4A'))
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const x=side*[73,147,168,174,186][j]
        const r=j===2?4:1
        poly([[x,0,cz-60],[x+r,0,cz-60],[x+r,0,Z+760],[x,0,Z+760]],j===2?'#7262AC':'#54467A')
        if(j===2) poly([[x,.2,cz-60],[x+2,.2,cz-60],[x+2,.2,lead],[x,.2,lead]],on(.84*e(18,28),LILAC))
      }
      for(const x of [48,96,140,149,163,194]){
        const w=x===140?5:2
        poly([[x*side,752,cz-70],[(x+w)*side,752,cz-70],[(x+w)*side,752,Z+730],[x*side,752,Z+730]],
          x===140?'#917FE2':'#393261')
      }
    }
    for(let i=24;i>=-2;i--){
      const z=269+i*pitch, q=z-117
      if(q<cz-80) continue
      const k=FL/max(60,q-cz)
      poly([[-222,.3,q],[222,.3,q]],'#0F0C22',max(.44,k))
      poly([[-222,.3,q+1.6],[222,.3,q+1.6]],'#4C3F74',max(.38,k*.51))
      const lit=S(z-40,z+104,lead)*e(13,20)
      poly([[-238,730,q],[-238,730,q+47],[238,730,q+47],[238,730,q]],'#433468')
      poly([[-212,701,q],[-212,734,q],[212,734,q],[212,701,q]],'#18162F')
      poly([[-212,706,q],[-212,710,q],[212,710,q],[212,706,q]],on(.44+.54*lit,LILAC))
      for(let s of [-1,1]){
        const a=s*125,b=s*181
        poly([[a,1,q+28],[b,1,q+28],[b,1,q+35],[a,1,q+35]],on(.44+.48*lit,LILAC))
        if(lit>.02 && q>cz) light(g,P(a,1,q+34),73*k,'#A798FB',.23*lit,.45)
      }
    }
    // Rear bulkhead and patch channels.
    const back=Z+690
    poly([[-704,0,back],[704,0,back],[704,790,back],[-704,790,back]],'#231C3E')
    for(let i=-3;i<=3;i++){
      let x=i*147
      poly([[x,0,back],[x+137,0,back],[x+137,777,back],[x,777,back]],'#151127')
      for(let j=0;j<16;j++){
        const y=59+j*42
        poly([[x+10,y,back],[x+129,y,back],[x+129,y+29,back],[x+10,y+29,back]],'#2F2653')
        poly([[x+12,y,back],[x+127,y,back],[x+127,y+3,back],[x+12,y+3,back]],'#8372BD')
      }
    }
    for(let i=23;i>=0;i--){
      rack(i,-1); rack(i,1)
    }
    light(g,van,462,'#6853C9',.24*(1-e(65,82)))
  }
  function connector(){
    if(f>=97) return
    g.save(); g.globalAlpha=e(30,47)
    const center=P(X,Y,Z), n=96
    const points=(r,z,l=0,h=T,steps=n)=>Array.from({length:steps+1},(_,i)=>{
      const a=mix(l,h,i/steps)
      return P(X+r*cos(a),Y-r*sin(a),Z+z)
    })
    const rim=(r,z,c,w=0,l=0,h=T,st=n)=>draw(points(r,z,l,h,st),c,w*center[2])
    const band=(r,s,z,d,l,h,c,steps=4)=>draw([...points(r,z,l,h,steps),...points(s,d,h,l,steps)],c)
    const sleeve=(r,s,z,d,c)=>{
      const a=points(r,z),b=points(s,d)
      for(let i=0;i<n;i++) {
        const p=a[i],q=a[i+1],v=b[i]
        if((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])<0)continue
        draw([p,q,b[i+1],v],c)
      }
      draw(a,c)
    }
    // Glass fibres exit the rear cable gland. At the oblique approach the
    // side of the metal barrel is visible, then the aperture fills the lens.
    if(f<93){
      const out=(r,yy,zz,c)=>{
        const path=ring(X+306,yy,r,52).map(([x,y])=>P(x,y,Z+zz))
        draw(path,c)
      }
      out(92,Y+161,681,INK)
      out(87,Y+161,680,purple)
      out(78,Y+161,679,enamel)
      out(71,Y+161,678,INK)
      const phase=e(58,79)
      for(let i=0;i<53;i++){
        const a=i*T/53
        const fiber=Array.from({length:19},(_,k)=>{
          const u=k/18,q=S(.13,.98,u)
          return P(X+306*q+51*cos(a),Y+161*q+55*sin(u*PI)+54*sin(a),Z+144+542*u)
        })
        draw(fiber,i%4?on(.67,'#7557C8'):on(.5+.48*phase,'#FF7536'),center[2]*3.6)
        if(i%4===0) draw(fiber,on(.98,'#FFD8AD'),center[2]*1.1)
      }
      sleeve(78,60,118,241,metal)
      for(let j=4;j>=0;j--) sleeve(83+j,83+j,115+j*18,124+j*18,j%2?'#221B3F':'#4D3C88')
      sleeve(128,113,54,159,metal)
      sleeve(139,139,6,100,'#332957')
      sleeve(143,139,0,24,purple)
      rim(143,0,'#A798E9',1.5)
      rim(136,0,INK)
      rim(133,0,enamel)
      for(let i=0;i<52;i++){
        const a=i*T/52
        band(131,121,0,0,a,a+.056,i%4===0?'#FF744A':'#554584')
      }
      rim(119,0,'#4C3F73',1)
      rim(114,0,INK)
      rim(110,0,purple)
      rim(103,0,'#211941')
      for(let j=0;j<8;j++) {
        const a=j*T/8
        band(108,98,0,0,a+.042,a+.65, j%2?'#BFB0FF':'#F0EFFF',14)
        band(107,100,0,0,a+.055,a+.103,HOT)
      }
      rim(96,0,'#A899F0',1)
      rim(91,0,'#483A84')
      for(const s of [-1,1]){
        const k=s===1?PI*.5:PI*1.5
        band(133,117,-.5,-.5,k-.24,k+.24,'#F3EEFE',20)
        mark(s>0?'OPTICAL':'RX / TX',X,Y+s*125,Z-.6,10,INK,'x')
      }
    }
    // A bundle of hot fibre cores seen through the transparent ferrule.
    const t=e(65,80)
    rim(85,0,INK)
    rim(82,0,on(.29+.69*t,HOT),4)
    rim(78,0,'#1D1228')
    for(let i=0;i<40;i++){
      const a=i*T/40
      band(79,66,0,8,a,a+.129,i%4===0?'#FFE1B0':'#FF713B')
      band(66,62,8,32,a,a+.135,i%2?'#B4382D':'#E55A35')
    }
    rim(66,8,on(.5+.48*t,'#FFF9D7'),1.5)
    for(let i=0;i<4;i++)rim(62,31+i*7,on(.88-i*.16,'#FF9C60'),1)
    g.restore()
    light(g,center,min(1100,181*center[2]),HOT,(.12+.37*t)*(1-e(89,95)))
  }
  function wire(){
    if(f<73)return
    // As the camera goes through the polished lip it crosses to a side
    // view of the same fibre. Keep the excitation at the centre of the bore.
    const turn=e(97,110), a=.154*S(95,103,f)+(PI*.5-.154)*turn
    const vx=sin(a),vz=cos(a)
    const r=64, offset=sweep(f)
    const anchor=Z+mix(410,cz-Z+495,turn)
    const axis=(t,q=0,h=r)=>P(X+offset*495/FL+vx*t+h*cos(q)*vz,Y+h*sin(q),anchor+vz*t-vx*h*cos(q))
    g.save()
    g.globalAlpha=e(73,81)*(1-e(103,110))
    const near=min(-.001,Z+30-anchor+139*e(95,103))
    for(let i=0;i<44;i++){
      const q=i*T/44, h=55+i%6*1.61
      const entrance=u=>{
        const pt=axis(near,u,h)
        if(f<=95||f>=108)return pt
        // A finite near field, even while the ferrule crosses the lens.
        // Keep each filament visible until its own angular exit.
        const x=cos(u),y=sin(u),s=S(95,106,f)
        const radius=1940*(1-s)+114*s
        const k=1-e(102,108)
        return [mix(pt[0],800-1110*s+x*radius,k),mix(pt[1],450+y*radius,k),1,190]
      }
      const p=entrance(q), b=axis(2600,q,h)
      draw([p,b,axis(2600,q+.045,h),entrance(q+.045)],on(.3,i%3?'#B74544':'#AF86F0'))
      draw([p,b],on(.69,i%3?'#FF6742':'#FCD6BE'),1.6)
      const z=(i*787+f*34)%1271-375
      draw([axis(max(near,z-122),q,h),axis(max(near,z),q,h)],on(.77,'#FFFAD6'),2.36)
    }
    for(let i=0;i<16;i++){
      const t=near+26+i*67
      const loop=Array.from({length:80},(_,j)=>axis(t,j*T/80,r))
      draw(loop,on(.14,'#FFBC82'),1.3,true)
    }
    g.restore()
    if(f<96)return
    const x=800+offset
    const start=800*(1-e(96,107))
    for(const [w,c] of [[29,'#FA2F1D40'],[12,'#FF5A28B0'],[5,'#FF975D'],[2,'#FFE7B2']])
      draw([[min(x,start),450],[x,450]],c,w)
  }
  if(f<91) hall()
  if(f<96) connector()
  if(f>=73 && f<96){
    g.save()
    g.beginPath()
    for(let j=0;j<=92;j++){
      const a=j*T/92
      const [x,y]=P(X+62*cos(a),Y+62*sin(a),Z+28)
      if(j===0) g.moveTo(x,y)
      else g.lineTo(x,y)
    }
    g.closePath(); g.clip()
    wire()
    g.restore()
  } else wire()
  if(f>=18 && f<96){
    const ray=t=>P(sparkX(t),sparkY(t),sparkZ(t))
    const trail=Array.from({length:45},(_,i)=>ray(max(18,f-10+i*10/44))).filter(p=>p[3]>25)
    g.save()
    g.globalAlpha=1-e(79,90)
    if(f>18 && f<75){
      g.save();g.globalAlpha*=1-e(59,71)
      const refl=Array.from({length:42},(_,i)=>{
        const t=max(18,f-10+i*10/41)
        return P(sparkX(t),-sparkY(t),sparkZ(t))
      })
      draw(refl,'#FF401C2E',18)
      draw(refl,'#FF862E70',4)
      g.restore()
      light(g,P(sparkX(f),0,lead),321,HOT,.47*e(18,29)*(1-e(60,72)),.12,roll(f))
    }
    for(const [w,c] of [[26,'#FF441929'],[12,'#F5522890'],[5,'#FF9E64'],[2,'#FFF0C6']]) draw(trail,c,w)
    g.restore()
  }
  const b=f<96?P(sparkX(f),sparkY(f),lead):[800+sweep(f),450]
  const size=7+32*e(7,18)+12*sigma((f-18)/3)+19*sigma((f-78)/4)+27*sigma((f-100)/4)
  if(f<110) light(g,b,307,HOT,(.17+.47*sigma((f-18)/6))*(1-e(103,110)))
  nova(g,b[0],b[1],f>=110?39:size,true)
}
module.exports=movie
