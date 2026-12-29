'use strict'
// The marks are the previous probabilities of the chosen token. Sweep the
// prediction underline into the depth of the scene, behind the descender of y.
// The lens sees first its straight front projection, then the far side.
const {S,E,mix,clamp,seq,painter,W,H,L}=require('./draw.cjs')
const samples=require('../Learn/trace.json').steps.map(p=>p.p)
const {sin,cos,PI,abs,exp}=Math
module.exports=function(g,f,camera){
 const {n,y,project}=camera
 if(n<=904||n>=982)return
 const {shape,alpha,glow,ball,grad}=painter(g)
 const release=S(904,924,n)
 const opacity=S(904,913,n)*(1-E(948,982,n))
 const step=10+40*E(907,1014,require('./timing.cjs').phase(f))
 const i=Math.floor(step),p=mix(samples[i],samples[i+1],step-i)
 // Pin the centre of the initial luminous slit, then let its flanks
 // describe a curve in the same coordinates as the type contours.
 const pt=(u,d=0,h=0)=>{
    const a=(u-.5)*4.18,span=235+d
    const x=mix(1290*(u-.5),span*sin(a),release)
    const z=-span*cos(a)*release
    const Y=mix(-347,y+65+6*sin(a),release)
    const q=project(x,Y+h,z)
    q[1]=mix(501-(f-904)*12,q[1],S(904,915,n))
    return q
 }
 alpha(opacity,()=>{
   const stroke=(u,v,d,h)=>seq(112,t=>pt(mix(u,v,t),d,h))
   for(let j=0;j<2;j++){
     const l=j?.5:0,r=l+.5,C=j?L:H
     const a=pt(l),b=pt(r)
     const fine=grad(a[0],a[1],b[0],b[1],C+'22',C,W,C+'AA')
     const path=stroke(l,r,0,0)
     shape(path,fine,15,.08)
     shape(path,fine,2.3,.83)
     shape(stroke(l,r,0,2.3),fine,1,.46*release)
     shape(stroke(l,r,0,-12),fine,.87,.28*release)
   }
   const travel=u=>.89-.83*u
   for(let j=0;j<samples.length;j++){
     const u=travel(samples[j]),v=pt(u,0,-3)
     const active=S(j-1.5,j+.04,step)
     const strength=exp(-(((j-step)/2.5)**2))
     const h=j%5?3:8
     const a=pt(u,0,-3-h),k=clamp(a[2]/3)
     shape([v,a],j%5?L:W,.65+.82*k,release*(.25+.55*active))
     if(!(j%5))ball(a,1.84*k,W,release*.74)
     if(strength>.1)glow(v,9*k,H,strength*release*.56)
   }
   const u=travel(p),q=pt(u),c=pt(u,0,-19)
   const line=stroke(u+.138,u,0,0),q0=line[0]
   shape(line,grad(...q0.slice(0,2),...q.slice(0,2),'#FF733D00','#FF8058',W),3,release)
   shape([c,q],H,1.8,.83*release)
   glow(q,49,'#FF7849',.8*release)
   ball(q,3.2,W,release)
   shape([pt(u,0,-18),pt(u-.004,0,-21),pt(u+.004,0,-21)],H,0,release)
 })
}
