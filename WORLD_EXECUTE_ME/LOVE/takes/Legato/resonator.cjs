'use strict'
const {painter,E,S,mix,seq,T,W,L,H,between}=require('./draw.cjs')
const {inference:tr}=require('../Learn/trace.json')
const {sin,cos,PI,max,min,abs,sqrt}=Math
const tone=['#E0DEFF','#FFBE91']
const freeze=[1209,1237,1264,1292]
function cache(q,f,i){
 const zoom=q.inward,loc=E(1215,1300,f)
 const x=108+loc*40+[38,17,131,325][i]+[493,0,0,0][i]
 return [x-(50+28*i)*zoom+(1-loc)*48*(i-1),q.sea+[24,76,58,44][i]-zoom*32]
}
// A curved section through the trained matrix. The foreground, transposed
// into reflections on the sea, passes under the camera with the swell.
function foreshore(g,q,f){
 if(q.sea>1020)return
 const {shape,alpha,mark,glow,ball}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const strength=e(1150,1210)*(1-e(1470,1511))*(1-.82*e(1292,1358)*(1-e(1382,1459)))
 if(strength<=0)return
 const lens=1+q.nearby*.41+q.inward*.74-.88*q.depart
 const head=(q.t-1.65)*.087-.38*q.inward+.51*q.depart
 alpha(strength,()=>{
  for(let band=0;band<3;band++){
   const pt=(a,v=0)=>{
     const u=a+head,d=1/(1-.67*sin(u))
     return [q.x+879*lens*d*cos(u),q.sea+(37+42*band+v)*d*lens]
   }
   const line=r=>seq(144,t=>pt(PI*t-head,r))
   shape([...line(0),...line(11).reverse()],L,0,.062)
   shape(line(0),L,1.4,.48)
   shape(line(11),W,.97,.37)
   for(let i=0;i<160;i++){
     const u=i*T/160,p=pt(u)
     if(p[0]<-190||p[0]>1800||p[1]>1060||sin(u+head)<.01)continue
     const val=tr.embedding[band+1][i%8]
     const a=pt(u,5.5-min(13,abs(val)*8)),b=pt(u,5.5+min(13,abs(val)*8))
     const edge=S(.01,.24,sin(u+head))
     shape([a,b],tone[+(val<0)],i%8===0?2.5:1.25,.6*edge)
     if(i%8===0)ball(p,2.45,W,.76*edge)
   }
  }
 })
}
function keys(g,q,f){
 if(f<1203||f>1376)return
 const {shape,alpha,ball,grad,glow,mark}=painter(g)
 const node=i=>cache(q,f,i)
 const row=tr.prefixes[3]
 for(let i of [0,3,2,1]){
   const rise=E(freeze[i]-6,freeze[i]+10,f)
   if(rise<=0)continue
   const [cx,cy]=node(i)
   const link=i===0?0:1-E(freeze[i]+1,freeze[i]+21,f)
   const [x,y]=[cx,mix(cy,q.sea+118,link)]
   const exit=E(1311+i*2,1352+i*2,f)
   const size=(i===0?.72:1)*(1+q.inward*.47)*(1-.46*exit)
   const chord=E(1287,1308,f)*tr.attention[3][i]
   const foam=(f-freeze[i]+6)/46
   alpha((1-exit)*rise*(i?.99:.46),()=>{
    if(link>0){
      const cursor=cx
      shape([[x-28,y],[x+28,y]],W,2.9,link)
      shape([[x,y],[cursor,cy]],L,1.6,link)
      glow([x,y],97,'#DDD6FF',.87*link)
      ball([x,y],4.9,W,link)
    }
    for(let j=0;j<3;j++){
      const z=foam-j*.14
      if(z<0||z>1)continue
      const a=seq(50,u=>[x+sin(u*T)*z*218,y+cos(u*T)*z*30])
      shape(a,W,1.7,(1-z)**1.45)
    }
    // Each key is above its own waterline. The V half is its refracted image.
    const base=seq(60,u=>[x+size*53*cos(u*T),y+size*7*sin(u*T)])
    shape(base,'#3A216F',0,.54)
    shape(base,L,1.25,.88)
    glow([x,y],88+79*chord,'#B195FF',.52)
    for(let j=0;j<8;j++){
      const X=x+(j-3.5)*size*10
      const k=row.k[i][j],v=row.v[i][j]
      const r=size*6
      const root=[X,y+cos((j-3.5)*.49)*5*size]
      const tip=[X-4*k,root[1]-size*rise*(15+min(abs(k),3.1)*20)]
      const tail=[X+v*2,root[1]+size*rise*(5+min(abs(v),2.2)*11)]
      const c=tone[+(k<0)],cc=tone[+(v<0)]
      const a=between(tip,root,.73),b=between(root,tail,.4)
      const l=[a[0]-r,a[1]],h=[a[0]+r,a[1]]
      shape([tip,l,root,h],grad(...tip,...root,c,'#5F47C4'),0,.86)
      shape([tip,h,root],c,0,.75)
      shape([tip,l,root],W,.95,.86)
      shape([root,[b[0]-r,b[1]],tail,[b[0]+r,b[1]]],cc,0,.53)
      shape([root,tail],cc,1.2,.42)
      if(abs(k)>1.9)ball(tip,2.25,W)
    }
    ball([x,y],3.9,W,.98)
   })
 }
}
// Signals only return from positions that the current query has seen.
// Warm/cold correspond to the two heads. Width encodes their separate weights.
function read(g,q,f,target,bead){
 if(f<1277||f>1415)return
 const {shape,alpha,glow,grad,ball,mark}=painter(g)
 const e=(a,b)=>E(a,b,f),pulse=e(1291,1304)
 const star=[...target]
 for(let head=0;head<2;head++){
  for(let i=0;i<4;i++){
    const weight=tr.heads[head][3][i],strength=sqrt(weight)
    const [x,y]=cache(q,f,i)
    const emerge=S(1288+(3-i)*2,1315+(3-i)*2,f)
    const vanish=S(1318+i*1.45,1340+i*1.5,f)
    const tcolour=tone[head]
    const at=(u,d=0)=>{
     const ph=PI*u,arc=sin(ph)
     const bend=(1-2*head)*(head?112+67*strength:35+37*strength)*arc
     const a=u*T+.023*f+.39*i
     const lift=head?bend*(1-.48*E(.5,.86,u))*(.82+.18*cos(a)):bend*(.73+.27*cos(a))
     return [mix(x,star[0],u)+arc*(44*cos(a)+.64*bend),mix(y,star[1],u)-arc*32+lift+d*arc]
    }
    alpha((1-vanish)*(.28+.72*strength)*pulse,()=>{
      const strand=h=>seq(45,u=>at(mix(vanish,emerge,u),h))
      const r=2+18*strength
      shape(strand(0),head?'#AE3C57':'#411CA7',9+6*strength,.27)
      shape([...strand(-r),...strand(r).reverse()],tcolour,0,.23)
      shape(strand(0),tcolour,1.2+2.3*strength)
      shape(strand(-r),W,1.65,.97)
      shape(strand(r),tcolour,1.2,.88)
      if(strength>.52){
        for(let j=0;j<24;j++){
      const u=mix(vanish,emerge,j/24)
          const value=tr.v[i][j%4+head*4]
          shape([at(u,0),at(u,r*value/2.75)],W,1,.72)
        }
      }
      const signal=at(emerge)
      glow(signal,29+strength*49,tcolour,.82)
      ball(signal,1.7+4*strength,W)
      const wave=S(1294+i*2,1339,f)
      const envelope=S(0,.09,emerge-wave)*S(0,.09,wave-vanish)
      if(envelope>0)ball(at(wave),2.3+5*strength,W,envelope)
    })
  }
 }
 // Sixteen channels of the gated intermediate activation fan out in glass.
 const enter=e(1310,1340),release=e(1341,1351)
 const burn=e(1327,1349)*(1-e(1349,1387))
 const hot=release
 alpha(enter*(1-e(1364,1398)),()=>{
   const [x,y]=between(q.jew,bead,e(1338,1348))
   const size=q.scale/2.25
   const k=e(1338,1347)
   const angle=mix(-1.7,-.73,k)+.31*release+.62*e(1348,1400)
   const ellipse=(u,r)=>[x+cos(u)*size*r*(.54+.44*release),y+sin(u)*size*r]
   for(let j=0;j<16;j++){
      const a=j*T/16+angle
      const v=tr.swiglu[3][j],shade=v<0?H:L
      const w=sqrt(abs(v))
      const radius=(87+47*sin(PI*k)+125*release)*(1-.5*e(1357,1402))
      const r=radius*enter*(.73+.43*w)
      const near=ellipse(a-.21,23+26*hot)
      const far=ellipse(a,r)
      const l=ellipse(a-.14,r*.75),h=ellipse(a+.06,r*.75)
      shape([near,l,far,h],shade,0,.047+.071*w)
      shape([near,l,far,h],shade,1.1,.52)
      shape([near,far],W,1,.44)
      ball(far,1+1.75*w,W,.9)
      if(w>.96)glow(far,42,shade,.76)
   }
   for(let j=0;j<2;j++)shape(seq(92,u=>ellipse(T*u,60+10*j+release*60)),j?H:W,j?1:1.88,.53)
   glow([x,y],128,'#FFAA8B',burn*.39*hot)
   glow([x,y],128,'#BCA6FF',burn*.39*(1-hot))
 })
}
module.exports={foreshore,keys,read}
