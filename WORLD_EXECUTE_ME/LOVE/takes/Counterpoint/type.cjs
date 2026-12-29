'use strict'
// The three writes from the preceding scene are immutable. The flip head
// changes only the character printed on the facing side of the type.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {sin,cos,tan,abs,atan2,exp,min,max,sqrt,hypot,round,floor}=Math
const spindle=require('./spindle.cjs')
const {voids,strings}=require('./seam.cjs')
const world=require('./world.cjs')
const wax='#fff8e8',ink='#281642',sky='#563779',wine='#9e4326',gold='#d68142'
function at(g,x,y,z,roll,fn){g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z);fn();g.restore()}
function cross(g,x,y,r,c,w=1.35){
  line(g,[x-r,y],[x+r,y],c,w);line(g,[x,y-r],[x,y+r],c,w)
  dot(g,x,y,r*.52,r*.52,c,w)
}
function spec(g,x,y,r){
  glow(g,x,y,4*r,4*r,'#ff742b',.7)
  glow(g,x,y,10*r,.21*r,'#ffd292',.94)
  glow(g,x,y,.32*r,3.8*r,'#fff6d7',.87)
  dot(g,x,y,r*.52,r*.52,'#fffce6')
}
const ephemeris=require('./ephemeris.cjs')
// Unwind the hour rim into two strips of paper tape. Each passing
// character punches its own byte into the tape. The other side reads
// those holes in reverse order. A quarter turn separates their pitches.
const tension=require('./tension.cjs')
function exchange(g,f){
 const wake=E(395,485,f), out=E(633,776,f)

 const change=E(537,601,f)
 const lean=E(473,573,f)-E(587,683,f)
 const back=E(618,687,f)
 const roll=-.19+.27*change+.34*lean-.29*back
 const rot=PI*change
 const twist=1.72+.77*E(583,704,f)
 const width=620+310*lean-212*out
 const shift=840-92*change-158*lean
 // In camera space z increases towards the observer. Each strip has a
 // rotating normal that can become edge-on independently of its axis.
 function ribbon(d,u,v){
   const theta=rot+u*twist+.31*sin(u*3.1+.022*f)
   const k=(1+.5*lean)*d
   const yy=k*192*cos(theta),zz=k*232*sin(theta)
   const nz=.63*cos(theta*.85+.25)+.16*lean
   const y=yy+v*sqrt(1-nz*nz),z=zz+v*nz+u*154*lean
   const p=1300/(1300-z)
   const x=(u*width)*p
   const Y=y*p
   const tx=shift+x*cos(roll)-Y*sin(roll),ty=443+Y*cos(roll)+x*sin(roll)
   // For the first turn the two rails are still tangent to the
   // advancing meridian. The head of the tape breaks the right edge.
   const exit=clamp(.75*wake+.25*E(423,520,f)+u*.052)
   const ix=893+370+u*410-(1117+643)*E(378,523,f)
   const iy=476+u*122+d*12+v*.18
   const old=[mix(ix,tx,exit),mix(iy,ty,exit),p]
   return old
 }
 const opacity=gate(401,450,457,501,f)
 if(f<401)return
 const scroll=.0078*(f-414)+.38*E(432,520,f)+.36*E(636,711,f)
 const mod=(x,n)=>((x%n)+n)%n
 const units=20,parts=[]
 const head=mix(-1.18,2.47,E(404,495,f))
 for(let i=-53;i<55;i++)for(const d of [-1,1]){
    const u=(i+mod(scroll*units,1))/units
    if(u>head)continue
    const id=i-floor(scroll*units)
    const [x,y,p]=ribbon(d,u,0)
    if(x<-139||x>1739||y<-150||y>1050)continue
    parts.push({d,u,id,x,y,p})
 }
 parts.sort((a,b)=>a.p-b.p)
 const prefix='S'
 fade(g,opacity,()=>{
   for(const {d,u,id,x,y,p} of parts){
     const l=u-.0256,h=u+.0256
     const top=d<0, main=top?'#ff9854':'#b4a1ff',light=top?'#ffe4b6':'#f2ebff'
     const symbol=top?prefix:prefix==='S'?'M':'S'
     const stream=(top===(f<569)?'   emit(0x':'   read(0x')+symbol.charCodeAt(0).toString(16).toUpperCase()+');   '
     const ch=stream[mod(id,stream.length)]

     const point=(s,v)=>ribbon(d,s,v).slice(0,2)
     const strip=(lo,hi)=>[point(l,lo),point(h,lo),point(h,hi),point(l,hi)]
     const u1=point(u+.001,0),u2=point(u,.62),tangent=[(u1[0]-x)/(width*.001),(u1[1]-y)/(width*.001)]
     const normal=[(u2[0]-x)/.62,(u2[1]-y)/.62]
     const bright=clamp(.62+(p-.89)*1.65)
     const code=ch.charCodeAt(0),op=clamp((head-u)*9)

     fade(g,op*(.61+.39*bright),()=>{
       const skin=top?'#713337':'#352b6f'
       const hot=exp(-((u-.37*cos(.048*f))**2)*11)
       path(g,strip(-76,76),skin)
       path(g,strip(-67,63),top?'#3b192df2':'#170f39f2')
       path(g,strip(-60,-37),top?'#a55636':'#6753a9')
       path(g,strip(23,49),top?'#662936':'#31215b')
       fade(g,.065+hot*.26,()=>path(g,strip(-76,76),main))
       for(const [v,t] of [[-75,2],[-68,1.2],[18,1],[53,1.1],[75,2]]){
         line(g,point(l,v),point(h,v),main,t*p)
       }
       if(mod(id,4)===0)line(g,point(l,-67),point(l,73),main+'82',1.1)
       g.save();g.transform(tangent[0],tangent[1],normal[0],normal[1],x,y)
       if(hypot(...tangent)>.22){
         g.fillStyle=K
         for(const v of [-49,63]){
           g.fillRect(-6,v-4,12,8)
           line(g,[-6,v+4],[6,v+4],main,1.3)
         }
         text(g,ch,0,-9,29,light,'Consolas',700)
         for(let j=0;j<4;j++)for(let k=0;k<2;k++){
           const on=code>>(7-j-k*4)&1
           dot(g,(j-1.5)*6.7,28+k*11,on?2.6:1.4,on?2.6:1.4,on?light:main+'8b')
         }
       }
       g.restore()
     })
   }
 })
 if(f>=430&&f<=696)tension.stroke(g,f,d=>ribbon(d,d*.36+.09*sin((f-521)*.017),0))
 // The two control strings relax and split into four threads apiece.
 // Keep each thread pinned to the actual last positions of the bobbins.
 // The first cadence draws them into a spiral; the second locks their ends.
 if(f<641||f>=824)return
 const m=tension.pose(f),hold=E(751,819,f),air=gate(667,728,749,814,f)
 const thrust=gate(681,731,757,799,f)
 const bank=-.12+.61*gate(674,743,749,829,f)
 // Compensate for the near end approaching the lens. The two star
 // cores stay inside the safe area even at the steepest part of the roll.
 const focus=thrust*390/1110
 const track=(1150+70*air)*.5*focus/(1-focus*focus)*.91
 const angle=5.8*E(672,797,f)+3.12*E(748,815,f)
 function plait(j,t){
    const h=j-3.5
    const pos=tension.unwind(m,j,t)
    const u=clamp(t)
    const wind=PI*(1.33+1.42*air)*t+angle+j*T/8, wave=sin(PI*t)
    const radius=wave*(151+76*air)*(1-.38*hold)
    const z=cos(wind)*radius+(u-.5)*780*thrust
    const y=sin(wind)*radius
    const p=1110/(1110-z),raw=(t-.5)*(1150+70*air)
    const X=801+(p*raw-track)*cos(bank)-p*y*sin(bank),Y=447+(p*raw-track)*sin(bank)+p*y*cos(bank)
    const wall=E(655+1.5*h*wave,737+2.1*h*wave,f)
    const end=mix(492,408,t)+wave*(h*16+sin(t*PI*3+(f-859)*.049)*12)
    return [mix(mix(pos[0],X,wall),368+864*t,hold),mix(mix(pos[1],Y,wall),end,hold),
       mix(mix(pos[2],p,wall),1,hold)]
 }
 const open=gate(641,701,789,823,f)
 // The oscillator crosses the film instead of cutting to another
 // title. One pulse takes the left edge and the other takes the right.
 fade(g,open,()=>{
   const travel=E(679,762,f), counter=E(751,810,f)
   for(let j=0;j<8;j++){
      const c=j<4?'#ffad78':'#beaeff'
      const pts=seq(121,n=>plait(j,n/120))
      const p=pts.map(([x,y])=>[x,y])
      path(g,p,c+'34',5.7)
      path(g,p,c+'be',1.5)
      // One small crest moves from the blue pin to the red one. Its
      // reflection reaches the other end as the upper arm settles.
      const out=j===2, spark=out?gate(678,695,755,766,f):gate(753,766,804,816,f)
      if((out||j===5)&&spark>.002){
         const pos=out?1-travel:counter,shade=out?'#bda6ff':'#ff9457'
         const tip=plait(j,pos)
         fade(g,spark,()=>{
            for(let i=0;i<13;i++){
               const u=i/13, v=(i+1)/13
               const trace=w=>plait(j,clamp(pos+(out?1:-1)*w*.14))
               line(g,trace(u),trace(v),shade,(1-u)*4.8+.1)
            }
            glow(g,tip[0],tip[1],68,68,shade,.87)
            dot(g,tip[0],tip[1],6,6,W)
         })
      }
      for(let n=2;n<119;n+=2){
        const [x,y,z]=pts[n]
        if(x<-50||x>1650||y<-30||y>963)continue
        const arg=atan2(pts[n+1][1]-pts[n-1][1],pts[n+1][0]-pts[n-1][0])
        const ii=n/2
        const hit=exp(-450*(n/120-(j<4?1-travel:counter))**2)
        fade(g,min(.95,.17+.61*(z-.51)+.48*hit)*sin(PI*n/120)**.4,()=>{
          at(g,x,y,min(2.5,z),arg,()=>{
             text(g,'01001001'[(j+ii)%8],0,-8,14+7*thrust+6*hit,hit>.5?W:c)
             line(g,[-2,3],[2,3],W,1.4)
          })
        })
      }
   }
 })
 for(const d of [-1,1]){
   const t=d<0?0:1
   const [pinX,pinY]=d<0?m.a:m.b
   const [sx,sy,z]=plait(d<0?1:6,t)
   const h=E(653,678,f)
   const x=mix(pinX,sx,h),y=mix(pinY,sy,h)
   const hit=d<0?gate(750,762,764,788,f):gate(799,816,818,842,f)
   fade(g,gate(641,659,789,823,f),()=>{
     glow(g,x,y,121,166,d<0?'#ff5e2b':'#8261ff',.47)
     star(g,x,y,19+7*z+5*hit,d<0)
   })
   if(hit>.001){
     const phase=S(d<0?746:792,d<0?789:838,f)
     dot(g,x,y,165*phase,310*phase,(d<0?'#ffb572':'#a592ff')+Math.round(179*hit).toString(16).padStart(2,'0'),1.8,0,T,.23)
     glow(g,x,y,330,5,d<0?'#ffc79c':'#9e81ff',hit*.92)
   }
 }
}
module.exports=function(g,f){
 if(f<530)spindle(g,f,ephemeris)
 else{
   voids(g,f-486-373*E(530,779,f))
   if(f>=784)fade(g,S(784,820,f),()=>strings(g,f-859))
 }
 if(f<824)exchange(g,f)
}
