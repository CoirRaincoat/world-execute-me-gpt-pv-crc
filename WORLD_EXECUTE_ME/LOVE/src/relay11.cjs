'use strict'
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {nova}=require('./nebula10.cjs'),{glow,random:rnd}=require('./light6.cjs')
const {PI,cos,sin,abs,hypot,pow,exp,min,max,floor,sqrt}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const S=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const E=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const hit=(b,n,d=.71)=>S(n-.16,n,b)*(1-S(n,n+d,b))
const wave=t=>pow(.5+.5*cos(t*T),5)
const pts=(n,f,a=0,b=1)=>Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n),i))
function fade(g,k,draw){
 if(k<.001)return
 g.save();g.globalAlpha*=min(k,1);draw();g.restore()
}
function line(g,p,c,w=0){
 if(p.length<2)return
 g.beginPath();g.moveTo(p[0][0],p[0][1])
 for(let j=1;j<p.length;j++)g.lineTo(p[j][0],p[j][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
}
function dot(g,x,y,r,c,w=0,a=0,b=T){
 if(r<.02)return
 g.beginPath();g.arc(x,y,r,a,b)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function grad(g,x,y,u,v,...c){
 const p=g.createLinearGradient(x,y,u,v)
 c.forEach((s,j)=>p.addColorStop(j/(c.length-1),s));return p
}
function flood(g,c=K){g.fillStyle=c;g.fillRect(0,0,1600,900)}
function star(g,x,y,r,c=W){
 line(g,[[x,y-r],[x+.105*r,y-r*.116],[x+r*.87,y],[x+.12*r,y+r*.09],[x,y+r],[x-.10*r,y+r*.105],[x-.87*r,y],[x-.105*r,y-.11*r]],c)
}
function type(g,s,x,y,font,c,align='center'){
 g.font=font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)
}
function lens(yaw,pitch,roll,k,x=800,y=450,F=2110){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),u=cos(roll),v=sin(roll)
 return (X,Y,Z=0)=>{
   const i=a*X-b*Z,j=b*X+a*Z,r=c*Y-d*j,s=d*Y+c*j,f=F/max(130,F/k-s)
   return [x+f*(u*i-v*r),y+f*(v*i+u*r),f,s]
 }
}
function silk(g,p,c,w=2){
 fade(g,.14,()=>line(g,p,c,w*5.1));fade(g,.28,()=>line(g,p,c,w*2.27));line(g,p,c,w)
}
function field(g,b,light=false,depth=0){
 flood(g,light?grad(g,0,0,0,900,'#EFEAFB',W,'#E0D6FF'):grad(g,0,0,0,900,'#0E0E1F','#242045','#161129'))
 glow(g,792+180*sin(b*.12),476,864,light?'#FFFDF0':'#6950C8',light?.96:.37)
 for(let i=0;i<90;i++){
   const z=rnd(i+2000),x=((rnd(i+3010)*2020+1000+sin(i*.94+b*.63)*5-depth*z*210+b*1.85)%2020+2020)%2020-210
   const y=965*rnd(i+35)-32+12*z*sin(b*.55+i),size=.55+z*1.58
   if(i%17===0)star(g,x,y,size*6,light?'#8871D6AC':'#F9EDFD99')
   else dot(g,x,y,size,light?'#6A43AF70':'#E9DFFF79')
 }
}
function halo(g,p,x,y,z,r,b,light=false,div=96){
 const P=(a,h=0)=>p(x+(r+h)*cos(a),y+(r+h)*sin(a),z)
 const c=light?'#423081A8':'#D1CBFF96'
 line(g,pts(135,u=>P(u),0,T),c,1.65)
 for(let j=0;j<div;j++){
   const a=j*T/div+b,major=j%12===0
   const A=P(a,5),B=P(a,major?29:j%3===0?19:11)
   if(A[3]<2550)line(g,[A,B],major?(light?K:W):c,max(1,min(5,A[2]*(major?3:1.15))))
 }
}
function sea(g,b,h,cx,light=false){
 const shade=light?'#8B6DC881':'#9B7CE488'
 g.fillStyle=grad(g,0,h,0,920,...(light?['#C8B8FB','#E9E4FA','#FFFCF0']:['#7450BA','#30245C','#100E1D']));g.fillRect(0,h,1600,1000)
 line(g,[[0,h],[1600,h]],light?V:L,2.8)
 for(let i=0;i<92;i++){
   const f=((i+b*.44)%92)/92,y=h+470*f*f,x=cx+44*sin(37*f+b)*f
   const d=158*rnd(i+22)*(1.1-.7*f)
   line(g,[[x-d,y],[x+d,y]],i%4===1?L:'#FEF8FFE0',1+2.8*f)
   const r=(rnd(i+600)*1900)-150+16*cos(i+b)
   line(g,[[r,y],[r+198*rnd(i+44),y]],shade,1+1.3*f)
 }
 for(let j=0;j<21;j++){
   const p=pts(88,u=>[u*1600,h+108+19*j+32*cos(u*14+b*.49+j*.09)+25*sin(8*u-b*.78+j*.124)])
   line(g,[...p,[1600,1340],[0,1340]],light?'#FDFDF52D':'#0F0D2634')
   line(g,p,shade,1.33)
 }
}
module.exports={createCanvas,Path2D,K,V,L,W,R,PI,T,cos,sin,abs,hypot,pow,exp,min,max,floor,sqrt,sat,mix,S,E,hit,wave,pts,fade,line,dot,grad,flood,star,type,lens,silk,field,halo,sea,nova,glow,rnd}
