'use strict'
// On the last update, the eight Wv curves tip from face-on to grazing.
// The same frozen weights now turn as one, revealing the plane of the sea.
const {painter,seq,E,S,mix,T,W,L,H,clamp}=require('./draw.cjs')
const {steps}=require('../Learn/trace.json')
const {sin,cos,PI,atan2,hypot}=Math
const matrix=steps[steps.length-1].weights
module.exports=function mode(g,q,f){
 if(f<=1041||f>=1222)return
 const {shape,alpha,ball,mark,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const x=q.x,y=q.y,r=q.r
 const turn=e(1043,1112),vanish=e(1152,1222)
 const travel=s(1082,1219)
 const op=(q.attach?q.attach.opacity:e(1041,1076))*(1-vanish)
 const tilt=.19+.96*turn+.4*travel
 const phi=-.09-.46*turn+.63*travel
 const wave=.16+1.32*e(1043,1126)+.67*travel
 const at=(a,j,v=0)=>{
   const t=(a/T-wave+8)%1*8,i=Math.floor(t)
   const num=mix(matrix[j][i%8],matrix[j][(i+1)%8],S(0,1,t-i))
   const radius=r+(44+16*j)*(1-turn)+(122+9*j+24*num)*turn+260*travel+v
   const X=radius*cos(a),Y=radius*sin(a)*cos(tilt)
   const k=1860/(1860-radius*sin(a)*sin(tilt))
   const p=[x+(X*cos(phi)-Y*sin(phi))*k,y+(X*sin(phi)+Y*cos(phi))*k,k]
   return q.attach?q.attach.warp(p,a,j):p
 }
 const plane=(u,j)=>seq(90,t=>at(PI*(t+u),j))
 // The far arcs disappear behind the moon. Camera, moon and ring all
 // share the same vanishing point through the hand-off to the receiver.
 alpha(op,()=>{
   for(let far of [1,0]){
     const opacity=far?.46:1
     if(far){
       g.save();g.beginPath();g.rect(-500,-500,2700,1950);g.arc(x,y,r-1,0,T,true);g.clip('evenodd')
     }
     const rows=Array.from({length:8},(_,j)=>plane(far,j))
     for(let j=0;j<8;j++){
       const c=j<3?H:L
       const arc=rows[j]
       const rail=j===0||j===7
       if(j<7)shape(arc.concat(rows[j+1].slice().reverse()),c,0,.045*opacity)
       shape(arc,j<3?'#AF472F':'#54369D',rail?2.9:1.25,opacity*(rail?.82:.46))
       shape(arc,c,rail?1.76:.95,opacity*.77)
       for(let m=0;m<8;m++){
          const a=((m/8+wave+.013*j)%1)*T
          if((a>=PI)!==!!far)continue
          const [X,Y,k]=at(a,j)
          const weight=matrix[j][m],d=(1+Math.abs(weight)*4)*k
          ball([X,Y],d+1.3,'#3F236D',opacity*.85)
          ball([X,Y],d,c,opacity)
       }
     }
     if(far)g.restore()
   }
   // Follow the data structure itself with the type, then let the
   // closing parenthesis pass the first blue light down to the water.
   const type=e(1070,1095)*(1-e(1157,1184))
   const a=1.39+.48*s(1063,1180),word='predict()'
   const text=(i,v=0)=>{
     const u=a+(.5*(word.length-1)-i)*.047
     const p=at(u,4),prev=at(u+.001,4),next=at(u-.001,4)
     const angle=atan2(next[1]-prev[1],next[0]-prev[0])
     return [p[0]-v*sin(angle),p[1]+v*cos(angle),p[2]]
   }
   alpha(type,()=>{
      const band=h=>seq(36,u=>text(mix(-1.2,word.length+.2,u),h))
      const upper=band(-23),lower=band(23)
      shape([...upper,...lower.reverse()],'#261A4C',0,.92)
      shape(upper,L,1.25,.94)
      shape(lower,W,1.25,.94)
      for(let i=0;i<word.length;i++){
        const pt=text(i),next=text(i+.001)
        const angle=atan2(next[1]-pt[1],next[0]-pt[0])
        mark(word[i],pt,29*pt[2],i<7?W:H,1,angle,undefined,'600')
      }
   })
   const depart=e(1075,1094)
   const sun=at(PI*.83+PI*.62*s(1079,1139),1)
   const edge=-2.05+2.4*e(971,1065)+PI
   if(!q.attach?.ownsWarm)star([mix(x+(r+57)*cos(edge),sun[0],depart),mix(y+(r+57)*sin(edge),sun[1],depart)],25*sun[2],true,e(1072,1086)*(1-e(1108,1119)))
   const begin=e(1096,1152)
   const point=at(PI*mix(.97,.42,begin),7)
   const feed=e(1127,1190),fall=e(1174,1237)
   const tip=[mix(point[0],x+r*(.94*sin(PI*fall)-.87*cos(fall*PI/2))*(1-fall),feed),mix(point[1],mix(y-.5*r,q.sea+77,fall),feed)-77*sin(PI*feed)]
   star(tip,24+6*begin,false,e(1096,1119)*(1-e(1175,1197)))
   glow(tip,128,'#9370FF',.32*begin)
 })
}
