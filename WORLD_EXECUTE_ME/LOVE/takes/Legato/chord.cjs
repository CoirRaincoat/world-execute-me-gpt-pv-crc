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
module.exports=(g,frame)=>{
 const f=require('./timing.cjs').phase(frame)
 const {alpha,shape,grad,ball,bg,mark,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const curve=(fn,c,w,a,n=74)=>shape(seq(n,fn),c,w,a)
 const bid=(a,b,c,d)=>e(a,b)*(1-e(c,d))
 const pin=(p,r,c,al=1)=>shape([loc(p,0,-r),loc(p,0,r)],c,1.4,al)||shape([loc(p,PI/2,-r),loc(p,PI/2,r)],c,1.4,al)
 const night=()=>{ 
   bg(ink)
   const last=e(1042,1129)
   const hush=1-.88*E(880,900,frame)*(1-E(904,961,frame))
   alpha((1-last)*hush,()=>{
     glow([966,443],1000,'#5843A9',.41)
     glow([270+85*sin(f*.011),617],775,'#4A2AA0',.2)
     const t=(frame-646)*.003
     for(const [x,y,z,b,d] of sky){
       const X=800+(x-94*t*z)*(1+z*.12*t),Y=450+y*(1+z*.096*t)+44*z*t
       if(X<0||X>1600||Y<0||Y>900)continue
       let r=.55+1.05*z*z+2.5*b**32,br=(.24+.44*d)*(.88+.12*sin(2*t+T*b))
       if(b>.99)pin([X,Y],r*1.69,L,br)
       ball([X,Y],r,b>.89?W:L,br)
     }
   })
 }
 night()
 if(f>=705&&f<894)require('./candidates.cjs')(g,f)
 if(f>=704){g.save();sentence();g.restore()}
 function sentence(){
   // The phrase changes direction once. Error travels right to left.
   // At the break the position in the sentence is occupied by the target.
   const enter=e(705,758),reveal=e(728,756),ghost=e(747,784)
   // Let the glyph fall *into* the beat. The string catches it on frame 904.
   const fall=clamp((f-887)/17)
   const decision=fall**2.38+.063*sin(PI*clamp((f-904)/9))-.019*sin(PI*clamp((f-913)/10))
   const settle=e(904,950),arrive=e(924,995),bloom=e(977,1089)
   const lift=e(793,849)-e(854,950)
   // #9 is almost tied. Hold both numbers for the listener, then
   // show #10 one beat before it takes the place of the old word.
   const step=9*e(804,853)+e(870,877)+40*e(907,1014)
   const ph=at('home',step),py=at('you',step)
   const x=mix(1121+38*enter-24*lift,800,arrive),y=421-21*lift-195*e(733,771)*(1-decision)+9*bloom
   const tilt=.156*(1-enter)-.048*enter+.096*lift+.048*settle-.076*bid(903,921,932,985)
   const scale=.83+.15*enter+.056*lift+.07*settle+.29*arrive+.094*bid(905,929,933,976)-.063*bid(850,900,900,922)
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
   const material=e(804,832)*(1-e(1047,1092))
   const X=800+scale*((x-800)*cos(tilt)-(y-430)*sin(tilt))
   const Y=450+scale*((x-800)*sin(tilt)+(y-430)*cos(tilt))
   const mRad=rx*mix(scale,1,bloom)
   const moonDots=[loc([X,Y],-.95+e(971,1065)*2.4-1.1+PI,mRad+15+24*e(971,1065)+18),
                   loc([X,Y],-PI/2-(1-e(971,1065))*T+T*py,mRad+11)]
   const fan=require('./fold.cjs')
   const cam=fan.camera(f,X,Y,frame)
   if(frame>=904 && frame<1098){
     require('./tableau.cjs')(g,frame,f,w)
     return
   }
   const nearEdges=f>860&&f<904&&fan.draw(g,f,cam,mRad,w,moonDots)
   g.translate(cam.cx,cam.cy)
   g.scale(cam.z,cam.z);g.translate(-X,-Y)
   const handoff=1-e(903,908)+e(1015,1044)
   alpha(material*handoff,()=>require('./strings.cjs')(g,f,[X,Y],mRad,w,ring,moonDots))
   alpha(orbitAlpha*(1-material),()=>{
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
   const off=1-e(903,911)
   alpha(off,()=>{
     // Forward strands pull into the baseline of the sentence.
     const top=421-21*lift
     const type=(str,cx,delay)=>{
       let t=e(711+delay,753+delay)
       mark(str,[cx-70*(1-t)-219*arrive,top+61*(1-t)],158,W,t*(1-e(883,896)),0,serif)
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
       alpha(bid(765,792,889,907),()=>{
         const er=e(846,884)
         each(8,j=>{
           const channel=seq(89,t=>sweep(mix(er,slash,t),j))
           shape(channel,j<3?orange:L,j%3===0?2.3:1.2,.49*(1-e(854,877)))
           const tp=e(775+j*2,824+j*2)
           if(tp>0&&tp<1){
             const point=sweep(tp,j)
             ball(point,3,W,sin(PI*tp))
             if(j===3){
                 // One emitter goes from the wrong answer back through
                 // the weights. Maintain its energy until it is moving.
                 const emit=sin(PI*tp)
                 const take=e(781,786)*(1-e(797,805))
                 star(point,35,true,mix(emit,1,take))
              }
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
       star([bar+798*py,above],16,false,win*(1-e(876,884)))
     })
     alpha(reveal*(1-e(889,904)),()=>{
       mark('home',[x+27,hY],151,'#FF936D',1,0,serif,'italic bold')
       mark((100*ph).toFixed(1)+'%',[x+301,hY+23],43+6*e(835,861),'#FFB997',1-e(882,890))
       shape([[x-167,hY+89],[x-167+798*ph,hY+89]],orange,5,.98)
       const cross=e(877,895)
       shape([[x-175,hY+16],[x-175+432*cross,hY-8*cross+16]],W,4.2,cross)
     })
     const starY=lineY-(1-reveal)*39
     star([penX,starY],30+10*reveal,true,bid(721,741,781,786))
     // One red core crosses the return path and lands below the o.
     // At contact it is the first of the two orbiters on the surface.
     const latch=e(895,904)
     star([mix(left,orb[0],e(832,904)),mix(lineY,orb[1]+29,latch)],21+13*blink+25*latch,true,bid(817,830,902,905))
     if(f>747){
       const hi=e(882,903)
       mark('target =',[x-191,y+21],38,L,ghost*(1-hi)*(1-e(880,890)),0,undefined,'600','right')
       mark((100*py).toFixed(1)+'%',[x+301-47*hi,y+23],43+6*e(835,861),'#DDD4FF',ghost*(1-e(882,890)))
       shape([[x-167,y+90],[x-167+798*py,y+90]],amethyst,6,ghost*(1-e(890,910)))
     }
   })
   // Track the counter of the o while the rest of the lettering clears.
   const alphaType=ghost*(1-e(905,918)),warm=e(887,914)
   const glyphColor=grad(x-156,y-58,x+150,y+61,L,'#F9F5FF',amethyst)
   const flare=exp(-(((f-905)/6.8)**2))
   glow(orb,239+97*flare,'#AB81FF',.53*warm+.32*flare)
   glow(orb,151,'#FF8250',.35*flare)
   g.save()
   g.translate(x,y);g.scale(1,1-.94*e(906,919))
   mark('you',[0,0],160,glyphColor,alphaType,0,serif,'italic bold')
   g.restore()
   if(f>876&&f<911){
     // Keep the learned target traceable as the underline is swept away.
     const t=e(883,904)
     const p=[x+(-167+798*py)*(1-t)+8*t,y+90-70*t-60*sin(PI*t)]
     star(p,16-6*t,false,e(876,884)*(1-e(903,911)))
   }
   if(f>=904&&f<916){
     const contact=1-e(904,916)
     // An edge glint travels along the newly seated baseline.
     const p=[orb[0],orb[1]+36],width=33+1010*S(903,913,f)
     shape([[p[0]-width,p[1]],p,[p[0]+width,p[1]]],W,3.8,contact)
     glow(p,104,'#FFD8A7',.78*contact)
     star(p,26,true,1-e(906,909))
   }
   if(warm>0){
     const a=mix(PI*.5,-T*1.75,e(906,1030))
     const r=36+5*e(910,979)
     shape(arc(orb,r,a,a+T*e(904,970)),W,1.7,bid(904,919,981,1028)*(1-bid(910,920,963,977)))
     glow(loc(orb,a,r),62,'#FF7763',.36*flare)
   }
   g.restore()
   if(frame>=876&&frame<904){
     const h=E(876,898,frame)
     const a=E(889,903,frame)
     const shade=g.createRadialGradient(X,Y,0,X,Y,560)
     shade.addColorStop(0,'#09071600')
     shade.addColorStop(.16,'#09071633')
     shade.addColorStop(.71,'#090716F1')
     shade.addColorStop(1,'#080713')
     alpha(.68*h,()=>{g.fillStyle=shade;g.fillRect(X-1440,Y-990,2880,1980)})
     glow([X,Y+21],60-39*a,'#FFCCAD',a*.8)
   }
   // The iris opens out of the actual letter. A crescent of light
   // follows the probability mass still assigned to other answers.
   if(nearEdges){
     g.save();g.translate(X,Y);g.scale(1/cam.z,1/cam.z);g.translate(-cam.cx,-cam.cy)
     nearEdges()
     g.restore()
   }
   if(f<940)return
   const r=rx*mix(scale,1,bloom),mid=[X,Y]
   const light=e(959,997)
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
     star(loc(mid,z,r+11),28+11*line,false,e(996,1006)*(1-fill))
     alpha(bid(969,1011,1037,1087),()=>{
      const ringWidth=15+24*line
      const angle=-.95+line*2.4
      for(let i=0;i<160;i++){
        const phase=T*i/160+angle
        const len=(i%10===0?1:i%2===0?.45:.24)*ringWidth
        shape([loc(mid,phase,r+20),loc(mid,phase,r+20+len)],i%10===0?W:L,i%10===0?2:1.25,.7)
      }
      const la=angle-1.1
      star(loc(mid,la+PI,r+ringWidth+18),29,true,e(990,1000))
     })
     if(f>1041)require('./orbit.cjs')(g,{x:X,y:Y,r,sea:1400},f)
   })
 }
}
