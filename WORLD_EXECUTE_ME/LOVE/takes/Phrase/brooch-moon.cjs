'use strict'
// The first lunar plate of Bloom/skies, restricted to chorus frames 0–79.
// Keep its aperture, two beacons, camera and afterglow on their original clock.
// The private copy exposes the gap between the moon and the foreground bead
// so the new six moving strands can be drawn there, without patching Bloom.
const {createCanvas}=require('@napi-rs/canvas')
const {T,PI,K,W,L,V,R,S,mix,clamp}=require('../../src/space5.cjs')
const {glow,random}=require('../../src/light6.cjs')
const {nova}=require('../C1-silhouette/light.cjs')
const dragon=require('../../src/dragon.cjs'),art=require('../../src/blossom7.cjs')
const {route,finalRoll}=require('../../src/filament7.cjs')
const {sin,cos,hypot,max,min}=Math
const run=require('../Bloom/motion.cjs')
const {rig,ball}=require('../Bloom/skies.cjs')
function E(a,b,t){const u=clamp((t-a)/(b-a));return u**3*(10+u*(6*u-15))}
const sample=(n,fn,a=0,b=1)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n),i))
function fade(g,k,draw){
 if(k<.001)return
 g.save();g.globalAlpha*=min(k,1);draw();g.restore()
}
function path(g,P,c,w=0){
 g.beginPath();g.moveTo(P[0][0],P[0][1])
 for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else { g.closePath();g.fillStyle=c;g.fill() }
}
function ring(g,x,y,r,c,w=0,a=0,b=T){
 if(r<.01)return
 g.beginPath();g.arc(x,y,r,a,b)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function grad(g,x,y,X,Y,...cols){
 const gr=g.createLinearGradient(x,y,X,Y)
 cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));return gr
}
function star(g,x,y,r,c){
 path(g,[[x,y-1.4*r],[x+.16*r,y-.16*r],[x+r,y],[x+.16*r,y+.16*r],[x,y+1.4*r],[x-.16*r,y+.16*r],[x-r,y],[x-.16*r,y-.16*r]],c)
}

const left=594,top=493,width=1824,height=1026,srcScale=2128/width
const moon=createCanvas(2128,1197)
function pose(t){
 const beat=.69*t
 const slide=S(-.63,2.24,t-3.05)
 const x=866-91*slide,y=132+13*sin(PI*slide)
 const angle=-.071+.093*slide,scale=1.298-.088*slide
 const pivot=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const u=cos(pivot)-1-154*sin(pivot),v=sin(pivot)+154*cos(pivot)-154
 return {x,y,angle,beat,scale,start:[x+scale*(u*cos(angle)-v*sin(angle)),y+scale*(u*sin(angle)+v*cos(angle))]}
}
function portrait(g,P){
 const {scale,x,y,angle,beat}=P
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
 g.translate(-921,-552)
 const ink=[W,L,V,K]
 dragon.withPin(g,art.pin,()=>dragon(g,beat,ink,ctx=>{
    ctx.fillStyle=K;ctx.fillRect(919,523,4,21)
    ctx.save();ctx.translate(921,552)
    ctx.beginPath();ctx.moveTo(0,-11);ctx.bezierCurveTo(13,-35,37,-18,25,4)
    ctx.bezierCurveTo(18,15,4,20,0,26);ctx.bezierCurveTo(-4,20,-18,15,-25,4)
    ctx.bezierCurveTo(-37,-18,-13,-35,0,-11);ctx.closePath()
    ctx.strokeStyle=K;ctx.lineWidth=5;ctx.stroke()
    ctx.fillStyle=R;ctx.fill()
    ctx.lineWidth=1.7;ctx.strokeStyle=R;ctx.stroke();ctx.restore()
 }))
 g.restore()
}

