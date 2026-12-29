// V10. The knot opens into three strings. The return reveals the fourth pane.
// LOVE / induction. The same six strands are followed continuously from
// the pendant through the long spiral and the six-lobed tightening knot.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {nova,clock}=require('./light.cjs')
const dragon=require('../../src/dragon.cjs')
const art=require('../../src/blossom7.cjs')
const {hero}=require('../../src/filament7.cjs')
const {PI,cos,sin,sqrt,pow,min,max,hypot,exp,floor}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const fract=x=>x-floor(x)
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
function pendant(g,colour=R){
 g.fillStyle=K;g.fillRect(919,523,4,21)
 g.save();g.translate(921,552);g.scale(1/9.1,1/9.1)
 g.lineWidth=30;g.strokeStyle=K;g.stroke(jewel);g.fillStyle=colour;g.fill(jewel)
 g.restore()
}
function sprite(color){
 const c=createCanvas(256,256),g=c.getContext('2d')
 const l=g.createRadialGradient(128,128,0,128,128,128)
 for(const [k,a] of [[0,'ff'],[.1,'cb'],[.23,'83'],[.48,'3a'],[.74,'10'],[1,'00']])l.addColorStop(k,color+a)
 g.fillStyle=l;g.fillRect(0,0,256,256)
 return c
}
const lilac=sprite(V),flame=sprite(R)
function glow(g,c,x,y,w,h,a){
 if(a<=0||w<=0||h<=0)return
 fade(g,a,()=>g.drawImage(c,x-w,y-h,2*w,2*h))
}
// Low-discrepancy seeds are material coordinates. No frame ever reseeds.
const randoms=sample(950,(_,i)=>[
 fract(.618033989*i+.2),fract(.754877666*i+.31),fract(.569840291*i+.17),
 fract(.438447187*i+.4),fract(.141421356*i+.7)])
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
     nova(g,x,y,7.5,true)
   })
 }
 g.restore()
 return [cx,cy]
}
const machine=require('./skies.cjs')

