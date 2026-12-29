'use strict'
// Single local x-axis through the limiting ordinate. Near the limit the
// graph flattens along the ruler and the ruler itself becomes the wire.
const {text,S,E,clamp,mix}=require('../Bloom/type.cjs')
const {glow}=require('../../src/light6.cjs')
const {min,max,abs,hypot,atan2,exp,cos,sin,PI}=Math
const Dhalf=(t,s)=>t.length*s*.29
const W='#FAF7F2',ivory='#F6D7C1',mauve='#B1A6FF',hot='#FF7543'
function numberline(g,q){
 const {f,p,X,Y,curve,rem,M,remaining,Q,orange,flight,track,sweep}=q
 const on=E(776,789,f)*(1-E(843,864,f))
 if(on<=.0002)return
 const at=x=>p(-x*X,0,0)
 const [x,y]=Q,z=at(.1),d=hypot(x-z[0],y-z[1])
 const ux=(x-z[0])/d,uy=(y-z[1])/d,angle=atan2(uy,ux)
 const off=([x,y],u,v)=>[x+ux*u-uy*v,y+uy*u+ux*v]
 const path=(pts,c,w,a)=>{
   if(a<.002)return
   g.save();g.globalAlpha*=on*min(a,1)
   g.beginPath();for(const t of pts)g.lineTo(t[0],t[1])
   if(w>0){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
   else{g.fillStyle=c;g.fill()}
   g.restore()
 }
 const ray=(a,b,c,w,opacity)=>path([a,b],c,w,opacity)
 const grad=(a,b,stops)=>{
   const h=g.createLinearGradient(a[0],a[1],b[0],b[1])
   for(const [v,c] of stops)h.addColorStop(v,c)
   return h
 }
 const back=off(Q,-2200,0),front=off(Q,325,0)
 const zoom=M*rem
 const dist=t=>(x-t[0])*ux+(y-t[1])*uy
 const runner=dist(at(zoom))
 g.save()
 glow(g,x,y,590,'#5844CC',on*.33)
 glow(g,orange[0],orange[1],292,'#AE371D',on*.17)
 ray(back,front,grad(back,front,[[0,'#887AB4'],[.73,'#DDCEFD'],[.875,W],[1,'#B5AAF4']]),2.75,.94)
 path([off(front,-25,-9),front,off(front,-25,9),off(front,-19,0)],mauve,0,.98)
 const ax=off(front,-10,-26)
 text(g,'x',ax[0],ax[1],{color:mauve,alpha:on,size:34,angle})
 const one=off(Q,4,91)
 text(g,'1',one[0],one[1],{color:W,alpha:on,size:40,align:'center',angle})
 const tick=(origin,top,h,c,w,a)=>ray(off(origin,0,top),off(origin,0,h),c,w,a)
 tick(Q,25,45,W,3,1)
 // The labels always occupy the same physical positions as the ticks.
 // Suppress labels where ticks have converged to less than a letter width.
 
 for(let n=1;n<=10;n++){
    const u=M*10**-n
    if(u<.00045||u>4.1)continue
    for(let j=1;j<10;j++){
       const a=u*j,P=at(a),r=dist(P)
       if(r<24||r>2150)continue
       const res=dist(at(a+u))-r
       const major=j===1,half=j===5
       const m=major?1:S(8,29,res)
       const alpha=m*S(23,73,r)
       const edge=clamp((r-80)/1050)
       const h=(major?53:half?36:21)*(.93+.65*edge)
       const heat=exp(-abs(r-runner)/103)
       const col=r>runner?(major?ivory:'#ED9D72'):major?W:mauve
       tick(P,major?-14:-2,h,col,major?4:2.75,(major?1:.95)*alpha)
       if((major||half)&&alpha>.2){
         const pre=at(a*rem/remaining(f-.42))
         const g1=grad(pre,P,[[0,col+'00'],[1,col+'59']])
         path([P,off(P,0,h),off(pre,0,h),pre],g1,0,alpha*.69)
       }
       if((major&&n>1)||(half&&n>2)){
         const fs=major?38+edge*18+4*heat:31+edge*10
         const label=(1-j*10**-n).toFixed(n)
         const l=off(P,0,h+fs*1.26)
         text(g,label,l[0],l[1],{color:col,size:fs,alpha:on*S(23,91,Math.min(l[0],1600-l[0])-Dhalf(label,fs))*(major?S(88,170,r):.87*S(171,270,r)),angle,align:'center'})
         glow(g,P[0],P[1],69,hot,heat*.65*on)
       }
       if(res>57){
         const pieces=res>172?10:5
         for(let k=1;k<pieces;k++){
           const s=a+u*k/pieces,t=at(s)
           tick(t,0,(k===5?16:11)*(1+edge),col,1.9,.78*S(57,118,res))
         }
       }
    }
 }
 // No second edge. The exposure rolls up into one taper on the graph.
 const tail=min(2.55,remaining(f-13)*M)
 const arc=(lo,hi,n)=>Array.from({length:n+1},(_,i)=>curve(-mix(lo,hi,i/n)))
 const pts=arc(tail,zoom,56)
 const trail=grad(pts[0],orange,[[0,'#F3351500'],[.46,'#FF52227A'],[.84,'#FF9B6C'],[1,'#FFF5D0']])
 const flare=grad(pts[0],orange,[[0,'#E6351500'],[.93,'#FF571BDD'],[1,'#FFAC66']])
 for(const [w,o] of [[46,.14],[24,.27],[12,.71]])path(pts,flare,w,o)
 path(pts,trail,5.5,.97)
 path(arc(zoom,0,50),grad(orange,Q,[[0,'#FFE5CA'],[1,'#AC9BF1']]),4.2,.94)
 g.restore()
}
module.exports=numberline
module.exports.camera=({drift,final})=>({
 yaw:-.96-.21*drift+.3*final,pitch:-.014-.011*drift+.017*final,roll:-.405+.23*drift-.245*final,
 lens:1330-158*drift+144*final,ox:1138-134*drift+145*final,oy:305-24*drift+47*final,
 aspect:.003-.002*drift,lead:1.12-.085*drift+.11*final
})
module.exports.meIn=781
