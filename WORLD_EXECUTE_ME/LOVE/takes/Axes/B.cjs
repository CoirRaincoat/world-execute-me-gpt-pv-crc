'use strict'
// Tangent and ordinate through (1,1). The projections travel with the point,
// while the fixed x divisions pass it and y error contracts quadratically.
const {E,S,text,mix}=require('../Bloom/type.cjs')
const {glow}=require('../../src/light6.cjs')
const {min,max,sin,cos,exp,abs,hypot,PI}=Math
const warm='#FFA071',ice='#BDADFF',snow='#FFF5E5'
function frame(g,{f,p,X,Y,aspect,curve,rem,M,remaining,Q,orange,roll,flight,track}){
 const show=E(760,781,f)*(1-E(842,863,f))
 if(show<.001)return
 const u=M*rem,at=(s,t)=>p(-s*X,t*Y*aspect),ax=at(u,0),ay=at(0,u*u)
 const stroke=(pts,c,w,a,dash)=>{
   if(a<.002)return
   g.save();g.globalAlpha*=min(a,1);g.strokeStyle=c;g.lineWidth=w
   if(dash){g.setLineDash([8,12]);g.lineDashOffset=(f-767)*1.5}
   g.beginPath();for(const pt of pts)g.lineTo(pt[0],pt[1])
   g.stroke();g.restore()
 }
 const seg=(a,b,c,w,s,d)=>stroke([a,b],c,w,s,d)
 const grad=(a,b,c,d)=>{
   const q=g.createLinearGradient(a[0],a[1],b[0],b[1])
   q.addColorStop(0,c);q.addColorStop(1,d)
   return q
 }
 const cross=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 const offset=(a,v,x)=>[a[0]+v[0]*x,a[1]+v[1]*x]
 function ruler(axis){
   const project=a=>axis?at(0,a):at(a,0),B=project(.4)
   const n=cross(B,Q),r=[(B[0]-Q[0])/n,(B[1]-Q[1])/n]
   const side=axis?[r[1],-r[0]]:[-r[1],r[0]]
   const marker=axis?ay:ax,c=axis?ice:warm
   const zoom=axis?M*M:M
   const d=cross(marker,Q)
   const body=axis?'#CBBCFF':'#FFE4CF'
   seg(offset(Q,r,-1950),offset(Q,r,axis?-137:0),body,axis?2.5:2.8,.64)
   seg(Q,offset(Q,r,1950),body,axis?2.5:2.8,.64)
   if(axis)seg(Q,offset(Q,r,-137),body,2.2,.10)
   seg(Q,marker,c,4.1,.79)
   seg(Q,marker,c,13,.14)
   for(let j=0;j<=14;j++){
     const unit=10**-j*zoom
     if(unit<.001||unit>18)continue
     for(let k=1;k<=9;k++){
       const x=unit*k,major=k===1,mid=k===5
       if(x>12||x<.01)continue
       for(const sg of [1,-1]){
         const a=project(x*sg),len=cross(a,Q)
         if(a[0]<-120||a[0]>1720||a[1]<-120||a[1]>1020)continue
         const level=S(major?26:52,major?75:155,len)*(sg<0?(axis?.55*S(136,177,len):.51):1)
         const h=(major?26:mid?19:12)*min(1.5,a[2]**.6)
         const end=offset(a,side,h),w=major?3.4:mid?2.5:1.85
         const tone=sg>0&&len>d?c:snow
         seg(a,end,tone,w,level*(major?.98:.74))
         const shadow=offset(end,r,-sg*min(80,len*(axis?.13:.075)))
         seg(shadow,end,grad(shadow,end,tone+'00',tone),w*.75,.39*level)
         if(k>1){
            const step=cross(a,project((k+1)*unit*sg))
            if(step>45)for(let t=1;t<5;t++){
               const b=project((k+t/5)*unit*sg)
               seg(b,offset(b,side,8*min(1.4,b[2])),tone,1.8,.66*level*S(45,105,step))
            }
         }
         if(sg>0&&major&&!axis&&j>0){
           const num=(1-10**-j).toFixed(j)
           const label=offset(a,side,h+13)
           text(g,num,label[0],label[1],{size:min(43,33*a[2]**.5),angle:Math.atan2(-r[1],-r[0]),align:'center',color:tone,alpha:level*S(115,225,len)})
         }
       }
     }
   }
   const showMark=S(53,157,d)*(1-E(832,855,f)),firing=exp(-abs(Math.log10(rem)-Math.round(Math.log10(rem)))*19)
   const foot=offset(marker,side,14),unit=axis?'ε':'δ'
   glow(g,...marker.slice(0,2),64+42*firing,c,showMark*.63)
   seg(offset(marker,r,-5),offset(marker,r,5),snow,10,showMark)
   seg(marker,foot,c,3.5,showMark)
   const length=cross(marker,orange),join=(t)=>[mix(marker[0],orange[0],t),mix(marker[1],orange[1],t)]
   seg(marker,join(axis?1:max(0,1-121/length)),c,2.3,showMark*.71,true)
   if(!axis&&length>67)seg(join(1-62/length),orange,c,2.3,showMark*.71,true)
   const label=offset(offset(Q,r,d*(axis?.54:.68)),side,-49)
   text(g,unit,label[0],label[1]+10,{size:39,angle:roll,align:'center',color:c,alpha:showMark*S(148,291,d)*(1-E(818,832,f))})
 }
 g.save();g.globalAlpha*=show;g.lineCap='butt'
 glow(g,Q[0],Q[1],727,'#6046EA',.35)
 glow(g,Q[0],Q[1],246,'#805CFF',.47)
 glow(g,orange[0],orange[1],285,'#DE3925',.17)
 ruler(0);ruler(1)
 const front=Array.from({length:54},(_,i)=>curve(-u*i/53))
 const back=Array.from({length:53},(_,i)=>curve(1.8*i/52))
 stroke(back,grad(Q,curve(1.8),ice,ice+'00'),3,.68)
 stroke(front,'#9D81FF',19,.18)
 stroke(front,grad(Q,orange,'#E1DCFF','#FFDFB2'),5.7,.96)
 const tail=min(1.94,remaining(f-9)*M)
 const wake=Array.from({length:55},(_,i)=>curve(-mix(tail,u,i/54)))
 const ramp=grad(wake[0],orange,'#E23C0E00','#FF7131')
 stroke(wake,ramp,36,.4);stroke(wake,ramp,14,.96)
 stroke(wake,grad(wake[0],orange,'#FFBC7300',snow),5.35,1)
 for(let i=0;i<4;i++){
    const band=Array.from({length:42},(_,j)=>{
      const t=j/41,q=mix(tail,u,t),off=(1-t)*sin(i*1.5+t*3+.02*f)
      return p(-X*q,Y*aspect*q*q+off*16,off*14)
    })
    stroke(band,i%2?warm:'#FF5B25',1.6,.73)
 }
 g.restore()
}
module.exports=frame
module.exports.camera=({drift,final})=>({
 yaw:-.60-.29*drift+.18*final,pitch:.16-.072*drift+.074*final,
 roll:.118-.285*drift+.33*final,ox:1118-147*drift+89*final,
 oy:294-58*drift+152*final,lens:1690-309*drift+200*final,
 aspect:.76+.075*drift-.28*final,lead:1.062-.237*drift
})
module.exports.meOffset=({f})=>[-22-49*E(813,832,f),-89+24*E(811,835,f)]