// Cubic retiming in beats preserves both velocity and registration at the
// joins. The flight occupies four beats, followed by a held macro shot.
const cues=[[0,0,1],[10.95,10.95,1],[12.15,11.45,.47],[14.62,13.79,.82],[16,14.5,.45],[20,16.02,.59],[21.95,17.93,.8],[22.48,18.27,.86],[23.95,20.21,1.6],[25.04,22.65,1.75],[25.46,23.67,1.4]]
function story(b){
 const i=cues.findIndex(row=>row[0]>b)
 const [t0,y0,d0]=cues[i-1],[t1,y1,d1]=cues[i]
 const d=t1-t0,u=(b-t0)/d
 return mix(y0,y1,u*u*(3-2*u))+d*u*(1-u)*((1-u)*d0-u*d1)
}
// On returning, the plate which contained the observer comes into view.
const fourth=createCanvas(1920,1080),ctx=fourth.getContext('2d')
function fillRamp(g,x,y,w,h,a,b){
 const r=g.createLinearGradient(x,y,x,y+h)
 r.addColorStop(0,a);r.addColorStop(1,b)
 g.fillStyle=r;g.fillRect(x,y,w,h)
}
function echo(g,b,d){
 const x=879-134*d,y=414-12*d,r=354-75*d
 fillRamp(g,0,0,1600,900,'#100F1C','#302453')
 glow(g,lilac,x,y,1020,679,.83)
 // An occluded moon. Its illuminated edge shrinks as the light returns.
 disk(g,x,y,r+2,L)
 disk(g,x,y,r,'#C5ABFF')
 const dx=51-49*d
 const grad=g.createLinearGradient(0,y-r,0,y+r)
 grad.addColorStop(0,'#121122');grad.addColorStop(.62,'#382B69');grad.addColorStop(1,'#7353D4')
 disk(g,x+dx,y-7+6*d,r+1,grad)
 for(let j=0;j<3;j++){
    const angle=.3+.19*b+j*T/3
    const curve=u=>{
       const a=angle+u*1.79,rad=r+19+j*6
       return [x+rad*cos(a),y+rad*sin(a)]
    }
    draw(g,sample(82,curve),'#D1C0FF63',1.76)
    disk(g,...curve(1),4.6,W)
 }
 for(let j=0;j<93;j++){
    const [u,v,q]=randoms[j]
    if(hypot(u*1600-x,v*670-y)<r)continue
    disk(g,1600*u,v*670,1+1.19*q,'#F2EFFFC7')
 }
 for(let j=0;j<3;j++){
    const a=-.36+.035*j+.06*d
    const arc=sample(192,u=>{
       const ax=(1010-95*j)*cos(u*T),ay=(98+42*j)*sin(u*T)
       return [x+cos(a)*ax-sin(a)*ay,y+sin(a)*ax+cos(a)*ay]
    })
    draw(g,arc,j===1?'#DED2FFA5':'#D9D3FF58',1.8)
 }
 const h=666-53*d
 fillRamp(g,0,h,1600,900-h,'#5940A2','#111422')
 draw(g,[[0,h],[1600,h]],L,2)
 for(let j=0;j<59;j++){
    const v=j/58,yy=h+326*v*v,[u,l,q]=randoms[170+j]
    const length=37+135*(1-v)*u
    const off=x+66*sin(.39*j+b*1.7)*v+95*l
    draw(g,[[off-length,yy],[off+length,yy]],j%3?'#F9E6FF82':'#EED3FFCC',1+v*3)
    draw(g,[[u*1600-179,yy],[u*1600+134*q,yy]],'#D8CAFF5C',1+v*2)
 }
 for(let j=0;j<23;j++){
    const line=sample(78,u=>{
       const v=u*13+j*.135+b*.65
       return [u*1600,h+130+11*j+41*sin(v*.74)+21*cos(1.4*v)]
    })
    draw(g,[...line,[1600,912],[0,912]],'#110F2132')
    draw(g,line,'#CEBEFF63',1.6)
 }
}
function inner(g,b,a,d){
 const drop=E(26.15,27.54,b),lit=S(27.08,27.54,b)
 const beat=8+(b-25.46)*1.14
 const swing=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 // The camera starts exactly on the emblem. Pull back on the same
 // undistorted profile as the opening, keeping the light on the chain.
 const tilt=-.148*E(28.29,31.08,b)
 const scale=(hero/art.radius)*pow(1.53*art.radius/hero,a)*(1-.18*d)
 const px=mix(800,1198-143*d,a),py=mix(450,320-18*d,a)
 const at=(x,y)=>{
   const u=x-art.X,v=y-art.Y
   return [px+scale*(u*cos(tilt)-v*sin(tilt)),py+scale*(u*sin(tilt)+v*cos(tilt))]
 }
 const chain=u=>{
    const v=mix(-43,154,u),w=clamp(u*197/43)
    return at(920+(cos(swing)-v*sin(swing))*w,398-43*(1-w)+w*(sin(swing)+max(0,v)*cos(swing)))
 }
 const [X,Y]=chain(1)
 g.save();g.setTransform(1.2,0,0,1.2,0,0);g.lineCap=g.lineJoin='round'
 echo(g,b,d)
 // The other side does not move with the pendant. As the thread
 // slackens its endpoint stays behind the left edge of the projection.
 const slip=S(27.74,29.76,b)
 for(let j=-1;j<2;j++){
   const string=u=>{
      const elapsed=max(0,b-27.74)
      const wave=sin(PI*u)*sin(8*elapsed+PI*2*u)*exp(-1.74*elapsed)*36*S(0,.24,elapsed)
      const sag=(24+(138+j*27)*S(27.54,30.61,b))*sin(PI*u)
      const tx=mix(723,436+18*sin(elapsed*2.7)*exp(-.88*elapsed),slip)
      const ty=mix(436,455+23*sin(elapsed*3.9)*exp(-.56*elapsed),slip)
      return [tx*u,mix(424,ty,u)+sag+j*17*sin(u*PI*2)+wave]
   }
   const c=sample(109,string)
   draw(g,c,j?'#D0BBFC7C':W,j?1.86:2.9)
   if(!j)nova(g,...c[109],7.4,false)
 }
 g.save();g.translate(px,py);g.rotate(tilt);g.scale(scale,scale);g.translate(-art.X,-art.Y)
 dragon(g,beat,[W,L,V,K],ctx=>pendant(ctx,lit>.5?R:W))
 g.restore()
 const blackout=1-S(.28,.84,a)
 if(blackout>0){
   fade(g,blackout,()=>{g.fillStyle=K;g.fillRect(-5,-5,1610,910)})
   g.save();g.translate(px,py);g.rotate(tilt)
   art.paint(g,0,0,art.radius*scale);g.restore()
 }
 const [hx,hy]=chain(drop)
 if(lit<1){
   fade(g,1-lit,()=>{
      const trail=sample(30,u=>chain(max(0,drop-u*.42)))
      draw(g,trail,R,3*scale);draw(g,trail.slice(0,15),W,1.28*scale)
      machine.ball(g,hx,hy,mix(20*art.radius/hero,11,drop)*scale)
   })
 }
 const ping=kick(b,27.5,.83)+kick(b,30.98,.76)
 glow(g,flame,X,Y,(68+51*ping)*scale,(68+51*ping)*scale,lit*(.42+ping*.49))
 glow(g,flame,X,Y,233,9,ping*.85)
 if(ping>.01)disk(g,X,Y,5*ping*scale,W)
 g.restore()
}
function finale(g,b){
 const a=E(25.46,27.8,b),d=E(27.99,31.03,b)
 inner(ctx,b,a,d)
 if(d<.0001)g.drawImage(fourth,0,0,1600,900)
 else{
   const roll=-.053*d,az=-.513*d
   const cr=cos(roll),sr=sin(roll),ca=cos(az),sa=sin(az)
   const focal=3250,dist=focal/(1600/1824-.185*d),cx=800+68*d,cy=450-46*d
   const at=(u,v,z=0)=>{
     const x=1824*(u-.5),y=1026*v-493
     const k=focal/(dist+x*sa-z*ca),w=x*ca+z*sa
     return [cx+(cr*w-sr*y)*k,cy+(sr*w+cr*y)*k+(43*800/1824)*(1-d),k]
   }
   glow(g,lilac,883,515,1400,690,.49)
   glow(g,lilac,1300,714,980,324,.31)
   for(let j=0;j<24;j++){
     const line=sample(89,u=>[u*1600,743+8*j+25*sin(u*11+.078*j+b*.6)+19*sin(u*6+.16*j)])
     draw(g,line,'#B49BFA3F',1.26)
   }
   // Three empty glass backs. Only the fourth still holds light.
   for(let j=3;j>=0;j--){
      const z=-266*d*j
      const tl=at(0,0,z),tr=at(1,0,z),br=at(1,1,z),bl=at(0,1,z)
      const edge=[tl,tr,br,bl,tl],depth=13*d
      const far0=at(1,0,z-depth),far1=at(1,1,z-depth)
      draw(g,[tr,far0,far1,br],j?'#8F7FE7AD':L)
      draw(g,[br,far1,at(0,1,z-depth),bl],V)
      if(j)draw(g,edge,'#503D9394')
      else{
         draw(g,edge,K)
         machine.project(g,fourth,tl,tr,bl,br,{roll})
      }
      fade(g,min(1,d*3),()=>{
        draw(g,edge,j?'#B29DFFC4':'#D8CFFF',j?1.8:3.2)
        draw(g,[tl,tr],W,2.6)
        draw(g,[br,bl],V,4)
        for(const [x,y] of [tl,tr,bl,br])disk(g,x,y,3,W)
      })
   }
 }
 const tx=253-56*d,ty=424-4*d
 draw(g,[[-35,ty+.005*(35+tx)],[tx,ty]],W,4)
 nova(g,tx,ty,21,false)
}
function sequence(g,f){
 clock(1772+f)
 const b=f*13/360
 g.save();g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(b<25.46){
   const t=story(b)
   const [x,y]=t<1.9?lift(g,t):[800,450]
   g.translate(x,y)
   fade(g,S(1.12,1.44,t),()=>machine(g,t))
 }else finale(g,b)
 g.restore()
}
module.exports=function loop10(g,f){dragon.withPin(g,art.pin,()=>sequence(g,f))}
