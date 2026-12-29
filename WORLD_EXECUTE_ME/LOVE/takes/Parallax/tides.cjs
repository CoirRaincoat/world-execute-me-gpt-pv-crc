'use strict'
// Each new token adds one pair of rows. The arc in the sky is the
// envelope of those rows; across the water the camera can see their signs.
const {painter,E,S,mix,seq,W,L,H,T}=require('./draw.cjs')
const {inference:tr,vocab}=require('../Learn/trace.json')
const {sin,cos,PI,abs,sqrt,atan2,max,min,hypot}=Math
const freeze=[1209,1237,1264,1292]
const warm='#FFB18A',cold='#C6C2FF'
const hue=v=>v<0?warm:cold
const score=tr.candidates.map(({word,p})=>({word,p,z:tr.logits[3][vocab.indexOf(word)]}))
function tangent(pt,x){
 const [a,b]=pt(x-.2),[c,d]=pt(x+.2)
 return atan2(d-b,c-a)
}
// Variable baseline with real subscript runs. A token of the expression
// moves with the same local tangent and magnification as the glass.
function inscription(g,pt,x,size,items,opacity,c=W){
 if(opacity<.003)return
 const {mark}=painter(g)
 const adv=items.reduce((n,item)=>n+item[1],0)
 let base=x-adv*size*.5
 for(const [s,width,lower=0,lit=0] of items){
   const at=base+width*size*.5
   const p=pt(at),tilt=tangent(pt,at),em=p[2]*size
   const lift=em*(lower*.28-.79)
   mark(s,[p[0]-lift*sin(tilt),p[1]+lift*cos(tilt)],em*(lower?.64:1),lit?H:c,opacity,tilt,'Cambria',lit?'italic bold':'italic')
   base+=width*size
 }
}
function sky(g,q,f){
 const {shape,alpha,ball,glow,grad,mark}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const {inward,nearby,depart,fly,sea}=q
 const rise=e(1160,1221),fade=1-e(1470,1537)
 const drift=.85*(f-1210)+63*nearby+420*inward-510*depart
 // Light propagates down each of the eight components from the write
 // instant. The outer layers move less, even while the lens is turning.
 alpha(rise*fade,()=>{
  for(let j=0;j<4;j++){
    const age=e(freeze[j]-37,freeze[j]+18)
    const ign=e(1314+j*3,1366+j*3)
    if(!age)continue
    const row=tr.k[j],echo=tr.v[j]
    const k=1+.12*j+.26*inward+.75*fly
    const center=865-drift*(.27+.105*j)
    const axis=u=>{
      const x=center+u*k
      const y=sea*(.39+.098*j)+.10*u*cos(j*2.35)-.000109*u*u+35*sin(.006*u+j+q.t*.28)
      return [x,y]
    }
    const line=(u,z=0)=>{
      const [x,y]=axis(u),i=(u+1200)/300
      const n=Math.floor(i),h=S(0,1,i-n)
      const vals=arr=>mix(arr[(n+8)%8],arr[(n+9)%8],h)
      const v=mix(vals(row),vals(echo),ign)
      return [x,y-(33+v*31)*k*z]
    }
    // Each write reaches the rest of its contour from the on-screen
    // key at u=0. Keep the crest after the leading edge has passed.
    const spread=u=>E(freeze[j]-36+abs(u)*.024,freeze[j]+11+abs(u)*.024,f)
    const strand=z=>seq(128,t=>{
      const u=2400*t-1200
      return line(u,z*spread(u))
    })
    const c=j%2?warm:'#A4B4FF'
    const bright=sin(PI*e(freeze[j]-5,freeze[j]+40))
    alpha(age*(.65+.35*bright)*(1-.35*inward)*(1-.39*depart),()=>{
       shape(strand(0).concat(strand(1).reverse()),c,0,.194)
       shape(strand(0),c,1.8,.63)
       shape(strand(.21),W,1,.48)
       shape(strand(1),c,1,.29)
       for(let i=0;i<96;i++){
         const u=(i-48)*25,p=line(u,0),amt=spread(u),v=line(u,amt)
         if(p[0]<-80||p[0]>1660)continue
         shape([p,v],c,i%12?1:2.25,amt*(i%12?.22:.62))
         if(i%12===0){
            ball(v,2.7,W,.96*amt)
            glow(v,54,c,amt*(.52+bright*.25))
         }
       }
    })
  }
 })
 // A suspended cache, opening from left to right. Both halves have
 // the same index, and the later query can read only the filled cells.
 const entry=e(1164,1220), switchRead=e(1291,1328)
 const write=entry*(1-e(1292,1314))
 const descend=e(1375,1432),travel=e(1391,1479)
 const read=e(1305,1328)*(1-e(1377,1408))
 const decode=e(1398,1431)*(1-e(1461,1499))
 const scale=e(1390,1426)
 const gain=1+.11*nearby+.39*inward
 // Keep the scale of the KV ribbon as the query sweeps to the right.
 // Its centre arcs past the moon before the rail settles by the sea.
 const ptr=(u,d=0)=>{
   const z=1/(1-.00026*u)
   const k=(.83+.42*travel)/(1+.00045*u)
   const x=849-.98*(f-1210)-10*nearby-495*inward+88*q.spring+gain*u*z
   const y=116+39*nearby-15*inward+gain*z*(d+.00047*u*u-.32*u)
   const turn=sin(PI*descend)
   return [mix(x,418+749*travel+k*u,descend)+192*turn,
           mix(y,sea-123-35*travel+k*(.00022*u*u-.145*u+d),descend)-36*turn,
           mix(gain*z,k,descend)]
 }
 alpha(entry*(1-e(1460,1502)),()=>{
   const band=(h)=>seq(128,t=>ptr(mix(-1290,1120,t),h))
   const ink=grad(0,44,995,222,'#A895EB','#DDCCFF','#FFDBBE')
   const base=band(0)
   shape(band(-46+26*descend).concat(base.slice().reverse()),ink,0,.058)
   shape(base,ink,1.55,.72*(1-scale))
   shape(base,'#4C3685',1.65,.47*scale)
   shape(band(6+3*descend),W,1.21,.47+.18*scale)
   for(let i=0;i<4;i++){
     const age=e(freeze[i]-11,freeze[i]+9)*(1-e(1376+3*i,1407+3*i))
     if(age<=0)continue
     const loc=174+125*i
     const weight=tr.attention[3][i]
     shape(seq(16,t=>ptr(loc+112*t*age,0)),warm,2.35,.85*age)
     for(let j=0;j<8;j++){
       const u=loc+j*14,progress=E(freeze[i]-10+j*1.38,freeze[i]+1+j*1.38,f)
       const v=mix(tr.k[i][j],weight*tr.v[i][j],switchRead)
       const p=ptr(u,-9-v*12*age*progress)
       shape([ptr(u,-9),p],hue(v),3,.77*age)
       ball(p,1.8,W,age*progress)
     }
   }
   const pulse=sin(PI*switchRead)
   if(pulse>0){
     const at=mix(655,-126,switchRead)
     shape(seq(20,t=>ptr(at+t*105,0)),H,2.3,pulse*.8)
     glow(ptr(at),43,H,pulse*.58)
     ball(ptr(at),3.4,W,pulse)
   }
 })
 const pair=(name,key)=>[[name,.72],['t',.36,1],[' = ',.94],['[',.37],[name,.72],['t−1',.9,1],[';',.45],[key,.57,0,1],['t',.39,1,1],[']',.41]]
 inscription(g,u=>ptr(u,-47*switchRead),-29*switchRead,38,pair('K','k'),.76*write)
 inscription(g,u=>ptr(u,50-46*switchRead),11-29*switchRead,33,pair('V','v'),.58*write)
 inscription(g,u=>ptr(u,86*(1-switchRead)),0,33-12*inward+2*q.spring,[['c',.52],['t',.36,1],[' = ',.88],['Σ',.71],['j≤t',.95,1],[' α',.71],['tj',.58,1],[' v',.68,0,1],['j',.3,1,1]],.72*read)
 // The reply retraces the conditional distribution. Close orbits wipe
 // the frame edges while distant candidates persist on the far side.
 const reply=e(1404,1457)*(1-e(1494,1544))
 // Project the last hidden vector onto every output column. The warm
 // impulse crosses the highest logit as the moon comes back into view.
 alpha(decode,()=>{
   const p=ptr
   const ink='#4C3685'
   inscription(g,p,0,38,[['z',.54],[' = ',.94],['h',.62],['t',.33,1],[' W',1.06],['out',1,1]],.71,ink)
   for(let n=0;n<vocab.length;n++){
     const u=136+n*37,z=tr.logits[3][n]
     const amount=e(1404+n*.91,1426+n*.91)
     const tip=p(u,-12*z*amount)
     const hit=sin(PI*e(1414,1456))
     const chosen=vocab[n]===tr.guess
     shape([p(u),tip],chosen?'#E15A31':ink,chosen?3:1.8,.59*amount)
     ball(tip,chosen?5:2.25,W,.88*amount)
     if(chosen)glow(tip,50,'#FF996B',hit*.83)
   }
 })
 if(reply<.001)return
 alpha(reply,()=>{
   for(let layer=0;layer<2;layer++){
     const k=(1+fly*1.42)*(layer?1:.77)
     const ra=layer?924:705,rb=layer?369:319
     const amp=layer?.43:.28,tilt=layer?-.251:.19
     const point=(u,d=0)=>{
       const v=1/(1-amp*sin(u)),X=(ra+d)*cos(u),Y=(rb+d)*sin(u)
       return [q.x+k*v*(X*cos(tilt)-Y*sin(tilt)),q.y+k*v*(Y*cos(tilt)+X*sin(tilt)),v*k]
     }
     const arc=d=>seq(188,t=>point(t*T,d))
     const c=layer?'#FEC295':'#CCC9FF'
     shape(arc(0).concat(arc(16).reverse()),c,0,.086)
     shape(arc(0),c,layer?1.97:1.4,.66)
     shape(arc(16),W,1.05,.48)
     for(let i=0;i<9;i++){
       const {word,p,z}=score[i*2+layer]
       const u=i*T/9+(layer?-1.16:1.29)+(f-1470)*(layer?-.009:.006)
       const a=point(u),v=a[2],b=point(u,21+z*8)
       const turn=tangent(t=>point(t),u)
       const heading=turn+(cos(turn)<0?PI:0)
       const size=28*v
       const bold=p>.55
       const h=point(u,51),m=point(u,81)
       const op=(1-S(.48,1.24,abs(atan2(sin(heading),cos(heading)))))*
         S(q.r*.99,q.r*1.39,hypot(h[0]-q.x,h[1]-q.y))
       shape([a,b],c,1.7,.76)
       glow(a,65*v,c,.41)
       ball(a,v*(3.25+5*sqrt(p)),W,.93)
       if(!layer||h[0]<-180||h[0]>1780||h[1]<-130||h[1]>1010)continue
       mark(word,h,size*(bold?1.72:1.32),bold?H:W,.74*op,heading,'Cambria','italic bold')
       mark((p*100).toFixed(2)+'%',m,size*.79,c,.77*op,heading,undefined,'500')
     }
   }
 })
}
// A nearer glass crest cuts across only the foot of the picture. Its
// offset from the horizon scales with distance from the projection plane.
function tide(g,q,f){
 const {shape,alpha,ball,glow,grad,mark}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const {nearby,inward,depart}=q
 // A single foreground rim slips under the camera. Its reverse face
 // carries the output vectors and is already in place when we pull back.
 const strength=e(1165,1221)*(1-e(1473,1525))*(1-.65*inward*(1-depart))
 if(strength<.001)return
 const roll=(f-1218)*3.26+117*nearby+484*inward-736*depart
 const lens=.96+.085*nearby+.91*inward-.84*depart
 const R=2140
 const project=(u,z=0)=>{
    const angle=(u-roll)/R
    const k=lens/(1+.67*(1-cos(angle)))
    return [423+k*R*sin(angle),q.sea+k*(317-.395*R*(1-cos(angle))+z)-83*nearby+52*depart,k]
 }
 const curve=z=>seq(162,i=>project(roll+(i-.5)*4020,z))
 alpha(strength*.86,()=>{
   const cyan='#C1B7FF',glass=grad(0,748,985,900,'#B6ACFF','#8663FC','#FFBB96')
   shape(curve(0).concat(curve(72).reverse()),'#211351',0,.58)
   shape(curve(0).concat(curve(72).reverse()),glass,0,.15)
   shape(curve(-7),cyan,1.36,.64)
   shape(curve(0),W,2,.76)
   shape(curve(70),cyan,1.75,.57)
   for(let n=-6;n<13;n++){
     const base=n*319,idx=(n+8)%4
     const rise=e(freeze[idx]-6,freeze[idx]+14)*(1-e(1339,1370)+e(1371,1407))
     if(rise<.001)continue
     for(let j=0;j<8;j++){
       const u=base+j*38
       if(abs(u-roll)>2008)continue
       const turn=f>1370
       const value=(turn?tr.context:tr.k)[idx][j]
       const echo=(turn?tr.hidden:tr.v)[idx][j]
       const p=project(u,0),size=p[2],c=hue(value)
       if(p[0]<-210||p[0]>1810||p[1]>1180)continue
       const P=project(u,-9-14*abs(value)*rise),R=project(u,68+13*abs(echo)*rise)
       const w=2+min(abs(value),2.5)*4
       shape([P,project(u-w,0),project(u+w,0)],c,0,.49*rise)
       shape([P,p],c,2.2*size,.83*rise)
       shape([project(u,68),R],hue(echo),1.6*size,.62*rise)
       if(j===0)glow(P,39*size,c,.58*rise)
       ball(P,2.85*size,W,.87*rise)
       if(j%2===0){
         const edge=1-S(960,1450,abs(u-roll))
         const sample=(v,d)=>mark((v<0?'−':'+')+abs(v).toFixed(2),project(u+18,d),18.5*size,v<0?'#FFCE9D':W,.84*rise*edge,tangent(t=>project(t,d),u+18),undefined,'500')
         sample(value,20);sample(echo,46)
       }
     }
   }
 })
}
module.exports={sky,tide}
