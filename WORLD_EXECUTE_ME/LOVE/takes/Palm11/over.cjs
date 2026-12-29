'use strict'
// One continuous reverse view, anchored by the last read-only bit.
const {createCanvas}=require('@napi-rs/canvas')
const {dust}=require('./dissolve.cjs')
const {PI,T,clamp,mix,S,E,gate,seq,fade,grad,line,dot,path,glow,text,star,W}=require('../Refract/paint.cjs')
const {sin,cos,abs,exp,max,min,floor,hypot,sqrt,atan2}=Math
const {lens,paper,orbit,hot}=require('../ParallaxHand/base.cjs')
const write=require('./ink.cjs')
const D=require('../Runtime/type.cjs')
const heaven=require('./corona.cjs')
const body=require('./whole.cjs')
const transition=require('./transition.cjs')
const {leak,label}=require('./leak.cjs')
const plate=createCanvas(1920,1080), layer=plate.getContext('2d')
function start(){
 layer.resetTransform();layer.clearRect(0,0,1920,1080)
 layer.setTransform(1.2,0,0,1.2,0,0)
 layer.lineJoin='round';layer.lineCap='round'
 return layer
}
const xy=(a,b,z,r,x,y)=>[a+z*(x*cos(r)-y*sin(r)),b+z*(x*sin(r)+y*cos(r))]
function camera(f,old){
 const settle=E(469,575,f), drift=E(528,672,f),lean=E(594,688,f),back=E(684,796,f)
 const closer=E(735,852,f),out=E(749,841,f)
 // Move with the heart, drift left at a different depth to the armillary,
 // then follow the vertical slit back to the camera from the original cut.
 const roll=mix(-.192+.245*settle-.123*drift+.145*back,old.roll,out)
 const scale=1.03+.56*(1-settle)-.065*lean+1.06*closer
 const z=scale*(1.061+.046*drift)
 const arc=1-1.58*drift+.73*back
 const figure=body.pose(f)
 const {jewel:[x,y]}=figure
 // Move the orbit itself into the waiting finger. Use the same projected
 // point for both the emitter and the ellipse, even during the slow drift.
 const [dx,dy]=xy(0,0,scale,roll,260*Math.SQRT1_2,86)
 const [tx,ty]=figure.tip
 const dock=E(579,655,f),recede=E(714,773,f)
 const fly=E(500,564,f)
 const a=mix(mix(206+226*fly,tx-dx,dock)-165*recede,old.a,out)
 const b=mix(mix(302+61*fly,ty-dy,dock)-35*recede,old.b,out)
 return {x,y,z,roll,a,b,scale,arc,settle,lean,closer,figure,reveal:figure.A.reveal}
}
function character(g,f,P){
 if(f>=841)return
 const p=P.figure,h=start()
 body.draw(h,p,f)
 // The palm stays put. The incoming point lights the hand from above,
 // then the reflected light travels down the forearm as the byte releases.
 const pulse=gate(631,663,700,728,f)
 h.save();h.globalCompositeOperation='source-atop'
 const moon=gate(561,663,697,752,f)
 if(moon>0){
    h.fillStyle=grad(h,813,303,1365,657,'#23113910','#130d3d35','#100c2a81')
    const a=h.globalAlpha;h.globalAlpha*=moon;h.fillRect(0,0,1600,900);h.globalAlpha=a
    const spot=transition.point(f,P,ring(f,P))
    glow(h,...spot,114,105,'#ff6721',.33*moon)
    const u=S(651,702,f)
    const bounce=(i)=>(1-u)**2*p.tip[i]+2*u*(1-u)*p.wrist[i]+u*u*p.elbow[i]
    glow(h,bounce(0)-14,bounce(1)-6,92,72,'#ffb659',.44*gate(645,665,680,701,f))
 }
 glow(h,...p.tip,146,132,'#ff5821',.12+.23*pulse)
 glow(h,p.wrist[0]-15,p.wrist[1]-62,230,131,'#ed822f',.09+.09*pulse)
 glow(h,p.jewel[0]-73,p.jewel[1]+60,202,145,'#ff6933',.07+.15*pulse)
 h.restore()
 dust(h,f,p)
 const flash=hot(f,522,17)+.66*hot(f,687,12)+hot(f,720,12)
 const [x,y]=p.jewel
 glow(h,x,y,101,81,'#ff3d19',.27+.44*flash)
 glow(h,x,y-3,53,3.6,'#ffbd78',.66*flash)
 heaven.rim(g,f,P,plate)
 g.drawImage(plate,0,0,1600,900)
 if(f>650&&f<721)fade(g,gate(650,661,704,721,f),()=>{
    const [a,b]=p.tip
    const transfer=1-.68*S(669,690,f)
    fade(g,transfer,()=>{
      glow(g,a,b,66,35,'#ff5d16',.38)
      glow(g,a,b,43,2.7,'#ffecbc',.69)
      star(g,a,b,7+6*hot(f,656,7),true)
      const core=2.6+2.4*hot(f,659,6)
      dot(g,a,b,core,core,'#fffbd2')
    })
 })
 if(f>645&&f<706){
    const [u,v]=p.tip, strike=hot(f,653,3.1)
    // Print the actual contour in front of the core. A short reflection
    // follows the upper edge and recedes before the second light appears.
    fade(g,gate(645,652,676,706,f),()=>{
      g.save();g.beginPath();g.arc(u,v,17,0,T);g.clip()
      g.drawImage(plate,0,0,1600,900);g.restore()
      glow(g,u,v-2,46,24,'#ff8033',strike*.86)
      glow(g,u,v-2,66,3.4,'#fff0ae',strike)
      orbit(g,u,v,p.A.s,p.A.a,()=>{
        const run=S(650,666,f)
        g.beginPath();g.moveTo(-3,2)
        g.bezierCurveTo(-2,-3,5,-1,8,3)
        g.quadraticCurveTo(10+6*run,5+9*run,11+9*run,8+17*run)
        g.lineWidth=1.4+1.95*strike
        g.strokeStyle=grad(g,0,0,16,17,'#fffacd','#ffbc65bc','#ff661a00')
        g.stroke()
      })
    })
 }
}
function atlas(g,f,P){
 paper(g,f,P)
 heaven.sky(g,f,P,ring(f,P))
 const [u,v]=P.figure.tip
 glow(g,u+31,v+20,175,136,'#261232',.73*gate(614,650,692,739,f))
}
// The wire rotates as a single ellipse. No deformation at contact.
function ring(f,P){
 const hit=E(581,653,f)*(1-E(714,775,f)),r=260
 const contact=PI/4
 const pitch=mix(110+39*sin((f-485)*.018),86*Math.SQRT2,hit)
 const turn=mix(.056+.33*sin((f-523)*.017),0,hit)
 const rad=gate(495,539,764,819,f)
 const point=(t,d=0)=>{
    const X=(r+d)*cos(t),Y=(pitch+d*.48)*sin(t)
    return [X*cos(turn)-Y*sin(turn),Y*cos(turn)+X*sin(turn)]
 }
 const angle=mix(1.99,contact+T,S(513,658,f))
 return {point,contact,angle,rad}
}
function hoop(g,f,o,front){
 const {point,rad}=o
 // Only the arc laid down behind the lamp is visible at the reveal.
 // Let the front curl out from the left and complete the rim after the pull-out.
 const begin=front?1.99*(1-E(537,603,f)):PI
 const end=min(o.angle,front?PI:T)
 if(end-begin<.002)return
 const stroke=grad(g,-250,86,259,-46,'#e09e60','#fff6d9','#ef8741')
 const base=seq(99,j=>point(mix(begin,end,j/98),-4))
 path(g,base.concat(seq(99,j=>point(mix(end,begin,j/98),4))),grad(g,-244,67,234,8,'#3723638a','#cd49528a','#ffa740a1'))
 for(const d of [-5,-1,6])path(g,seq(93,i=>point(mix(begin,end,i/92),d)),d===-1?'#ffffdf':stroke,d===-5?2.1:1.53)
 for(let j=0;j<48;j++){
    const a=(front?0:PI)+PI*(j+.4)/48
    if(a<begin||a>end)continue
    line(g,point(a,6),point(a,j%4===0?18:10),stroke,j%4===0?1.5:1)
    if(j%6===0)text(g,j===42&&front?'1':'0',...point(a,29),15,'#fbe3bb')
 }
}
function meridians(g,f,front){
 for(let i=0;i<2;i++){
   const begin=front?0:PI
   const slope=(i?1:-1)*(1.11-.35*sin(.016*(f-492)+i)+.62*E(652,741,f))
   const yaw=.19+.066*sin(f*.024+2.33*i)
   const p=(u,d=0)=>{
      const t=begin+PI*u
      const k=1120/(1120-sin(t)*148)
      const x=cos(t)*(152+d),y=sin(t)*(152+d)*yaw
      return [k*(x*cos(slope)-y*sin(slope)),k*(x*sin(slope)+y*cos(slope))]
   }
   for(const d of [0,4])path(g,seq(71,j=>p(j/70,d)),d?'#fde9cc44':'#ffe5bf84',1.23)
   for(const u of [.21,.67])dot(g,...p(u),3.1,3.1,'#9c456a')
 }
}

