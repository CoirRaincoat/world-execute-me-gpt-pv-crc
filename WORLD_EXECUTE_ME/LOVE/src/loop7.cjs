// V7. Ear pendant sends the spark to the headpiece; the knot opens in 3D.
// LOVE / induction. The same six strands are followed continuously from
// the pendant through the long spiral and the six-lobed tightening knot.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dragon=require('./dragon.cjs')
const art=require('./blossom7.cjs')
const {route,hero,finalRoll}=require('./filament7.cjs')
const {PI,cos,sin,sqrt,pow,min,max,hypot,exp,floor}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const fract=x=>x-floor(x), wave=x=>.5+.5*cos(x)
function S(a,b,f){const u=clamp((f-a)/(b-a));return u*u*(3-2*u)}
function E(a,b,f){const u=clamp((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
function kick(t,n,d=.55){return S(-.13,.025,t-n)*(1-S(0,d,t-n))}
function draw(g,p,c,w=0){
 if(p.length<2)return
 g.beginPath();g.moveTo(p[0][0],p[0][1])
 for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.closePath();g.fillStyle=c;g.fill()}
}
function fade(g,a,fn){
 if(a<.001)return
 const opacity=g.globalAlpha
 g.globalAlpha=opacity*min(1,a);fn();g.globalAlpha=opacity
}
function sample(n,fn){const p=[];for(let i=0;i<=n;i++)p.push(fn(i/n,i));return p}
function disk(g,x,y,r,c){
 if(r<=0)return
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()
}
const jewel=new Path2D('M0 -101 C117 -310 350 -152 225 38 C164 132 55 179 0 240 C-55 179 -164 132 -225 38 C-350 -152 -117 -310 0 -101 Z')
function pendant(g){
 g.fillStyle=K;g.fillRect(919,523,4,21)
 g.save();g.translate(921,552);g.scale(1/9.1,1/9.1)
 g.lineWidth=30;g.strokeStyle=K;g.stroke(jewel);g.fillStyle=R;g.fill(jewel)
 g.restore()
}
function sprite(color){
 const c=createCanvas(256,256),g=c.getContext('2d')
 const l=g.createRadialGradient(128,128,0,128,128,128)
 for(const [k,a] of [[0,'ff'],[.1,'cb'],[.23,'83'],[.48,'3a'],[.74,'10'],[1,'00']])l.addColorStop(k,color+a)
 g.fillStyle=l;g.fillRect(0,0,256,256)
 return c
}
const lilac=sprite(V),flame=sprite(R),silver=sprite('#DFD8FF')
function glow(g,c,x,y,w,h,a){
 if(a<=0||w<=0||h<=0)return
 fade(g,a,()=>g.drawImage(c,x-w,y-h,2*w,2*h))
}
// Low-discrepancy seeds are material coordinates. No frame ever reseeds.
const randoms=sample(2377,(_,i)=>[
 fract(.618033989*i+.2),fract(.754877666*i+.31),fract(.569840291*i+.17),
 fract(.438447187*i+.4),fract(.141421356*i+.7)])
function points(g,p,c){
 if(!p.length)return
 g.beginPath()
 for(let i=0;i<p.length;i++){
   const [x,y,r]=p[i]
   if(r<.35||x<-1160||x>1160||y<-810||y>810)continue
   g.moveTo(x+r,y);g.arc(x,y,r,0,T)
 }
 g.fillStyle=c;g.fill()
}
// Match the final portrait of the preceding shot. The spark rises along
// the chain, while the camera dollies into the stationary hair ornament.
function lift(g,t){
 const beat=8+(128+t*360/13)/86
 const a=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const base=1.36,X=1148+(art.X-921)*base,Y=620+(art.Y-552)*base
 const pan=E(.04,1.53,t),push=base*pow(hero/(base*art.radius),pan)
 const cx=mix(X,800,pan),cy=mix(Y,450,pan),vanish=E(.50,1.47,t)
 g.save();g.translate(cx,cy);g.scale(push,push);g.translate(-art.X,-art.Y)
 if(vanish<1){
   dragon(g,beat,[W,L,V,K],pendant)
   fade(g,vanish,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,4800,3500)})
 }
 fade(g,1-E(1.29,1.67,t),()=>art.pin(g))
 const progress=S(.045,.95,t)
 const loc=u=>{
    const v=mix(154,-43,u)
    return [920+(cos(a)-v*sin(a))*(1-S(.63,1,u)),398+sin(a)+v*cos(a)]
 }
 const [x,y]=loc(progress)
 const amount=S(0,.22,t)*(1-S(.76,1.18,t))
 if(amount>0){
   const comet=sample(30,u=>loc(max(0,progress-.29*u)))
   fade(g,amount,()=>{
     draw(g,comet,R,3.9);draw(g,comet.slice(0,10),'#FFF4D9',1.8)
     glow(g,flame,x,y,53,53,.85);disk(g,x,y,5,R);disk(g,x,y,2.6,W)
   })
 }
 g.restore()
 return [cx,cy]
}
function lens(yaw,pitch,roll,d,zoom){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),h=sin(pitch),m=cos(roll),n=sin(roll)
 return (x,y,z)=>{
   const u=a*x+b*z,v=h*b*x+c*y-h*a*z,w=-b*c*x+h*y+c*a*z,k=zoom*d/max(115,d-w)
   return [(m*u-n*v)*k,(n*u+m*v)*k,k]
 }
}
function world(t){
 const take=S(.36,1.46,t)
 const tunnel=E(6.13,8.67,t),bind=E(14.43,16.88,t),run=tunnel-bind
 const coil=1-tunnel
 const reach=E(2.76,4.04,t)-E(4.92,6.64,t)
 const dip=E(15.22,16.88,t)-E(17.13,19.34,t)
 const fold=E(18.64,19.54,t)
 const turn=E(19.82,20.56,t)+E(20.8,21.58,t)+E(21.85,22.72,t)
 const accent=kick(t,2)+kick(t,3)+kick(t,4,.74)+kick(t,5)+kick(t,6)+kick(t,8)+kick(t,10)+kick(t,12)+kick(t,14)+kick(t,16)+kick(t,19)+kick(t,21)+kick(t,22)
 const lock=E(17.3,22.32,t)
 const zoom=mix(.91+.4*reach+.18*dip+.15*E(18,19,t)-.19*E(19.24,20.25,t)+.073*accent,1,lock)
 const yaw=coil*(.39*sin(1.22*t)-.76*reach)+dip*.96
 const pitch=coil*(.21+.19*sin(1.39*t))-.39*dip
 const roll=coil*(.34*t+1.14*reach)+run*(2.21+.29*(t-6.5)) +bind*(4.32+turn*PI/3)
 const opening=1-E(1.38,3.02,t)
 // Enter on the nearest equivalent camera angle to avoid a full extra roll.
 const cam=lens(yaw*(1-opening),pitch*(1-opening),mix(roll,finalRoll-T,opening),1580,mix(zoom,1,opening))
 const shift=153*(1-fold)*sin(1.23*t)
 const camX=shift*run,camY=run*93*cos(1.5*t)
 const spin=1.26*t+.33*sin(2.3*t)
 const pinch=E(20.76,21.24,t)+E(21.74,22.19,t)
 const converge=E(11.9,14.41,t)
 const head=mix(.51+.104*sin(t*2)+.13*(1-E(8,9.1,t)),.02,converge)
 const open=S(.38,2.01,t)
 const drift=run*E(7.6,14.76,t)
 // Frames at the entrance, the bore and the exit have the same parameter
 // u. Twist and depth are changed in that frame, never by dissolving paths.
 function strand(j,u){
   const base=j*T/6
   const a=PI*u+(j%2)*PI+spin
   const orbit=floor(j/2)*PI/3+.22*t
   const r=(249+34*floor(j/2)+23*cos(a*2)+39*accent)*open
   const v=r*sin(a),c=r*cos(a),lean=.37+.24*sin(t*1.36+.85*floor(j/2))
   let x=(cos(orbit)*c-sin(orbit)*v*lean)*coil
   let y=(sin(orbit)*c+cos(orbit)*v*lean)*coil
   let z=(v*sqrt(1-lean*lean))*coil
   if(run>0){
     const twist=base+5.16*u+.28*(t-8)+.69*drift+.16*sin(8*u-t*1.8)
     const radius=(389+52*sin(u*9-t*2.4)+47*accent)*S(-.11,.34,u)
     x+=run*(radius*cos(twist)-camX*(u-.24)*1.7)
     y+=run*(radius*sin(twist)-camY*(u-.24)*1.7)
     z+=run*(u*2360-985)
   }
   if(bind>0){
     const s=sin(u*PI),clampIn=E(16+j%3,16.9+j%3,t)
     const theta=base+1.04*cos(u*PI)+.32*sin(T*u)+.22*sin(1.35*t)*(.99-fold)
     const hole=106+189*(1-clampIn)-pinch*33
     const radius=hole+(309-pinch*16+26*accent)*s*s+37*sin(2*PI*u)
     x+=bind*radius*cos(theta);y+=bind*radius*sin(theta)
     z+=bind*((117-20*pinch)*sin(T*u)+195*(1-clampIn)+.16*radius*cos(theta))
   }
   // The two opposing strands in a pair take up tension together.
   const st=E(17.3+(j%3)*.61,20.96+(j%3)*.64,t)
   const shape=max(st,opening)
   if(shape>0){
      const [tx,ty]=route(j,u)
      const sw=sin(shape*PI)
      x=mix(x,tx,shape);y=mix(y,ty,shape)
      z=z*(1-shape)+sw*58*sin(u*T+j*PI/3)
   }
   return cam(x,y,z)
 }
 return {t,take,coil,run,bind,accent,head,open,strand,cam,pinch,converge,opening,lock,roll,
   aim:cam(camX*.404,camY*.404,-985*run),
   x:194*reach-158*dip,y:55*reach+46*dip}
}

