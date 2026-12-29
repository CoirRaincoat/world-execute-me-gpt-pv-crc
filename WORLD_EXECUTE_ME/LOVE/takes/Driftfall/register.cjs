'use strict'
const {PI,T,S,E,gate,seq,mix,fade,grad,line,dot,glow,text,path,star,W,V,R}=require('../Refract/paint.cjs')
const {memory,lane,strikes}=require('../Refract/memory.cjs')
const {to,ink,violet,wine,brass,glint}=require('../Genesis/atlas.cjs')
const D=require('../Runtime/type.cjs')
const {cos,sin,exp,abs}=Math
// The cells are the front of the rotating carrier. The read-head draws
// the same cells together in the left margin as the globe recedes.
function project(e,f,i,j,k){
 const a=e.ports[i][3]+.126*j
 const u=E(647,675,f),v=E(764,824,f)
 const x=800+(710+k*58)*sin(a),y=586+(145+k*32)*cos(a)+k*11
 const y2=806+17*cos((i-3.5+j/2)*.38)+k*35
 return [mix(mix(x,800+(i-3.5+j/2)*128,u),208+(i-3.5+j/2)*40,v),
         mix(mix(y,y2,u),611+k*19,v)]
}
function cell(g,e,f,i){
 const p=(j,k)=>project(e,f,i,j,k)
 const j=lane.indexOf(i), age=j<0?-200:f-strikes[j]
 const hit=gate(-21,-4,5,32,age),hot=(memory(f)&(128>>i))!==0
 const [x,y]=p(0,0),q=E(764,824,f),z=1-.53*q
 const a=1-S(769,823,f)
 const scan=E(746,789,f)*9-1
 const scanHit=exp(-((i-scan)**2)*1.75)
 const spark=gate(-1,2,6,21,age)
 const lift=(hit*13+9*scanHit)*z
 const strip=(lo,hi,h=.99)=>seq(11,n=>p((n/5-1)*h,lo)).concat(seq(11,n=>p((1-n/5)*h,hi)))
 const front=strip(-1,1)
 const base=grad(g,x,y-48,x,y+46,hot?'#612748':'#231544',hot?'#af4526':'#44336a',hot?'#7b2923':'#1e153e')
 g.save()
 g.translate(0,-lift)
 fade(g,a,()=>{
   path(g,front.map(([x,y])=>[x,y+11*z]),'#191239')
   path(g,front.map(([x,y])=>[x,y+6*z]),'#c08143')
   path(g,front,base)
   path(g,[...front,front[0]],'#edd4b0',2.1)
   path(g,seq(13,n=>p(n/6-1,-.87)),hot?'#ffb169':'#a195c0',1.5)
   path(g,seq(13,n=>p(n/6-1,.77)),hot?'#ffc585':'#786995',1.4)
   for(let j=0;j<9;j++){
     const u=j/5-.8
     line(g,p(u,.77),p(u,(j%4?.89:.98)),hot?'#ffd1a7':'#9c86b6',1.15)
   }
   for(let j of [-1,1]){
     dot(g,...p(.78*j,-.03),3*z,2.8*z,hot?'#ffc993':'#8275ac')
   }
   if(hit || scanHit>.001){
      glow(g,x,y,102*z,74*z,hit?R:V,hit*.83+scanHit*.98)
      path(g,front,hit?'#ff70412b':'#8279ff35')
   }
   if(spark){
     glow(g,x,y,141,5,'#ffcf6b',spark)
     glow(g,x,y,42,32,'#ff8759',spark)
   }
 })
 const size=(49+8*hit+4*scanHit)*z
 const angle=Math.atan2(p(1,0)[1]-p(-1,0)[1],p(1,0)[0]-p(-1,0)[0])
 to(g,x,y-1,z,angle,()=>{
   const down=S(792,816,f)
   const digit=hot?'1':'0',wgt=hot?700:500
   fade(g,1-down,()=>text(g,digit,0,0,size/z,hot?'#ffe096':'#f4edff','Consolas',wgt))
   fade(g,down,()=>text(g,digit,0,0,1.34*size/z,hot?wine:ink,'Consolas',wgt))
 })
 g.restore()
}
function letter(g,f,e){
 const [bx,by]=require('./divinity.cjs').you(f,e)
 const orbit=E(773,819,f)
 fade(g,S(728,748,f),()=>text(g,'you',bx-74+58*orbit,by-8-39*orbit,38,violet,'Consolas',700))
 const reveal=S(741,753,f)
 if(reveal<.001)return
 const sweep=E(746,789,f)*9-1
 const u=Math.max(0,Math.min(6,Math.floor(sweep))),a=project(e,f,u,0,0),b=project(e,f,u+1,0,0)
 const ix=mix(a[0],b[0],sweep-u),iy=mix(a[1],b[1],sweep-u)
 fade(g,gate(740,751,787,800,f),()=>{
   const h=S(742,751,f)*(1-S(788,799,f))
   const ps=seq(48,j=>{
     const t=j/47*h
     return [mix(bx,ix,t*t)-140*sin(PI*t),mix(by,iy-68,t)]
   })
   path(g,ps,'#7d54b2ac',1.7)
   fade(g,S(.93,1,h),()=>{
     line(g,[ix,iy-68],[ix,iy+62],violet,2.7)
     glow(g,ix,iy,33,86,'#b7b5ff',.80)
     star(g,ix,iy-48,12,false)
   })
 })
 const cx=208,cy=351
 const k=E(799,852,f)
 if(k>.001){
   for(let j=0;j<3;j++){
     const [x,y]=project(e,f,lane[j],0,0)
     const t=E(796+j*4,843+j*4,f),l=j-1
     const xx=mix(x,cx,t)+l*(j===2?-39:61)*sin(PI*t)
     const yy=mix(y,cy+l*98,t)
     const angle=l*PI/2*t
     const w=6+(l?3:13)*t,h=14+(l?48:83)*t
     fade(g,S(796,807,f),()=>to(g,xx,yy,1,angle,()=>{
       g.fillStyle=grad(g,0,-h,0,h,'#342056','#683981','#241543')
       g.fillRect(-w,-h,w*2,h*2)
       if(t<1){
         glow(g,0,-h,42,42,'#ff6238',sin(t*PI))
         glint(g,0,-h,8,'#ffc88e')
       }
     }))
   }
   fade(g,S(833,852,f),()=>{
     const w=62
     for(const sy of [-1,1]){
       g.save();g.translate(cx,cy);g.scale(1,sy)
       for(const sx of [-1,1]){
          g.save();g.scale(sx,1)
          g.beginPath();g.moveTo(16,61);g.quadraticCurveTo(19,91,53,90)
          g.lineTo(15,96);g.closePath();g.fillStyle='#44225f';g.fill();g.restore()
       }
       g.restore()
     }
     const r=128+8*S(834,884,f)
     dot(g,cx,cy,r,r,'#c17f4396',1.6)
     dot(g,cx,cy,r+11,r+11,'#62499772',1.3)
     for(let i=0;i<48;i++){
        const a=i*T/48-f*.0028,c=cos(a),s=sin(a),R=r+(i%4?6:13)
        line(g,[cx+c*r,cy+s*r],[cx+c*R,cy+s*R],brass,1.1)
     }
     glint(g,cx,cy-r,10,brass)
   })
 }
 fade(g,S(799,827,f),()=>{
    D.code(g,'chr(you.byte)',cx,678,{size:32,light:true,align:'center',shadow:false,reveal:S(798,827,f)})
    glint(g,cx,cy+139,5,brass)
 })
}
module.exports=function register(g,f,e){
 fade(g,S(69,97,f),()=>{
   for(let i=0;i<8;i++)cell(g,e,f,i)
   for(let j=0;j<3;j++){
      const age=f-strikes[j],a=gate(-17,-1,j===2?24:27,j===2?30:49,age)
      if(a<.001)continue
      const [x,y]=project(e,f,lane[j],0,0)
      const expr='you.byte |= 0x'+(128>>lane[j]).toString(16).toUpperCase().padStart(2,'0')
      D.code(g,expr,j===2?1330:Math.min(1330,x),j===2?841+26*S(650,665,f):Math.min(867,y+133-13*S(-8,21,age)),{light:true,align:'center',size:36,alpha:a,reveal:S(-17,3,age),shadow:false})
   }
   if(f>=728)letter(g,f,e)
 })
}
