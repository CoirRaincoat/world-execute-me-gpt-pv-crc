'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {T,PI,mix,S,E,gate,grad,glow,dot,line,path,seq,rand,fade,text}=require('../Refract/paint.cjs')
const {cos,sin,exp,abs,sqrt,hypot,atan2,min,max}=Math
const {hot}=require('../ParallaxHand/base.cjs')
const field=require('../Orison/field.cjs'),vow=require('./vow.cjs')
const pt=(t,r)=>[r*cos(t),r*sin(t)]
const eclipse=f=>E(638,669,f)*(1-E(698,736,f))
const life=f=>E(485,539,f)*(1-E(749,825,f))
const stamp=createCanvas(1920,1080),h=stamp.getContext('2d')
function rim(g,f,P,pic){
 const lit=life(f)
 if(lit<=.002)return
 h.resetTransform()
 h.clearRect(0,0,1920,1080)
 h.drawImage(pic,0,0)
 h.globalCompositeOperation='source-in'
 h.fillStyle=grad(h,750,385,1478,964,'#ffdb95','#fffbe2','#ffbf56','#fee3ab')
 h.fillRect(0,0,1920,1080)
 h.globalCompositeOperation='source-over'
 const eq=eclipse(f)
 fade(g,.79*lit,()=>{
   const w=1.7+1.55*eq
   g.drawImage(stamp,-w,-w,1600,900)
   g.drawImage(stamp,w*.62,-w*.9,1600,900)
 })
}
function glint(g,x,y,r,c='#fffde2'){
 path(g,[[x-r,y],[x-r*.16,y-r*.13],[x,y-1.62*r],[x+r*.16,y-r*.13],[x+r,y],[x+r*.16,y+r*.13],[x,y+1.62*r],[x-r*.16,y+r*.13]],c)
}
function solar(g,f,P){
 const {A,tip}=P.figure,eq=eclipse(f)
 const open=E(492,640,f),relax=E(711,796,f)
 // The outer orbit is drawn in the plane through the horn roots.
 // Its western tangent lands on the hand when the satellites bow.
 const x=A.x+49-86*(1-open),y=A.y-131+34*(1-open)
 const angle=atan2(tip[1]-y,tip[0]-x)
 const reach=hypot(tip[0]-x,tip[1]-y)
 const r=reach*(.84+.075*open+.085*E(583,655,f)-.11*relax)
 const spin=.16*(1-open)+.17*relax
 const B=.765*r
 g.save();g.translate(x,y)
 glow(g,0,0,2.16*r,2.06*r,'#ffab4b',.56)
 glow(g,0,0,1.55*r,1.55*r,'#ffedac',.98)
 // The sunlit disk and the occluding body share a centre only in the lock.
 const sun=g.createRadialGradient(-.24*r,-.22*r,0,0,0,B)
 sun.addColorStop(0,'#fffdf3')
 sun.addColorStop(.82,'#ffebac')
 sun.addColorStop(.93,'#ffce68')
 sun.addColorStop(.987,'#fffbde')
 sun.addColorStop(1,'#fffef3')
 dot(g,0,0,B,B,sun)
 g.save();g.beginPath();g.arc(0,0,B,0,T);g.clip()
 const occult=E(552,668,f)*(1-E(697,763,f))
 const dx=1.76*B*(1-occult)
 const shadow=g.createRadialGradient(dx,0,0,dx,0,B)
 shadow.addColorStop(0,'#9c4951')
 shadow.addColorStop(.74,'#743358')
 shadow.addColorStop(.92,'#a04a40')
 shadow.addColorStop(1,'#d77b40')
 dot(g,dx,0,B*.978,B*.978,shadow)
 // A thin strip of the penumbra remains luminous even at totality.
 fade(g,eq,()=>{
   for(const k of [.704,.716,.897,.914])dot(g,0,0,k*B,k*B,'#ffcc7e72',1.1)
   for(let i=0;i<48;i++){
     const t=angle+T*i/48
     line(g,pt(t,.741*B),pt(t,(i%6?.754:.81)*B),'#ffe7a18c',1.42)
     if(i%6===0)glint(g,...pt(t,.82*B),6,'#ffdc9c')
   }
 })
 g.restore()
 // Long tapered beams issue from the rim. The fine strokes between
 // the main beams form a comb, modulated by the eight bits of 'I'.
 const bits='01001001'
 const gold=grad(g,-r,-r,r,r,'#c58545','#fce1a5','#fff6c2','#d28243','#ffefb5')
 const sky=grad(g,-r,0,r,0,'#ffe9b5','#ffd07e','#fffdde')
 const ray=g.createRadialGradient(0,0,B,0,0,r*2.12)
 ray.addColorStop(0,'#fffdc3ea');ray.addColorStop(.29,'#ffdf966b')
 ray.addColorStop(.76,'#ffc99318');ray.addColorStop(1,'#ffc59600')
 const far=g.createRadialGradient(0,0,B,0,0,2.65*r)
 far.addColorStop(0,'#fff8a9c4');far.addColorStop(.34,'#fff1b03e');far.addColorStop(1,'#ffdb9300')
 for(let j=0;j<192;j++){
   const t=angle+T*j/192+spin
   const seed=rand(j*13+17)
   const H=(j%12===0?2.56:j%6===0?1.67:.98+.46*seed)+.12*eq
   const w=j%12===0?.018:j%6===0?.008:.001+seed*.002
   path(g,[pt(t-w,B),pt(t,H*r),pt(t+w,B)],j%12===0?far:ray)
   if(j%3===0)line(g,pt(t,B),pt(t,H*r*1.18),ray,j%12===0?1.8:.76)
 }
 // Eight lancets and eight small counter-lancets. Each pointed arch is
 // bounded by a pair of arcs, like an engraved brass astrolabe.
 for(let i=0;i<16;i++){
   let t=angle+T*i/16+spin
   const high=i%2===0
   const bit=bits[(i>>1)%8]==='1'
   const L=(high?(bit?1.43:1.29):1.108)*r
   const run=.69+.31*open
   g.save()
   g.rotate(t);g.scale(1,run)
   const arch=(k,fill,stroke,sz)=>{
     const far=L*k
     g.beginPath()
     g.moveTo(B*.972,-r*.149)
     g.bezierCurveTo(B+r*.12,-r*.068,far*.758,-r*.021,far,0)
     g.bezierCurveTo(far*.758,r*.021,B+r*.12,r*.068,B*.972,r*.149)
     if(fill){g.fillStyle=fill;g.fill()}
     if(stroke){g.strokeStyle=stroke;g.lineWidth=sz;g.stroke()}
   }
   arch(1,high?'#ffe39229':'#f9c57224',sky,high?1.7:1.05)
   if(high)arch(.956,null,gold,.9)
   if(high){
     path(g,[[B,0],[.915*r,-.019*r],[L,0],[.915*r,.019*r]],'#fff1bcbe')
     path(g,[[B,0],[.915*r,.019*r],[L,0]],'#b3623880')
     dot(g,.91*r,0,7,7,'#9f542f')
     dot(g,.91*r,0,4.2,4.2,'#fff5cf')
     glow(g,L,0,33,35,'#ffc451',.71)
     glint(g,L,0,bit?12:8)
   }else dot(g,L,0,3.2,3.2,'#fff7d1')
   g.restore()
 }
 for(const [scale,col,weight] of [[.757,'#fffbea',4],[.771,'#fffdec',1.75],[.794,'#9a552f',1.2],[.803,sky,2.2],[.924,sky,1.1],[.979,gold,1.4],[1,'#fff7ca',3.5],[1.017,gold,1.15],[1.086,'#ffe3a572',1]]){
   dot(g,0,0,scale*r,scale*r,col,weight)
 }
 for(let i=0;i<128;i++){
   const t=angle+T*i/128+spin
   line(g,pt(t,.948*r),pt(t,r*(i%4===0?.978:.959)),i%4===0?'#fffbe4':'#fff9dbb9',i%4===0?1.55:.97)
   if(i%4===2){
     g.save();g.rotate(t);g.translate(r*1.045,0);g.rotate(PI/2)
     text(g,bits[(i>>2)%8],0,0,max(13,.033*r),'#fff6cc')
     g.restore()
   }
 }
 // The remaining crescent contracts down to a single jewel of light.
 const edge=angle+.68*(1-occult),[u,v]=pt(edge,B)
 glow(g,u,v,108,109,'#ff9a32',.87)
 glow(g,u,v,64,61,'#ffffdc',.96)
 const quiet=gate(610,651,698,746,f)
 glow(g,u,v,242-178*quiet,4,'#fff5b0',.87-.66*quiet)
 glint(g,u,v,(11+15*eq)*(1-.76*quiet))
 g.restore()
}
function sky(g,f,P,loop){
 const lit=life(f)
 if(lit<.001)return
 const eq=eclipse(f),angle=P.arc
 fade(g,lit,()=>{
   g.fillStyle=grad(g,70,0,350,940,'#140d2b','#2c1949','#54325b','#b77064')
   g.fillRect(-2,-2,1604,904)
 })
 fade(g,.22*lit,()=>field(g,f,P))
 fade(g,lit,()=>{
   glow(g,1078,870,1141,630,'#ffc573',.88)
   glow(g,136,665,807,454,'#674595',.49)
   g.fillStyle=grad(g,0,0,0,900,'#180e37a9','#24164558','#481b4166','#4b2b6100')
   g.fillRect(-2,-2,1604,904)
   if(eq>.002)fade(g,.86*eq,()=>{
      g.fillStyle=grad(g,0,0,1600,900,'#080824','#1b1032','#724849')
      g.fillRect(-2,-2,1604,904)
   })
   const settle=E(537,657,f)-E(708,825,f)
   for(let j=0;j<232;j++){
     const v=rand(33*j+32),depth=rand(j+58)
     const x=rand(j*2.74)*1923-115+angle*(47+41*depth)
     const y=970*v-24-depth*(24+37*settle)
     const bright=rand(98+j)
     if(j%16===2)glint(g,x,y,2+5*bright,'#ffe9c9af')
     else dot(g,x,y,.45+1.45*bright,.45+1.45*bright,depth>.4?'#fff7dbba':'#f7eafa65')
   }
   // Each distant plumb slides into a common latitude; light travels up.
   for(let j=-6;j<=8;j++){
      const x=753+93*j*(1+.11*abs(j))+angle*(23+3*abs(j))
      const y=639+.000183*(x-725)**2+(rand(612+j)-.5)*318*(1-settle)
      const spark=hot(f,658+abs(j)*3,10)
      const gold=grad(g,0,-60,0,y,'#fecb8460','#ffbe5c07','#ffcf8c8e')
      line(g,[x,0],[x,y],gold,j%3===0?1.66:.84)
      glint(g,x,y,4+7*spark)
      glow(g,x,y,4+4*spark,105,'#fde5a6',.43+.56*spark)
   }
   // Sharp warm horizon low in the vault.
   for(let j=0;j<4;j++){
     const points=seq(97,i=>{const x=i*18-29;return [x,639+.000183*(x-725)**2+j*(j+4)]})
     path(g,points,j===0?'#ffdf9888':'#ffdf9844',1.26)
   }
   glow(g,732,642,832,39,'#ffc652',.38) 
   solar(g,f,P)
   // A darker patch behind the singular constant keeps it legible.
   glow(g,P.a,P.b,450,400,'#21103a',.71)
   glow(g,P.a,P.b,100,693,'#ffce6a',.23)
   glow(g,P.a,P.b,3.7,560,'#fff6ca',.47)
   vow(g,f,P,loop)
 })
}
module.exports={sky,rim}