function expose(g,t,q){
 const m=moon.getContext('2d')
 m.setTransform(srcScale,0,0,srcScale,left*srcScale,top*srcScale)
 m.lineJoin='round';m.lineCap='round'
 sky(m,t)
 portrait(m,pose(t))
 const tl=q.p(-left,-top)
 g.save();g.translate(tl[0],tl[1]);g.rotate(q.roll)
 g.drawImage(moon,0,0,width*tl[2],height*tl[2]);g.restore()
 const a=q.p(0,0,522)
 nova(g,a[0],a[1],34*q.zoom,false)
 bead(g,q,t)
}
function sky(g,t){
 const phase=t*.12
 g.fillStyle=grad(g,0,-top,0,540,'#100F1D','#25204E','#7455CE','#18102C')
 g.fillRect(-left-1,-top-1,width+2,height+2)
 for(let j=0;j<78;j++){
       const x=-620+1850*random(j+61),y=-520+640*random(j+364),r=1.2+2.3*random(j+493)
       if(j%11===0)star(g,x,y,r*4*(.68+.31*cos(t*2+j)),W)
       else ring(g,x,y,r*.67,'#F9F7FFAC')
    }
 const r=213+12*cos(phase*3)
 for(let j=0;j<3;j++){
   const offset=(j-1)*.88+.29*t
   const size=r+18+26*j
   const colour='#EDE6FFAB'
   fade(g,.58,()=>{
     for(let n=0;n<19;n++){
        const th=offset+.028*n,h=n%6===0?13:5
        path(g,[[cos(th)*size,sin(th)*size],[cos(th)*(size+h),sin(th)*(size+h)]],colour,n%6===0?2.6:1.22)
     }
     ring(g,0,0,size,colour,1.43,offset-.53,offset+.55)
   })
 }
 {
   for(let j=0;j<14;j++){
     const radius=r+4+j*3.5
     ring(g,0,0,radius,'#FCDBFF0F',4)
   }
 }
 const q=phase*.53
 // A lunar occultation, a solar eclipse and the same light on open water.
 {
   glow(g,0,0,r*2.1,'#9983FF',.76)
   ring(g,0,0,r,W)
   ring(g,54-27*S(2.65,5,t),-16-14*S(2.65,5,t),r-4,grad(g,0,-r,0,r,'#292159','#382D65','#7B61CC'))
   ring(g,0,0,r+21,'#E4DFFF95',1.4)
   for(let j=0;j<4;j++){
     const a=-q+j*PI/2,rad=r+33
     ring(g,0,0,rad,L,2.7,a,a+1.06)
     ring(g,rad*cos(a),rad*sin(a),4,W)
   }
 }
 // The lunar horizon is already visible through the bottom of the aperture.
 const colors=['#6852B7','#423883','#2B2353','#12111F']
 for(let h=0;h<4;h++){
   const base=138+71*h
   const shape=(u,j)=>{
     const x=mix(-630,1280,u),v=x*.0045+h*1.68+.36*sin(phase)+t*.025*(h+1)+(.075+.105*h*h)*S(2.65,5,t)
     const amp=(1+.3*cos(v*.46))*(54+15*sin(h+v*.57))
     return [x,base+j*7+amp*sin(v*.77+j*.086)+21*cos(2.06*v+.05*j)]
   }
   const ridge=sample(86,u=>shape(u,0))
   path(g,[...ridge,[1280,630],[-630,630]],colors[h])
   for(let j=0;j<(h===3?12:6);j++){
     path(g,sample(86,u=>shape(u,j)),j===0?L:'#C6B6FF55',j===0?1.85:1.15)
   }
 }
 // Two fine elliptical rails pass behind the character.
 for(let j=0;j<2;j++){
    const a=-.43+.044*j+sin(t*.64)*.06
    const elem=v=>{
       const x=(874+202*j)*cos(v),y=(138+47*j)*sin(v)
       return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
    }
    path(g,sample(160,elem,0,T),'#FEFAF3A8',1.55)
    const [x,y]=elem(-phase*2+j*PI)
    ring(g,x,y,5,W)
 }
}

