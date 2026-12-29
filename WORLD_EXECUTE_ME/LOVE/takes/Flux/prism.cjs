'use strict'
// Two independent softmaxes for the last query. The four coordinates
// of each head give sqrt(d_k) = 2. Project every crease with the camera
// that also projects the embedding needles and the star.
const {S,E,T,clamp,mix,painter,seq}=require('../Legato/draw.cjs')
const {steps,tokens}=require('../Learn/trace.json')
const {createCanvas}=require('@napi-rs/canvas')
const tr=steps[0]
const {cos,sin,abs,exp,max,min,PI,atan2,sqrt,floor,hypot}=Math
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const fract=x=>x-floor(x)
const colors=[
 ['#AF96FF','#FF975B','#EEE8FF','#FFEFCA'],
 ['#FFA266','#F66B37','#FFE6A6','#FFB7A9']
]
const info=[0,1].map(h=>{
 const scores=tr.k.map(row=>row.slice(h*4,h*4+4).reduce((r,x,i)=>r+x*tr.q[3][h*4+i]/2,0))
 const luminance=scores.map(x=>exp(x-max(...scores)))
 const sum=luminance.reduce((x,y)=>x+y,0)
 const w=luminance.map(x=>x/sum)
 const u=[0]
 w.forEach((v,i)=>{
    if(abs(v-tr.heads[h][3][i])>1e-7)throw Error('Unexpected attention weight')
    u.push(u[i]+v)
 })
  return {scores,w,u}
})
const W='#FFF9EF'
const surface=createCanvas(1920,1080)
const scratch=surface.getContext('2d')
function clip(P,eye,locate,closed){
 let prev=eye(P[closed?P.length-1:0])
 const out=[]
 for(const p of P){
   const v=eye(p)
   if((prev[2]>74)!==(v[2]>74))out.push(locate(blend(prev,v,(74-prev[2])/(v[2]-prev[2]))))
   if(v[2]>74)out.push(locate(v))
   prev=v
 }
 return out
}
function lens(g,f,cam,flow,head,signal){
 const star=cam.map(signal)
 if(f<556||f>=692)return
 const {map,eye,locate}=cam
 const {mark,shape,grad,alpha,glow,ball}=painter(g)
 const draw=(ps,c,w,a)=>{if(a>.001)shape(clip(ps,eye,locate,!w),c,w,a)}
 const drawPath=(fn,c,w,a,n=45)=>draw(seq(n,fn),c,w,a)
 const ribbon=(fn,v0,v1,c,op,n=44)=>draw(seq(n,s=>fn(s,v0)).concat(seq(n,s=>fn(1-s,v1))),c,0,op)
 const flick=S(601,617,f)*(1-S(617,635,f))
 if(f<647){
   scratch.resetTransform()
   scratch.drawImage(g.canvas,0,0)
 }
 for(const h of [1,0]){
   const {scores,w,u}=info[h]
   const glass=S(564,585,f)*(1-S(h?596:622,h?620:634,f))
   const alive=S(564,594,f)*(1-S(h?600:653,h?630:685,f))
   if(alive<.001&&glass<.001)continue
   const tint=colors[h],hot=h?'#FF894E':'#967EFF',light=h?'#FFDCB2':'#DDDAFF',ink=h?'#4D1D36':'#22164B'
   const unfold=S(566,596,f)
   const normalize=E(589,606,f)
   const edge=i=>mix(i*.25,u[i],normalize)
   const centerline=i=>(edge(i)+edge(i+1))/2
   const width=i=>edge(i+1)-edge(i)
   const open=E(603,644,f)
   const crossing=S(590,606,f)
   const flash=S(589,600,f)*(1-S(607,619,f))
   const entry=[h?-1460:48,h?505:-144+160*S(631,646,f),h?4400:2910-240*S(620,640,f)]
   const span=(h?1340:1270)*(.55+.45*unfold)
   const slant=(h?.26:-.117)+.08*(1-unfold)
   // Incoming grooves have equal pitch. The front and back of the cut
   // stay separated in depth, so one can look through the tapered edge.
   function facet(a,b=0,d=0){
     const x=span*(a-.5)
     return [entry[0]+x+(b-.5)*(h?-51:73),entry[1]+slant*x+(b-.5)*217+d,entry[2]+.103*x+(b-.5)*296]
   }
   const incident=(i,t)=>{
     const target=facet((i+.5)/4,0)
     const e=[target[0]*1.44+(i-1.5)*120,target[1]-530+(i%2)*57,target[2]-990]
     const p=blend(e,target,t)
     p[0]+=sin(PI*t)*((i-1.4)*77+49)
     p[1]+=sin(PI*t)*61
     return p
   }
   // The still ribbon follows the same charge position at each depth.
   // Other weighted outputs peel away from its two edges.
   // A downward pour gradually levels out into a forward stream.
   // The glass and all the ribbons share the same moving lip.
   const charge=Array.from({length:65},(_,j)=>head(626+50*j/64))
   function baseOutlet(i,t,k){
      const q=min(63,floor(64*t)),anchor=blend(charge[q],charge[q+1],t*64-q)
      const cw=centerline(i)+k*width(i)
      const source=facet(cw,1)
      const front=facet(centerline(2),1)
      const dist=(cw-centerline(2))*span
      const roll=slant+open*.54*sin(PI*t*1.62)+.54*S(.60,1,t)
      const z=source[2]+t*(h?3350:3550)
      const gap=(i-2)*(h?150:195)*S(0,.28,t)*(1-S(.53,1,t))
      const rw=dist*(1-.19*t)+gap
      const wave=sin(PI*t)
      const turn=S(0,.36,t)
      const X=h?front[0]-420*t:mix(front[0],anchor[0],turn)
      const Y=h?front[1]:mix(front[1],anchor[1]+115,S(.04,.54,t))
      const drop=(h?790:1090)*(1-S(607,635,f))*sin(PI*t)**.80
      const dx=(h?-560*t:-170*wave)*(1-open)
      const xp=X+rw*cos(roll)+dx
      const yp=Y+rw*sin(roll)+drop+open*wave*((i-2)*205+48)
      const dest=[745+cos(i*T/4+.84)*320,-189+sin(i*T/4+.84)*320,6860]
      const p=[mix(source[0],xp,S(0,.16,t)),yp,z]
      if(h)return p
      return blend(p,dest,S(.55,1,t))
   }
   // Let light travel through the glass before its values spill out.
   // Start all four bands together. In the other head the process has
   // already begun, visible in silhouette behind the active facet.
   const prop=h?S(573,627,f):S(602,629,f)
   const ridgeAt=t=>.344-.24*S(.02,.56,t)
   const distance=(signal[2]-facet(centerline(2)+width(2)*.344,1)[2])/3550
   const rider=clamp(distance)
   const attach=h?0:S(614,623,f)*(1-S(653,666,f))
   const here=baseOutlet(2,rider,ridgeAt(rider))
   const offset=signal.map((x,j)=>x-here[j])
   // Curve the local ribbon section with the rider, preserving each
   // relative width, both edges, the digits and the highlights in 3D.
   function outlet(i,t,k){
     const p=baseOutlet(i,max(0,t),k)
     const a=attach*(1-S(.005,.32,abs(t-rider)))*(1-S(.78,1,t))
     if(a>0)for(let j=0;j<3;j++)p[j]+=offset[j]*a
     // Once beside the stream, let its near end slip below the lens.
     if(!h){
       const lean=S(621,638,f)*S(0,.37,rider-t)
       p[1]+=794*lean+188*S(621,633,f)*S(0,.13,rider-t)*(1-S(632,640,f))
       p[0]+=674*lean
       if(t<0){
         // Continue the underside around the near lip instead of
         // letting the original cut edge cross the viewer's path.
         p[2]+=2850*t
         p[1]+=6900*t*t
         p[0]-=550*t
       }
     }
     return p
   }
   // Layer two banks in depth. The four widths are never individually
   // clamped: even miss (0.18%) has the same units as the largest band.
   if(prop>.001)alpha(alive*(h?.8:S(602,608,f)),()=>{
      for(const i of [0,1,3,2]){
         const pri=i===2,thin=width(i)<.018
         const hue=tint[i]
         const tip=prop*(1-(pri?0:.23)*(1-S(608,633,f)))
         // Fade and taper the advancing face instead of cropping it.
         const skirt=h?0:.31*S(622,633,f)*(1-S(642,661,f))
         const passing=!h&&f>620&&f<634
         const route=(s,k)=>outlet(i,s*tip-(passing?0:skirt)*(1-s),k*(1-S(.78,1,s)*(1-S(.25,.62,tip))))
         const n=pri?16:7
         const density=(pri?.25:.16)*(h?.84:1)
         const fill=i===1?tint[1]:i===0?(h?hot:"#6646D5"):hot
         // Only the near edge sweeps across the frame in two frames.
         // Integrate its travel in depth while leaving the focal plane,
         // text, and red charge sharp at their original sample time.
         if(passing){
           const steps=20
           const spread=3.8*(1-S(629,633,f))
           for(let j=0;j<steps;j++){
              const d=.31*S(622,633,f+spread*((j+.5)/steps-.5))
              if(d<.0001)continue
              const rim=(s,k)=>outlet(i,-d*s,k)
              const exposure=a=>1-(1-a)**(1/steps)
              ribbon(rim,-.497,.497,fill,exposure(density),9)
              ribbon(rim,-.47,-.35,hue,exposure(.15),9)
              ribbon(rim,.29,.45,hue,exposure(.11),9)
              for(const k of [-.5,.5])drawPath(s=>rim(s,k),hue,pri?2.45:1.48,exposure(.78),10)
              if(!thin)for(let m=0;m<n;m++){
                const k=-.45+.9*(m+.5)/n
                drawPath(s=>rim(s,k),hue,.88,exposure(m%3===0?.43:.24),10)
              }
           }
         }
         ribbon(route,-.497,.497,fill,density)
         ribbon(route,-.47,-.35,hue,.15)
         ribbon(route,.29,.45,hue,.11)
         for(const k of [-.50,.50]){
           drawPath(s=>route(s,k),hot,pri?9:4,.14)
           drawPath(s=>route(s,k),hue,pri?2.45:1.48,.84)
         }
         if(!h){
           const spark=S(602,607,f)*(1-S(611,617,f))
           const center=pri?.23:0
           const core=map(route(.99,center))
           glow(core,pri?112:67,hue,.85*spark)
           ball(core,pri?4:2,W,.92*spark)
           drawPath(s=>route(s,center),hue,pri?13:6,.46*spark)
           drawPath(s=>route(s,center),W,pri?3.6:1.9,.96*spark)
           if(pri){
              const ride=S(611,622,f)*(1-S(652,661,f))
              const a=max(0,rider-.26),b=min(tip,rider+.105)
              const rail=t=>outlet(2,t,ridgeAt(t))
              const under=s=>rail(mix(a,b,s))
              drawPath(under,'#FF837A',22,.14*ride)
              drawPath(under,'#FFCAB4',5,.53*ride)
              drawPath(under,W,2.1,.87*ride)
              const v=map(rail(rider))
              glow(v,178,'#FA6041',.45*ride)
           }
         }
         if(thin)continue
         for(let j=0;j<n;j++){
            const k=-.45+.9*(j+.5)/n
            drawPath(s=>route(s,k),hue,.88,j%3===0?.43:.24)
            const t=fract((f-568)*.0088+.127*j+.39*i)
            if(t>tip||t<.002)continue
            const q=map(outlet(i,t,k))
            const alpha=S(98,380,q[3])*(1-S(.68,1,t))*S(0,.09,tip-t)
            if(q[3]>100&&alpha>0){
               const streak=seq(7,v=>outlet(i,t-v*min(t,.042),k))
               draw(streak,W,2,.56*alpha)
               ball(q,1.47*min(3,q[2]),W,.92*alpha)
            }
         }
         if(width(i)<.075)continue
         // Transverse rows stay readable when the lens passes overhead.
         const origin=tr.v[i].slice(h*4,h*4+4)
         const phase=(f-561)*.0039+i*.061
         for(let j=0;j<29;j++){
           const s=fract(phase+j/29)
           if(s>tip||s>.90||s<.001)continue
           const slot=(j-floor(j/5))%4
           const value=origin[slot]
           const str=j%5===0?'V['+i+']' :
             (value<0?'-':'+')+abs(value).toFixed(4)
           const band=(j%2?1:-1)*.074
           const P=(k,d=0)=>map(outlet(i,s+d,band+(k-.5)*.67))
           const p=P(.5),q=P(.5,.026),r=P(.54)
           if(min(p[3],q[3],r[3])<130)continue
           const ahead=hypot(q[0]-p[0],q[1]-p[1])
           const d=hypot(r[0]-p[0],r[1]-p[1])
           const facing=abs((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/max(.01,d*ahead)
           const al=S(0,.065,s)*S(.0,.096,tip-s)*(1-S(.57,.84,s))*S(200,535,p[3])*S(.13,.47,facing)
           if(al<.01)continue
           const theta=atan2(r[1]-p[1],r[0]-p[0])
           const size=min(56*p[2],.91*ahead,2.86*d,91)
           const op=al*(j%5===0?.54:.9)*S(6,14,size)*S(-.14,.54,cos(theta))
           if(op<.015)continue
           const strength=S(90,157,hypot(p[0]-star[0],p[1]-star[1]))
           mark(str,p,size,j%5===0?hue:W,op*strength,theta,'Consolas')
           if(j%5===0){
             const c=P(.03),v=P(.97)
             shape([c,v],light,1,.38*op)
           }
         }
      }
   })
   if(glass<.002)continue
   const point=(a,b)=>map(facet(a,b))
   const projected=point(.5,.38)
   if(projected[3]<70)continue
   const near=S(220,582,projected[3])
   if(near<.01)continue
   alpha(glass*near,()=>{
      const top=point(.5,0),bottom=point(.5,1)
      const prism=clip([facet(-.092,.50),facet(0,0),facet(1,0),facet(1.087,.57),facet(1,1),facet(0,1)],eye,locate,true)
      if(prism.length<3)return
      const edgeLight=grad(top[0],top[1],bottom[0],bottom[1],hot,ink,ink,hot)
      shape(prism,edgeLight,0,.71)
      const poly=ps=>ps.map(([a,b])=>point(a,b))
      for(let j=0;j<4;j++){
         const a=j/4,b=(j+1)/4,x=edge(j),y=edge(j+1)
         const f1=poly([[a,0],[b,0],[y,1]]),f2=poly([[a,0],[y,1],[x,1]])
         for(const [k,ps] of [f1,f2].entries()){
           g.save();g.beginPath()
           for(const [x,y] of ps)g.lineTo(x,y)
           g.closePath();g.clip()
           g.globalAlpha*=k?.33:.50
           g.drawImage(surface,(k?1:-1)*12*min(2,projected[2]),(k?1:-1)*16,1600,900)
           g.restore()
           shape(ps,k?light:hot,0,(k?.04:.26)+.11*flick)
           shape([...ps,ps[0]],light,1.1,k?.21:.37)
         }
         const source=map(incident(j,1))
         
         const line=seq(28,t=>incident(j,t))
         draw(line,hot,11,.21)
         draw(line,light,2.8,.78)
         // The four terms of Q·K travel down the incident ray.
         const terms=tr.k[j].slice(h*4,h*4+4).map((v,k)=>v*tr.q[3][h*4+k])
         for(let k=0;k<6;k++){
           const q=fract((f-570)*.0107+k/6+.084*j)
           const p=map(incident(j,q))
           if(p[3]<169)continue
           const size=min(36,26*p[2])
           const opacity=S(0,.24,q)*(1-S(.69,.88,q))*S(167,454,p[3])*S(560,585,f)*(1-S(605,628,f))
           mark(terms[k%4].toFixed(3),[p[0]+2*size,p[1]],size,light,.79*opacity,bankAngle(j,q),'Consolas')
         }
         function bankAngle(i,t){
           const p=map(incident(i,t)),q=map(incident(i,t+.015))
           return .36*atan2(p[0]-q[0],q[1]-p[1])
         }
         const t=fract((f-550)*.017+j*.019)
         const spark=map(incident(j,t))
         if(spark[3]>200)ball(spark,4,W,.83)
         const target=point(centerline(j),1)
         const inner=seq(21,t=>map(facet(mix((j+.5)/4,centerline(j),t),t)))
         shape(inner,hot,17,.16+.17*flash)
         shape(inner,light,2.1,.55)
         const burst=seq(18,t=>map(facet(mix((j+.5)/4,centerline(j),t*crossing),t*crossing)))
         const strength=(j===2?1:.55)*flash
         shape(burst,tint[j],16,.44*strength)
         shape(burst,W,3.8,.94*strength)
         glow(burst.at(-1),83,tint[j],.9*strength)
         ball(burst.at(-1),4.3,W,.95*strength)
         for(let k=1;k<6;k++){
           const t=(k-.5)/5-.5
           shape(seq(10,r=>map(facet(mix((j+.5)/4,centerline(j)+t*width(j),r),r))),light,1.1,.25)
         }
         glow(source,84*min(source[2],1.65),hot,.77)
         ball(source,3.4*source[2],W)
         glow(target,93*min(target[2],1.6),light,.36*flick)
         const angle=atan2(point(.94,0)[1]-point(.06,0)[1],point(.94,0)[0]-point(.06,0)[0])
         const size=min(53,51*source[2])
         const label=scores[j].toFixed(2)
         const legible=S(561,580,f)*(1-S(596,605,f))
         const x1=source[0]+sin(angle)*size*.93-size*2.12,y1=source[1]-cos(angle)*size*.93-size*1.6*sin(angle)
         mark(label,[x1,y1],size,W,legible,angle,'Consolas')
         mark(tokens[j],[x1+sin(angle)*size,y1-cos(angle)*size],size*.73,light,legible,angle,'Consolas')
         if(j===2||j===0){
           const p=point(centerline(j)-(j===2?.09:0),.65)
           const name=tokens[j]+' '+(100*w[j]).toFixed(2)+'%'
           const inkSize=min(61,p[2]*(j===2?47:43))
           const al=S(598,606,f)*(1-S(621,630,f))
           glow(p,inkSize*3.9,ink,al*.91)
           mark(name,p,inkSize,ink,al,angle,'Consolas')
           mark(name,[p[0],p[1]-1.5],inkSize,W,al,angle,'Consolas')
         }
      }
      const edge0=poly([[-.092,.5],[0,0],[1,0],[1.087,.57],[1,1],[0,1],[-.092,.5]])
      shape(edge0,light,2.1,.87)
      shape(poly([[0,0],[0,1],[-.092,.50]]),light,0,.18)
      shape(poly([[1,0],[1,1],[1.087,.57]]),hot,0,.38)
      shape(poly([[0,1],[1,1]]),W,2.8,.75+.22*flick)
      shape(poly([[0,1],[1,1]]),hot,14,.15+.13*flick)
      const p=point(.5,.44),r=point(.7,.44)
      const label='softmax'
      const a=(1-S(594,601,f))
      glow(p,min(290,p[2]*455),ink,.97*a)
      mark(label,p,min(62,p[2]*83),W,a,atan2(r[1]-p[1],r[0]-p[0]),'Consolas')
   })
 }
}
module.exports=lens
module.exports.info=info
