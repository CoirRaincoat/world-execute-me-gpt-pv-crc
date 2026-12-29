'use strict'
// The outside light shines through a fixed, leaded oculus. All the facets,
// their printed borders, and the binary shutters use the same projection.
const {S,gate,fade,glow,grad,path,rand}=require('../Refract/paint.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const {sin,cos,PI,exp,floor}=Math
const tau=PI*2, step=PI/8
const pulse=(f,t,h)=>exp(-(((f-t)/h)**2))
const lead='#100e24',rimLight='#dac197'
const peacock=['#9ee6e4','#126e99','#183060','#47a6af']
const shallow=['#c8f7e6','#3d94a7','#164468','#97ddc8']
const amber=['#ffebbe','#c88647','#683351','#f7bc73']
// A hammered finish, with the pattern of the side windows etched in it.
// This plate only modulates the surface. The actual lead, glass, shutters
// and coloured illumination all live in the perspective camera.
let finish
function etch(){
 if(finish)return finish
 const w=1024,cv=createCanvas(w,w),g=cv.getContext('2d')
 const noise=Float32Array.from({length:65536},(_,i)=>rand(i)-.5)
 const sample=(x,y)=>{
   const X=floor(x),Y=floor(y),a=(X+Y*256)&65535,b=(a+256)&65535
   x-=X;y-=Y
   return (noise[a]*(1-x)+noise[(a+1)&65535]*x)*(1-y)+(noise[b]*(1-x)+noise[(b+1)&65535]*x)*y
 }
 const img=g.createImageData(w,w),px=img.data
 for(let j=0,k=0;j<w;j++)for(let i=0;i<w;i++,k+=4){
   const x=i-.43*j,y=j+.41*i
   const L=92+150*sample(x/133,y/128)+106*sample(x/58,y/44)+105*sample(x/17,y/21)
               +87*sample(x/7,y/10)+47*sample(x/3,y/4)
   px[k]=px[k+1]=px[k+2]=L
   px[k+3]=255
 }
 g.putImageData(img,0,0)
 g.font='bold 24px Consolas'
 g.textBaseline='middle'
 g.fillStyle='#ffffffce'
 const chars='*:01+;@*1%+0/|()'
 for(let y=6;y<w;y+=21)for(let x=0;x<w;x+=14){
   g.fillText(chars[floor(chars.length*rand(y*w+x))],x,y)
 }
 finish=cv
 return cv
}
function etching(g,p){
 const [x,y,k]=p(0,0),[u,v]=p(0,1),[a,b]=p(PI/2,1)
 const aspect=((u-x)*(b-y)-(v-y)*(a-x))/(k*k)
 const weight=S(.44,.94,aspect)
 if(!weight)return
 g.save();g.globalAlpha*=.43*weight
 g.beginPath()
 for(let j=0;j<=96;j++){
   const [X,Y]=p(j*tau/96,419)
   if(j===0)g.moveTo(X,Y)
   else g.lineTo(X,Y)
 }
 g.closePath();g.clip()
 g.globalCompositeOperation='overlay'
 g.transform(u-x,v-y,a-x,b-y,x,y)
 g.drawImage(etch(),-480,-480,960,960);g.restore()
}
function glass(g,p,f,iris,glyph,rim){
 const [cx,cy,k]=p(0,0)
 if(cx<-700*k||cy<-700*k||cx>1600+700*k||cy>900+700*k)return
 const spark=pulse(f,513,5.5), lift=S(518,525,f), clear=S(549,578,f), rush=pulse(f,888,13)
 const disk=(r,c)=>path(g,Array.from({length:97},(_,i)=>p(i*tau/96,r)),c)
 // The outer stones sit in a single channel of burnished lead.
 disk(425,lead)
 rim(g,p,424,rimLight,2.9*k)
 const sun=p(-2.4,229)
 const [hx,hy]=p(-2.4,56),[tx,ty]=p(-2.4,-56)
 disk(57,grad(g,hx,hy,tx,ty,'#ffdfa7d1','#a9ecffa4','#7bcaca62'))
 // A small piece of sea glass fills the narrow wedge between each pair
 // of lancets. Only the edge facing the exterior light catches the sun.
 for(let j=0;j<16;j++){
   const a=j*step,Q=(r,t=0)=>p(a,r,t)
   const [x0,y0]=Q(323),[x1,y1]=Q(416)
   const key=[Q(315),Q(359,19),Q(404,58),Q(415,26),Q(416),Q(415,-26),Q(404,-58),Q(359,-19)]
   const ink=j%2?'#298794':'#525591'
   path(g,key,grad(g,x0,y0,x1,y1,'#09122e',ink,'#1c254e'))
   path(g,[Q(350),Q(405,36),Q(414),Q(405,-36)],grad(g,x0,y0,x1,y1,'#8298ba36','#9bd6e86b','#34395651'))
   path(g,[Q(414,-22),Q(402),Q(414,22)],'#f3c78099',1.8*k)
   path(g,[Q(361,19),Q(404,58)],'#b3d6d4ab',1.53*k)
 }
 for(let j=0;j<16;j++){
   const node=iris[j],a=node.angle,pass=node.pass[3]
   const palette=(j===1||j===2||j===13||j===14)?amber:(j===3||j===4||j===8||j===15)?shallow:peacock
   const Q=(r,t=0)=>p(a,r,t)
   const [x0,y0]=Q(53),[x1,y1]=Q(410)
   const [x,y,u]=Q(304)
   // The long shaft is a single pane. A pair of bevels terminate in
   // a high pointed arch, leaving room for the bit behind the shoulder.
   const shoulder=[[53,8],[174,25],[243,39],[303,51],[344,46],[370,35],[394,19],[412,0]]
   const blade=shoulder.map(([r,t])=>Q(r,t)).concat(shoulder.slice(0,-1).reverse().map(([r,t])=>Q(r,-t)))
   path(g,blade,grad(g,x0,y0,x1,y1,palette[0],palette[1],palette[2],palette[2],palette[3]))
   const outer=cos(a+2.42)>0?1:-1
   const bevel=shoulder.map(([r,t])=>Q(r,t*outer))
   path(g,bevel.concat([Q(304,12*outer),Q(53)]),grad(g,x0,y0,x1,y1,'#f6ffde75','#cdffe81c','#e6fffc00',palette[3]+'b0'))
   path(g,bevel,palette[0]+'ad',1.4*k)
   const warm=palette===amber
   const accent=warm?'#ffbd6c':palette===peacock?'#4ca1d6':'#53cbbe'
   for(const s of [-1,1]){
     const q=(r,t=0)=>Q(r,t*s)
     const high=s===outer
     // A curved seam at the shoulder, in the same glass plane as the numeral.
     const head=[q(352),q(348,13),q(336,30),q(311,49)]
     const top=[q(344,46),q(370,35),q(394,19),q(412)]
     const [x2,y2]=q(320,40),[x3,y3]=q(411)
     path(g,head.concat(top),grad(g,x2,y2,x3,y3,
         high?palette[3]:palette[1],high?accent:palette[3],high?palette[0]:accent))
     path(g,[q(352),q(370,22),q(411)],high?'#fffcc7ab':'#251d4f77')
     path(g,head,lead,5.6*u)
     path(g,[q(355),q(351,13),q(339,30),q(315,49)],palette[0]+'bf',1.5*u)
     // A second, narrower cut lower on the blade is hand matched to
     // its neighbour. Keep the centre of each pane calm and legible.
     const ankle=201+8*rand(71+j)
     const low=[q(ankle),q(224,17),q(245,30),q(272,44)]
     const [xb,yb]=q(161,21),[xe,ye]=q(264,40)
     path(g,[q(84,10),q(174,25),q(243,39),...low.slice().reverse()],
       grad(g,xb,yb,xe,ye,palette[0]+'05',high?palette[0]+'61':palette[1]+'80',accent+'bf'))
     path(g,low,lead,4.4*u)
     if(high)path(g,[q(ankle-4),q(220,17),q(241,30),q(267,43)],palette[0]+'c3',1.52*u)
   }
   path(g,[Q(352),Q(412)],lead,3.2*u)
   path(g,[Q(90),Q(204)],'#2417338c',2.3*u)
   // The digits are the only inscriptions. They vacate the panes together.
   const exposed=S(507,513,f)*(1-lift)
   if(exposed>.001){
     glow(g,x,y,72*u,78*u,lead,.78*exposed)
     fade(g,exposed,()=>glyph(g,p,a,304,0,-a,pass?'1':'0',73,pass?'#fff2c6':'#bce7ff'))
   }
   const hit=pulse(f,513+node.bit*.62,8)
   if(hit>.005||rush>.005){
     glow(g,x,y,u*93,u*111,pass?'#ffc46f':'#4de1ff',.58*hit+.18*rush)
   }
 }
 if(k>.28)etching(g,p)
 // Clear glass at the centre. The opening never goes opaque as the bits
 // are taken off the panes and cast down into the foreground.
 g.save();g.globalCompositeOperation='screen'
 glow(g,sun[0],sun[1],372*k,319*k,'#ffd398',.17+.16*spark)
 glow(g,cx,cy,218*k,210*k,'#75e3ff',.42+.29*rush)
 glow(g,cx,cy,112*k,111*k,'#fff4d7',.85+.14*spark)
 glow(g,cx,cy,56*k,54*k,'#fff8df',.52+.38*rush)
 glow(g,cx,cy,480*k,398*k,'#ffbd70',.22*spark+.18*rush)
 g.restore()
 fade(g,.075*clear+.28*S(667,742,f)-.14*rush,()=>disk(423,'#1e1343'))
}
function transmission(g,p,f){
 const clock=require('./sun.cjs').angle
 const sweep=S(clock(493),clock(698),clock(f))
 const height=S(515,569,f),hot=gate(523,556,604,686,f)
 if(!height)return
 g.save()
 g.globalCompositeOperation='screen'
 const center=p(0,0)
 for(let i=0;i<16;i++){
   const a=(i+.5)*step,R=i%2?116:302
   const [x,y,k]=p(a,R),X=center[0]+(x-center[0])*1.57+(-438+912*sweep)*k*height, Y=y+952*k*height
   const hue=['#ffc787','#4293cb','#68dadd','#ffe0a6'][i%4]
   const w=(i%3?21:40)*k
   const beam=grad(g,x,y,X,Y,hue+'00',hue+'bb',hue+'55',hue+'00')
   fade(g,(.065+.079*hot)*height,()=>{
     path(g,[[x-w,y],[x+w,y],[X+3.2*w,Y],[X-2.7*w,Y]],beam)
   })
 }
 g.restore()
}
module.exports={glass,transmission}
