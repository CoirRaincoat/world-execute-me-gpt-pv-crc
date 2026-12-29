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
// A projected horizon with a single moving observation meridian.
// Sort the perforated calendar by depth so it can pass behind the globe.
function ephemeris(g,f,q){
 const {x,y,r}=q
 const h=E(315,415,f),rise=E(222,305,f)
 const show=gate(194,270,448,518,f)
 const pitch=.20+.26*rise-.20*h+.48*E(409,529,f),tilt=-.40+.53*h+.11*sin(.013*f)
 const turn=.18+.0016*(f-337)+PI*E(342,397,f)
 const a0=1.78-.38*E(214,334,f)
 const pr=(a,k,z=0)=>{
   const t=a-turn
   const d=1/(1-.205*k*cos(t)*cos(pitch)-z*.018*sin(pitch))
   return [r*k*sin(t)*d,r*(k*cos(t)*sin(pitch)+z*cos(pitch))*d,d,cos(t)]
 }
 const loop=(a,b,k,z=0,n=48)=>seq(n,j=>pr(mix(a,b,j/(n-1)),k,z).slice(0,2))
 function ring(front){
   const m=(front?0:PI)+turn
   for(const [k,z,c] of [[a0-.29,.0,'#9d625c'],[a0+.15,.014,'#cb8153'],[a0+.31,.03,'#865699'],[a0+.5,0,'#9664776d']]){
     path(g,loop(m-PI*.5,m+PI*.5,k,z,99),c,1.55)
   }
   for(let j=-12;j<12;j++){
     const a=j*T/24,b=a-.119,d=a+.119
     const p=pr(a,a0)
     if((p[3]>0)!==front)continue
     const day=j>=-6&&j<=5,hot=exp(-20*(1-p[3]))
     const cell=z=>loop(b,d,a0-.11,z,8).concat(loop(d,b,a0+.11,z,8))
     const t=-.073*hot
     const shade=day?'#c16b37':'#6950a5',c=day?'#fff3d9':'#372058'
     path(g,loop(b,d,a0+.11,t,7).concat(loop(d,b,a0+.11,.03,7)),shade)
     path(g,cell(t),day?grad(g,p[0]-41,p[1],p[0]+41,p[1]+12,wax,'#ffcb87'):grad(g,p[0]-55,0,p[0]+66,0,'#6647a3','#1a1337'))
     path(g,cell(t),day?'#b37640':'#937ccc',1.28)
     const [xx,yy,z]=pr(a,a0,t),b1=pr(a+.003,a0,t),b2=pr(a,a0+.003,t)
     g.save()
     g.transform((b1[0]-xx)/(.003*a0*r),(b1[1]-yy)/(.003*a0*r),(b2[0]-xx)/(.003*r),(b2[1]-yy)/(.003*r),xx,yy)
     if(abs(p[3])>.24)text(g,String((j+30)%24).padStart(2,'0'),0,1,.112*r,day?ink:wax,'Georgia',600)
     g.restore()
     for(let j1=-2;j1<=2;j1++){
       const w=a+j1*.05
       line(g,pr(w,a0+.18).slice(0,2),pr(w,a0+(j1?.225:.278)).slice(0,2),front?'#d28451':'#9462798d',1.4)
     }
   }
 }
 at(g,x,y,1,tilt,()=>{
   fade(g,show,()=>ring(false))
   at(g,0,0,r/200,0,()=>world(g,f))
   fade(g,show,()=>ring(true))
   fade(g,show,()=>{
     for(let j=0;j<3;j++)dot(g,0,0,r*(1.10+j*.034),r*(1.10+j*.034),j?'#ac685b8b':'#f4b54f',j?1:2.2,-2.67,-.48)
     for(let j=0;j<=48;j++){
       const a=-2.64+j*(2.14/48),m=r*1.17
       line(g,[m*cos(a),m*sin(a)],[(m+(j%6?7:16))*cos(a),(m+(j%6?7:16))*sin(a)],'#be7452',1.6)
     }
     const a=-2.61+2.04*E(290,414,f),m=r*1.17
     line(g,[r*cos(a),r*sin(a)],[m*cos(a),m*sin(a)],wax,2.4)
     spec(g,m*cos(a),m*sin(a),12)
     const c=pr(turn,a0+.35)
     path(g,[[0,c[1]-10],[-12,c[1]+11],[12,c[1]+11]],'#dd572a')
     cross(g,0,-r*1.35,10,'#b65735')
   })
 })
 // The letters hang off the live terminator, rather than replacing it.
 fade(g,gate(270,320,403,431,f),()=>{
    const day=1-S(357,383,f),xx=235+27*sin(f*.025),yy=360+21*sin(.025*f)
    const clr=f<380?wine:'#ede5ff'
    const target=[x-r*.92,y-r*.18]
    path(g,[[xx+60,yy+63],[xx+156,yy+63],target],f<380?gold:L,1.7)
    dot(g,...target,5,5,clr)
    glow(g,xx,yy,235,178,f<380?'#fff7e8':'#291947',.71)
    at(g,xx,yy,1,0,()=>{
      for(let j=0;j<2;j++){
        const a=(j?1-day:day)*PI
        if(cos(a)<.005)continue
        g.save();g.scale(1,cos(a));text(g,j?'AM':'PM',0,-13,117,clr,'Georgia',600);g.restore()
      }
      const phase=clamp((turn-.18)/PI)
      text(g,'hour = '+String(6+round(12*phase)).padStart(2,'0'),0,96,27,clr)
      for(let j=0;j<25;j++)line(g,[(j-12)*9,61],[(j-12)*9,61-(j%6?7:14)],clr,1.25)
    })
 })
}
// Unwind the hour rim into two strips of paper tape. Each passing
// character punches its own byte into the tape. The other side reads
// those holes in reverse order. A quarter turn separates their pitches.
const tension=require('./tension.cjs')
function exchange(g,f){
 const grip=gate(445,511,635,719,f)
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
   if(grip<.0001)return old
   const next=tension.bridge(f,d,u,v)
   return old.map((k,i)=>mix(k,next[i],grip))
 }
 const opacity=gate(401,458,680,748,f)
 if(opacity<=.001&&f<641)return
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
 if(f>=448&&f<708)tension.stroke(g,f,d=>ribbon(d,d*.42+.09*sin((f-521)*.017),0),d=>ribbon(d,0,0))