// Draw silk in the projected transverse frame; every fibre shares the
// same bent centreline but has its own twist and travelling caustic.
const N=144
function weave(g,q){
 const {open,t,strand,coil,run,bind,accent,head,converge}=q
 const tracks=[],dust=[[],[],[],[]],lights=[]
 for(let j=0;j<6;j++){
   const line=sample(N,u=>strand(j,u))
   let z=0
   for(let i=0;i<=N;i++){
     const a=line[max(0,i-1)],b=line[min(N,i+1)],p=line[i],u=i/N
     const dx=b[0]-a[0],dy=b[1]-a[1],m=max(.15,hypot(dx,dy))
     const twist=u*8.2+j*1.6-t*1.51
     const width=mix((12+25*wave(twist)+19*run+16*bind)*open*(.19+.81*pow(sin(PI*u),.65))*min(p[2],3.4),hero*3.54/60.52,max(q.lock,q.opening))
     p.push(-dy/m*width,dx/m*width,twist)
     z+=p[2]
   }
   tracks.push({line,j,z:z/(N+1)})
 }
 for(const {line,j,z} of tracks.sort((a,b)=>a.z-b.z)){
   function edge(s,v=0){
     return line.map(p=>{
       const n=s+v*cos(p[5])
       return [p[0]+n*p[3],p[1]+n*p[4]]
     })
   }
   function along(u,s){
     const i=min(N-1,floor(u*N)),a=line[i],b=line[i+1],f=u*N-i
     return [mix(a[0]+s*a[3],b[0]+s*b[3],f),mix(a[1]+s*a[4],b[1]+s*b[4],f),mix(a[2],b[2],f)]
   }
   const top=edge(1),bottom=edge(-1),middle=edge(.05,.43)
   const sheen=g.createLinearGradient(line[0][0],line[0][1],line[N][0]+.01,line[N][1])
   sheen.addColorStop(0,'#7954FF21');sheen.addColorStop(.34,'#7954FF80')
   sheen.addColorStop(.63,'#DBD6FF93');sheen.addColorStop(.88,'#9462F450');sheen.addColorStop(1,'#8466FF15')
   const w=min(1.8,z)*(.96+.22*accent)
   fade(g,.76*w,()=>{
     draw(g,top.concat(bottom.slice().reverse()),sheen)
     draw(g,edge(.14,.51).concat(edge(-.47,.40).reverse()),'#966AFF61')
     draw(g,middle.concat(edge(.2,.43).reverse()),'#F6F1FF80')
     draw(g,top,'#E7E6FFB8',1.6*w)
     draw(g,bottom,'#B4A4FFB0',1.16*w)
     draw(g,edge(.38,-.28),'#F1E1FF77',1.3*w)
     for(let i=0;i<4;i++)draw(g,edge(-1.4+.92*i,.33*cos(j+i)),'#C5B0FF76',1*w)
   })
   draw(g,middle,j%2?'#EBE7FFC0':'#AE92FFE9',2.15*w)
   const phase0=T*(.227*t+j*.167),phase1=T*(.263*t+.5*(j%2))
   const active=coil*wave(phase0)+run*head+bind*wave(phase1)
   const strength=(1-.86*converge*run)*S(1.25,1.91,t)*(1-S(20.46,22.34,t))
   for(let n=0;n<46;n++){
     const [a,b,c,d,l]=randoms[211*j+n]
     const u=fract(a+t*(.074+.068*d)+run*.28*(t-8))
     const h=(b+c-1)*(1.88+3.3*pow(d,4))+.37*cos(u*6-t+j)
     const [x,y,k]=along(u,h)
     const r=(2.44+3.22*l*l)*(min(k,2.3))*(.23+.77*wave(11*u-2*t+j+l))*(.25+.75*sin(PI*u))
     dust[l<.63?0:1].push([x,y,r])
   }
   // Streaks are parameter windows with a gold-hot tip. Tails taper by
   // width instead of fading the entire path, keeping travel legible.
   const power=strength*S(0,.05,active)*S(1,.92,active)
   const dir=run+coil*sin(phase0)+bind*sin(phase1)
   const length=(.12+.11*run+.07*accent)
   const tail=sample(26,u=>along(clamp(active+dir*u*length),.16*cos(u*3+j)))
   const [x,y,k]=tail[0]
   for(let n=0;n<14;n++){
      const [a,b,c,d]=randoms[j*299+n]
      const u=clamp(active+dir*a*a*length)
      const p=along(u,(b+c-1)*(.48+1.7*a))
      dust[2+(d>.75?1:0)].push([p[0],p[1],(1.8+3.45*d)*min(2,p[2])*(1-a*.7)*power])
   }
   const zz=min(2,k)
   fade(g,power,()=>{
     draw(g,tail,'#FF492344',20*zz)
     draw(g,tail.slice(0,21),'#FF431F97',9*zz)
     draw(g,tail.slice(0,14),R,5.1*zz)
     draw(g,tail.slice(0,6),'#FFDAB6',2.7*zz)
   })
   lights.push([x,y,(53+38*accent)*zz,power])
 }
 points(g,dust[0],'#A997FFBB');points(g,dust[1],'#FFFEFAEE')
 points(g,dust[2],R);points(g,dust[3],'#FFE6C6')
 for(const [x,y,r,a] of lights){
   glow(g,flame,x,y,r,r,a*.82)
   disk(g,x,y,6.37*a,W)
 }
}
function field(g,q){
 const {t,run,accent,bind,coil}=q
 const p=[],s=[]
 for(let i=0;i<123;i++){
    const [u,v,w,h,d]=randoms[1540+i],z=fract(h+.102*t+.42*run)
    const r=(154+800*u)/(1.82-z*1.42)
    const a=v*T+.055*t+.7*run+z*.2
    const x=r*cos(a),y=r*sin(a)
    const size=(1+2.78*d*d)*sin(PI*z)
    if(x<-1000||x>1000||y<-600||y>600)continue
    p.push([x,y,size])
    if(run>.01&&d>.52)s.push([x,y,x*(1+.033*run),y*(1+.033*run)])
 }
 points(g,p,'#C9C7FF75')
 if(s.length){
   g.beginPath()
   for(const [x,y,a,b] of s){g.moveTo(x,y);g.lineTo(a,b)}
   g.strokeStyle='#B09DF953';g.lineWidth=1.28;g.stroke()
 }
 // Wisps leave the lens on the outward pressure front of a downbeat.
 for(const hit of [2,4,6,8,10,12,14,16,19,21,22]){
   const f=(t-hit)/1.62
   if(f<=0||f>1)continue
   const z=1-pow(1-f,2.3)
   g.beginPath()
   for(let i=0;i<46;i++){
     const [u,v,w,h]=randoms[hit*64+i],a=u*T+.2*z
     const r=45+(555+476*v)*z
     const l=(14+102*h)*sin(PI*f)
     g.moveTo(r*cos(a),.86*r*sin(a))
     g.lineTo((r+l)*cos(a),.86*(r+l)*sin(a))
   }
   fade(g,sin(PI*f)*.45,()=>{g.lineWidth=1.77;g.strokeStyle=hit===14?R:L;g.stroke()})
 }
}
// The heart is only literal on the ear. In free space it is an ember
// sustained by a toroidal current, with a dark cavity in its centre.
function core(g,q){
 const {t,accent,run,aim,pinch}=q
 const glowUp=S(.18,1.52,t)
 const flare=kick(t,14,.91)+kick(t,21,.89)+kick(t,22,1.03)
 const radius=(35+31*glowUp+14*accent+34*flare-16*pinch)*(1-.48*run)
 const [x,y]=aim
 glow(g,flame,x,y,radius*3,radius*3,.42+flare*.39)
 glow(g,flame,x,y,radius*5,radius*.17,.2+.57*flare)
 const p=[],s=[],f=[]
 // The circulating filament is unbroken at the tip; only three sections
 // catch the light. Their contours retain the silhouette of the pendant.
 const spread=S(.45,1.76,t)
 const path=(u,j)=>{
    const a=u*T+j*2.0943951+.57*t
    const b=3*a+1.37*j-2.27*t
    const r=radius*(.86+.13*sin(b)+.065*cos(2*a+.64*j))
    const x0=40*pow(sin(a),3)
    const y0=-2.49*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))
    return [x+mix(x0,r*cos(a),spread),
            y+mix(y0,r*sin(a)*(.8+.13*sin(t*1.66))+.19*radius*cos(b),spread)]
 }
 const fiber=radius/56
 for(let j=0;j<3;j++){
   const wire=sample(72,u=>path(u,j))
   draw(g,wire,'#FF563E48',10*fiber)
   draw(g,wire,j===1?'#FF8651':R,(j?2.9:4.6)*fiber)
   draw(g,wire.slice(13,24),'#FFF0CF',2*fiber)
   const [xx,yy]=wire[13]
   glow(g,flame,xx,yy,39*fiber,39*fiber,.74)
   disk(g,xx,yy,3.2*fiber,W)
 }
 for(let i=0;i<78;i++){
    const [u,v,w,h,l]=randoms[i]
    const a=T*u+t*(.74+.59*h),b=T*v+.86*t+1.2*cos(a*3)
    const r=radius*(.81+(.19+.17*h)*cos(b)+.27*pow(w,5))
    const z=radius*.34*sin(b)
    const initial=1-S(.12+h*.41,1.3+h*.45,t)
    const ix=40*pow(sin(a),3),iy=-2.49*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))
    const x1=x+mix(r*cos(a),ix,initial)
    const y1=y+mix(r*sin(a)*(.79+.17*sin(t*1.66))+z*.56,iy,initial)
    const size=(1.43+3.6*l*l)*(.6+.44*wave(a*3+t))
    ;(l>.91?s:w>.73?f:p).push([x1,y1,size])
 }
 points(g,p,'#FF5024EA');points(g,f,'#FF9264');points(g,s,'#FFE6CC')
}
function machine(g,t){
 const q=world(t),fixed=E(21.49,22.85,t)
 g.save();g.translate(q.x,q.y)
 fade(g,q.take,()=>{
   glow(g,lilac,0,0,843,685,.25)
   field(g,q)
   fade(g,(1-fixed*fixed)*S(1.08,1.48,t),()=>weave(g,q))
 })
 fade(g,S(1.0,1.88,t)*(1-E(18.89,21.65,t)),()=>core(g,q))
 // At full resolution the outline is the same compound path as the pin,
 // including the hexagonal opening and all six over/under junctions.
 if(fixed>0){
   g.save();g.rotate(q.roll-finalRoll)
   fade(g,1-(1-fixed)**2,()=>art.paint(g,0,0,hero,fixed*fixed))
   g.restore()
 }
 g.restore()
}

