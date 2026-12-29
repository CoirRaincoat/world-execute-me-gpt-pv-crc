'use strict'
// Each of the 18 words occupies a fixed slot around the moon. Its angular
// extent on the inner rim is its share of the current distribution.
// The coloured pupil follows only the mass on 'you', even when near zero.
const {painter,E,S,mix,seq,T,W,L,H,K}=require('./draw.cjs')
const {prefixes}=require('../Learn/trace.json').inference
const {sin,cos,PI,min,max,abs,sqrt}=Math
const words=prefixes[3].candidates.map(c=>c.word)
const scores=prefixes.map(row=>words.map(w=>row.candidates.find(c=>c.word===w).p))
const serif='Bodoni MT',amber='#FFA171',ice='#D7CEFF'
function dial(q,f){
 const lift=S(1283,1321,f),returning=S(1407,1451,f)
 const separate=lift*(1-returning)
 const x=mix(q.x,181+48*E(1355,1405,f),separate)
 const y=mix(q.y,402-32*S(1339,1384,f)-87*S(1388,1427,f),separate)
 const r=mix(q.r,153+11*E(1346,1384,f),separate)
 return {x,y,r,separate}
}
function sky(g,q,f){
 if(f<1132||f>1549)return
 const {shape,alpha,ball,glow,grad,mark}=painter(g)
 const e=(a,b)=>E(a,b,f), s=(a,b)=>S(a,b,f)
 const {x,y,r,separate}=dial(q,f)
 const reveal=e(1145,1219),strike=e(1342,1358)
 const a=e(1253,1270)*(1-e(1390,1411))
 const phase=e(1233,1247)+e(1259,1272)+strike
 const k=Math.floor(phase),p=scores[k].map((v,i)=>mix(v,scores[min(k+1,3)][i],phase-k))
 const spin=.024*(f-1209)+strike*.72-.91*e(1408,1448)
 const fold=.77*s(1396,1424)*(1-s(1426,1464))
 const locus=(angle,rho,z=0)=>{
   const dx=r*rho*cos(angle),dy=r*rho*sin(angle)
   const m=1550/(1550-z-dx*.25*separate)
   return [x+m*dx,y+m*(dy*(1-.6*fold)-dx*.43*fold)]
 }
 const arc=(r,a=0,b=T,z=0,n=96)=>seq(n,u=>locus(mix(a,b,u),r,z))
 // Long-exposure rings high over the sea. Parallax is strongest on the
 // close edge. Between them a second, dark moon peels off the real one.
 alpha(e(1132,1196)*(1-e(1511,1544)),()=>{
  for(let band=0;band<3;band++){
   const phi=band*1.22-.55+.14*sin(.013*f+band)
   const ra=q.r*(1.63+1.32*band)
   const proj=t=>{
     const a=t+spin*.08/(band+1),d=sin(a)*.53
     const k=1/(1-d)
     return [q.x+k*ra*cos(a)+145*q.inward*(band+1),q.y+k*ra*(.26*sin(a)+cos(a)*.36*cos(phi))]
   }
   const opacity=(.32-band*.048)*(1-.68*q.inward)
   shape(seq(220,t=>proj(t*T)),W,1.3,opacity)
   for(let j=0;j<18;j++){
     const u=T*j/18,pt=proj(u)
     if(pt[1]<-40||pt[1]>q.sea+20||pt[0]<-100||pt[0]>1680)continue
     const z=1/(1-.53*sin(u+spin*.08/(band+1)))
     const w=2+13*sqrt(p[j])
     ball(pt,w*z*.56,ice,opacity*2)
     shape(seq(8,t=>proj(u+.052*t)),W,1.8*z,opacity*1.42)
     glow(pt,w*7,W,.61*opacity*max(S(1.11,1.29,z),S(.13,.29,p[j])))
   }
  }
 })
 const fill=e(1233,1300)*(1-s(1396,1427))
 alpha(fill,()=>{
   glow([x,y],r*1.9,'#34227A',.78*separate)
   shape(arc(.99),grad(x,y-r,x,y+r,'#201747','#473697','#8261CF'),0,.48+.47*separate)
   shape(arc(.995),W,1.7,.85)
 })
 // Thin crystalline leaves open in the direction of the conditional rank.
 alpha(reveal*(1-e(1505,1541)),()=>{
   const open=e(1215,1250)*(1-s(1407,1445))
   const radiance=sin(PI*strike)
   const wheel=1+.18*open-.08*separate
   const aperture=.86-.24*open
   const pulse=sin(PI*s(1347,1377))
   const base=spin*.24-1.95
   for(let j=0;j<18;j++){
     const u=base+j*T/18
     const h=sqrt(p[j]),b=1+.13*(1-open)+.25*h*open
     const tone=j===0?amber:j%3===0?W:L
     const apex=u+.05+.16*strike+.24*(1-open)
     const heights=wheel+b*.085+.24*open*h
     const tip=locus(apex,heights,open*86*h)
     const shoulder=locus(u+.27,wheel+.03)
     const section=arc(wheel,u,u+.27,0,9)
     const root=locus(u+.094,wheel-.04)
     shape([...section,tip],tone,0,.086+.27*h*open)
     shape([section[0],tip,shoulder],tone,1.33,.72)
     shape([root,tip],W,.9,.47)
     ball(tip,1.75+2*h,W,.76)
     glow(tip,41+h*66,tone,open*.48*S(.12,.26,p[j]))
   }
   shape(arc(wheel),ice,1.65,.72)
   // A scale on the rim is constant: only the angular shares change.
   alpha(open,()=>{
     shape(arc(aperture-.025),ice,1.3,.72)
     let u=-PI/2
     const rail=aperture+.215
     for(let j=0;j<p.length;j++){
       const v=u+p[j]*T
       const pad=min(.018,(v-u)*.12)
       const tone=j===0?amber:([W,'#B4A1FF','#8A70DD','#F6E1FF','#B7CDFF'])[j%5]
       const n=4+Math.ceil(p[j]*106)
       const outer=arc(rail,u+pad,v-pad,0,n)
       const inner=arc(aperture+.035,u+pad,v-pad,0,n).reverse()
       shape(outer.concat(inner),tone,0,j===0?.85:.42)
       shape(outer,tone,2.6,.94)
       shape([outer[0],inner[n]],W,1,.75)
       if(j!==0&&p[j]>.14&&f<1344){
         let mid=(u+v)/2
         const turn=mid+PI/2+(sin(mid)>0?PI:0)
         const pos=locus(mid,aperture+.129)
         mark(words[j],pos,26,'#211645',.98*S(.14,.18,p[j])*(1-e(1310,1331)),turn,serif,'italic bold')
       }
       u=v
     }
     for(let i=0;i<100;i++){
       const rad=T*i/100-PI*.5
       const h=i%10===0?.105:i%5===0?.068:.028
       shape([locus(rad,rail+.036),locus(rad,rail+.036+h)],W,i%10?1:2.1,i%10?.58:.9)
     }
     const pin=locus(-PI/2+p[0]*T,rail+.084)
     glow(pin,52,amber,.94);ball(pin,4.8,W)
     if(radiance>0)glow([x,y],r+58,'#FF914E',radiance*.63)
     if(pulse>0)shape(arc(.71+pulse*.64),W,2,pulse*.55)
   })
 })
 // Fixed readings only. Geometry tweens while the new query is evaluated.
 const old=e(1264,1270)*(1-e(1338,1348)),fresh=e(1347,1355)*(1-e(1393,1409))
 const label=(percent,colour,op,dy)=>{
   mark(percent,[x,y+dy],.244*r,colour,op,-q.bank,undefined,600)
 }
 alpha(a,()=>{
    glow([x-12,y-6],r*.88,'#2D1E71',.67)
    const hot=e(1345,1362)
    mark('you',[x,y-.185*r],r*(.48+.08*hot),W,1-hot,0,serif,'italic bold')
    mark('you',[x,y-.185*r],r*(.48+.08*hot),'#FFD1AC',hot,0,serif,'italic bold')
    const labelOf=i=>(scores[i][0]*100).toFixed(2)+'%'
    label(labelOf(2),W,old,.26*r-13*(1-old))
    label(labelOf(3),'#FFE3C8',fresh,.26*r+19*(1-fresh))
 })
}
module.exports={sky,dial}