// Each code strip delaminates into four vibrating conductors. Their
 // projected paths begin at the material positions of the punched holes.
 // The first cadence draws them into a spiral; the second locks their ends.
 if(f<641||f>=824)return
 const pluck=E(668,756,f),hold=E(751,819,f),air=gate(667,728,749,814,f)
 const thrust=gate(681,731,757,799,f)
 const bank=-.12+.66*gate(674,743,749,829,f)
 const angle=5.8*E(672,797,f)+3.12*E(748,815,f)
 function plait(j,t){
    const h=j-3.5,d=j<4?-1:1
    const pos=ribbon(d,2.84*(t-.5),(j%4-1.5)*32)
    const u=clamp(t)
    const wind=PI*(1.33+1.42*air)*t+angle+j*T/8, wave=sin(PI*t)
    const radius=wave*(151+76*air)*(1-.38*hold)
    const z=cos(wind)*radius+(u-.5)*780*thrust
    const y=sin(wind)*radius
    const p=1110/(1110-z),raw=(t-.5)*(1150+70*air)
    const X=801+p*(raw*cos(bank)-y*sin(bank)),Y=447+p*(raw*sin(bank)+y*cos(bank))
    const wall=E(647+2.7*j,733+2.1*j,f)
    const end=mix(492,408,t)+wave*(h*16+sin(t*PI*3+(f-859)*.049)*12)
    return [mix(mix(pos[0],X,wall),368+864*t,hold),mix(mix(pos[1],Y,wall),end,hold),
       mix(mix(pos[2],p,wall),1,hold)]
 }
 const open=gate(641,701,789,823,f)
 // The oscillator crosses the film instead of cutting to another
 // title. One pulse takes the left edge and the other takes the right.
 fade(g,open,()=>{
   const travel=E(678,762,f), counter=E(731,817,f)
   for(let j=0;j<8;j++){
      const c=j<4?'#ffad78':'#beaeff'
      const pts=seq(121,n=>plait(j,n/120))
      const p=pts.map(([x,y])=>[x,y])
      path(g,p,c+'34',5.7)
      path(g,p,c+'be',1.5)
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
   const t=d===-1?1-E(665,764,f):E(695,812,f)
   const [pinX,pinY]=ribbon(d,d*.42+.09*sin((f-521)*.017),0)
   const [sx,sy,z]=plait(d<0?1:6,t)
   const h=d<0?E(693,735,f):E(693,739,f)
   const x=mix(pinX,sx,h),y=mix(pinY,sy,h)-72*sin(h*PI)
   const hit=d<0?gate(750,762,764,788,f):gate(799,816,818,842,f)
   fade(g,gate(688,705,789,823,f),()=>{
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
