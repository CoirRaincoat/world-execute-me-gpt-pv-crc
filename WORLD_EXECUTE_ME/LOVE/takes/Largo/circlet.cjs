'use strict'
const {painter,seq,E,S,mix,W,L,H,T}=require('./draw.cjs')
const {sin,cos,atan2,min,max,PI,abs,exp,hypot}=Math
const title='world.execute(me);'
module.exports=function circlet(g,f,camera,pass){
 if(f<=923||f>=1078)return
 const {project,yaw,focus,fall,exit}=camera
 const {shape,mark,alpha,glow,ball,grad}=painter(g)
 const e=(l,r)=>E(l,r,f),s=(l,r)=>S(l,r,f)
 const span=e(924,967)
 const near=1-e(939,1014)
 const op=e(935,952)*(1-e(1047,1064))*(1-.19*e(967,986)+.095*e(1004,1021))
 const r=299+141*s(934,1024)+50*exit
 const phase=yaw*.89-.054*near-.019*e(967,1030)+.09*exit
 const step=.0605
 const ring=(a,v=0,dr=0)=>{
   const phi=a+phase
   const y=59+v+30*near+10*exp(-(((f-960)/23)**2))
   return project((r+dr)*sin(phi)*1.035,y,(r+dr)*cos(phi)*(1-.31*near))
 }
 const along=(i,v=0,dr=0)=>ring((i-8.5)*step,v,dr)
 alpha(op,()=>{
   // The rail farthest from the camera passes behind the letters and the
   // near side carries the one running instruction.
   for(const side of [-1,1]){
     const end=mix(.12,PI,span)
     const arc=(d,y=0)=>seq(58,u=>ring(side*end*u,y,d))
     const alongArc=(d,y=0)=>seq(46,u=>ring(side*min(1.23,end)*u,y,d))
     if(!pass){
       for(let j=0;j<3;j++)shape(arc(3+19*j),j===0?W:L,1.18,j===0?.29:.143)
       for(let j=0;j<=80;j++){
         const a=side*j*PI/80
         if(abs(a)>end)break
         const p=ring(a,0,17),q=ring(a,0,(j%8?22:34))
         shape([p,q],j%8?L:W,j%8?.91:1.39,j%8?.34:.52)
       }
     }else{
       const pts=alongArc(0)
       shape(pts,L,3.2,.25)
       shape(pts,L,1.1,.8)
       glow(pts.at(-1),32,side<0?'#FF8860':'#9888FF',1-e(952,978))
     }
   }
   if(!pass)return
   const lead=mix(8.5,-1.9,e(932,944))
   const pen=mix(-.7,18.9,.76*s(938,968)+.24*s(932,959))
   const finish=max(pen,8.5-6.8*s(926,937))
   const arc=d=>seq(86,u=>along(mix(lead,finish,u),d))
   const a=arc(-30),b=arc(30),c=arc(24)
   const strip=a.concat(b.slice().reverse())
   const p=a[0],q=a.at(-1)
   shape(strip,grad(p[0],p[1],q[0],q[1],'#2F1E4F49','#150E29','#23193D','#1A1035','#39255068'),0,.92)
   for(const [path,line,weight] of [[a,L,.65],[b,W,.82],[c,L,.22]])shape(path,line,1.45,weight)
   for(let j=0;j<2;j++){
     const i=j?finish:lead
     const path=seq(7,u=>along(i,(u-.5)*60))
     shape(path,j?L:H,1.7,.65)
     for(const n of [-1,1]){
        shape([along(i,n*29),along(i+(j?-.31:.31),n*29)],j?L:H,2.4,.95)
     }
     glow(path[3],28,j?'#AE84FF':'#FF9771',.52)
   }
   const cursor=s(939,945)*(1-e(966,977))
   shape([along(pen,-17),along(pen,17)],W,3.4,cursor)
   glow(along(pen),43,'#FF9054',cursor*.76)
   for(let i=0;i<title.length;i++){
     const op=S(i-.35,i+.88,pen)*s(938,944)
     const p=along(i),q=along(i+.01)
     const a=atan2(q[1]-p[1],q[0]-p[0])
     const em=min(92,p[2]*40.5,hypot(q[0]-p[0],q[1]-p[1])*156)
     const light=exp(-(((f-943-i*1.31)/4.6)**2))
     const col=i<5?'#E4DCFF':(i===14||i===15)?'#FFAE7E':i>5&&i<13?W:'#B598FF'
     glow(p,em*.96,'#E1DCFF',light*.5*op)
     mark(title[i],p,em,col,op,a,undefined,'600')
   }
 })
}
