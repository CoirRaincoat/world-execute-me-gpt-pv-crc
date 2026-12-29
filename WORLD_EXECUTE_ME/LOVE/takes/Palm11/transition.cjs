'use strict'
// One camera, one drawing, one physical pendant. The only foreground
// motion across her silhouette is the out-going ember from the heart.
const {sin,cos,hypot,exp}=Math
const {S,E,mix,gate,seq,path,grad,star,fade,glow,dot,line}=require('../Refract/paint.cjs')
const {lens,orbit}=require('../ParallaxHand/base.cjs')
const {view}=require('../Counterpoint/refusal.cjs')
const {jewel}=require('../Counterpoint/seam.cjs')

// Update the fine glass and chain at macro range in the drawing's
// own pixel coordinates. They dissolve onto the same marks in the cel.
function pendant(g,f,A){
 const {x,y,s,a}=A
 orbit(g,x,y,s,a,()=>{
   fade(g,gate(409,427,460,498,f),()=>{
     for(const [y,r,h,c] of [[-24,4.25,3.63,'#e8a979'],[-14.42,3.43,3.31,'#996cb4']]){
       dot(g,.2,y,r,h,'#271634',1.6)
       dot(g,.2,y,r,h,c,1.05)
       dot(g,.2,y,r,h,'#ffefd2',.28,3.31,4.84)
       dot(g,.2,y,r-.59,h-.55,'#ffb794',.17,.24,1.16)
     }
     line(g,[.2,-20.6],[.2,-17.7],'#cc8c79',.79)
     line(g,[.2,-11.25],[.2,-8.17],'#f79962',.70)
     const pulse=gate(420,436,441,458,f)
     glow(g,.2,-23+16*E(424,447,f),5,3,'#ffc47a',.73*pulse)
   })
   fade(g,1-S(477,522,f),()=>jewel(g,0,0,12.7+.53*S(425,463,f)))
 })
}

function point(t,c,loop){
 const [u,v]=loop.point(loop.angle)
 const x=c.a+c.scale*(u*cos(c.roll)-v*sin(c.roll))
 const y=c.b+c.scale*(u*sin(c.roll)+v*cos(c.roll))
 if(t>=523)return [x,y]
 const A=c.figure.A
 const release=E(441,466,t)
 const yTip=A.s*(-3+16*release)
 const depart=E(454,523,t)
 const xx=mix(A.x-yTip*sin(A.a),x,depart)
 const yy=mix(A.y+yTip*cos(A.a),y,depart)
 // The light leaves on the lower tangent of the gem, then bends
 // just over the waiting finger before it draws the first orbit.
 return [xx-27*gate(489,511,511,523,t),
         yy+24*gate(452,466,466,480,t)-73*gate(466,492,492,514,t)
           +16*gate(498,509,509,523,t)]
}
function sample(t){
 const {camera,ring}=require('./over.cjs')
 const c=camera(t,lens(t,...view(t)(1304,0)))
 return point(t,c,ring(t,c))
}
function launch(g,f,P){
 const [x,y]=sample(f),[u,v]=P.figure.tip
 const settle=S(454,511,f)
 const delay=mix(.65,.3,S(478,513,f))+.7*S(513,557,f)
 const tail=seq(14,j=>sample(f-(13-j)*delay))
 const r=mix(5.9*P.figure.A.s,17,settle)
 const near=exp(-((hypot(x-u,y-v)/100)**2))
 glow(g,u,v,125,72,'#f35f29',near*.87)
 glow(g,u,v,37,5,'#ffbf7b',near*.84)
 const ink=grad(g,...tail[0],x,y,'#fd711000','#ff7f42','#f66034')
 path(g,tail,ink,mix(5.8,3.4,settle))
 glow(g,x,y,95,65,'#ff5628',.48)
 star(g,x,y,r,true)
}

const end=524
function transition(g,f,hx,hy,k,p,render){
 render()
 if(f>=end)return
 pendant(g,f,p.figure.A)
 fade(g,S(437,457,f),()=>launch(g,f,p))
}
transition.handoff=f=>f<end?0:1
transition.point=point
module.exports=transition
