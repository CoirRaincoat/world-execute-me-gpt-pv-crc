'use strict'
const {S,E,mix,gate,fade,line,glow,grad,path,clamp,rand}=require('../Refract/paint.cjs')
const {cos,sin,abs,max,min,PI,hypot,exp,floor,sqrt}=Math
const F=1100, Z=1280
const H=(a,b,v,w,d,t)=>mix(a,b,t*t*(3-2*t))+t*(1-t)*d*(v*(1-t)-w*t)
function hermite(track,f){
 if(f<=track[0][0])return track[0][1]
 for(let j=1;j<track.length;j++){
   const [a,x,k]=track[j-1],[b,y,l]=track[j]
   if(f<=b)return H(x,y,k,l,b-a,(f-a)/(b-a))
 }
 return track.at(-1)[1]
}
function pose(f){
 const cz=hermite([[0,-17240,58],[70,-13515,44],[153,-10530,34],[211,-8160,46],[285,-4410,53],[344,-1690,37],[390,-752.6086956521739,0]],f)
 const a=gate(7,89,89,207,f),b=gate(55,132,132,240,f)
 const c=gate(180,271,271,374,f),d=gate(244,309,309,375,f)
 const cx=158*a-198*b+141*c-309*d,cy=47-185*a-25*b+34*c-277*d-47*E(334,390,f)
 const yaw=-.23*a-.54*b-.82*c-.18*d-.16*gate(140,207,207,251,f)
 const pitch=-.055*a+.1*b-.105*c+.056*d
 const roll=-.12*a+.148*b-.198*c+.23*d
 // Slide to the side before the projector and the rose can coincide.
 const lateral=S(312,407,f),rise=-71*gate(327,373,373,424,f)
 const ry=cos(yaw),sy=sin(yaw),rx=cos(pitch),sx=sin(pitch),rz=cos(roll),sz=sin(roll)
 function P(x,y,z=Z){
   x-=cx;y-=cy;z-=cz
   const u=x*ry-z*sy,b=z*ry+x*sy,v=y*rx-b*sx,D=b*rx+y*sx
   const k=F/max(20,D)
   return [800+lateral*(335-376*k)+(u*rz-v*sz)*k,430+rise+(u*sz+v*rz)*k,k,D]
 }
 function ray(x,y,D){
   const u=((x-800)*rz+(y-430)*sz)*D/F,v=((y-430)*rz-(x-800)*sz)*D/F
   const b=D*rx-v*sx
   return [cx+u*ry+b*sy,cy+D*sx+v*rx,cz-u*sy+b*ry]
 }
 const [x,y,k]=P(0,0,Z)
 return {P,x,y,r:k*425,roll,cx,cy,cz,yaw,pitch,ray}
}
function panelsAt(view){
 const panels=[]
 for(let j=0;j<26;j++){
   const z=820-j*840,x=-990
   const [u,v,k,D]=view.P(x,-292,z)
   if(D<60||D>10500||u< -950*k-220||u>1930+800*k)continue
   const alpha=S(82,465,D)*(1-S(3170,10200,D))*.96
   if(alpha>.004)panels.push({j,z,x,index:j%4,alpha})
 }
 return panels
}
const mapPane=require('./panes.cjs')
function cathedral(g,f,view){
 if(!view.P)return
 const P=view.P,panels=panelsAt(view)
 g.save()
 if(require('fs').existsSync(__dirname+'/masonry.cjs'))require('./masonry.cjs')(g,f,view,panels)
 const energy=1-.49*gate(380,431,516,583,f)-.22*S(528,590,f)
 for(const p of panels){
   const [x,y,k,d]=P(-990,-260,p.z)
   const sweep=gate(193,220,319,366,f)
   const tap=([368,351,318,309,299,284,269,250,232,217,197][p.j]||120)
   const df=f-tap
   const open=exp(-((df/(df<0?5.7:12))**2))
   p.open=open*sweep
   const reveal=(1-.31*sweep+.46*p.open)*(1-.31*gate(231,271,321,351,f)*S(.37,.99,k))
   glow(g,x,y,480*k,970*k,'#7043bd',p.alpha*.48*energy*reveal)
   mapPane(g,P,{...p,alpha:p.alpha*.79*energy*reveal})
   require('./pickup.cjs').keyglass(g,P,p,f)
   if(sweep>.01&&open>.01){
     const v=P(-990,-219,p.z)
     g.save();g.globalCompositeOperation='screen'
     glow(g,v[0],v[1],355*k,610*k,'#ffb849',open*sweep*.42)
     glow(g,v[0],v[1],220*k,55*k,'#ffebaa',open*sweep*.45)
     g.restore()
   }
 }
 if(require('fs').existsSync(__dirname+'/interior.cjs'))require('./interior.cjs')(g,f,view,panels)
 if(require('fs').existsSync(__dirname+'/sun.cjs'))require('./sun.cjs')(g,f,view,panels)
 g.restore()
}
module.exports=Object.assign(cathedral,{pose,panelsAt})
