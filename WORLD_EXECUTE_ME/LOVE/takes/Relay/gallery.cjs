'use strict'
// RUNTIME / The two source-code braces unfold into a bevelled corridor.
// Preserve the TRACE portrait, pin and Coast dolly through the release.
const previous=require('../Rush/chorus.cjs')
const machine=require('../Rush/skies.cjs')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {nova,clock}=require('../C1-silhouette/light.cjs')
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
 dragon.withPin(g,art.pin,()=>dragon(g,beat,[W,L,V,K],ctx=>pendant(ctx,lit>.5?R:W)))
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

// Each mirror gets a live copy of the same instant. Downsample before the
// perspective pass, so the distant copies disappear optically, without
// introducing a cap on the number of visible levels.
const copies=Array.from({length:3},()=>createCanvas(704,396))
const mipCanvases=new WeakMap()
function texture(canvas){
 let pyramid=mipCanvases.get(canvas)
 if(!pyramid){
   pyramid=[canvas]
   while(pyramid.at(-1).width>25){
     const p=pyramid.at(-1)
     pyramid.push(createCanvas(Math.round(p.width/2),Math.round(p.height/2)))
   }
   mipCanvases.set(canvas,pyramid)
 }
 return pyramid.map((p,i)=>{
   if(i)p.getContext('2d').drawImage(pyramid[i-1],0,0,p.width,p.height)
   const data=p.data()
   return {w:p.width,h:p.height,pixels:new Uint32Array(data.buffer,data.byteOffset,data.length>>2)}
 })
}
function moments(f){
 // Coast outside the original cut without entering the old iris wipes.
 const local=f<861?f:861+30*(1-exp(-(f-861)/30))
 const t=(local-768)/117
 const shots=[258+44*t,178+43*t,101+42*t]
 return copies.map((c,i)=>{
   const g=c.getContext('2d')
   g.save();g.scale(c.width/1600,c.width/1600)
   previous(g,shots[i]);g.restore()
   return texture(c)
 })
}
const spin=require('../Still/spin.cjs')
const unit=1.2,width=2496,height=2712,ox=240,oy=680
const room=createCanvas(width,height),wall=room.getContext('2d')
const layer=createCanvas(width,height),ink=layer.getContext('2d')
const pixels=ink.createImageData(width,height),data=new Uint32Array(pixels.data.buffer)
const ice=sprite('#B9C5FF'),amber=sprite('#FF926C'),gold=sprite('#FFE9C0')
const {crossing,velocity,peak}=require('../Coast/travel.cjs')
function rig(f){
 const first=E(767.8,785,f),second=E(793.5,812,f)
 const spread=E(821.5,839,f)
 const flight=.73*S(822,840,f)+.27*S(828,889,f)
 const travel=crossing(f)
 const speed=clamp(velocity(f)/peak)
 const yaw=.17*first+.21*second+.53*flight
 const h=900*pow(.73,first)*pow(.71,second)*pow(.622,flight)
 const w=h*16/9*cos(yaw)
 const x=800+204*first+148*second+290*flight
 const y=450-3*first-11*second-78*flight
 const vx=95-164*second+869*spread
 const vy=424+60*first+103*second-39*spread
 const roll=-.046*first-.043*second+.089*spread+.063*speed*speed
 const q=.544+.027*second+.101*flight
 return {first,second,spread,flight,yaw,h,w,x,y,vx,vy,roll,q,travel,speed}
}
// Inverse projective sampling on a vertical plane. Each column has a
// different depth. It is important that the reflection has opposite parity.
function expose(p,stack,reflection,opacity,fog){
 const {x,y,w,h,slant,dir,vp}=p
 if(opacity<.005||w<.65)return
 let level=0
 while(level+1<stack.length&&stack[level+1].h>=h*unit*.87)level++
 const {w:sw,h:sh,pixels:src}=stack[level]
 const x0=max(0,Math.ceil((x-w/2+ox)*unit-.5)),x1=min(width,Math.ceil((x+w/2+ox)*unit-.5))
 const t=(1-fog)*256|0,alpha=(255*opacity+.5)|0
 const r=(1-t/256)*138|0,g=(1-t/256)*114|0,b=(1-t/256)*217|0
 for(let X=x0;X<x1;X++){
    let a=((X+.5)/unit-ox-x)/w+.5
    if(dir<0)a=1-a
    const z=1+slant*(2*a-1),hs=h*z
    const mid=vp+(y-vp)*z
    const top=(mid+(reflection?.634:-.5)*hs+oy)*unit
    const bottom=top+hs*unit
    const start=max(0,Math.ceil(top-.5)),end=min(height,Math.ceil(bottom-.5))
    const local=a*(1+slant)/z
    const narrow=1-(p.kind===2?.18:.34)*p.flight
    const centre=p.kind===0?.66:.5
    const shift=p.kind!==0&&p.kind!==2?.167*p.flight:0
    const u=min(sw-1.001,max(0,(centre+(local-centre)*narrow+shift)*(sw-1))),ix=u|0
    const fx=(u-ix)*256|0,xm=256-fx
    let v=(start+.5-top)/(unit*hs)*(sh-1),dv=(sh-1)/(unit*hs)
    if(reflection){v=(sh-1)-v;dv=-dv}
    let index=start*width+X
    for(let Y=start;Y<end;Y++,index+=width,v+=dv){
      const j=v|0,k=j*sw+ix,fy=(v-j)*256|0,ym=256-fy
      const a=src[k],c=src[k+1],d=src[k+sw],e=src[k+sw+1]
      const p=(((a&0xff00ff)*xm+(c&0xff00ff)*fx)>>>8)&0xff00ff
      const q=(((d&0xff00ff)*xm+(e&0xff00ff)*fx)>>>8)&0xff00ff
      const rb=(((p*ym+q*fy)>>>8)&0xff00ff)
      const gr=((((a&0xff00)*xm+(c&0xff00)*fx)>>>8)&0xff00)*ym+((((d&0xff00)*xm+(e&0xff00)*fx)>>>8)&0xff00)*fy
      const rr=r+(((rb&255)*t)>>8),gg=g+((gr*t)>>>24),bb=b+(((rb>>>16)*t)>>8)
      const a8=reflection?alpha*(1-(Y+.5-top)/(bottom-top))**2|0:alpha
      data[index]=(a8<<24)|(bb<<16)|(gg<<8)|rr
    }
 }
}
function corners(p,margin=0){
 const {dir,y,x,vp,w,h,slant}=p
 const point=(s,u)=>[x+dir*(w/2+margin)*s,vp+(y-vp+(h/2+margin)*u)*(1+slant*s)]
 return [point(-1,-1),point(1,-1),point(1,1),point(-1,1)]
}
function line(g,a,b,color,s){draw(g,[a,b],color,s)}
function rim(g,p,hot,show){
 const {h,w,r,dir,i}=p
 if(w<3||show<.01)return
 const k=min(1.1,h/335),edge=max(.63,2.3*k)
 const [a,b,c,d]=corners(p)
 fade(g,show,()=>{
   const side=dir*max(1.2,k*8)
   const bt=[b[0]+side,b[1]+1.78*k],ct=[c[0]+side,c[1]-k]
   draw(g,[b,bt,ct,c],'#6143BB')
   line(g,bt,ct,'#B39AFE',max(.6,edge*.53))
   line(g,a,b,'#FFF9EE',edge)
   line(g,b,c,'#F6F3FF',edge*.82)
   line(g,a,d,'#CDC2FF',edge*.83)
   line(g,c,d,'#9F87FF',1.25*edge)
   if(w>46){
     for(const t of [a,b,c,d])disk(g,...t,2.44*k,W)
     const key=(u,t)=>[mix(b[0],c[0],u)+dir*t*k,mix(b[1],c[1],u)]
     line(g,key(.05,12),key(.95,12),'#D7C9FF8C',1.14*k)
     line(g,key(.42,12),key(.58,12),'#EAE7FF',3*k)
   }
   if(hot>.01){
     const q=1-(1-hot)**2
     fade(g,q,()=>{
       line(g,c,d,'#FF795D',4.9*k)
       glow(g,flame,d[0],d[1],60*k,60*k,.97)
       glow(g,gold,d[0],d[1],89*k,7*k,.92)
       disk(g,...d,4.2*k,W)
     })
   }
 })
}