// Rather than windows, a second image is held in each optical fold.
// The zoom has a fixed point in the innermost reflection.
function fold(g,t){
 const dust=[]
 glow(g,lilac,0,0,394,414,.22)
 for(let j=0;j<11;j++){
   const r=291+j*4.74+13*cos(.75*t+.55*j)
   const a=.31*j+1.15*t
   const curve=u=>{
     const k=a+T*u
     return [r*cos(k)+33*sin(2*k+a*.4),.9*r*sin(k)+24*sin(k*3+a*.34)]
   }
   draw(g,sample(62,u=>curve(u*(.45+.13*sin(a)))),j%3?'#B5A4FF70':'#F7EEFFE0',j%3?1.13:2.17)
   for(let i=0;i<14;i++){
     const [u,v,w]=randoms[67*j+i],p=curve(u)
     dust.push([p[0]+45*(v-.5),p[1]+43*(w-.5),2.35+2.09*w*w])
   }
 }
 points(g,dust,'#E5DFFFBC')
}
const step=.395,dx=-410
function recurse(g,t){
 const a=E(23.67,26.07,t),b=E(26.14,28.16,t),c=E(28.33,30.79,t)
 const mounted=1.31*art.radius/hero
 const r=pow(mounted,a-1),depth=2-b-c,scale=pow(step,-depth)*r
 const centre=dx*(1-pow(step,depth))/(1-step)
 const offset=(1-a/r)*pow(step,2)
 const bx=9.3+.55*t
 const px=1170+1.31*(art.X-921),py=569+1.31*(art.Y-552)
 g.save();g.translate(800,450)
 g.rotate(-.18*sin(PI*a)+.22*sin(PI*b)-.19*sin(PI*c))
 g.scale(scale,scale)
 g.translate(-centre-(px-800)*offset,-(py-450)*offset)
 function layer(n){
   const visible=[S(.26,.86,a),S(.012,.37,b),S(.012,.37,c)][n]
   g.save()
   if(visible>0){
     glow(g,lilac,280,10,648,580,.28)
     const dust=[]
     for(let k=0;k<67;k++){
       const [u,v,w]=randoms[330*n+k]
       dust.push([1600*(u-.5),872*(v-.5)+28*cos(t+w*T),w*3.33])
     }
     points(g,dust,'#E2D9FF96')
     if(n){
       for(let j=0;j<5;j++){
         const line=sample(61,u=>[
           dx+u*(px-800-dx),
           (py-450)*u+sin(PI*u)*((j-2)*42+32*sin(u*9+j*1.3-t*2.54))
         ])
         draw(g,line,j===2?'#FF5E31B9':'#A698FF98',j===2?3:1.5)
       }
     }
     g.save();g.translate(370,119);g.scale(1.31,1.31);g.translate(-921,-552)
     dragon(g,bx+n*.28,n===1?[L,'#AD90FF',V,K]:[W,L,V,K],pendant)
     g.restore()
     fade(g,1-visible,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,3600,2600)})
   }
   if(n===0){
     g.save();g.translate(px-800,py-450);g.scale(mounted,mounted)
     fade(g,1-S(.05,.76,a),()=>machine(g,t))
     if(a<1)art.paint(g,0,0,hero)
     g.restore()
   }else{
     g.save();g.translate(dx,0)
     if(visible>0){
        const dark=g.createRadialGradient(0,0,185,0,0,384)
        dark.addColorStop(0,K);dark.addColorStop(.58,K);dark.addColorStop(1,'#13121E00')
        disk(g,0,0,384,dark)
     }
     g.save()
     g.beginPath();g.ellipse(0,0,340+73*(1-visible),254+100*(1-visible),0,0,T);g.clip()
     g.scale(step,step);layer(n-1);g.restore()
     fade(g,visible,()=>fold(g,t+.47*n))
     g.restore()
   }
   const flare=kick(t,25+2.28*n,.79)+kick(t,31,.85)
   const xx=370-18*.09*10*(sin((bx+n*.28)*PI/4)+.26*sin((bx+n*.28)*PI/2))
   glow(g,flame,xx,119,99+68*flare,99+68*flare,.51*visible)
   glow(g,flame,xx,119,215,12,flare*visible*.66)
   g.restore()
 }
 layer(2);g.restore()
}
function sequence(g,f){
 const t=f*13/360
 g.save();g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(t<23.67){
   const [x,y]=t<1.9?lift(g,t):[800,450]
   g.translate(x,y)
   fade(g,S(1.12,1.44,t),()=>machine(g,t))
 }else recurse(g,t)
 g.restore()
}
module.exports=function loop7(g,f){dragon.withPin(g,art.pin,()=>sequence(g,f))}
