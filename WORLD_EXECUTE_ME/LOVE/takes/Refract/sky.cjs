'use strict'
const {cos,sin,abs,exp,pow,sqrt,max,min}=Math
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('./paint.cjs')
const specks=seq(560,k=>seq(6,i=>rand(710*k+i*31)))
const wavelets=seq(350,k=>seq(5,i=>rand(181*k+i*19)))
function field(g,f,e){
 const {h,star:[x,y]}=e
 const distance=.055*f+97*S(0,160,f)+135*S(115,350,f)-201*E(349,544,f)+76*E(610,770,f)
 const swell=E(18,123,f),heat=gate(216,295,389,534,f),night=gate(560,682,732,813,f)
 g.fillStyle=grad(g,0,-80,0,h,'#0e0d21','#221a42','#564695','#ab98fa')
 g.fillRect(-180,-100,2000,h+106)
 glow(g,x,h,1135,762,'#9b75f2',.78)
 glow(g,x-26,h,1066,194,'#ffe1b1',.76-.21*swell)
 glow(g,680,h-86,1253,668,'#ff9375',heat*.59)
 glow(g,500,h-57,1335,603,'#2c1e62',night)
 const rise=1.15-.13*swell+.09*sin(f/179)
 for(const [u,v,a,b,c,d] of specks){
  let X=(u-.5)*2770+822+(distance-96)*(.3+1.55*c)
  let Y=h-(v*728+24)*rise+16*sin(f*.009+b*6)
  if(X< -130||X>1730||Y< -96)continue
  let r=.44+1.48*a*a,k=.23+.55*b+.19*sin(c*6+f*(.02+.013*d))
  fade(g,k,()=>{
   dot(g,X,Y,r,r,'#f9eaff')
   if(a>.947&&b>.64){
     glow(g,X,Y,20,20,L,.38)
     line(g,[X-r*4,Y],[X+r*4,Y],W,.86)
     line(g,[X,Y-r*5],[X,Y+r*5],W,.84)
   }
  })
 }
 // A low mesh of rays curves towards the same source as the storage tracks.
 fade(g,.51*gate(24,93,610,681,f),()=>{
   for(let j=0;j<7;j++){
     const w=955+30*j,hi=486+21*j
     const u=(.095*j+.0008*f)%1
     dot(g,x-119+46*cos(f*.007),h+17,w,hi,'#d8c6ff36',j===0?1.65:1,PI+.20,1.948*PI,-.147)
     const t=PI*(1.19+u*.59),xx=w*cos(t),yy=hi*sin(t)
     const X=x-119+46*cos(f*.007)+.9892*xx+.146*yy,Y=h+17+.9892*yy-.146*xx
     dot(g,X,Y,3.2,3.2,W)
   }
 })
 g.fillStyle=grad(g,0,h,0,h+327,'#8862c4','#443889','#28204e','#181530','#110f24')
 g.fillRect(-160,h,1920,1080-h)
 glow(g,x,h,1135,54,'#eed6ff',.94);glow(g,x,h+31,430,235,'#c995ff',.49)
 glow(g,732,h,1295,224,'#ff9974',heat*.42)
 line(g,[-160,h],[1760,h],'#ffe7edcc',2)
 // Perspective water. Traces near the viewer move further than distant ones.
 g.save()
 for(const [u,v,a,b,c] of wavelets){
   const z=v*v,dx=(u-.5)*(b>.34?2740:830)
   const X=(b>.34?801:x)+dx+(distance-104)*(.19+z*2.1)+19*sin(f*.021+a*13)*v
   const Y=h+z*385+6*z*cos(f*.024+c*34)
   if(X<-250||X>1850)continue
   const w=(8+95*a)*(.38+v)
   g.globalAlpha=(.18+.085*sin(.043*f+c*21))*(1.2-.7*z)
   line(g,[X-w,Y],[X+w,Y+(c-.5)*5*z],b>.37?'#d7c9ff':'#fff6ed',.8+v*1.6)
 }
 g.restore()
 for(let j=0;j<9;j++){
   const y=h+26+pow((j+1)/9,2.6)*272
   path(g,seq(74,(i,u)=>[u*2050-225,y+4.4*sin(u*16+j*.85+f*.012)+1.3*cos(u*38+f*.024)]),'#dcc8ff24',1.04)
 }
}
function satellite(g,f,e){
 const t=E(622,731,f),s=E(723,839,f)
 const x=430+283*t+85*s,y=357-23*t+6*s,r=235+61*t+45*s
 const h=e.h
 fade(g,S(443,461,f),()=>{
   glow(g,x,y,r*1.72,r*1.69,'#ffb293',.37)
   glow(g,x,y,r*1.18,r*1.18,'#ffecbb',.52)
   g.save();g.beginPath();g.rect(-100,-80,1800,h+80);g.clip()
   dot(g,x,y,r,r,grad(g,x,y-r,x,y+r,'#fffbee','#ffb989'))
   dot(g,x,y,r+20,r+20,'#fff6df80',1.6)
   fade(g,t,()=>{
    for(let j=0;j<3;j++){
     const theta=.007*f+.74*j
     dot(g,x,y,r+33+6*j,r+33+6*j,'#fff5dc9b',1.1,theta,theta+1.54)
    }
   })
   g.restore()
   glow(g,x,h,470,53,'#ffc6a1',.79)
   for(let i=0;i<64;i++){
     const [a,b,c,d]=wavelets[i]
     const Y=h+1+b*b*163,dx=x+(a-.5)*r*1.64+27*d*sin(f*.032+b*9)
     fade(g,(1-.78*b)*(.33+c*.52),()=>line(g,[dx-c*60,Y],[dx+c*60,Y],'#ffdbbf',1.3+d*2))
   }
 })
}
function observer(g,f,e){
 const [x,y]=e.star,charge=gate(658,674,682,710,f)
 const r=15+3*sin(f*.037)+charge*11
 glow(g,x,y,281,38,'#b896ff',.45+.3*charge)
 star(g,x,y,r,false)
 glow(g,x,e.h+8,118,38,'#e8cfff',.47)
 for(let j=0;j<13;j++){
    const [a,b,c,d]=wavelets[j]
    const dx=x+(a-.5)*134+12*sin(j+.047*f),Y=e.h+4+80*b*b
    line(g,[dx-33*d,Y],[dx+33*d,Y],'#e0cbff81',1.2)
 }
}
module.exports={field,satellite,observer}
