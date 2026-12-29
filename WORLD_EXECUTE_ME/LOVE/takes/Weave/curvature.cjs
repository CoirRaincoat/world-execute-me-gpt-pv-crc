'use strict'
// Light catches the upper edge of the distant orbital structure. Keep its
// horizon in the world frame; the parallax comes entirely from the camera.
const {painter,seq,E,S,W,L}=require('./draw.cjs')
const {sin,cos,PI}=Math
module.exports=function horizon(g,f,camera){
 const {project}=camera
 const {alpha,grad,glow,shape,ball}=painter(g)
 const lift=E(920,953,f)*(1-E(1002,1071,f))
 if(lift<.001)return
 const far=(a,d=0)=>project((1440+d)*sin(a),916-(1440+d)*cos(a),-571+161*sin(a))
 const arc=(l,r,d=0)=>seq(132,u=>far(l+(r-l)*u,d))
 const light=far(-.39+.63*S(919,1065,f))
 alpha(lift,()=>{
   const sky=arc(-1.26,1.26)
   const fill=grad(0,0,0,810,'#201339','#17132A','#17112C','#141221')
   shape([...sky,[2300,1400],[-1100,1400]],fill,0,.37)
   const cold=grad(0,0,1600,0,'#AB9AFF00','#AD9EFF','#FAEDD7','#E6D9FF','#877BD700')
   for(const [d,b,q] of [[0,68,.023],[0,28,.032],[0,6,.08],[0,1.55,.41],[10,1,.16],[42,.89,.12],[188,1,.1]]){
     shape(arc(-1.26,1.26,d),cold,b,q)
   }
   glow(light,459,'#9B81FF',.49)
   glow(light,151,'#E8D2FF',.32)
   const sun=-.39+.63*S(919,1065,f)
   shape(arc(sun-.088,sun+.088),grad(light[0]-145,0,light[0]+145,0,'#CAB1FF00',W,'#B9AAFF00'),2.5,.8)
   for(let j=-28;j<=28;j++){
      const a=j*.034
      const p=far(a,11)
      shape([p,far(a,j%4?15:27)],L,1.2,j%4?.19:.48)
      if(!(j%4))ball(p,2,L,.4)
   }
 })
}
