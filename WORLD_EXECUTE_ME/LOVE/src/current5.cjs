// A single spatial signal track. Looking across it reveals the alternation.
// Looking down on it aligns its two rails into a constant-width conductor.
const {PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}=require('./space5.cjs')
const {sin,cos,abs}=Math
module.exports=function coil(g,f){
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 const pull=cue(58,110,f,.28,.46),orbit=cue(133,166,f,.37,.29)
 const dc=cue(161,190,f,.19,.48), shutter=cue(201,227,f,.40,.23)
 const roll=-.34*(1-pull)+.084*sin(PI*orbit)
 const az=mix(1.39,.42,pull)*(1-orbit),el=mix(-.115,-.20,pull)-(PI/2-.20)*orbit
 const zoom=1/(1-.991*cue(146,167,f))
 const d=(mix(1680,2310,pull)-160*sin(PI*orbit)+90*orbit-95*dc)*zoom
 const track=mix(-600,-126,pull)+126*orbit
 const focal=(1960-76*orbit)*zoom
 const {p,strip,path,sample,dot,marble,grad}=set(g,{az,el,roll,d,at:[track,0,0],focal})
 const amp=211*cue(70,104,f,.6,.25)
 const moving=1.8*S(56,110,f)+1.38*S(109,159,f)
 const y=x=>amp*sin(x*PI/394+moving-2.25)
 // Outriggers can swivel on their Z axles. Their faces become a matched
 // pair of terminals as the view switches from elevation to plan.
 const fold=cue(141,172,f,.28,.40)*PI/2
 const rings=[-1,1].map(side=>{
   const x=side*(645-118*orbit), r=322
   const c=cos(fold),s=sin(fold)
   const pos=(a,rad=r,w=0)=>p(x+side*s*rad*sin(a)+c*w,c*rad*sin(a)-side*s*w,rad*cos(a))
   const through=sin(az)*s*side*cos(el)-c*sin(el)
   const a0=Math.atan2(-through,cos(az)*cos(el))
   const charge=side===1?S(184,190,f):0
   const wood=grad(pos(-PI*.5),pos(PI*.5),charge>.55?[W,'#FFAF7F',R,'#DC442C',V]:[W,L,'#AF9CF7',V,D])
   function arc(r,w,lo,hi,n=108){return sample(n,a=>pos(a,r,w),lo,hi)}
   function half(front){
     const lo=a0+(front?-.5:.5)*PI,hi=lo+PI
     const back=arc(r+14,23,lo,hi),outer=arc(r+14,-23,lo,hi)
     const inner=arc(r-14,-23,lo,hi),inside=arc(r-14,23,lo,hi)
     const axial=side*s*(-sin(el))-c*cos(el)*sin(az)
     const face=axial>0?23:-23
     const paint=grad(pos(lo),pos(hi),front?[L,V,'#7056CE',D,L]:[D,V,'#A48CF0',D,N])
     if(!front)strip(outer,back,paint)
     else strip(inner,inside,paint)
     strip(arc(r+14,face,lo,hi),arc(r-14,face,lo,hi),wood)
     if(front)strip(outer,back,paint)
     else strip(inner,inside,paint)
     path(arc(r+14,face,lo,hi),W,2.4);path(arc(r-13,face,lo,hi),L,1.6)
     path(arc(r+33,face,lo,hi),front?L:V,1.5)
     path(arc(r+14,4,lo,hi),K,2)
     // Engraved latitude marks and a single enamel inlay, attached to
     // the mechanism rather than to the screen.
     const base=(side<0?-.21:.27)+(f-90)*.003
     g.lineWidth=1.8;g.strokeStyle=front?W:L;g.beginPath()
     for(let j=0;j<96;j++){
        const a=base+j*T/96
        if((cos(a-a0)>=0)!==front)continue
        const i=pos(a,r+33,face),b=pos(a,r+33+(j%8===0?19:j%2===0?9:5),face)
        g.moveTo(i[0],i[1]);g.lineTo(b[0],b[1])
     }
     g.stroke()
     for(let j=0;j<4;j++){
       const a=base+j*PI/2
       if((cos(a-a0)>=0)!==front)continue
       const q=pos(a,r,face)
       dot(q,15,K);dot(q,11,j===0?R:W);dot(q,5,K)
     }
   }
   return {half,pos}
 })
 // Fine end-on sections give the launch shot parallax before the rails
 // fill the composition.
 for(let j=0;j<4;j++){
    const x=2350+j*680
    const front=sample(130,a=>p(x,330*sin(a),330*cos(a)),0,T)
    path(front,j%2?V:L,3)
 }
 for(let j=1;j>=0;j--)rings[j].half(false)
 const minX=track-Math.min(2500,(d-180)/Math.max(.01,cos(el)*sin(az)))
 const lo=Math.max(minX,-2560),hi=4600
 function rail(h,z,n=504){return sample(n,x=>p(x,y(x)+h,z),lo,hi)}
 // A machined rail with a pale enamel top, dark side wall, and two
 // fine copper traces. Different planes carry the elevation and plan.
 const far=rail(-37,-105),near=rail(-37,105),bottom=rail(37,105)
 let sideTone=grad([0,0],[1600,0],[D,V,L,V,D,V,'#A58DE9'])
 let enamel=grad([0,0],[1600,0],[V,L,W,'#E9E3FC',W,L,V])
 strip(far,near,enamel)
 strip(near,bottom,sideTone)
 path(bottom,L,2.5)
 strip(rail(9,105),rail(26,105),D)
 strip(rail(-29,106),rail(-12,106),W)
 path(near,W,3)
 for(const s of [-1,1]){
   path(rail(-37,s*84),V,2.8)
   path(rail(-37,s*77),K,1.4)
   path(rail(-37,s*129),L,2.7)
 }
 strip(rail(-37,-18),rail(-37,18),K)
 // The same engraved chevrons that were edge-on become readable above.
 const signal=mix(-1190,-206,pull)+206*S(109,142,f)+527*dc+650*shutter
 for(let i=-7;i<=11;i++){
    const x=237*i+signal%237
    if(x<lo+33)continue
    for(const a of [-1,1]){
      path([p(x-10,y(x-10)-38,a*39),p(x+3,y(x+3)-38,a*51),p(x-10,y(x-10)-38,a*63)],V,3.4)
    }
 }
 for(let j=0;j<3;j++){
    const z=[144,164,188][j]
    const vol=1-S(145,169,f)
    if(vol>0){
      g.save();g.globalAlpha=vol
      path(rail(67+j*17,z),j===1?V:L,1.65);g.restore()
    }
 }
 // One travelling contact follows the outside of the rail at the camera.
 const diode=cue(135,165,f)
 const x=signal,z=110*(1-diode)
 const lead=sample(105,u=>p(u,y(u)-19-20*diode,z),signal-Math.min(520,signal-lo),signal)
 path(lead,R,8)
 const q=p(x,y(x)-19-20*diode,z)
 dot(q,37,K);marble(q,31)
 for(let j=1;j>=0;j--){
    // With the wheel lying face-up the tube runs over its centre.
    g.save();rings[j].half(true);g.restore()
 }
 if(f>199){
   const vv=cue(199,222,f,.22,.5)
   const a=450*(1-vv)
   g.fillStyle=K;g.fillRect(0,-1,1600,451-a);g.fillRect(0,450+a,1600,451)
   if(f>=222)g.fillRect(0,0,1600,900)
 }
}
