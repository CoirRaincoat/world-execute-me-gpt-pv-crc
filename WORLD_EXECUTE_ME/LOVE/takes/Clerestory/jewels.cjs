'use strict'
// The outside light shines through a fixed, leaded oculus. All the facets,
// their printed borders, and the binary shutters use the same projection.
const {S,gate,fade,glow,grad,path,rand}=require('../Refract/paint.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const {sin,cos,PI,exp,floor}=Math
const tau=PI*2, step=PI/8
const pulse=(f,t,h)=>exp(-(((f-t)/h)**2))
const lead='#100e24',rimLight='#c2b28e'
const peacock=['#8ce6dd','#147498','#14355e','#3da2a4']
const shallow=['#c8f7e6','#439caa','#185067','#89dbcd']
const amber=['#ffebbe','#b6794d','#583450','#f0c37e']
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
 g.save();g.globalAlpha*=.36*weight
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
 // One slim leading around the edge. No separate bezel around each bit.
 disk(425,lead)
 rim(g,p,424,rimLight,2.1*k)
 const sun=p(-2.4,229)
 const [hx,hy]=p(-2.4,56),[tx,ty]=p(-2.4,-56)
 disk(57,grad(g,hx,hy,tx,ty,'#ffdfa7d1','#a9ecffa4','#7bcaca62'))
 for(let j=0;j<16;j++){
   const node=iris[j],a=node.angle,pass=node.pass[3]
   const palette=(j===1||j===2||j===13||j===14)?amber:(j===3||j===4||j===8||j===15)?shallow:peacock
   const Q=(r,t=0)=>p(a,r,t)
   const [x0,y0]=Q(53),[x1,y1]=Q(410)
   const [x,y,u]=Q(304)
   // Sixteen long single cuts. Both sides of each blade share one ridge.
   const shoulder=[[53,8],[174,24],[303,50],[347,43],[377,30],[412,0]]
   const blade=shoulder.map(([r,t])=>Q(r,t)).concat(shoulder.slice(0,-1).reverse().map(([r,t])=>Q(r,-t)))
   path(g,blade,grad(g,x0,y0,x1,y1,palette[0],palette[1],palette[2],palette[2],palette[3]))
   const outer=cos(a+2.42)>0?1:-1
   const bevel=shoulder.map(([r,t])=>Q(r,t*outer))
   path(g,bevel.concat([Q(304,12*outer),Q(53)]),grad(g,x0,y0,x1,y1,'#f6ffde75','#cdffe81c','#e6fffc00',palette[3]+'b0'))
   path(g,bevel,palette[0]+'ad',1.4*k)
   // The digits are the only inscriptions. They vacate the panes together.
   if(lift<1){
     glow(g,x,y,72*u,78*u,lead,.78*(1-lift))
     fade(g,1-lift,()=>glyph(g,p,a,304,0,-a,pass?'1':'0',73,pass?'#fff2c6':'#bce7ff'))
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
 const height=S(515,569,f),hot=gate(523,549,584,633,f)
 if(!height)return
 g.save()
 g.globalCompositeOperation='screen'
 const center=p(0,0)
 for(let i=0;i<16;i++){
   const a=(i+.5)*step,R=i%2?116:302
   const [x,y,k]=p(a,R),X=center[0]+(x-center[0])*1.84, Y=y+942*k*height
   const hue=['#ffc787','#4293cb','#68dadd','#ffe0a6'][i%4]
   const w=(i%3?21:40)*k
   const beam=grad(g,x,y,X,Y,hue+'00',hue+'bb',hue+'55',hue+'00')
   fade(g,(.057+.055*hot)*height,()=>{
     path(g,[[x-w,y],[x+w,y],[X+3.2*w,Y],[X-2.7*w,Y]],beam)
   })
 }
 g.restore()
}
module.exports={glass,transmission}

