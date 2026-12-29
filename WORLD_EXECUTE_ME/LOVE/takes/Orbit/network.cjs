'use strict'
// Four columns appear to be independent. A query on the last word braids
// their values into a guess. The held-out word pulls the error back through
// the braid until a different continuation wins. Its counter becomes the moon.
const {painter,rig,seq,circ,E,S,mix,clamp,W,L,B,A,K,T}=require('./draw.cjs')
const {sin,cos,PI,abs,min,exp,atan2,sqrt}=Math
const tr=require('../Learn/trace.json'),first=tr.steps[0],words=['<bos>','I','still','miss']
const serif='Bodoni MT',orange='#FF804D',ink='#13121E',amethyst='#AA8EFF'
const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const loc=(p,a,r)=>[p[0]+r*cos(a),p[1]+r*sin(a)]
const arc=(p,r,a=0,b=a+T)=>seq(100,t=>loc(p,mix(a,b,t),r))
const lerp=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const trace=tr.steps.map(t=>({home:t.candidates.find(c=>c.word==='home').p,you:t.p,loss:t.loss}))
const at=(k,x)=>{let i=Math.floor(x);return mix(trace[i][k],trace[min(i+1,50)][k],x-i)}
let seed=1886
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const sky=Array.from({length:660},()=>[rand()*2000-1000,rand()*1300-650,rand(),rand(),rand()])
module.exports=(g,f)=>{
 const {alpha,shape,grad,ball,bg,mark,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const curve=(fn,c,w,a,n=74)=>shape(seq(n,fn),c,w,a)
 const bid=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const pin=(p,r,c,al=1)=>shape([loc(p,0,-r),loc(p,0,r)],c,1.4,al)||shape([loc(p,PI/2,-r),loc(p,PI/2,r)],c,1.4,al)
 const roll=e(580,658),bend=e(646,701),dive=e(665,728)
 const z0=1+.061*roll+.35*bend+1.32*dive
 const centre=[800+47*sin(PI*bend)-162*dive,635-126*bend-62*dive]
 const proj=rig(...centre,z0,-.2*sin(roll*PI)+.25*sin(bend*PI),.22*roll-.42*bend,-.091*sin(roll*PI)+.098*roll-.36*bend,2000)
 const night=()=>{ 
   bg(ink)
   const last=e(1007,1117)
   alpha(1-last,()=>{
     glow([966,443],1000,'#5843A9',.41)
     glow([270+85*sin(f*.011),617],775,'#4A2AA0',.2)
     const t=(f-646)*.003
     for(const [x,y,z,b,d] of sky){
       const X=800+(x-94*t*z)*(1+z*.12*t),Y=450+y*(1+z*.096*t)+44*z*t
       if(X<0||X>1600||Y<0||Y>900)continue
       let r=.55+1.05*z*z+2.5*b**32,br=(.24+.44*d)*(.88+.12*sin(2*t+T*b))
       if(b>.99)pin([X,Y],r*1.69,L,br)
       ball([X,Y],r,b>.89?W:L,br)
     }
   })
 }
 const start=e(572,605),pull=e(584,641),cap=e(666,699)
 const hpos=h=>proj((h?1:-1)*(175-157*cap),-6,h?44:-44)
 const iris=76*start+72*pull+1132*e(663,739)
 if(f<733){
   bg(W)
   if(f<600){
    alpha(1-e(572,592),()=>require('./prompt.cjs')(g,572,{vectorsOnly:true}))
   }
   // Pairwise phase rotation of the key vectors for two heads.
   const anchor=i=>{
     const phi=PI*(1.06+.88*i/3)
     return [(578+24*bend)*cos(phi),445*sin(phi)-14,-75*cos(phi)]
   }
   const origin=(i,j)=>[188+360*i+70*first.embedding[i][j],260+68*j]
   const shade=1-e(655,692)
   alpha(start*shade,()=>{
     const orbit=(r,z)=>curve(u=>proj(r*cos(u*T),r*.756*sin(u*T)-16,z),B,1.3,.24,134)
     orbit(595,-55);orbit(609,-55);orbit(916,-120)
     each(192,j=>{
       let a=j*T/192,r=595+(j%8?7:22)
       shape([proj(595*cos(a),450*sin(a)-16,-55),proj(r*cos(a),r*.756*sin(a)-16,-55)],B,j%8?1.15:2,.42)
     })
   })
   // Incoming value bundles bend with camera parallax. Magnitude and
   // opacity come from the last row of each *causal* attention head.
   const bundles=[]
   each(4,i=>{
    const [x,y,z]=anchor(i)
    const src=proj(x,y,z)
    const label=lerp([260+360*i,124],proj(x,y-96,z),start)
    const move=e(572+i*2,608+i*2),traceOut=e(658,683)
    alpha((1-traceOut),()=>{
      if(start<1){
       each(8,j=>{
        const a=j*T/8+start*i,v=first.embedding[i][j],b=lerp(origin(i,j),loc(src,a,40),move)
        const c=v<0?A:B
        shape([lerp(origin(i,j),loc(src,a,40),move*move),b],c,1.75,.54*start)
        ball(b,2+abs(v)*7,c,bid(572,585,604,618))
       })
      }
      const letter=1
      mark(words[i],label,mix(i?94:77,(i?77:42)*src[2],start),i?'#21193D':'#6842CB',letter,0,serif)
      alpha(start,()=>{
       const r=37*src[2]
       shape(circ(...src.slice(0,2),r*1.28),B,1,.38)
       ball(src,r,ink)
       for(let h=0;h<2;h++){
         const j=4*h,k=first.kRaw[i],theta=atan2(k[j+1],k[j]),c=h?orange:L
         const a=theta+i*pull
         shape(arc(src,r*(.64+.18*h),theta,a),c,2.5,.69)
         const tip=loc(src,a,r*(.64+.18*h))
         shape([src,tip],c,1.5,.88);ball(tip,3.6,c)
       }
       ball(src,2.6,W)
      })
    })
    each(2,h=>{
      const prob=first.heads[h][3][i],sign=h?1:-1
      const path=(t,a=0)=>{
        const m=sin(PI*t),d=(i-1.5)/1.5
        const span=sin(t*PI)*(58*sqrt(prob)+1)*a
        const phase=sign*1.2+T*t*.65+.6*pull+1.6*bend
        const X=mix(x,sign*(175-157*cap),t*t*(3-2*t))+m*sign*(103+19*cos(PI*t))+span*cos(phase)
        const Y=mix(y,-6,t)+m*(-47+147*d*d+sign*29*d+18*sin(T*t))+span*sin(phase)
        return proj(X,Y,mix(z,sign*44,t)+m*(sign*(101-70*d)+span*1.6))
      }
      bundles.push({h,i,prob,path})
    })
   })
   // A dark aperture formed by the result of the two projections.
   const r=iris,core=centre
   if(r>1){
    for(let j=1;j<=4;j++)shape(arc(core,r+j*9),B,j===2?2:1,.32)
    g.save();g.beginPath();g.arc(...core,r,0,T);g.clip();night();g.restore()
    shape(arc(core,r),L,3,.9)
   }
   function braids(dark){
    for(const {h,i,prob,path} of bundles){
      const a=e(584+i*2+12*h,613+i*2+12*h)
      if(a<.002)continue
      const c=h?(dark?'#FFA675':'#EC5839'):(dark?'#CBB9FF':'#6540C2')
      const strength=sqrt(prob)
      const tail=e(659+i*2,693+i*2)
      if(tail>=a)continue
      const route=(j,t)=>path(mix(tail,a,t),j)
      const spread=seq(55,t=>route(1,t)).concat(seq(55,t=>route(-1,1-t)))
      shape(spread,c,0,.06+.22*strength)
      for(let j=-5;j<=5;j++){
       curve(t=>route(j/5,t),c,j===0?2.3+2.6*strength:1.15,(j===0?.45:.16)+.55*strength,52)
      }
      for(let j=0;j<4;j++){
       const p=S(600+i+j*4+10*h,647+i+j*4+10*h,f)
       if(p<=0||p>=1)continue
       const pp=path(p,(j-1.5)*.58)
       ball(pp,2+5*strength,c,sin(PI*p))
       if(j===0&&prob>.24)star(pp,18,h===1,sin(PI*p))
      }
    }
   }
   alpha(1-e(678,700),()=>braids(false))
   if(r>1){
    g.save();g.beginPath();g.arc(...core,r,0,T);g.clip();alpha(1-e(678,700),()=>braids(true));g.restore()
   }
   alpha(start*(1-e(666,689)),()=>{
     for(let h=0;h<2;h++){
       const p=hpos(h)
       const c=h?'#FA7541':'#866BEF'
       shape(arc(p,47,-.45,.76*T),c,2,.84);shape(arc(p,52),c,1,.53)
       ball(p,34,ink);mark('Q',p,33,W,1,0,serif,'italic bold')
       const tag=e(584+12*h,613+12*h)*(1-e(653,676))
       const px=p[0]+(h?69:-69)
       mark('head['+h+']',[px,p[1]+124],34,h?'#C83820':B,tag)
       const a=first.qRaw[3],th=atan2(a[h*4+1],a[h*4])+3*pull
       ball(loc(p,47,th),6.5,c);glow(loc(p,47,th),27,c,.54)
     }
     ball(core,95,ink,e(598,619)*.93)
     mark('softmax',[core[0],core[1]-20],34,W,e(594,620))
     mark('(QK  / 2)',[core[0],core[1]+27],29,L,e(597,623))
     mark('T',[core[0]-16,core[1]+13],16,L,e(597,623))
   })
   const bead=e(572,620)
   star(lerp([1340,812],proj(...anchor(3)),bead).map((v,i)=>v+(i?70:132)*sin(PI*bead)),18+6*bead,true,1-e(615,644))
 }else night()
 // In the throat of the aperture the two paths open into 16 gated
 // channels. Rotate the plane until their output becomes a writing line.
 if(f>652&&f<764){
  const spread=e(667,714),fold=e(697,756),spin=e(657,729)
  const u=1-fold
  const p=rig(mix(centre[0],924,spin),mix(centre[1],466,spin),.16+.84*spread,.25*u,.78*u,-1.4*u,2400)
  alpha(bid(670,699,721,760),()=>{
   const t0=clamp((f-667)/51)
   each(16,j=>{
     const v=first.swiglu[3][j],c=v<0?orange:amethyst
     const a=T*j/16+2.25*spin
     const fn=t=>{
       const r=(120+196*abs(v))*sin(PI*t)*u
       return p((t-1)*1140*spread+r*cos(a+T*t*.7),r*sin(a+T*t*.7)+u*(j-7.5)*21*(1-t),r*cos(a+T*t*.7))
     }
     curve(fn,c,1.25+min(3,4*abs(v)),.23+min(.59,abs(v)*.65))
     for(let i=0;i<2;i++){
       const q=S(.04*i,.9+.10*i,t0),cx=fn(q)
       ball(cx,2+6*abs(v),W,sin(PI*q))
     }
   })
   star(p(0,0,0),45,true,1-e(721,741))
  })
 }
 if(f>=704)sentence()

 function sentence(){
   // The phrase changes direction once. Error travels right to left.
   // At the break the position in the sentence is occupied by the target.
   const enter=e(705,758),reveal=e(728,756),ghost=e(747,784)
   const decision=e(887,905),settle=e(904,950),arrive=e(932,1030),bloom=e(977,1089)
   const lift=e(793,849)-e(854,950)
   // #9 is almost tied. Hold both numbers for the listener, then
   // show #10 one beat before it takes the place of the old word.
   const step=9*e(804,853)+e(870,877)+40*e(907,1014)
   const ph=at('home',step),py=at('you',step)
   const x=mix(1121+38*enter-24*lift,800,arrive),y=421-21*lift-195*e(733,771)*(1-decision)+9*bloom
   const tilt=.156*(1-enter)-.048*enter+.096*lift+.048*settle
   const scale=.83+.15*enter+.056*lift+.07*settle+.29*arrive
   const orb=[x,y+20]
   const rx=37+281*bloom
   // Each of the eight rows draws a smooth, inclined orbit through
   // the eight scalar weights in Wv. The reverse pulse updates those
   // vertices, and the answer eventually captures the whole system.
   function angle(p,k){return T*p+T*(k/8)}
   const spin=.46*e(726,869)+.29*settle+.38*bloom
   const focus=e(882,992)
   const radius=544-130*focus+62*lift-43*bloom
   const ax=mix(830,orb[0],focus),ay=mix(432,orb[1],focus)
   const globe=rig(ax,ay,1,-.075*(1-arrive),.58-.16*lift+.35*arrive-.93*bloom,-.23+.33*lift+.26*settle-.29*bloom,2220)
   function w(j,k){
     const k0=Math.floor(step),k1=min(50,k0+1)
     return mix(tr.steps[k0].weights[j][k%8],tr.steps[k1].weights[j][k%8],step-k0)
   }
   function ring(u,j,extra=0){
      const a=angle(u,spin*8+j*.066)
      const q=u*8,i=Math.floor(q)
      const val=mix(w(j,i),w(j,i+1),S(0,1,q-i))
      const r=radius+14*j+extra+(64*val+34*sin(3*a+j*.32))*(1-bloom)
      return globe(r*cos(a)*(1.42-.42*focus),r*sin(a),sin(a*2+j*.41)*(1-bloom)*98+4*j)
   }
   const orbitAlpha=bid(713,796,1012,1110)
   alpha(orbitAlpha,()=>{
    const ad=e(738,805)
    for(let j=0;j<8;j++){
      const c=j<3?'#FF9868':'#B697FF'
      const weight=1.2+1.2*(j%3===0)
      curve(u=>ring(u*ad,j),c,weight,(j%3===0?.47:.21),143)
      for(let k=0;k<8;k++){
        if(k>ad*8)continue
        const point=ring(k/8,j)
        const amp=abs(w(j,k))
        ball(point,1.6+4.8*amp,c,.77)
        if(amp>.55)shape([point,ring(k/8,j,amp*47)],c,1.45,.69)
      }
    }
    for(const j of [1,6]){
      const u=clamp((f-846)/110)
      const run=ring((1-u)*.88+.04,j)
      star(run,24,j===1,sin(PI*u))
    }
   })
   g.save()
   g.translate(800,450);g.rotate(tilt);g.scale(scale,scale);g.translate(-800,-450)
   const off=1-e(927,983)
   alpha(off,()=>{
     // Forward strands pull into the baseline of the sentence.
     const top=421-21*lift
     const type=(str,cx,delay)=>{
       let t=e(704+delay,752+delay)
       mark(str,[cx-70*(1-t)-219*arrive,top+61*(1-t)],158,W,t,0,serif)
     }
     type('I',223,0);type('still',425,4);type('miss',750,8)
     const left=202-219*arrive,lineY=top+89
     const blink=exp(-(((f-891)/9)**2))
     const penX=928+422*reveal
     shape([[left,lineY],[penX,lineY]],L,1.5,enter*.56)
     shape([[left,lineY-4],[left,lineY+4]],W,2,enter)
     const slash=e(771,820)
     const sweep=(t,j=0)=>{
       let a=t*T
       const h=sin(PI*t),d=(j-3.5)/3.5
       const energy=h*(1+.04*cos(a*2+j*.45+3*lift))
       return [mix(1350,left,t)+sin(a)*51,lineY+energy*(127+19*d+22*lift+22*cos(a+lift*2)+47*d*sin(5*t+3*lift))]
     }
     if(f>765&&f<943){
       alpha(bid(765,792,896,938),()=>{
         const er=e(882,942)
         each(8,j=>{
           const channel=seq(89,t=>sweep(mix(er,slash,t),j))
           shape(channel,j<3?orange:L,j%3===0?2.3:1.2,.49)
           const tp=e(775+j*2,824+j*2)
           if(tp>0&&tp<1){
             const point=sweep(tp,j)
             ball(point,3,W,sin(PI*tp))
             if(j===3)star(point,35,true,sin(PI*tp))
           }
         })
         const op=e(815,830)
         mark('loss.backward()',[728,722+13*op],42,'#FFAB84',1-e(810,822),0,undefined,'600')
         mark('AdamW.step()',[728,742-20*op],42,L,op,0,undefined,'600')
         mark('loss = '+at('loss',step).toFixed(3),[728,780],30,W,.8)
       })
     }
     const hY=top+156*decision+146*settle
     alpha(bid(796,820,883,894),()=>{
       const bar=x-167,above=y+90,below=hY+89
       for(const [p,col,h] of [[py,amethyst,above],[ph,orange,below]]){
         shape([[bar,h],[bar+398,h]],col,1.2,.72)
         shape([[bar+798*p,h-7],[bar+798*p,h+7]],W,2.4)
       }
       const win=e(869,877)
       g.setLineDash([6,9])
       shape([[bar+798*py,above],[bar+798*ph,below-161]],L,1.4,.5)
       g.setLineDash([])
       glow([bar+798*py,above],85,'#BEA2FF',win*.57)
       star([bar+798*py,above],16,false,win)
     })
     alpha(reveal*(1-e(889,904)),()=>{
       mark('home',[x+27,hY],151,'#FF936D',1,0,serif,'italic bold')
       mark((100*ph).toFixed(1)+'%',[x+306,hY+23],40,'#FFB997')
       shape([[x-167,hY+89],[x-167+798*ph,hY+89]],orange,5,.98)
       const cross=e(877,895)
       shape([[x-175,hY+16],[x-175+432*cross,hY-8*cross+16]],W,4.2,cross)
     })
     const starY=lineY-(1-reveal)*39
     star([penX,starY],30+10*reveal,true,bid(721,741,772,794))
     star([mix(left,orb[0],e(832,904)),lineY],21+13*blink,true,bid(817,830,891,904))
     if(f>747){
       const hi=e(882,903)
       mark('target =',[x-191,y+21],38,L,ghost*(1-hi),0,undefined,'600','right')
       mark((100*py).toFixed(1)+'%',[x+306-47*hi,y+23],40,'#DDD4FF',ghost*(1-e(925,957)))
       shape([[x-167,y+90],[x-167+798*py,y+90]],amethyst,6,ghost*(1-e(890,910)))
     }
   })
   // Track the counter of the o while the rest of the lettering clears.
   const alphaType=ghost*(1-e(955,1012)),warm=e(887,914)
   const glyphColor=grad(x-156,y-58,x+150,y+61,L,'#F9F5FF',amethyst)
   const flare=exp(-(((f-905)/12)**2))
   glow(orb,239+97*flare,'#AB81FF',.53*warm+.32*flare)
   glow(orb,151,'#FF8250',.35*flare)
   mark('you',[x,y],160,glyphColor,alphaType,0,serif,'italic bold')
   if(warm>0){
     const a=mix(PI*.5,-T*1.75,e(906,1030))
     const r=36+5*e(910,979)
     shape(arc(orb,r,a,a+T*e(904,970)),W,1.7,bid(904,919,981,1028))
     star(loc(orb,a,r),15+9*flare,true,bid(896,904,969,1003))
   }
   g.restore()
   // The iris opens out of the actual letter. A crescent of light
   // follows the probability mass still assigned to other answers.
   if(f<940)return
   const X=800+scale*((x-800)*cos(tilt)-(y-430)*sin(tilt))
   const Y=450+scale*((x-800)*sin(tilt)+(y-430)*cos(tilt))
   const r=rx*mix(scale,1,bloom),mid=[X,Y]
   const light=e(947,999)
   alpha(light,()=>{
     const fill=e(1012,1097)
     const line=e(971,1065)
     glow(mid,r*2.61,'#AD9BFF',.3+.13*bloom)
     ball(mid,r,grad(X,Y-r,X,Y+r,W,'#FFF8E9',W))
     const darkX=X-(2.2*fill)*r,darkY=Y-.23*fill*r
     g.save()
     g.beginPath();g.arc(X,Y,r,0,T);g.clip()
     ball([darkX,darkY],r*(.84+.14*line),grad(X,Y-r,X,Y+r,ink,'#281D49','#442D76'))
     g.restore()
     shape(arc(mid,r),W,2.7,1-fill)
     const a=-PI/2-(1-line)*T
     const z=a+T*py
     shape(arc(mid,r+11,a,z),L,3.2,1-fill)
     star(loc(mid,z,r+11),28+11*line,false,1-fill)
     alpha(bid(969,1011,1037,1087),()=>{
      const ringWidth=15+24*line
      const angle=-.95+line*2.4
      for(let i=0;i<160;i++){
        const phase=T*i/160+angle
        const len=(i%10===0?1:i%2===0?.45:.24)*ringWidth
        shape([loc(mid,phase,r+20),loc(mid,phase,r+20+len)],i%10===0?W:L,i%10===0?2:1.25,.7)
      }
      const la=angle-1.1
      star(loc(mid,la+PI,r+ringWidth+18),29,true)
     })
   })
 }
}
