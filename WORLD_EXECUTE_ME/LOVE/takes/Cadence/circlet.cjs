'use strict'
const {painter,seq,E,S,mix,W,L,H}=require('./draw.cjs')
const {sin,cos,acos,min,PI,abs,exp}=Math
const title='world.execute(me);'
const mid=(title.length-1)/2
module.exports=function circlet(g,f,camera,pass){
 if(f<=909||f>=1064)return
 const {project,yaw,pitch,roll,focus:[,cy,k],D,y,exit}=camera
 const {shape,mark,alpha,glow,ball,grad}=painter(g)
 const e=(l,r)=>E(l,r,f),s=(l,r)=>S(l,r,f)
 const close=1-e(919,960)
 const op=S(926,948,camera.n)*(1-e(1047,1064))
 // The title is being written on an opening ring. Give it room to grow
 // beneath y as the camera clears the near side.
 const r=(454+30*close+24*exit)*(.28+.72*S(919,985,camera.n))
 const step=.065*(1-.48*close)
 const em=r*step/.642
 // The leading arc swings through the foreground from the right. Once
 // presented to the camera, the line follows a fraction of the orbit.
 const phase=.515*(1-.69*s(903,949)-.31*s(903,998))-.141*yaw-.005
       +(.155-.188*s(949,1039))*s(923,959)
 const cell=i=>phase+(i-mid)*step
 // Solve the plane height at the nearest point of the projected ring.
 // The edge-on ends, marks and letter faces all share that tilted plane.
 const dy=737+70*s(909,954)-12*s(977,1036)-cy-79*s(909,934)*(1-s(942,966))
 const lens=k*D*cos(roll)
 const height=(dy*(D-r*cos(pitch))+lens*r*sin(pitch))/(lens*cos(pitch)+dy*sin(pitch))
 const lift=mix(y+height,59,e(1047,1064))
 const rail=.63*em
 const ring=(a,v=0,dr=0)=>{
   const radius=r+dr
   return project(radius*sin(a+yaw),lift+v-(.31*close+.067*(1-e(936,983)))*radius*(sin(a)-.56*sin(phase)),radius*cos(a+yaw))
 }
 const edge=acos(r*cos(pitch)/D)
 // Let the lower foreground line go by before the command takes over.
 const cursor=require('./follow.cjs').curve(camera.n,[
     [949,-1.2],[954,-.27,.31],[965,5.31,.41],[976,9.53,.402],
     [984,13.1,.49],[991,16.9,.48],[994,17.85]
 ])
 const ink=S(950,957,camera.n)*(1-s(959,974))
 alpha(op,()=>{
   if(!pass){
     // The rear arc closes behind the word and the portrait.
     for(const side of [-1,1]){
       const span=mix(edge,PI,e(side<0?945:921,970))
       for(const dr of [0,27]){
         shape(seq(64,u=>ring(side*mix(edge,span,u),rail,dr)),L,1.25,dr?.13:.3)
       }
     }
     return
   }
   const low=mix(.31,-edge,e(908,950))
   const arc=(dr=0)=>seq(130,u=>ring(mix(low,edge,u),rail,dr))
   const path=arc(),a=path[0],b=path.at(-1)
   shape(path,L,4,.15)
   shape(path,grad(a[0],a[1],b[0],b[1],'#AD96FC',L,W,L,'#AE95FF'),1.7,.81)
   shape(arc(27),L,1.13,.24)
   const lead=1-e(922,935)
   glow(a,52,'#FF995B',lead*.83)
   ball(a,3.3,W,lead)
   // One tick per monospace cell, with longer strokes at token boundaries.
   for(let i=-33;i<=48;i++){
     const angle=cell(i-.5)
     const show=S(low,low+.06,angle)*(1-S(edge-.06,edge,angle))
     if(!show)continue
     const token=[0,5,6,13,14,16,17,18].includes(i)
     const p=ring(angle,rail),q=ring(angle,rail,token?26:12)
     const hot=ink*exp(-(((i-.5-cursor)/1.2)**2))
     shape([p,q],token?W:L,token?1.55:1.14,show*(token?.63:.36))
     glow(p,22,'#FF9267',show*hot)
   }
   // Use the two local tangents of the cylinder to shear and foreshorten
   // each glyph. A shallow return on the inside gives the type thickness.
   const face=(i,depth,col,opacity)=>{
     const angle=cell(i)
     const p=ring(angle,0,depth),q=ring(angle+1/r,0,depth),v=ring(angle,1,depth)
     g.save()
     g.transform(q[0]-p[0],q[1]-p[1],v[0]-p[0],v[1]-p[1],p[0],p[1])
     mark(title[i],[0,0],em,col,opacity,0,undefined,'600')
     g.restore()
   }
   for(let i=0;i<title.length;i++){
     const angle=cell(i),p=ring(angle)
     const show=S(i-.44,i+.48,cursor)*(1-S(1480,1540,p[0]))*(1-S(edge-.25,edge-.04,abs(angle)))
     if(show<.001)continue
     const light=exp(-(((cursor-i)/1.4)**2))*ink
     const col=i<5?'#DBD5FF':i===14||i===15?'#FFAC78':i>5&&i<13?W:'#C39FFF'
     glow(p,em*p[2]*.85,'#100922',.62*show)
     glow(p,em*p[2]*.71,i>=14?'#FF8E63':'#C8ACFF',.53*light*show)
     face(i,-3.5,'#2E175A',show)
     face(i,-1.8,i===14||i===15?'#9D4654':'#7353AE',show)
     face(i,0,col,show)
   }
   if(ink){
     const angle=cell(cursor),p=ring(angle)
     const show=ink*(1-S(1500,1545,p[0]))
     const tip=ring(angle,-.37*em*(1-s(959,974))+.56*em*s(959,974))
     const foot=ring(angle,rail)
     shape([tip,foot],H,3.7,show)
     glow(foot,47,'#FF7C4C',show)
     ball(foot,3.3,W,show)
   }
 })
}
