'use strict'
// The star reaches one corner of the foot. Make the first cut of the
// serif there and propagate the read up the same outline used at rest.
const {S,E,mix,path,grad,glow,fade,text,line}=require('../Refract/paint.cjs')
const {sin,cos}=Math
const {initial}=require('../ParallaxHand/base.cjs')
const serif=[[-58,-102],[58,-102],[58,-91],[38,-89],[27,-84],[21,-74],[20,-53],[20,55],[22,75],[28,84],[40,90],[58,91],[58,102],[-58,102],[-58,91],[-40,90],[-28,84],[-22,75],[-20,55],[-20,-53],[-21,-74],[-27,-84],[-38,-89],[-58,-91]]
module.exports=function write(g,f,P,source){
 if(f<=509)return
 if(f>=558)return initial(g,f,true)
 const phase=1-E(507,558,f),tilt=1.47*phase
 const u=cos(tilt),v=sin(tilt)
 // Undo the camera before registering the endpoint with the moving light.
 const X=(source[0]-P.a)/P.z,Y=(source[1]-P.b)/P.z
 const lock=E(511,534,f)
 const dx=mix(X*cos(P.roll)+Y*sin(P.roll)-58*u+102*v,20*phase,lock)
 const dy=mix(Y*cos(P.roll)-X*sin(P.roll)-58*v-102*u,18*phase,lock)
 const foot=1-S(509,521,f)
 const cut=58*(2*foot-1)
 const height=102-12*S(509,516,f)-169*S(515,538,f)-25*S(536,544,f)
 g.save();g.translate(dx,dy);g.rotate(tilt)
 const key=grad(g,-36,-102,31,105,'#fff5ce','#ffb06f','#fff9de')
 const fill=S(509,517,f)
 fade(g,fill,()=>{
    g.beginPath();g.rect(cut-4,height,120,112-height);g.clip()
    path(g,serif.map(([x,y])=>[x+4,y+4]),'#ac443c')
    path(g,serif,key)
    for(let n=-6;n<=6;n++)text(g,n===6?'1':'0',0,n*14,13,'#ad452e','Consolas',500)
 })
 // The advancing edge follows the thickness of the letter.
 const w=20+38*Math.max(S(74,95,height),1-S(-97,-78,height))
 const front=S(510,516,f)*(1-S(536,545,f))
 fade(g,front,()=>{
   glow(g,0,height,w+53,42,'#ff6c21',.48)
   line(g,[Math.max(cut,-w),height],[w,height],'#fff8c9',2)
 })
 g.restore()
}