function atmosphere(g,cam,f){
 const {vx,vy,x,y,h,spread,flight,first,second}=cam
 const l=vx,t=vy
 g.fillStyle='#0E0C1D';g.fillRect(-ox,-oy,width/unit,height/unit)
 const dawn=g.createRadialGradient(l,t,0,l,t,1300)
 for(const [d,c] of [[0,'#DBC2FF'],[.038,'#AD91FF'],[.17,'#6146B5'],[.4,'#34255D'],[.76,'#16132C'],[1,'#0D0D19']])dawn.addColorStop(d,c)
 g.fillStyle=dawn;g.fillRect(-ox,-oy,width/unit,height/unit)
 glow(g,amber,l,t,1000,211,spread*.86)
 glow(g,gold,l,t,970,64,spread*.86)
 glow(g,lilac,1210,t-385,1000,595,.66)
 for(let j=0;j<112;j++){
   const [a,b,k]=randoms[j]
   const depth=.27+.34*k+.29*flight
   const X=l+(a*2740-1050)*depth,Y=t-1080*b*depth
   disk(g,X,Y,.69+.9*k,'#F8EDFFB3')
 }
 // The sea is continuous with the one inside the returning image.
 fillRamp(g,-ox,t,width/unit,1200,'#866AC4','#131124')
 const haze=g.createLinearGradient(0,t,0,t+435)
 haze.addColorStop(0,'#ECD4FF');haze.addColorStop(.046,'#6D50B3')
 haze.addColorStop(.26,'#38296B');haze.addColorStop(1,'#110F22')
 g.fillStyle=haze;g.fillRect(-ox,t,width/unit,height/unit)
 glow(g,ice,l,t,1090,36,1)
 for(let i=0;i<18;i++){
   const u=i/17,span=.06+u*.94
   const yy=t+span*span*670
   line(g,[-ox,yy],[1600+ox,yy],'#C1ACFF27',1.08)
 }
 for(let i=0;i<235;i++){
   const [u,v,a,z]=randoms[243+i]
   const y=t+v*v*598,xx=l+(u-.5)*((i%3)?290+780*v:3500)
   const w=(18+a*121)*(.3+v*2)
   line(g,[xx-w,y],[xx+w,y],(i%3?'#DDD2FF4F':'#DFDBFF2F'),.65+v*1.6)
 }
 fade(g,1-spread,()=>{for(let j=0;j<3;j++){
   const r=420+65*j+152*(1-flight)
   const path=sample(138,a=>[l+r*cos(a*PI),t-r*sin(a*PI)])
   draw(g,path,j===0?'#DFD7FFA3':'#CAB5FF57',1.3)
 }})
}
const D=require('../Rush/type.cjs')
const {glyph}=require('../Rush/glyph.cjs')
const condition='while (gap > 0)',call='simulate(me, you);'
const tint=s=>s==='me'?'#FF986A':s==='you'?'#C6C1FF':W
const shadowInk=sprite('#140d33')
// Centre each travelling character on the printed baseline at departure
// and on arrival. A comma or bracket has a different optical centre to m.
const metrics=createCanvas(8,8).getContext('2d')
metrics.font='600 42px "'+D.family+'"'
const centres=Array.from(call,c=>{
  const m=metrics.measureText(c)
  return (m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/84
})
// A caret flashes at the margin. Its persistence is measured in frames,
// so holding at the landing mark shortens the trail without shrinking
// the command that it carries.
function transit(g,at,f,on,off,warm){
 const shadow=warm?amber:ice,streak=warm?'#FF9663':'#ABA8FF'
 const tone=warm?'#FFE2AB':'#F1F3FF'
 const old=at(816).slice(0,2),[x,y]=at(f)
 const spark=S(on-2,on+2,f)*(1-S(off+.2,off+3,f))+.7*exp(-.5*((f-off)/.87)**2)
 const a=S(816,on-1,f)*(1-S(off+2,off+6,f))
 const d=S(on,on+2,f)*(1-S(off+.4,off+4,f))
 if(a<.001)return
 fade(g,a,()=>{
   // The lingering sliver is the only piece of ink left at the origin.
   fade(g,.77*(1-S(on+1,off+1,f)),()=>{
     glow(g,shadow,...old,36,64,.85)
     line(g,[old[0],old[1]-17],[old[0],old[1]+17],tone,3.8)
   })
   if(d>.001){
     const tail=sample(38,t=>at(f-(1-t)*5.1))
     const [sx,sy]=tail[0]
     if(hypot(x-sx,y-sy)>1){
       // Fill a single tapered path. Drawing bright individual segments
       // leaves bead-like dots at every joint of a high-speed curve.
       const ribbon=(width,color)=>{
         let nx=0,ny=0
         const edge=[],back=[]
         for(let j=0;j<tail.length;j++){
           const [ax,ay]=tail[max(0,j-1)], [bx,by]=tail[min(38,j+1)]
           const dist=hypot(bx-ax,by-ay)
           if(dist>.01){nx=(ay-by)/dist;ny=(bx-ax)/dist}
           const [px,py]=tail[j],r=width*pow(j/38,1.24)
           edge.push([px+nx*r,py+ny*r])
           back.push([px-nx*r,py-ny*r])
         }
         const lum=g.createLinearGradient(sx,sy,x,y)
         lum.addColorStop(0,color+'00')
         lum.addColorStop(.6,color+'A6')
         lum.addColorStop(1,color)
         draw(g,[...edge,...back.reverse()],lum)
       }
       fade(g,d*.32,()=>ribbon(9.5,streak))
       fade(g,d,()=>{ribbon(4.3,streak);ribbon(1.94,W)})
     }
     const tangent=sample(25,t=>{
       const [px,py]=at(f-(1-t)*3.65)
       const skew=(1-t)*18+sin(PI*t)*6
       return warm?[px-skew,py+skew*.25]:[px,py-skew]
     })
     fade(g,.72*d,()=>draw(g,tangent,tone,1.6))
   }
   glow(g,shadow,x,y,66+51*spark,80+40*spark,.74)
   glow(g,shadow,x,y,128,9,.7*spark)
   glow(g,gold,x,y,28,35,.57*spark)
   line(g,[x,y-18],[x,y+18],streak,6.1)
   line(g,[x,y-18],[x,y+18],W,3.2)
   fade(g,spark,()=>{
      const len=26+17*spark
      draw(g,[[x-len,y],[x-4,y-3],[x,y-29],[x+4,y-3],[x+len,y],
              [x+4,y+3],[x,y+29],[x-4,y+3]],tone)
      disk(g,x,y,5.6,W)
   })
 })
}
// A pen stroke moves by its cusp. The opening brace leaves the end of
// the first line and the closing one the beginning of the third. Keeping
// the paths on opposite sides of the text allows them to exchange places
// without ever reversing the outlines or tilting either one.
function source(g,cam,f){
 if(f>=841)return
 const {vx,vy,first,second,spread}=cam
 const x=vx+91-39*first+188*second-869*spread
 const y=vy-289-99*first-57*second+39*spread
 const w=D.width(' ',42),off=S(811,816,f)
 const a=1-S(816,823,f)
 fade(g,S(770,780,f)*a,()=>{
   if(f<=811)D.code(g,condition+' {',x,y,{line:26,size:42,reveal:S(771,788,f),cursor:f<788})
   else {
     D.code(g,f<=816?condition:' ',x,y,{line:26,size:42,shadow:f<817})
     D.code(g,'{',x+16*w,y,{size:42,alpha:1-off})
   }
   if(f>=794)D.code(g,f<=816?'  '+call:' ',x,y+58,{line:27,size:42,reveal:S(794,808,f),cursor:f<808,shadow:f<817})
   if(f>=805){
     D.code(g,f<=811?'}':' ',x,y+116,{line:28,size:42,alpha:S(805,809,f),shadow:f<817})
     if(f>811)D.code(g,'}',x,y+116,{size:42,alpha:1-off})
   }
   // The pen tests the residual, then travels along the invocation.
   const step=E(805,812,f),u=E(810,825,f)
   const cx=x+w*(mix(7,2,step)+18*u),cy=y+58*step
   fade(g,S(786,792,f),()=>{
     line(g,[x+7*w,y+10],[x+w*(7+7*S(786,799,f)),y+10],'#FF986A',3)
     if(u)line(g,[x+w*2,y+68],[x+w*(2+18*u),y+68],'#FF986A',3)
     glow(g,amber,cx,cy+10,57,23,.83)
     line(g,[cx,cy+5],[cx,cy+15],W,3.9)
   })
 })
 if(!off)return
 const r=projection(cam,f)
 const seat=E(828,839,f)
 const dx=mix(435,r.dx,seat)
 const centre=mix(800,r.vx,seat),mid=mix(548,r.vy,seat)+r.mid*dx
 const tiny={mid:0,roof:-.84,floor:.84,lo:.18,hi:.18}
 const handoff=1-S(833,841,f)
 fade(g,off*handoff,()=>{
   for(const dir of [-1,1]){
     const left=dir<0
     const travel=E(left?814:811,838,f)
     const widen=E(left?819:820,839,f)
     const arc=sin(PI*travel)
     const sx=x+(left?16.5:.5)*w
     const sy=y-13+(left?0:116)
     const cuspX=mix(sx+dir*9,centre+dir*dx,travel)
     const cuspY=mix(sy,mid,travel)+(left?-80:112)*arc
     // Start on the ink in the source. As the two lips diverge, the
     // material between them clears to reveal the dark return face.
     // At handoff both lips share exact projected vertices with edge().
     const glass=E(821,836,f)
     const point=(u,z=1)=>{
       const [x0,y0]=spine(tiny,u),[x1,y1]=spine(r,u)
       return [cuspX+dir*mix(22*(x0-1),dx*(x1*z-1),widen),
               cuspY+mix(22*y0,dx*(y1*z-r.mid),widen)]
     }
     const line=sample(52,u=>point(u))
     const back=sample(52,u=>point(u,.95))
     const wide=4.0+10*sin(PI*widen)
     const size=mix(wide,3.4*dx/425,glass)
     const fill=left?'#F0EAFF':'#FFB284'
     const pen=left?ice:amber
     const film=sample(52,u=>point(u,.975))
     fade(g,.36*(1-glass),()=>draw(g,film,'#241451',wide+4))
     fade(g,1-glass,()=>draw(g,film,fill,wide))
     fade(g,glass,()=>{
       const depth=g.createLinearGradient(...line[0],...line[52])
       depth.addColorStop(0,'#392488C4');depth.addColorStop(.46,'#B4A1FFB6')
       depth.addColorStop(.53,'#6048FFC6');depth.addColorStop(1,'#2C1C74CA')
       draw(g,[...line,...back.slice().reverse()],depth)
       draw(g,back,'#B9AAFFA5',.48*size)
       for(let i=0;i<=8;i++)draw(g,[point(i/8),point(i/8,.95)],'#DBC7FF83',size*.49)
       draw(g,sample(52,u=>point(u,1.016)),'#B3A0FF92',size*.41)
       draw(g,[point(.5,.951),point(.5)],W,size*1.5)
     })
     draw(g,line,fill,size)
     fade(g,glass,()=>draw(g,line,'#F6F0FF',size))
     glow(g,pen,cuspX,cuspY,19+49*arc,25+51*arc,.49*(1-glass))
   }
 })
 // The call itself moves into the space between both braces. Keep the
 // letters upright and let the final row and the pen share one baseline.
 if(f<=816)return
 // Separate the two commands at the original margin. The camera can
 // drift underneath, but the target of each jump is the settled aperture.
 const head=t=>{
   const lift=S(816,823,t)*(1-S(826,834,t))
   const s=E(821,829,t)
   const size=mix(42,43*.966*dx/425,s)
   const cx=mix(x+D.width(condition,42)/2,800,s)
   const cy=mix(y,548+r.roof*dx+.303*size,s)-65*lift
   return [cx-D.width(condition,size)/2-15,cy-.303*size,size]
 }
 const body=t=>{
   const s=E(824,833,t)
   const size=mix(42,43*dx/425,s)
   const cx=mix(x+11*w,800,s)-53*sin(PI*s)
   const cy=mix(y+58,548+r.floor*dx+.303*size,s)+22*sin(PI*s)
   return [cx-D.width(call,size)/2-15,cy-.303*size,size]
 }
 const [cx,cy,font]=head(f)
 const tx=cx+15,ty=cy+.303*font,span=D.width(condition,font)
 const [bx,by,size]=body(f)
 const s=E(824,833,f)
 const positions=centres.map((offset,i)=>[
   bx+15+(i+.5)*D.width(' ',size),
   by+(.303+offset)*size-43*sin(PI*i/19)*sin(PI*s)
 ])
 // Remember the trailing margins on their own clocks, with the cold
 // test lifting above the lip before the warm invocation breaks away.
 for(let i=0;i<=6;i++)
   glow(g,shadowInk,tx+i/6*span,cy,span*.31,font*1.65,.65*S(816,823,f))
 const crossing=S(822,824,f)*(1-S(830,832,f))
 for(const [xx,yy] of positions){
   glow(g,shadowInk,xx,yy,68,61,.56*handoff*S(817,823,f))
   if(crossing)glow(g,shadowInk,xx,yy,51,43,.7*crossing)
 }
 transit(g,head,f,821,829,false)
 transit(g,body,f,824,833,true)
 D.code(g,condition,tx,ty,{size:font,alpha:1-.08*E(821,829,f)})
 for(let i=0;i<call.length;i++){
   const c=tint(i===9||i===10?'me':i>12&&i<16?'you':'')
   glyph(g,call[i],...positions[i],size,c,handoff)
 }
}
// A brace is built as a pair of cubic curves from the port to the
// cusp. Extruding the same curve towards the vanishing point gives
// every illuminated edge a dark return face and a visible thickness.
function spine(r,t){
 const low=t>.5,s=low?2*(1-t):2*t
 const cusp=r.mid,end=low?r.floor:r.roof
 const y=u=>mix(end,cusp,u)
 if(s<.65){
    const a=s/.65,b=1-a
    return [(low?r.lo:r.hi)*b*b*b+.634*3*b*b*a+.672*3*b*a*a+.672*a*a*a,
       y(3*b*a*a*.132+.55*a*a*a)]
 }
 const a=(s-.65)/.35,b=1-a
 return [.672*b*b*b+.672*3*b*b*a+.74*3*b*a*a+a*a*a,
   y(.55*b*b*b+.914*3*b*b*a+.986*3*b*a*a+a*a*a)]
}
function edge(g,r,dir,age,hot,motion=dir){
 const {dx,vx,vy,speed}=r
 const radius=dx/425
 const point=(t,k=1)=>{
   const [x,y]=spine(r,t)
   return [vx+dir*x*dx*k,vy+y*dx*k]
 }
 const N=dx>190?52:24
 const face=sample(N,t=>point(t)),back=sample(N,t=>point(t,.95))
 const middle=face[N/2]
 const score=max(.8,radius*3.4)
 if(dx>115){
   const depth=g.createLinearGradient(...face[0],...face[N])
   depth.addColorStop(0,'#392488C4');depth.addColorStop(.46,'#B4A1FFB6')
   depth.addColorStop(.53,'#6048FFC6');depth.addColorStop(1,'#2C1C74CA')
   draw(g,[...face,...back.slice().reverse()],depth)
   draw(g,back,'#B9AAFFA5',.48*score)
   for(let i=0;i<=8;i++){
      line(g,point(i/8),point(i/8,.95),'#DBC7FF83',score*.49)
   }
   draw(g,sample(N,t=>point(t,1.016)),'#B3A0FF92',score*.41)
 }
 draw(g,face,'#F6F0FF',score)
 const s=dir===1?age:1-age
 const sweep=exp(-2.2*(s-.45)**2)
 fade(g,hot,()=>{
   draw(g,face,'#FF9162',score*1.81)
   draw(g,face,'#FFEAC7',score*.77)
   glow(g,amber,...middle,71*radius,56*radius,.74)
 })
 if(dx>115){
   const head=point(s)
   fade(g,sweep*(1-speed*.52),()=>{
      const trail=sample(13,t=>point(clamp(s-motion*(1-t)*.2)))
      draw(g,trail,'#FF9565',score*1.55)
      glow(g,amber,...head,43*radius,43*radius,.76)
      glow(g,gold,...head,68*radius,7*radius,.7)
      disk(g,...head,4.3*radius,'#FFF7DD')
   })
   // The outer cusp remains attached to the very same mirror. A short
   // stroke of the type cursor moves between the two bevels.
   line(g,point(.5,.951),middle,W,score*1.5)
 }
}
function arches(g,cam,mirrors,f){
 const {vx,vy,spread,speed,travel}=cam
 if(spread<.003)return
 for(const p of mirrors){
   if(p.dir<0)continue
   const [a,,,b]=corners(p)
   const dx=a[0]-vx
   if(dx<35||dx>1360)continue
   const mid=((a[1]+b[1])*.5-vy)/dx
   const r={vx,vy,dx,speed,mid,roof:mid-.662,floor:mid+.795,lo:.12,hi:.1}
   const scale=dx/425
   const strength=spread*S(42,273,dx)*(1-S(510,1050,dx))*p.opacity*(1-.9*S(228,386,dx)*S(640,461,dx)*S(833,841,f))
   const hot=exp(-.082*(p.i-1.5-18*S(855,886,f))**2)*S(848,857,f)
   if(strength<.003)continue
   const age=fract(.31+(travel-20)*.163+p.i*.148)
   fade(g,strength*(.69-.23*speed),()=>{
     edge(g,r,-1,age,hot);edge(g,r,1,age,hot)
     const y=vy+dx*r.roof,h=vy+dx*r.floor
     const l=vx-r.hi*dx,u=vx+r.hi*dx
     line(g,[l,y],[u,y],'#E1D5FF80',1.4*scale)
     line(g,[vx-r.lo*dx,h],[vx+r.lo*dx,h],'#E1D5FF80',1.4*scale)
     for(const s of [-1,1]){
       disk(g,vx+s*r.hi*dx,y,3.7*scale,W)
       disk(g,vx+s*r.lo*dx,h,3.7*scale,W)
     }
     const cursor=hot>.5?'#FFB088':'#E3D8FF'
     glyph(g,'>',vx,y,42*scale,cursor,.86)
     fade(g,hot,()=>{
       glow(g,amber,vx,y,122*scale,39*scale,.85)
       glow(g,amber,vx,h,210*scale,27*scale,.85)
     })
     glow(g,ice,vx,h,dx*.77,23*scale,.69)
   })
 }
}
// The addressed pair travels with the camera until the condition is
// tested again. All other pairs retain their own fixed depth. Crossing
// the focus distance leaves the address on the next reflection, without
// making the viewer re-acquire the instruction 20 times in half a second.
function projection({vx,vy,speed},f){
 const cycle=fract((f-849)*13/360)
 const dx=413+31*speed-17*S(858,885,f)+6*cos(T*cycle)
 const mid=-.33
 return {vx,vy,dx,mid,speed,roof:mid-.677,floor:mid+.87,lo:.557,hi:.461}
}
function execute(g,cam,f){
 if(f<=833)return
 const {vx,vy,speed}=cam
 const time=(f-849)*13/360
 const cycle=fract(time)
 const focus=S(833,852,f)
 const r=projection(cam,f),dx=r.dx,scale=dx/425
 const y=vy+dx*r.roof,h=vy+dx*r.floor
 const size=43*scale
 const prep=E(.01,.25,cycle)
 const body=E(.48,.74,cycle)
 const down=S(.24,.495,cycle),up=S(.73,.992,cycle)
 const phase=down-up
 const lit=sin(PI*phase)**2
 const opacity=S(833,841,f)
 fade(g,opacity,()=>{
   for(const dir of [-1,1]){
     edge(g,r,dir,dir===1?phase:1-phase,.06+.46*lit,cycle<.73?1:-1)
     for(const [y0,v] of [[y,r.hi],[h,r.lo]]){
        const x=vx+dir*dx*v
        disk(g,x,y0,3.8*scale,W)
     }
   }
   glow(g,ice,vx,h,dx*.77,23*scale,.56)
   const run=(s,row,size,progress,energy)=>{
      const span=D.width(s,size)
      const x=vx-span*.5
      const x1=x+progress*span
      const baseline=row+.303*size
      for(let i=0;i<=6;i++)glow(g,shadowInk,x+i*span/6,row,span*.31,size*1.65,.65)
      const opacity=.92+.08*energy
      D.code(g,s,vx,baseline,{size,align:'center',alpha:opacity})
      fade(g,energy,()=>{
        const floor=baseline+size*.22
        line(g,[x,floor],[x1,floor],'#FF9866',3.4*scale)
        line(g,[x1,floor-7],[x1,floor+5],W,3*scale)
        glow(g,amber,x1,floor,63*scale,23*scale,.83)
        glow(g,amber,vx,row,dx*.71,66*scale,.16)
      })
   }
   // Only the text hands off to the projected listing. The physical
   // braces and their edge highlights stay live throughout the exit.
   fade(g,1-S(886,896,f),()=>{
     if(f>=841)run(condition,y,size*.966,prep,(1-S(.25,.39,cycle))*S(0,.055,cycle)*focus)
     run(call,h,size,body,S(.41,.5,cycle)*(1-S(.75,.89,cycle))*focus)
   })
 })
}
function wakes(g,{vx,vy,travel,speed}){
 // Each pair of mirror feet casts a foreshortened trace across the sea.
 // The interval between reflections contracts with distance.
 if(speed<.008)return
 fade(g,speed,()=>{
   for(const dir of [-1,1]){
     for(let k=0;k<4;k++){
       const x=dir*[.47,.91,1.77,3.48][k]
       const ray=t=>[vx+x*t,vy+t]
       const shade=k===1?'#FFAD7C':'#D3BFFF'
       const tint=g.createLinearGradient(...ray(0),...ray(517))
       tint.addColorStop(0,shade+'B2');tint.addColorStop(.56,shade+'5C');tint.addColorStop(1,shade+'00')
       line(g,ray(0),ray(517),tint,1.5)
       for(let n=-2;n<6;n++){
         const u=fract(travel*.13)+n+.31*k
         const r=672*exp(-.87*u)
         if(r<18||r>630)continue
         const a=ray(r),b=ray(r*(1+.48*speed)),trail=g.createLinearGradient(...a,...b)
         trail.addColorStop(0,'#FFFFE9');trail.addColorStop(.1,shade+'CC');trail.addColorStop(1,shade+'00')
         line(g,a,b,trail,min(r/60,4.1))
         glow(g,k===1?amber:ice,...a,.19*r,.023*r,.71)
       }
     }
   }
 })
}
function rush(g,cam,f){
 const {speed,vx,vy,travel}=cam
 if(speed<.01)return
 // The lit points on the glass leave perspective trails. All run toward
 // the same vanishing point as the mirror edges, including the reflection.
 fade(g,speed,()=>{
  for(let i=0;i<37;i++){
    const [a,b,c,d,e]=randoms[i+153]
    const phase=fract(b-travel*.102),r=165+1050*phase
    g.save();g.globalAlpha*=S(0,.15,phase)*(1-S(.83,1,phase))
    const nx=cos(a*PI),ny=-sin(a*PI)
    const at=t=>[vx+nx*t,vy+ny*t]
    const tail=r*(1+speed*(.17+.5*d))
    const start=at(r),end=at(tail)
    const shade=c>.83?'#FFB17C':c>.44?'#F3E9FF':'#C9ADFF'
    const grad=g.createLinearGradient(...start,...end)
    grad.addColorStop(0,shade+'00');grad.addColorStop(.11,shade+'C4');grad.addColorStop(1,shade+'00')
    line(g,start,end,grad,.75+1.92*e)
    if(c>.68){
       const [x,y]=at(mix(r,tail,.11))
       glow(g,c>.83?amber:ice,x,y,22,20,.55)
       glyph(g,'{}();>'[i%6],x,y,10+25*phase,shade,.82,.42*(a-.5))
    }
    g.restore()
  }
  const r=168+278*speed
  glow(g,ice,vx,vy,2.9*r,.41*r,.93)
  glow(g,amber,vx,vy,r*1.6,.1*r,.78)
 })
}
// A logarithmic shutter along the optical axis. Each pass combines two
// adjacent ranges of travel. Five passes integrate 32 positions without
// separate copies of the profile appearing along the edge.
const trails=[createCanvas(width,height),createCanvas(width,height)]
function shutter(camera){
 const {speed,vx,vy}=camera
 if(speed<.10)return room
 let src=room
 for(let j=0;j<5;j++){
    const dst=trails[j%2],g=dst.getContext('2d')
    const step=.105*speed*(1<<j)/64
    for(const side of [-1,1]){
       const z=exp(side*step)
       g.globalAlpha=side===-1?1:.5
       g.drawImage(src,(ox+vx)*(1-z),(oy+vy)*(1-z),width*z,height*z)
    }
    src=dst
 }
 return src
}
function hall(g,f,worlds,cam){
 const {first,second,spread,flight,x,y,h,w,vx,vy,q,roll,yaw}=cam
 wall.setTransform(unit,0,0,unit,ox*unit,oy*unit)
 const c=wall
 atmosphere(c,cam,f)
 data.fill(0)
 const mirrors=[]
 const {travel,speed}=cam
 const limit=.846,offset=(limit-q)/(limit*(1-q))
 // An unresolved distance admits another simulation of the three
 // skies and the return portrait. Stop tracing only when their image
 // falls below one pixel. The reflected worlds never close the gap.
 const gap=machine.gap
 let address=-Math.ceil(travel)-1
 while(gap>0){
   const j=address++
   const i=j+travel+(j<0&&j>-18?.13*sin(PI*j/2):0)
   const z=pow(limit,i)
   if(1-offset*z<=0)continue
   const r=(1-offset)*z/(1-offset*z)
   if(w*r<.6)break
   if(r>2.65)continue
   const open=j===0?1:j<=1?first:j<4?second:S(822+(j-3)*.5,830+(j-3)*.5,f)
   const peak=1-S(0,9,Math.abs(f-(857+i*1.13)))
   const light=S(820+.52*max(0,j),831+.53*max(0,j),f)
   if(open>0)for(const dir of [1,-1]){
     const fadeIn=dir===1?open:light*open
     if(!fadeIn)continue
     const dist=(x-vx)*r
     const unfold=dir<0?.42+.58*light:j>=4?.72+.28*open:1
     const kind=j<=0?((j%4)+4)%4:1+(j-1)%3
     const p={i,r,dir,kind,flight,x:vx+dir*dist*unfold,y:vy+(y-vy)*r,vp:vy,
       w:w*r*unfold,h:h*r,slant:sin(yaw)*.219*(.54+min(1,r)*.46),
       hot:peak,opacity:fadeIn*min(1,r*38)}
     if(p.x+p.w/2>=-ox&&p.x-p.w/2<=1600+ox)mirrors.push(p)
   }
 }
 mirrors.reverse()
 for(const p of mirrors){
   const stack=worlds[p.kind]
   const fog=min(.91,.49*max(0,1-p.r)+.26*(1-S(.02,.26,p.r))+.29*speed+(p.kind===2?.19:0)*speed*speed)
   expose(p,stack,true,p.opacity*.39,min(.9,fog+.1))
   expose(p,stack,false,p.opacity,fog)
 }
 ink.putImageData(pixels,0,0)
 c.drawImage(layer,-ox,-oy,width/unit,height/unit)
 for(let j=0;j<mirrors.length;j++){
   const p=mirrors[j]
   // Occlude the metal edge of a distant pane behind the next mirror.
   const near=mirrors.slice(j+1).find(p1=>p1.dir===p.dir)
   c.save()
   if(near){
     const xx=near.x-near.dir*(near.w/2-.32)
     c.beginPath();c.rect(xx,-oy,-near.dir*2400,height/unit);c.clip()
   }
   rim(c,p,p.hot,first*p.opacity)
   c.restore()
 }
 // Braces are painted in a separate unrolled pass below.
 // Restore the centre of the vanishing point once the sub-pixel copies
 // merge. Retain a single bright aperture between the two reflections.
 glow(c,ice,vx,vy,233,187,.85*spread)
 glow(c,gold,vx,vy,377,24,.92*spread)
 glow(c,gold,vx,vy,71,73,spread)
 wakes(c,cam)
 rush(c,cam,f)
 // Only the world and its reflection go through the spinning shutter.
 const blueX=mix(mix(253,237,first)-93*second+656*spread,vx,S(824,836,f))
 const blueY=mix(424,vy-33-149*second*(1-spread),first)
 fade(c,1-spread,()=>line(c,[-100,blueY],[blueX,blueY],W,4-1.8*second))
 nova(c,blueX,blueY,21-7*spread+3*S(852,859,f)-4*S(859,913,f),false)
 g.save()
 g.translate(vx,vy);g.rotate(roll+spin(f));g.translate(-vx,-vy)
 const integrated=shutter(cam)
 const a=(spin(f+.5)-spin(f-.5))*.17
 // A short shutter arc softens the moving mirror edges. The angle and
 // projection origin of the inscription are independent of the camera.
 if(a>.002){
    g.save()
    for(const [x,opacity] of [[-a,1],[a,.5],[0,.56]]){
      g.globalAlpha=opacity
      g.translate(vx,vy);g.rotate(x);g.translate(-vx,-vy)
      g.drawImage(integrated,-ox,-oy,width/unit,height/unit)
      g.translate(vx,vy);g.rotate(-x);g.translate(-vx,-vy)
    }
    g.restore()
 }else g.drawImage(integrated,-ox,-oy,width/unit,height/unit)
 if(integrated!==room){
    g.globalAlpha=1-.76*S(.10,.36,speed)
    g.drawImage(room,-ox,-oy,width/unit,height/unit)
    // Keep the inward-facing edge legible even on the fastest frames.
    for(const mirror of mirrors){
       if(mirror.r<.26)continue
       const [a,,,d]=corners(mirror)
       g.globalAlpha=.74*speed*mirror.opacity*min(1,mirror.r)
       line(g,a,d,'#FEF4E5',1.9)
    }
 }
 g.restore()
 g.save()
 // The printed code retains its original bank until its pen leaves the
 // line. The large pair and every receding brace then remain upright.
 const bank=roll*(1-E(800,824,f))
 g.translate(vx,vy);g.rotate(bank);g.translate(-vx,-vy)
 fade(g,.64,()=>arches(g,cam,mirrors,f))
 execute(g,cam,f)
 source(g,cam,f)
 g.restore()
}
module.exports=function shot(g,f){
 if(f<706)return previous(g,f)
 // Bind the same pin directly to the offscreen surface. Otherwise it
 // switches back to the legacy ornament as soon as the macro dissolves.
 if(f<769||machine.gap<=0){
   clock(1772+f)
   const t=f*13/360
   inner(ctx,t,E(25.46,27.8,t),0)
   g.drawImage(fourth,0,0,1600,900)
   line(g,[-35,425.44],[253,424],W,4)
   nova(g,253,424,21,false)
   return
 }
 const worlds=moments(f)
 clock(1772+f)
 const b=f*13/360,cam=rig(f)
 inner(ctx,b,1,E(27.99,31.03,b))
 worlds.unshift(texture(fourth))
 g.save();g.lineJoin='round';g.lineCap='round'
 hall(g,f,worlds,cam)
 g.restore()
}
