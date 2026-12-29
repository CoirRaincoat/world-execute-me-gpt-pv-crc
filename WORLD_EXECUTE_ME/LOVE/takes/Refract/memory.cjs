'use strict'
const {cos,sin,abs,pow,max,min,exp,sqrt}=Math
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('./paint.cjs')
const type=require('../Runtime/type.cjs')
const strikes=[194,415,637],lane=[1,4,7]
const memory=f=>strikes.reduce((v,m,j)=>v|(f>=m?128>>lane[j]:0),0)
function environment(f){
 const h=548-47*E(0,65,f)+16*gate(52,144,149,258,f)-14*gate(291,382,430,501,f)+24*gate(510,574,633,714,f)+67*E(666,756,f)
 const mx=800+163*E(0,67,f)+175*E(56,167,f)-39*E(221,358,f)-856*E(411,448,f)-75*E(443,503,f)+141*E(683,775,f)
 const sy=h-33+18*S(24,106,f)+7*gate(638,681,700,770,f)
 const star=[mx,sy]
 // Equally spaced contacts on a submerged register under a continuous yaw.
 const yaw=.43*gate(6,95,149,213,f)-.405*gate(183,276,349,431,f)+.37*gate(416,521,567,659,f)-.19*gate(650,704,710,786,f)
 const push=.09*gate(65,124,171,217,f)+.13*gate(262,335,366,440,f)+.12*gate(442,531,549,627,f)
 const roll=.018*sin((f-56)*.016)-.008
 const cx=800+46*sin(f*.021)*S(50,86,f)*(1-S(623,724,f))
 const y=705+11*sin(f*.0173)+push*235
 const ports=seq(8,i=>{
  const u=(i-3.5)*143
  const z=1/(1-u*sin(yaw)/1480)
  const x=cx+u*cos(yaw)*z*(1+push)
  const Y=y+(z-1)*(y-h)+u*roll+8*sin(1.5+i*.86+.033*f)
  return [x,Y,z]
 })
 const port=ports[f<219?1:f<443?4:7].slice(0,2)
 return {h,ports,port,star}
}
function scaffold(g,f,e){
 const {ports,h,star:[x]}=e
 fade(g,gate(11,38,720,761,f),()=>{
  for(const [i,[X,Y]] of ports.entries()){
    const open=E(12+2*i,70+i,f),fall=1-open
    const u=i-3.5,hot=memory(f)&(128>>i)
    const x0=mix(x+Math.sign(u)*min(754,153*abs(u)),X,open)
    const tail=1+.7*fall,th=fall*272
    let steep=fall*40
    let rail=t=>[mix(x,x0,t)+fall*steep*sin(t*PI)*u*.25,h+(Y-h)*t-th*(1-t)*sin(t*PI)]
    let c=hot?'#FF995D':'#ccbfff'
    const shade=grad(g,x,h,x0,Y+20,c+'16',c+'53',c+'a5')
    fade(g,.89-.62*open,()=>{
      const a=seq(50,j=>rail(j/49*tail))
      path(g,a,shade,1.45)
      const s=.5-.45*cos(f*.054+i*.72),p=rail(s)
      dot(g,...p,1.9,1.9,W)
    })
    fade(g,fall,()=>{
      const length=fall*min(251,100+abs(u)*44)
      line(g,[x0,h-1],[x0-steep,h-length],i%3?L:A,1.6)
      line(g,[x0,h+2],[x0-steep,h+length*.56],L+'83',1.5)
      const j=i<4?-1:1
      line(g,[x0-steep,h-length],[x0+j*fall*67-steep,h-length],W,2.1)
      glow(g,x0,h,67,42,V,.6)
    })
  }
 })
}
function registration(g,f,e){
 const {ports,h}=e
 const byte=memory(f),event=strikes.map(x=>f-x)
 const read=E(729,778,f),lift=E(746,794,f),height=701-151*lift,level=E(702,773,f)
 const gaze=mix(212,1402,read)
 const target=seq(8,i=>[mix(ports[i][0],800+(i-3.5)*121,level),mix(ports[i][1],height,level),mix(ports[i][2],1,level)])
 // At the hand-off, both projections share the same point and tangent.
 if(f>793)return
 fade(g,gate(47,83,773,783,f),()=>{
   let left=target[0],right=target[7]
   for(let i=0;i<7;i++){
     const [u,v]=target[i], [x,y]=target[i+1]
     let crossed=gaze>u&&gaze<x
     fade(g,.38+.35*level,()=>{
       line(g,[u+31,v+1],[x-31,y+1],crossed?W:L,1.35)
       if(level<.95)line(g,[u+32,v+10],[x-32,y+10],'#a28bff83',.9)
     })
   }
   for(let i=0;i<8;i++){
     const [x,y,z]=target[i],j=lane.indexOf(i)
     const age=j<0?-1000:event[j],light=(byte&(128>>i))!==0
     const spark=gate(-8,2,6,28,age)
     const seen=exp(-((gaze-x)**2)/3700)*level
     const r=46*z+11*level+14*spark+8*seen
     const c=light?'#ffac72':'#d7cfff',y0=y+38*z
     const active=j>=0?gate(-43,-6,8,41,age):0
     fade(g,gate(35+i*1.6,80+i*3,742,784,f),()=>{
       for(let n=0;n<3;n++){
         dot(g,x,y0,(30+11*n)*z,(6+2*n)*z,c+(n?'52':'b2'),n?1:1.6)
       }
       line(g,[x,y0+8],[x+(x-800)*.06,y0+83],grad(g,x,y0,x,y0+80,c+'77',c+'00'),1.35)
       fade(g,.25,()=>{
         g.translate(x,y0+26);g.scale(1,-.53)
         text(g,light?'1':'0',0,0,r,c)
       })
     })
     glow(g,x,y,r*1.5,r*1.28,light?R:V,light?.64:.33)
     if(active||spark){
       glow(g,x,y,132,55,R,spark*.73)
       glow(g,x,y,185,6,W,spark*.95)
       dot(g,x,y,34+13*active+47*S(-2,28,age),34+13*active+47*S(-2,28,age),A+Math.round(active*196).toString(16).padStart(2,'0'),2.1)
       if(age<29&&age>=0){
         const spread=S(0,29,age)
         fade(g,1-spread,()=>dot(g,x,y0,46+166*spread,8+22*spread,A,2.8))
       }
     }
     const yy=y-11*active-4*seen
     const dy=36*z+9*level
     g.save();g.translate(x,yy);g.rotate(.018*(i-3.5)*(1-level))
     if(light||seen>.025){
       line(g,[-18,-dy],[18,-dy],seen>.1?L:A,2.5)
       dot(g,0,-dy-6,2.2,2.2,W)
     }
     fade(g,(light?.99:.77)+.19*seen,()=>{
       text(g,light?'1':'0',0,0,r,light?(spark>.08?W:'#ffba88'):(seen>.18?W:'#e0d4ff'),'Consolas',light?700:400)
     })
     g.restore()
     if(seen>.004)glow(g,x,y,36,96,L,seen*.86)
   }
   // One pulse resolves onto the water, the operation rides that contact.
   for(const [j,t] of event.entries()){
     let [x,y]=target[lane[j]]
     const u=gate(-16,-3,31,55,t)
     if(u>.008){
       const expr='you.byte |= 0x'+(128>>lane[j]).toString(16).toUpperCase().padStart(2,'0')
       const X=Math.min(1332,x)
       type.code(g,expr,X,y+115-15*S(-8,21,t),{size:36,align:'center',alpha:u,reveal:S(-16,3,t),shadow:false})
     }
   }
   fade(g,gate(721,745,777,790,f),()=>{
     const ix=gaze
     const y=height
     line(g,[ix,y-73],[ix,y+72],L,2.2)
     glow(g,ix,y,61,107,'#aaa9ff',.88)
     star(g,ix,y,18,false)
     const code='chr(you.byte)'
     type.code(g,code,800,height+112,{size:39,align:'center',reveal:S(725,753,f),shadow:false})
   })
   if(level>.04)fade(g,level,()=>{
     text(g,'[',left[0]-57,left[1],61,L)
     text(g,']',right[0]+57,right[1],61,L)
   })
 })
}
module.exports={environment,scaffold,registration,memory,strikes,lane}
