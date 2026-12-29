'use strict'
const {painter,rig,between,path,seq,circ,rect,E,S,mix,clamp,W,L,V,B,A,H,K,D,T}=require('./draw.cjs')
const {sin,cos,PI,abs,max,min,hypot,round,floor,exp}=Math
const tr=require('./trace.json'),base=tr.steps[0],gold='#FFA87F'
const serif='Bodoni MT'
const face=tr.tokens.slice(1).join(' ')
const rail=base.candidates.map(x=>x.word)
module.exports=function correction(g,f){
 const {alpha,shape,grad,ball,bg,mark,plate,print,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 // The first mistake opens a return path. Each jump represents one or
 // more real updates on the traced corpus, not a reweighted display curve.
 const sample=6*s(708,753)+3*s(753,783)+s(783,794)+12*s(794,829)+28*s(829,859)
 const i=floor(sample),j=min(i+1,50),m=sample-i,a=tr.steps[i],b=tr.steps[j]
 const guess=a.guess,belief=mix(a.p,b.p,m)
 const color=guess===tr.target?L:gold
 const hit=e(777,794),settle=e(790,819),drift=e(842,881)
 const dark=grad(0,0,1460,910,K,'#33225A','#19122D','#151122')
 const light=grad(0,130,1200,960,'#F7F4EA','#F4ECF4','#DDD6F7')
 const arc=(p,x,y,z,r,t,a,c,w,k)=>shape(seq(70,u=>p(x+r*cos(t+a*u),y+r*sin(t+a*u),z)),c,w,k)
 const k=e(624,650),unwind=e(684,728)
 function drum(){
   bg(dark)
   const zoom=e(632,679),tip=e(656,691)
   const view=rig(771+1089*(1-k)+67*zoom-1040*unwind,445+70*(1-zoom)-23*unwind,.85+.19*zoom-.44*unwind,.69-.68*zoom-.48*unwind,.09-.2*zoom-.27*unwind,-.18+.235*zoom+.3*unwind,1640)
   const dest=[245,0,40]
   glow(view(...dest),767,V,.48)
   // Softmax is a cylindrical type case. Its curved surface selects the
   // largest output. Use the model's rank and the probability of each word.
   const angle=-1.75*(1-e(624,654))
   const R=393
   for(let j=0;j<18;j++){
     const index=(j+12)%18,word=rail[index],rad=(j-6)*T/18+angle
     if(abs(rad)>PI*.54)continue
     const isMatch=word===tr.target
     const get=(x,y,z)=>view(x,Math.sin(rad)*(R+z)+y*cos(rad),cos(rad)*(R+z)-R-y*sin(rad))
     const active=word===base.guess
     const hot=active?W:isMatch?'#9583D9':'#403261'
     const p=base.candidates[index].p
     plate(get,rect(-80,-61,697,122,16),0,21,hot,D,active?W:L,1.3)
     print(get,165,1,1,word,active?92:75,active?D:W,.97,serif,'italic 600')
     print(get,484,-4,2,(p*100).toFixed(1)+'%',39,active?B:L)
     shape([get(385,34,2),get(385+207*p/base.candidates[0].p,34,2)],active?A:W,6.1,.91)
   }
   const axle=652
   for(let j=0;j<2;j++){
     const x=j?axle:-113
     for(let h=0;h<71;h++){
       let q=(h-35)*T/144+angle%(.12)
       const p=view(x,sin(q)*R,cos(q)*R-R)
       shape([p,view(x+(j?1:-1)*(h%4?11:24),sin(q)*R,cos(q)*R-R)],L,1.5,.74)
     }
   }
   plate(view,rect(-735,-66,589,132,18),-21,28,K,D,L)
   print(view,-440,0,-18,face,86,W,1,serif,'italic 600')
   print(view,-434,-153,-18,'argmax(p)',34,L,e(629,648))
   const at=view(-119,0,20)
   star(at,23+15*e(647,655)*(1-e(655,675)))
   // Lower the held-out true label onto the prediction.
   const ly=470*(1-tip)+202
   if(tip>.001)alpha(tip,()=>{
     plate(view,rect(-724,ly-63,515,126,17),63,24,'#A083F9','#432578',W)
     print(view,-594,ly,66,'target',32,K)
     print(view,-366,ly+1,66,tr.target,83,W,1,serif,'italic 600')
     shape([view(-209,ly,66),view(-113,ly,66),view(-113,63,66)],gold,3)
     print(view,-445,ly+117,60,'loss = '+base.loss.toFixed(3),37,H)
   })
   if(f>680){
     const reverse=e(679,702)
     let p=path(view(-115,0,30),view(-724,197,66),reverse,42)
     shape(seq(32,t=>path(view(-115,0,30),view(-724,197,66),t*reverse,42)),A,5,.9)
     star(p,47,true)
   }
 }
 function learn(){
   const turn=e(693,737),bend=e(728,791)
   const p=rig(1853-1044*turn-1100*e(765,810),522-68*turn,.97+.116*turn-.22*bend,-1.1+1.04*turn+.67*bend,-.29+.55*bend,-.19+.32*turn,2100)
   bg(light)
   const u=1520*e(697,750)
   // Copper ink propagates from the output back to the value weights.
   for(let j=0;j<19;j++){
    const y=30*(j-9)
    const ps=seq(40,t=>p(1535-3040*t,y+sin(2*PI*t)*219,-275+184*cos(t*T+j*.14)))
    shape(ps,B,j%4===0?1.9:.8,.25)
    shape(ps.slice(0,max(1,round(u/40))),A,j%4===0?3:1.2,.27)
   }
   // The engraved Jacobian-driven weights are visible as moving pins.
   for(const sign of [-1,1]){
     const z=-223,x=sign*768
     arc(p,x,0,z,500,0,T,B,1.0,.33)
     arc(p,x,0,z,541,0,T,B,1.1,.42)
     for(let j=0;j<22;j++){
       let r=470+22*sin(f*.032+j),t=sign*(.86+j*.064)
       shape([p(x+r*cos(t),r*sin(t),z),p(x+498*cos(t),498*sin(t),z)],B,1.5,.58)
     }
   }
   const b0=e(701,727)
   plate(p,rect(-615,-336,694,663,45),-44,38,D,B,K,2)
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      const X=-556+81*x,Y=253-y*72
      const value=mix(a.weights[7-y][x],b.weights[7-y][x],m)
      const delta=a.delta[7-y][x],dv=abs(delta),eon=e(695+(7-x)*3,718+(7-x)*3)
      const h=28+49*min(1,abs(value))+(8+8*cos(x+y+sample))*eon
      const tone=value<0?'#A385EE':'#FF9064'
      plate(p,rect(X-34,Y-32,68,64,7),h,h+45,tone,value<0?'#42288F':'#BF4227',W,1)
      ball(p(X,Y,h+3),6+14*abs(value),W,.9)
      const angle=value*4.8
      const q=p(X,Y,h+4),w=p(X+24*cos(angle),Y+24*sin(angle),h+4)
      shape([q,w],D,2)
      if(eon>0&&dv>.00001){
        const d=delta>0?1:-1
        shape([p(X,Y+22*d,h+1),p(X+34*min(dv/.015,1),Y+22*d,h+1)],D,2.5,.94)
      }
      if(x===7-(floor((f-701)/3)%8)&&f<763)glow(q,59,H,.72)
   }
   print(p,-284,-367,-9,'W_v',38,B)
   print(p,399,-236,0,'loss.backward()',50,D)
   print(p,400,-142,0,'AdamW.step()',41,B,e(714,734))
   print(p,398,146,0,'loss = '+mix(a.loss,b.loss,m).toFixed(3),39,K)
   // Plot the measured target loss. The travelling scribe is exactly on
   // this graph, then becomes the selection cursor on the next figure.
   const pen=(j,v)=>p(143+445*j/14,68-v*79,2)
   const traj=tr.steps.slice(0,i+1).map(s=>pen(s.step,s.loss))
   traj.push(pen(sample,mix(a.loss,b.loss,m)))
   shape([p(143,68,1),p(640,68,1)],B,1,.48)
   shape(traj,A,4.4)
   star(traj.at(-1),25,true)
   print(p,395,265,0,'step  '+String(i).padStart(2,'0'),32,B,.81)
 }
 function answer(){
   const roll=e(760,802),enter=e(780,819),gone=e(839,875)
   const p=rig(800+1230*(1-roll),437-6*enter,.74+.29*enter+.23*gone,-.94*(1-roll)+.04*enter,.16-.16*enter,.155*(1-roll)-.047*enter)
   bg(dark)
   glow(p(316,-16),831,V,.42*(1-gone))
   const speed=i/50
   // Each mark is one measured training state. The two series cross.
   const series=(t,other)=>{
      const key=other?base.guess:tr.target
      const v=tr.steps[t].candidates.find(v=>v.word===key).p
      return p(-648+26*t,311-572*v,-162)
   }
   alpha((1-gone)*(1-.47*enter),()=>{
    for(let k=0;k<2;k++){
     const hi=round(sample),points=tick(hi+1,t=>series(t,k))
     shape(points,k?gold:L,2.3,.92)
     for(let n=0;n<=hi;n++)ball(points[n],n%5?2.7:5.4,k?gold:W)
     const last=points.at(-1)
     const text=k?base.guess:tr.target
     let value=tr.steps[hi].candidates.find(z=>z.word===text).p
     const dy=k?max(last[1]+36,603):min(last[1]-38,270)
     const tag=[min(1430,max(188,last[0])),dy]
     shape([last,tag],k?gold:L,1,.44)
     mark(text+' '+(value*100).toFixed(1)+'%',[tag[0],dy+(k?21:-21)],29,k?gold:L,1)
    }
   })
   for(let i=0;i<2;i++){
     const z=-180+i*50,rad=542+i*70,off=f*.0036*(i?1:-1)
     arc(p,0,0,z,rad,off,T,L,i?.8:1.4,.17*(1-gone))
   }
   const choose=E(786,800,f)
   alpha(1-gone,()=>{
    const glaze=grad(240,330,1300,526,'#271F44','#17122A','#25183D')
    plate(p,rect(-584,-101,1168,202,34),9,17,glaze,D,L,1.35)
    print(p,-188,-7,15,face,118,W,1,serif,'italic 600')
    const old=base.guess,next=tr.target
    print(p,326,-7-143*choose,17,old,135,gold,1-choose,serif,'italic 600')
    print(p,326,107-114*choose,17,next,144,'#D1BBFF',choose,serif,'italic 600')
    shape([p(141,73,17),p(510,73,17)],L,2,.78)
    if(f>=778&&f<850){
       const q=e(777,820)
       print(p,0,186,1,'loss = '+mix(a.loss,b.loss,m).toFixed(3),33,H,e(780,795)*(1-e(799,809)))
    }
   })
   const core=p(140+360*settle,73,28)
   const x=mix(core[0],800,gone),y=mix(core[1],450,gone)
   if(gone>0&&gone<1){
      const a=exp(-6*gone)
      shape(seq(31,t=>[mix(x,core[0],t),mix(y,core[1],t)+16*sin(PI*t)]),H,3.1,a)
   }
   star([x,y],18+24*settle,true)
   if(f>=864)alpha(e(864,882),()=>{bg('#13121E');star([800,450],42,true)})
 }
 // Traversing the edge of each piece gives a brief occlusion instead
 // of superimposing two full sets of letters.
 function reveal(t,fn){
    if(t<.0001)return
    if(t>=.99999){fn();return}
    let x=mix(1740,-140,t)
    g.save();g.beginPath();g.moveTo(x+109,-5);g.lineTo(1700,-5);g.lineTo(1700,909);g.lineTo(x-109,909);g.closePath();g.clip()
    fn()
    shape([[x+109,0],[x-109,900]],L,7,.91);shape([[x+120,0],[x-98,900]],V,3,.74)
    g.restore()
 }
 if(f<723)reveal(e(625,644),drum)
 if(f>=692&&f<800)reveal(e(692,722),learn)
 if(f>=762)reveal(e(762,800),answer)
}
function tick(n,fn){return Array.from({length:n},(_,i)=>fn(i))}
