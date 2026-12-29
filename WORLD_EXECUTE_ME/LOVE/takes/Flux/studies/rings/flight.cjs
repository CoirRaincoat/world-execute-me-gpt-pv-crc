'use strict'
// The four words are the entrance to four eight-dimensional profiles.
// The signal moves up through the largest attention route ("still"), follows
// the weighted V bundle through the aperture, and opens 16 gated channels.
// Space is right, down, forward. Lens, eye and focus move independently.
const {painter,E,S,mix,clamp,seq,W,K,L,B,V,H,A,T}=require('../Legato/draw.cjs')
const {sin,cos,abs,min,max,sqrt,exp,atan2,hypot,floor,PI}=Math
const data=require('../Learn/trace.json'),sample=data.steps[0],words=data.tokens
const violet='#6A42D8',ink='#21193D',ruby='#EC4C2B',cold='#967AF8',gold='#FF9865'
const face='Bodoni MT',field=[147,92,128,148]
const chord=require('../Legato/chord.cjs')
const v3=(a,b,s)=>a.map((x,i)=>mix(x,b[i],s))
const add=(a,b)=>a.map((x,i)=>x+b[i])
const fract=x=>x-floor(x)
const bell=(t,s)=>exp(-((t/s)**2))
function spline(knots,f){
 if(f<=knots[0][0])return knots[0][1]
 for(let i=1;i<knots.length;i++){
   const [a,x,v=0]=knots[i-1],[b,y,w=0]=knots[i]
   if(f>b)continue
   const t=(f-a)/(b-a)
   return mix(x,y,t*t*(3-2*t))+t*(1-t)*(b-a)*((1-t)*v-t*w)
 }
 return knots.at(-1)[1]
}
const Z=[[493,-1130],[525,-985,9],[548,-657,24],[570,45,41],[600,1370,38],[625,2050,31],[645,3040,70],[664,4530,89],[681,5960,82],[699,7400,55],[720,8010,7],[749,8110]]
const gates=[[745,-189,5450],[-850,231,5270]]
const arc0=[3.43,4.79,2.05,.28],arc1=[1.62,3.39,-.64,4.93]
const tx=[-690,-229,229,690]
const planet=(c,a,r,z=0)=>[c[0]+cos(a)*r,c[1]+sin(a)*r,c[2]+z]
function conduit(h,i,u,d=0){
 const g=gates[h],r=h?1:-1,p=sample.heads[h][3][i]
 const a=(h?arc1:arc0)[i]+r*(1.35*sin(PI*u)-.26*sin(T*u))
 const m=sin(PI*u)
 const left=[tx[i],(h?1:-1)*210+48*sin(i),1940+30*i]
 const range=580-425*S(.52,1,u)+156*m
 const k=mix(0,1,S(0,.86,u))
 const thick=(18+145*sqrt(p))*(.3+.86*m)*d
 const b=a+T*u*.94+r*.65
 const xy=planet(g,a,range)
 const y=left[1]+r*148*m
 return [mix(left[0],xy[0],k)+thick*cos(b),mix(y,xy[1],k)+thick*sin(b),
           mix(left[2],g[2],u)+thick*.56*cos(u*T)]
}
const lead=u=>conduit(0,2,u)
// Match the moving tangent to the fixed endpoint without a hard stop.
function approach(u){
 const h=.062
 if(u<=1-h)return max(0,u)
 if(u>=1+h)return 1
 return 1-(1+h-u)**2/(4*h)
}
function camera(f){
 const z=spline(Z,f)
 const q=clamp((z-2000)/3450),track=lead(q)
 const enter=E(581,652,f),drop=E(654,686,f)
 const cx=spline([[493,0],[531,-219,-2],[552,-118,7],[576,23,4],[591,80],[611,-97,-5],[639,-308],[664,92,12],[685,709],[712,745]],f)
 const cy=spline([[493,0],[528,42],[551,-117],[577,62,4],[603,63,-4],[626,-92],[643,-118],[660,207],[684,-178],[718,-189]],f)
 const x=mix(mix(cx,track[0]-120,enter),745,drop)
 const y=mix(mix(cy,track[1]-40,enter),-189,drop)
 const ahead=lead(approach((z+1350-2000)/3450))
 const turn=E(608,658,f)
 const ax=spline([[493,0],[535,.238],[555,.155,-.009],[582,-.135],[606,.086,.005],[625,.16],[641,.26]],f)
 const ay=spline([[493,0],[529,-.082],[552,.136],[576,-.095],[594,-.069],[617,.064],[646,.041]],f)
 const yaw=mix(mix(ax,atan2(ahead[0]-x,1310),turn),0,drop)
 const pitch=mix(mix(ay,atan2(ahead[1]-y,1310),turn),0,drop)
 const bank=spline([[493,0],[529,-.108],[553,-.061,.0045],[586,.135],[610,.024,-.007],[637,-.168],[662,.062,.015],[685,.269],[720,-.016],[740,0]],f)
 const focal=1130-169*S(522,584,f)+73*S(576,622,f)-202*S(613,674,f)+218*S(670,726,f)
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),s=sin(bank),r=cos(bank)
 const eye=p=>{
    const X=p[0]-x,Y=p[1]-y,Z=p[2]-z
    const u=X*a-Z*b,v=Z*a+X*b,w=Y*c-v*d
    return [u*r-w*s,w*r+u*s,v*c+Y*d]
 }
 const locate=q=>{const h=focal/max(31,q[2]);return [800+h*q[0],450+h*q[1],h,q[2]]}
 const map=p=>locate(eye(p))
 return {map,eye,locate,bank,x,y,z}
}
module.exports=(g,f)=>{
 const {alpha,ball,glow,star,bg,mark,grad,shape}=painter(g)
 const cam=camera(f)
 const {map,eye,locate,bank,z}=cam
 const flow=require('./stream.cjs')(g,f,cam,map(head(f)),gates)
 const e=(a,b)=>E(a,b,f),life=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const near=p=>S(72,290,p[3])
 const hit=(p,r=0)=>p[3]>70&&p[0]>-r&&p[0]<1600+r&&p[1]>-r&&p[1]<900+r
 const gem=(p,r,c,a=1)=>{
   const [x,y]=p
   shape([[x-r,y],[x-r*.18,y-.2*r],[x,y-r*1.22],[x+.18*r,y-.2*r],[x+r,y],[x+.18*r,y+.2*r],[x,y+1.22*r],[x-.18*r,y+.2*r]],c,0,a)
 }
 // A near-plane clip keeps lines attached as their near ends pass the eye.
 function project(ps,loop=false){
   const out=[];let a=loop?eye(ps.at(-1)):null
   for(const p of ps){
      const b=eye(p)
      if(a&&(a[2]<33)!==(b[2]<33))out.push(locate(v3(a,b,(33-a[2])/(b[2]-a[2]))))
      if(b[2]>=33)out.push(locate(b))
      a=b
   }
   return out
 }
 const line=(pts,c,w=1,a=1)=>shape(project(pts,!w),c,w,a)
 const label=(s,p,size,c,op=1,style=undefined,weight='bold',ang=bank)=>{
   if(op<.001||!hit(p,380))return
   mark(s,p,size*min(3.25,p[2]),c,op*near(p),ang,style,weight)
 }
 const fade=e(551,613)
 if(f>=530)chord(g,f)
 if(f<628){
   alpha(1-e(557,615),()=>bg(W))
   alpha(life(536,590,585,620),()=>{
     bg(grad(0,0,1150,1000,'#5542A9','#504088','#251D53'))
     glow([1270,120],970,'#AD88FF',.47)
     glow([76,675],750,'#DF725C',.4)
   })
   alpha(life(502,545,558,622),()=>{
     glow([953,436],1004,'#AC8AFB',.32)
     glow([153,744],742,'#FFAE83',.25)
   })
 }
 if(f<500){
   // Match the exact list, commas, underlines and word placement.
   alpha(1-e(493,499),()=>require('../Legato/prompt.cjs')(g,493,{omitSignal:true}))
 }
 // The other samples pass under the same lens as our four tokens.
 // Share projected positions so they can give the words some breathing room.
 function profile(i){
   const fan=e(495,535),n=tx[i],ox=(i-1.5)*360,h=i?146:101
   const baseline=mix(456,124,E(486,538,493))-450
   const start=baseline+h*.41+38,zone=fan*[310,-12,110,412][i]
   const name=[mix(ox,n,fan),mix(baseline,-332,fan),zone-16*fan]
   const nameP=map(name),nameAlpha=(1-e(532,551))*S(190,630,nameP[3])
   const sz=mix(h,i?113:66,fan)
   return {n,ox,start,zone,name,nameP,nameAlpha,sz}
 }
 const tokens=[0,1,2,3].map(profile)
 alpha(.40+.34*e(529,565),()=>require('./theorem.cjs')(g,f,cam))
 alpha(1-.75*e(501,550),()=>require('../Legato/training-space.cjs')(g,f,cam,tokens))
 flow.depth()
 if(f>=527&&f<740)alpha(life(559,594,709,741),heads)
 if(f>=493&&f<613)alpha(e(493,499),profiles)
 flow.frontrank()
 if(f>=493&&f<740)pilot()
 function profiles(){
   const fold=e(493,543),fan=e(495,535)
   // Faint projected q/k/v projections are physically separated in X.
   // The embedding spines open along Z, one position per component.
   const stack=[]
   for(let i=0;i<4;i++){
     const {n,ox,start,zone,name,nameP,nameAlpha,sz}=tokens[i]
     const railY=mix(start,36,fold)
     if(f<517&&i===0)label('[',map([name[0]-185,name[1],name[2]]),140,B,1-e(493,512),undefined,300)
     if(f<517&&i===3)label(']',map([name[0]+185,name[1],name[2]]),140,B,1-e(493,512),undefined,300)
     if(f<517&&i!==3)label(',',map([name[0]+360*[.62,.39,.464][i],name[1],name[2]]),102,V,1-e(493,510),face,'italic')
     const amp=(j)=>sample.embedding[i][j]
     const nd=(j,phase=0)=>{
        const u=j/7
        const x=mix(ox+field[i]*(j-3.5)/4,n+35*sin(T*u+1.6*i),fan)
        const y=railY+fold*(32*sin(4*u-1.3*i)+phase)
        return [x,y,mix(0,zone+u*1525,fan)]
     }
     const vert=(j,t)=>{const b=nd(j),v=amp(j);return [b[0],b[1]+t*mix(14+104*abs(v),-v*585,fold),b[2]]}
     const axis=seq(28,t=>nd(t*7))
     line(axis,ink,2.5,1-fade*.77)
     // Project the same eight samples into Q, K and V. Their individual
     // paths leave the backbone only after its vector has come into focus.
     for(const [k,key] of ['q','k','v'].entries()){
       // A stagger between Q, K and V follows the labelled values.
       const t=e(511+8*k,541+8*k),v=sample[key][i]
       if(t<.01)continue
       const rail=u=>{
         const j=min(6,floor(u*7)),w=u*7-j
         const b=nd(7*u),amp=mix(v[j],v[j+1],S(0,1,w))
         return add(b,[t*(k-1)*67,t*(amp*106+(k-1)*59),t*(k-1)*29])
       }
       const tint=[violet,ruby,B][k]
       line(seq(100,rail),tint,1.6,t*.59*(1-fade))
       for(let j=0;j<8;j++){
         const a=map(rail(j/7))
         if(!hit(a,30))continue
         const strength=near(a)*t*(1-fade)
         line([rail(j/7),nd(j)],tint,1.3,.22*strength)
         gem(a,min(14,6*a[2]),tint,strength)
       }
     }
     flow.split(i,nd,vert)
     if(fan<1)line([[ox-field[i],start,0],[ox+field[i],start,0]],B,2,1-fan)
     for(let j=0;j<8;j++){
        let root=nd(j),tip=vert(j,1),val=amp(j)
        const c=val>0?violet:ruby,p=map(root),q=map(tip)
        if(p[3]<76)continue
        const weight=fan*near(p)
        const sat=(1-.84*S(825,2360,p[3]))*(1-e(561,592))
        const rootZ=p[3]
        const cv=(dx,dy,dz=0)=>add(root,[dx,dy,dz])
        const tt=(dx,dy,dz=0)=>add(tip,[dx,dy,dz])
        stack.push({depth:rootZ,paint:()=>alpha(near(p)*sat,()=>{
          const direction=val>0?-1:1
          const hit=e(511+j*6,531+j*6)
          const height=tip[1]-root[1]
          const w=(11+14*abs(val))*fan
          
          const power=bell((z-root[2])+568,314)
          // An open dimension ruler has no visible enclosing wall.
          alpha(weight,()=>{
            line([cv(0,-475),cv(0,475)],c,1.15,.31)
            for(let m=-4;m<=4;m++){
              const v=117*m,sz=m===0?42:(m%2?8:17)
              line([cv(-sz,v),cv(sz,v)],c,1.35,.58)
            }
            const dim=(val>0?-1:1)
            line([cv(-45,0),cv(41,0)],c,2.2,.96)
            line([cv(-w*1.55,0),cv(-w*1.55,height),tt(-w*1.1,0)],c,1.1,.63)
            if(j<7){
              const u=vert(j+1,1),v=vert(j,1)
              line([u,v],c,1.25,.45)
              for(let k=1;k<=4;k++)line([vert(j,k*.2),vert(j+1,k*.2)],c,1,.16)
            }
            const color=val>0?'#B7A4FF':'#FFBA89'
            const a=cv(-w,0),b=cv(w,0),b0=cv(0,0,-w),b1=cv(0,0,w)
            const end=tt(0,0),ribbon=(x,d)=>tt(x,d,-w*.25)
            const d=-Math.sign(height)*min(abs(height)*.42,34)
            const mid=tt(0,d,-w)
            line([a,b0,mid,ribbon(-w,d),end],c,0,.92)
            line([b0,b,ribbon(w,d),mid],color,0,.9)
            line([ribbon(-w,d),end,mid],color,0,1)
            line([mid,end,ribbon(w,d)],c,0,1)
            line([a,b1,b,b0],c,0,.7)
            line([a,ribbon(-w,d),end,ribbon(w,d),b],c,1.4,.92)
            line([b0,mid],W,1.7,.78)
            if(hit>0){
              const pp=map(tt(Math.sign(root[0])*34,dim*56))
              const hue=ink
              const opacity=hit*S(53,110,pp[1])*S(847,790,pp[1])*(1-e(558,578))*(1-S(2,3.5,pp[2]))*S(.92,1.18,pp[2])*S(.055,.14,abs(val))*S(75,199,Math.abs(pp[0]-800)+Math.abs(pp[1]-450))
              const text=(val>0?'+':'−')+abs(val).toFixed(3)
              label(text,pp,31,hue,opacity,undefined,'600')
              const rank=map(cv(0,-dim*39))
              if(abs(val)>.29&&j%2===0)label('['+j+']',rank,20,hue,opacity*.58,undefined,'500')
            }
          })
          shape([p,q],c,(1-fan)*6.7+1.85,.8-.48*fan)
          gem(p,(5+4*fan)*p[2],c)
          gem(q,(8+6*fan)*q[2],c)
          glow(q,(30+46*power)*q[2],c,power*.42)
          if(power>.25)ball(q,4.2*p[2],W,power)
        })})
     }
     stack.push({depth:nameP[3]-25,paint:()=>label(words[i],nameP,sz,i?ink:violet,nameAlpha,face)})
   }
   for(const ob of stack.sort((a,b)=>b.depth-a.depth))ob.paint()
 }

 function heads(){
   const unfold=e(553,617),chase=e(597,665),merge=e(648,678)
   const round=(p,r,a,b,col,width,opacity,n=90)=>line(seq(n,t=>planet(p,mix(a,b,t),r)),col,width,opacity)
   const coldSide='#CABCFF',hotSide='#FF9A68'
   const rims=(h)=>{
     const c=gates[h],o=map(c)
     if(o[3]<83||o[0]<-720*o[2])return
     const keys=sample.heads[h][3]
     const proximity=near(o)*(1-.47*S(637,669,f))
     const radius=549,op=e(536,593)
     const a=-(h?.6:1.55)+(h?1:-1)*(.55*unfold+1.12*chase+.58*merge)
     const col=h?hotSide:coldSide,pale=h?'#FFD9C2':'#F6F1FF'
     const deep=h?'#BD452B':'#5733BD'
     
     const orb=(a,r,dz=0)=>planet(c,a,r,dz)
     const band=(r,w,a,b,paint,al)=>{
       line(seq(72,t=>orb(mix(a,b,t),r)).concat(seq(72,t=>orb(mix(b,a,t),r+w))),paint,0,al)
     }
     alpha(proximity,()=>{
       glow(o,o[2]*1135,h?'#F4573C':'#9565FF',.45*(1-e(661,675)))
       if(o[3]<1760)glow(o,o[2]*866,'#815AF8',.27*(1-merge)*S(1760,1210,o[3]))
       // Circular scales and the arc lengths come from the normalized
       // scores for this query. The two heads have different weight maps.
       for(let j=0;j<3;j++){
         const behind=add(c,[0,0,105+j*85])
         round(behind,radius-20*j,0,T,pale,1.3,.47-j*.1)
       }
       round(c,radius+122,0,T,col,1.1,.38)
       round(c,radius+145,a,a+T*.69,pale,1.4,.6)
       round(c,radius+14,0,T,pale,1.65,.82)
       round(c,radius-68,0,T,pale,1.6,.73)
       round(c,radius-95,0,T,col,1.15,.56)
       band(radius-59,53,0,T,deep,.61)
       const top= -PI/2 +bank*.15
       for(let k=0;k<120;k++){
         const angle=top+T*k/120
         const r=radius+25+(k%10===0?46:k%2?19:28)
         line([orb(angle,radius+24),orb(angle,r)],pale,k%10===0?2.9:1.2,.69)
       }
       let theta=a
       for(let i=0;i<4;i++){
         const v=keys[i],span=T*v,d=min(.024,span*.04)
         const clr=[col,deep,pale,deep][i]
         band(radius-58,49,theta+d,theta+span-d,clr,i===2?.95:.78)
         round(c,radius-18,theta,theta+span,col,3.15,.83)
         const m=theta+span*.5
         if(v>.20){
           const r=radius-152
           round(c,r-29,theta+.04,theta+span-.04,col,2,.42)
           const p=map(orb(m,r))
           const dir=m+PI/2+bank
           const angle=dir-(cos(dir)<0?PI:0)
           const text=words[i]+'  '+(100*v).toFixed(1)+'%'
           label(text,p,43,pale,life(605,635,664,674),undefined,'600',angle)
         }
         const b=map(orb(theta,radius-33))
         gem(b,min(33,o[2]*15),pale,.64)
         if(i===2){glow(b,min(121,56*o[2]),pale,.56);ball(b,min(13,6*o[2]),W)}
         theta+=span
       }
       const rot=(h?1:-1)*(.28-.2*chase)+.08
       const outer=map(orb(-PI/2+rot,radius+225))
       label('head['+h+']',outer,95,pale,life(584,604,645,664),undefined,'600',bank+rot)
       const lit=op*(1-merge)
       ball(o,260*o[2],ink,.96*lit*(h?1:1-e(641,657)))
       const inn=radius-300
       round(c,inn+21,a,a+T*.62,pale,2.8,.63)
       round(c,inn,a-1,a+T*.8,col,1.6,.78)
       for(let i=0;i<4;i++){
         const p=map(orb(a+i*PI/2,inn))
         gem(p,min(32,12*o[2]),W,.63)
       }
     })
   }
   // A second family of traces opens on the far side of the two heads.
   // Only the selected head fills the lens, but the MLP is fed by both.
   function ff(){
     const a=life(625,666,692,723)
     if(a<.001)return
     const t=e(659,714)
     const center=[745,-189,8050]
     const last=[858,-181,9120]
     alpha(a,()=>{
       const move=e(693,728)
       const closing=e(704,735)
       const theta=mix(.156,-.048,e(705,758))
       const pathX=690-134*e(690,710)+302*e(705,729)
       const pathY=-182+34*move
       const C=map(center)
       glow(C,330,'#7E54E1',.48)
       const s=sample.swiglu[3]
       for(let j=0;j<16;j++){
         const v=s[j],color=v<0?hotSide:coldSide
         const angle=T*j/16
         const m=.18+sqrt(abs(v))*.85
         const bias=mix(232,516,m)
         const pos=(u,k=0)=>{
            const q=mix(0,1,u)
            const z=5530+q*3590
            const phi=angle+2.88*q+.6*t
            const r=(175+42*m+bias*sin(u*PI)+k*m*36)*(1-S(.57,1,u))
            const v=[mix(745,last[0],u)+cos(phi)*r,mix(-189,last[1],u)+sin(phi)*r,z]
            // The 16 output channels fall into the text's baseline.
            // Tension pulls the moving source left before the first guess.
            const h=(u-1)*1520
            const y=sin(PI*u)*(1-closing)*66*(j-7.5)
            const arrive=[pathX+h,pathY+theta*h+y,9120+45*sin(PI*u)]
            return v3(v,arrive,E(691+j*.24,725+j*.19,f))
         }
         for(let k=-1;k<=1;k++)line(seq(62,r=>pos(r,k)),color,k?1.1:1.3+2*m*m,(k?.18:.59)*m)
         flow.gated(j,pos,m)
         const p=map(pos(.57))

         // Each pair of folded fins represents a product. The length
         // before the hinge is the gated factor, then the value factor.
         const tt=pos(.57),tipAngle=angle+2.88*.57+.6*t
         const key=sample.gate[3][j],silu=key/(1+exp(-key)),up=sample.up[3][j]
         const centerPlane=add(tt,[-cos(tipAngle)*286,-sin(tipAngle)*286,0])
         const tri=(offset,d,dz)=>planet(centerPlane,tipAngle+offset,d,dz)
         const lit=life(645,671,697,709)*S(160,690,p[3])
         const offset=6.8*j/15
         const hinge=S(666+offset,688+offset,f)
         const when=.72*bell(f-681-offset,9.3)
         if(lit>.002){
           const nd=tri(0,297,0)
           // Two differently angled surfaces meet on one activated component.
           for(let side of [-1,1]){
             const val=side>0?silu:up
             const dir=val<0?-1:1
             const shade=dir<0?'#FF8C59':'#A78AFF'
             const wing=tri(side*(.072+.018*m+.069*hinge),373+110*abs(val),side*(118-48*hinge))
             const over=tri(side*(.035+.019*hinge),418+155*abs(val),-94*dir)
             const inner=tri(0,339+149*abs(val),-102*dir)
             line([nd,wing,over,inner],shade,0,(.28+.29*when)*lit)
             line([nd,inner,wing],shade,0,.31*lit)
             line([nd,wing,over,inner,nd],shade,1.86,.96*lit)
             line([nd,over],W,1.35,.78*lit)
             for(let k=1;k<6;k++){
                const u=k/6
                line([v3(nd,wing,u),v3(inner,over,u)],W,.94,.42*lit)
             }
           }
           const pp=map(nd)
           glow(pp,85,color,(.26+.54*when)*lit)
           ball(pp,5*p[2],W,lit)
         }
         if(hit(p,75)){
           gem(p,(8+11*m)*p[2],color,near(p)*(1-e(692,708)))
           const loc=add(pos(.57),[-72*cos(tipAngle),-72*sin(tipAngle),0])
           if(j%4===0)label((v>0?'+':'')+v.toFixed(2),map(loc),25,color,life(669,683,689,696))
         }
         const q=S(665+j*.74,709+j*.74,f)
         const n=map(pos(q))
         if(hit(n,70)){
           const al=sin(PI*q)*near(n)
           glow(n,52,m>.63?color:V,al*.58)
           ball(n,(3+6*m)*min(n[2],1.75),W,al)
         }
       }
       for(let i=0;i<3;i++){
         const o=[745,-189,6670+i*590],P=map(o)
         if(P[3]<115)continue
         const rr=720+35*sin(i+3*t),theta=.6*t+i
         round(o,rr,theta,theta+4.78,coldSide,1.9,.47*near(P))
         round(o,rr-21,theta+1.7,theta+5.98,coldSide,1.4,.39*near(P))
         if(i===2){
           const name=map(add(o,[0,-269,0]))
           label('SwiGLU',name,78,W,life(661,672,689,698),undefined,600)
         }
       }
     })
   }
   ff()
   rims(1);rims(0)
   // Twist the V channels together. The dominant route is emitted last
   // and the camera follows the actual centreline of that route.
   for(const h of [1,0])for(const i of [1,3,0,2]){
     const weight=sample.heads[h][3][i]
     const power=sqrt(weight),c=h?'#FF956C':'#BAAAFF',deep=h?'#EE492A':'#8657FF'
     const start=e(536+i*3+h*7,590+i*3+h*7)
     if(start<.001)continue
     const before=1-e(657+h*-3,676+h*-3)
     const close=(h?1-e(615,650):1)
     const on=before*close
     if(on<.001)continue
     const path=(u,j=0)=>conduit(h,i,u,j)
     const dl=clamp((z-240-1940-30*i)/(gates[h][2]-1940-30*i))
     const to=start
     if(dl>=to)continue
     const width=to-dl
     const selected=h===0&&i===2
     const opacity=on*(.3+.82*power)*(selected?1:1-.62*chase)
     const fn=(u,j)=>path(mix(dl,to,u),j)
     const ps=(j,n=73)=>seq(n,u=>fn(u,j))
     const p0=map(path(0)),pc=map(path(.5)),p1=map(path(1))
     const color=grad(p0[0],p0[1],p1[0],p1[1],deep,c,W)
     // Small strips fade out before reaching the near clip plane so
     // no chord can suddenly close across the screen at the lens.
     const lip=(u,k)=>path(u,k*(.66+.23*u))
     const a0=ps(0,72)
     for(let j=0;j<72;j++){
       const v=dl+j*width/72,u=v+width/72
       const nu=S(125,825,eye(a0[j])[2])
       const x0=lip(v,-1),x1=lip(v,1),y0=lip(u,-1),y1=lip(u,1)
       line([x0,x1,y1,y0],deep,0,.23*opacity*nu)
     }
     for(const j of [-6,-3,0,3,6]){
       const a=1-abs(j)/6
       const al=opacity*(j===0?.84:j%6===0?.54:.15+.13*a)
       const w=(j===0?2+4*power:j%6===0?1.72:1.02)
       const route=seq(72,r=>lip(mix(dl,to,r),j/6))
       line(route,j===0?color:j%6===0?c:color,w,al)
     }
     // Moving values appear along their own filaments, not on a HUD.
     for(let j=0;j<7;j++){
       const u=fract(.032*i+.31*h+j/7+(f-555)*.0075)
       if(u>to||u<dl)continue
       const n=map(lip(u,sin(j*2)*.8))
       if(!hit(n,85))continue
       const op=near(n)*opacity*min(1,(to-u)*40)
       const k=min(n[2],1.65)
       const r=k*(2.5+4*power)
       if(j%3===0)gem(n,r*1.8,W,op)
       ball(n,r*.51,W,op)
       glow(n,r*7,c,op*.83)
     }
     flow.values(h,i,lip,to,opacity)
     if(p0[3]>100){
       const a=S(170,780,p0[3])*e(574,593)
       const d=h?1:-1
       const raw=sample.kRaw[i],l=4*h
       const phase=atan2(raw[l+1],raw[l])+i*e(544,615)
       const col=W
       const lab=map(add(path(0),[0,111*d,0]))
       round(path(0),62,0,T,c,2.1,a)
       round(path(0),71,phase-1.65,phase,c,3.8,a)
       gem(map(planet(path(0),phase,71)),10*p0[2],c,a)
       ball(p0,44*p0[2],ink,a)
       label('K',p0,45,W,a,'Consolas','bold')
       label(words[i],lab,i?61:39,col,a,'Consolas')
     }
   }
   // Set the transpose explicitly, independently of installed glyphs.
   for(let h=0;h<2;h++){
     const c=gates[h],p=map(c)
     if(!hit(p,380))continue
     const al=life(574,602,635,652)*(h?1-e(617,640):1)
     if(al<.001)continue
     ball(p,245*p[2],ink,.95*al)
     label('softmax',map(add(c,[0,-48,0])),94,W,al,undefined,600,bank)
     label('(QK  / 2)',map(add(c,[0,63,0])),68,L,al,undefined,600,bank)
     label('T',map(add(c,[-42,36,0])),42,L,al,undefined,600,bank)
   }
 }

 function pilot(){
   // The aperture becomes the baseline, so use the receiving cursor
   // projection for both cores throughout the few overlapping frames.
   const p=map(head(f)),ramp=e(705,758),u=e(728,756)
   const a=.156-.204*ramp,k=.83+.15*ramp
   const x=128+422*u,y=60-39*(1-u)
   const hook=[690-134*e(690,710)+302*e(705,729),-182+34*e(693,728),9120]
   const knot=map(v3([858,-181,9120],hook,e(693,726)))
   const point=v3(v3(p,knot,e(700,712)),[800+k*(x*cos(a)-y*sin(a)),450+k*(x*sin(a)+y*cos(a)),1,1020],e(719,728))
   const t=life(499,556,694,715)
   const r=20+23*e(512,583)+5*bell(f-656,19)
   if(f>500&&f<715){
     const trail=u=>head(f-10*(1-u))
     line(seq(50,trail),ruby,3,t)
     line(seq(50,trail),H,1.7,t)
   }
   if(f<506){
     // Carry the last input along one continuous path off the baseline.
     const {signal,selected}=require('../Legato/prompt.cjs').layers
     const prev=signal(493,selected(493)),v=e(493,506)
     const pos=prev.map((z,i)=>mix(z,point[i],v))
     star(pos,mix(18,r,v),true)
   }else if(hit(point,150))star(point,r,true,1-e(722,740))
 }
}
module.exports.camera=camera
// Glide off the selected strand before it doubles back at the throat.
// These offsets are in world space. Keep depth, camera and the trail's
// original time samples, then meet the lower edge of the next helix.
const exitX=[[652,0],[656,20,11],[660,76,16],[662.7,105],[666,72,-16],[670,11,-9],[674,0]]
const exitY=[[651,0],[656,-20],[658,-12,10],[660,23,22],[662,73,12],[663.3,81],[666,68,-9],[670,27,-11],[674,0]]
function head(f){
  const swing=E(495,560,f),phase=E(545,599,f)
  const start=v3([688,156,0],[320,-67,948],swing)
  const center=v3(start,lead(0),phase)
  center[1]-=169*sin(PI*swing)+86*sin(PI*phase)
  center[0]+=76*sin(PI*swing)
  const u=approach((spline(Z,f)+mix(635,1044,E(601,644,f))-2000)/3450)
  const pos=lead(u)
  const az=E(645,669,f)
  const node=[863,-178,9120]
  const final=.65*S(650,719,f)+.35*E(650,719,f)
  const through=mix(5450,9120,final)
  const stage=[mix(pos[0],node[0],final)+131*sin(1.24*T*final)*(1-final),mix(pos[1],node[1],final)+171*sin(T*final),through]
  const point=v3(center,v3(pos,stage,az),E(587,605,f))
  point[0]+=spline(exitX,f)
  point[1]+=spline(exitY,f)
  const sway=E(693,728,f)
  const target=[690-134*E(690,710,f)+302*E(708,735,f),-182+70*sway,9120]
  return v3(point,target,E(690,725,f))
}
module.exports.head=head