function bead(g,q,t){
 const {start}=pose(t),a=q.p(...start),m=E(1.52,3.12,t)
 const [x,y]=q.p(0,0,0)
 // Keep one warm trajectory as the six tips go quiet. Sample positions
 // at earlier camera times so the tail turns into the pendant with the bead.
 const f=t*360/13
 const light=S(55,61,f)*(1-E(69,79,f))
 if(light>0){
   const tail=sample(16,u=>{
     const s=t-u*.097*light,cam=rig(s),p=cam.p(...pose(s).start)
     const r=E(1.52,3.12,s)
     return [mix(cam.cx,p[0],r),mix(cam.cy,p[1],r)+251*sin(r*PI)]
   })
   fade(g,light,()=>{
     path(g,tail,'#EA492557',8.2)
     path(g,tail,'#FF8758',3.7)
     path(g,tail.slice(0,9),'#FFE2AB',2.2)
   })
 }
 ball(g,mix(x,a[0],m),mix(y,a[1],m)+251*sin(m*PI),16.5*a[2])
}
function knot(j,u,angle=0){
 const [x,y]=route(j,u),a=angle+finalRoll
 return [800+cos(a)*x-sin(a)*y,450+sin(a)*x+cos(a)*y]
}
function ribbon(g,curve,width,signedLight,lit,shine,phase,cap=1){
 const P=sample(124,curve)
 const normals=P.map(([x,y],i)=>{
    const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1
    return [-dy/m,dx/m]
 })
 const rail=(k,v=0)=>P.map(([x,y],i)=>{
    const u=i/124,r=width*(1+signedLight*(.41*sin(u*T*1.71-phase)+.12*cos(u*PI*4+phase)))*(k+v*sin(T*u+phase))
    return [x+r*normals[i][0],y+r*normals[i][1]]
 })
 const upper=rail(1),lower=rail(-1)
 path(g,[...upper,...lower.slice().reverse()],'#8859EF83')
 path(g,[...rail(.66,.35),...rail(-.07,.29).reverse()],'#BFAAFF80')
 path(g,upper,'#EFE4FFC9',1.83);path(g,lower,'#A488FED7',1.76)
 path(g,rail(.27,.57),W,1.6);path(g,rail(-.56,.38),L,1.27)
 if(shine>0)path(g,P,'#FFFBFF',max(.1,shine*width*1.87))
 if(lit>0){
   const v=clamp(lit)
   const p=curve(v),streak=sample(32,u=>curve(max(0,v-u*.19)))
   fade(g,min(cap,S(0,.08,v)*(1-S(.82,1,v))),()=>{
     path(g,streak,'#FF52275F',13);path(g,streak.slice(0,24),R,5.1);path(g,streak.slice(0,9),W,3)
     glow(g,p[0],p[1],60,R,.96);ring(g,p[0],p[1],5,W)
   })
 }
}

function afterglow(g,q,f,t){
 const m=run(36,52,71,f)
 const tilt=S(49,74,f)*(1-E(74,112,f))
 const end=E(79,119,f)
 const alpha=S(50,76,f)*(1-S(94,136,f))
 const glowPulse=E(47,56,f)*(1-S(56,79,f))
 const rad=286+69*tilt-29*end
 const w=mix(19.05,6.1,m)+2.15*glowPulse-4.7*end
 const phase=.68*run(43,61,102,f)+.37*S(83,143,f)
 fade(g,alpha,()=>{
    for(let j=0;j<6;j++){
       const a=(j-2)*T/6
       function arc(u){
          const [x,y]=knot(j,u)
          if(!m)return [x,y]
          const theta=a-1.40-u*(T/6+.012)+phase
          const dx=rad*cos(theta),dy=rad*sin(theta)
          const pitch=tilt*.56
          const h=cos(pitch)*dy
          const r=tilt*-.40,depth=sin(pitch)*dy
          const [tx,ty]=q.p(dx*cos(r)-h*sin(r),dx*sin(r)+h*cos(r),depth)
          const dy0=y-450,dx0=x-800
          const bend=.40*sin(PI*m)
          return [mix(800+cos(bend)*dx0-sin(bend)*dy0,tx,m),mix(450+sin(bend)*dx0+cos(bend)*dy0,ty,m)]
       }
       const center=sample(54,arc)
       fade(g,m,()=>{
          path(g,center,'#7651E83B',w*5.6)
          path(g,center,'#5433B17F',w*2.55)
       })
       ribbon(g,arc,w,.13*m,0,.28*glowPulse,t+j)
       const [x,y]=arc(1)
       fade(g,m*(1-.65*end),()=>{
          glow(g,x,y,49,L,.74)
          star(g,x,y,10+5*glowPulse,W)
          path(g,center.slice(37),W,3.2)
       })
    }
 })
}

function reveal(g,q,t){
 const f=t*360/13
 const u=run(36.5,52.05,72.5,f)
 if(u>0){
   g.save()
   const r=u*1345
   g.beginPath();g.arc(q.cx,q.cy,r,0,T);g.clip()
   expose(g,t,q);g.restore()
   if(u<.99)fade(g,.54*(1-S(.46,.86,u)),()=>ring(g,q.cx,q.cy,r,'#DBCFFF',3.3))
 }
 if(f>50)afterglow(g,q,f,t)
 return u
}
module.exports={reveal,bead,rig,knot,ribbon,fade,ring,path,sample,E}