// A single precessing ember leaves the pendant and becomes the
// contact point. Its halo is reflected on the pad, even after impact.
function type(g,f,P){
 if(f<487)return
 const {a,b,z,scale,roll}=P
 const o=ring(f,P)
 // Continue the very same stroke under the cut, then bring the point
 // down on the wire tangentially. Sampling the past draws a real trail.
 const point=t=>{
   const at=lens(t,...require('../Counterpoint/refusal.cjs').view(t)(1304,0))
   const c=t===f?P:camera(t,at), loop=t===f?o:ring(t,c)
   return transition.point(t,c,loop,at)
 }
 const touch=hot(f,665,10)+hot(f,709,7)
 glow(g,a,b,184*scale,306*scale,'#ff9753',.21*S(487,539,f))
 orbit(g,a,b,scale,roll,()=>{
   fade(g,o.rad,()=>{
      fade(g,S(539,569,f),()=>meridians(g,f,false))
      hoop(g,f,o,false)
   })
   if(f<710)orbit(g,0,0,z/scale,0,()=>write(g,f,P,point(f)))
   fade(g,o.rad,()=>{
     fade(g,S(539,569,f),()=>meridians(g,f,true))
     hoop(g,f,o,true)
   })
   // The contact discharges along the two sides of the ring.
   const q=gate(649,663,700,733,f)
   if(q){
     for(const d of [-1,1]){
       const c=E(655,717,f)
       fade(g,q,()=>{
         const stripe=seq(41,j=>o.point(o.contact+d*c*j/40*PI))
         path(g,stripe,'#f0742846',16)
         path(g,stripe,'#ee5829',3.4)
         path(g,stripe,'#fff8ca',1.5)
         glow(g,...stripe.at(-1),50,57,'#fa4328',.8)
       })
     }
   }
 })
 fade(g,gate(488,509,682,709,f)*transition.handoff(f),()=>{
    const [x,y]=point(f)
    if(f<650){
      const tail=seq(14,j=>point(f-(13-j)*mix(.3,1,S(513,557,f))))
      path(g,tail,grad(g,...tail[0],x,y,'#fd711000','#ff7f42','#f66034'),3.4)
    }
    glow(g,x,y,95,65,'#ff5628',.48+.27*touch)
    star(g,x,y,17+10*touch,true)
    const press=S(657,687,f)
    fade(g,gate(657,666,683,699,f),()=>{
       dot(g,x,y,72*press,72*press,'#cb4628',1.7)
       glow(g,x,y,82,5,'#ffb04b',.65)
    })
 })
 const declare=f<641
 const vis=declare?gate(523,555,620,639,f):gate(640,655,747,766,f)
 fade(g,vis,()=>{
   const [px,py]=label(f,P)
   glow(g,px,py-16,300,118,'#1e123b',.62)
   glow(g,px,py-12,189,42,'#27173e',.55)
   if(declare) D.code(g,'const I = 1;',px,py,{align:'center',shadow:false,light:false,size:42,reveal:E(524,556,f)})
   else if(f<702) D.code(g,'I = 0;',px,py,{align:'center',shadow:false,light:false,size:51,reveal:E(639,660,f),cursor:true})
   else {
     // Roll *only* the value back to the immutable bit as the orbit comes loose.
     const w=D.width('1',51), bit=px+w
     const u=E(703,714,f),spring=hot(f,715,5)
     D.code(g,'I =  ;',px,py,{align:'center',shadow:false,light:false,size:51,cursor:f<718})
     glow(g,bit+w*.5,py-17,69,48,'#ffb34b',.70*spring)
     g.save();g.beginPath();g.rect(bit-2,py-43,w+4,50);g.clip()
     D.code(g,'0',bit,py+50*u,{shadow:false,light:false,size:51})
     D.code(g,'1',bit,py-50*(1-u)+4*spring,{shadow:false,light:false,size:51})
     g.restore()
   }
 })
}
module.exports=function(g,f,hx,hy,k){
 const original=lens(f,hx,hy,k),p=camera(f,original)
 transition(g,f,hx,hy,k,p,()=>{
    atlas(g,f,p)
    type(g,f,p)
    // The refusal stroke is behind the uninterrupted, waist-up drawing.
    leak(g,f,p)
    character(g,f,p)
 })
}
module.exports.camera=camera
module.exports.ring=ring
