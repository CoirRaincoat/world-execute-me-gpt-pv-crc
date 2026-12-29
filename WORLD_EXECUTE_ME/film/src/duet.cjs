'use strict'
// Before the turn the camera remains perpendicular to the spindle.
module.exports=function duet(g,z){
 const {t,b,u,low,voice,air,hit,i}=z
 const {c,ink,gold,red,P,T,S,C,clamp,lerp,ramp,ease,save,end,move,ring,disk,box,seg,label,
      linear,glow,teeth,dial,glass,pen,lightLine,trace,point}=g
 function star(x,y,col,k,sz=1){
   save(k);move(x,y,0,sz)
   glow(0,0,68,col,.52);disk(0,0,3.1,col)
   for(let j=0;j<4;j++){
     c.rotate(P/2)
     seg(1,0,(j%2?13:24)+9*air,0,linear(0,0,31,0,col,col+'00'),.84)
   }end()
 }
 function scaleTime(k){return .66*clamp(k)+.34*ease(k)}
 function medal(x,y,col,diam,k){
   save(k);move(x,y,t*.03)
   ring(diam+9,'#eae3bd50',.7);ring(diam,col,1.4);ring(diam-5,'#c2bb9f50',1)
   teeth(diam+18,80,11,t*.18,'#bead846f')
   for(let j=0;j<8;j++){c.rotate(P/4);disk(diam,0,1.8,gold)}
   glow(0,0,diam*2,col,.13);end()
 }
 function echoPath(q,pass,rr){
   const a=-P/2-P*q+P*pass
   let r=277+rr
   if(pass<2)r-=(34+rr*.18)*S(q*P)**2*(1+.68*C(q*P*6))
   else r+=(49+rr*.08)*S(q*P)**2*S(q*P*8)
   return [r*C(a),r*S(a),a]
 }
 // A tiny hesitation is recorded in the drive, and appears in the answer too.
 function tempo(q,kind){
   q=clamp(q)
   if(kind<2) q=q<.375?q:q<.5?.375:.375+1.25*(q-.5)
   return scaleTime(q)
 }
 function ask(){
   const F=(b-64)/8
   let n=Math.max(0,Math.floor(F)),p=clamp(F-n),Q=tempo(p,n)
   const [X,Y,A]=echoPath(Q,n,0)
   let h=ramp(.23,.78,F),room=ramp(1.34,1.85,F)
   let zoom=lerp(1.56,1.02,h)+.23*room-.3*ramp(3.1,4,F)
   const a=-.08+.08*ramp(.2,1.6,F)
   save();move(800-X*.86*(1-h)-63*S(F*P),450-Y*.64*(1-h),a,zoom)
   dial(t,F,.91);glass(t,.83)
   for(let k=0;k<=n;k++){
     const col=k%2?red:ink, q=k<n?1:Q
     const fade=1-.93*ramp(k+2,k+2.9,F)
     if(q<=.00001)continue
     for(let j=0;j<=10;j++){
       let count=Math.ceil(160*q)
       c.beginPath()
       for(let l=0;l<=count;l++){
          let [x,y]=echoPath(q*l/count,k,j*(k<2?-4.2:3.5))
          if(l)c.lineTo(x,y);else c.moveTo(x,y)
       }
       if(!j)lightLine(col,3.4,fade)
       else{save(fade*(.42-.035*j)*ramp(0,.2,q));c.strokeStyle=col;c.lineWidth=.93;c.stroke();end()}
     }
     if(k<n&&F-k<1.45){
       const [x,y,a]=echoPath(1,k,0)
       pen(x,y,a,k%2,1-ramp(1,1.3,F-k),.83,ramp(1,1.14,F-k))
     }
   }
   let shade=(p>.375&&p<.5&&n<2)?S((p-.375)*8*P):0
   medal(X,Y,n%2?red:ink,28+shade*26,shade)
   pen(X,Y,A,n%2,n?ramp(0,.055,p):1,.93)
   star(X,Y,n%2?red:ink,.5+.27*low)
   end()
 }
 if(i===2){ask();return}
 const f=(b-24)/8
 if(f<1){
   const m=ramp(.04,1,f)
   // Approach the upper zero stop. The stylus descends from out of frame.
   let scale=1+2.76*m
   save();move(800,450+(scale-1)*277+181*m,0,scale)
   dial(t,(b-24)/16,1);glass(t,.91)
   const lift=129*(1-ramp(.06,.86,f))
   pen(0,-277-lift,-P/2,0,ramp(.1,.32,f),1,1-ramp(.76,.94,f))
   star(0,-277,ink,1-m*.74,.86)
   ring(277,'#fff4c694',.6,-P*.53,-P*.47)
   for(let j=0;j<4;j++){
     let k=(f*2+j/4)%1
     save(m*S(P*k)*.48);c.translate(0,-277);ring(9+k*51,ink,.35);end()
   }
   end();return
 }
 if(f<3){
   let pass=f<2?0:1, p=f-1-pass, q=scaleTime(p)
   const [x,y,a]=point(q,pass,false),col=pass?red:ink
   let lock=1-ramp(.03,.78,p)
   let scale=1+(pass?1.78:1.15)*lock+.07*S(P*p)
   save();move(800-scale*x*lock*.91,450-scale*y*lock*.92,0,scale)
   dial(t,f-1,1);glass(t,.95)
   if(pass)trace(1,false,false,1,4)
   if(pass&&p<.19){
     let k=ramp(0,.19,p)
     pen(-60*k,277+95*k,P*.5+.4*k,false,1-k,.95,k)
   }
   trace(q,pass,false,1,pass?4.8:3.9)
   for(let j=0;j<4;j++){
     let r=245-j*5
     ring(r,'#eadbb448',.8,a,a+q*P)
   }
   for(let l=1;l<9;l++){
     let v=p-l/8
     if(v<=0)continue
     const [xx,yy]=point(scaleTime(l/8),pass,false)
     star(xx,yy,col,(1-ramp(0,.24,v))*.75,.45)
   }
   pen(x,y,a,pass,1,.94);star(x,y,col,hit*.82+.13,.86);end()
   return
 }
 // First completed circle. Two brass linkages open, then the title settles.
 let h=clamp((f-3)/2)
 let theta=ramp(.0,.5,h)*P-.15*S(P*h)
 save();move(800,450,0,1-.165*ramp(0,.63,h))
 dial(t,f-3,.97);glass(t,.8)
 trace(1,0,false,1-.62*ease(h),3.9);trace(1,1,false,1-.62*ease(h),4.9)
 const lift=ramp(0,.18,h)
 pen(0,-277-lift*78,-P/2,true,1-lift,.94,lift)
 for(let side=0;side<2;side++){
   save();c.rotate(P*side);const col=side?red:ink
   for(let j=0;j<12;j++){
     let q=ramp(j*.02,.35+j*.02,h)
     save(q*.65)
     let r=284+j*6
     ring(r,col,1.1,-P/2-theta-j*.049,-P/2-theta-j*.049+q*P*.71)
     end()
   }
   let a=-P/2-theta
   star(277*C(a),277*S(a),col,1,.9+low*.77)
   medal(0,side?202:202,col,17,ramp(.06,.47,h))
   end()
 }
 for(let j=0;j<24;j++){
   let a=T*j/24+theta*.16
   let q=ramp(.02+j*.009,.26+j*.009,h)
   let r=316+28*S(P*q)
   save(q*.79);move(r*C(a),r*S(a),a);seg(-21,0,18,0,gold,.85)
   disk(0,0,3.3,j%2?ink:gold);end()
 }
 end()
 let k=ramp(3.38,3.96,f)*(1-ramp(4.77,5,f))
 save(k);disk(800,450,204,g.radial(800,450,204,'#0a1a1d','#0a1a1df7','#0a1a1d00'))
 label('晚 一 圈 的 你',800,438,44,ink,'center','SimSun,serif')
 label('O N E   T U R N   B E H I N D',800,505,14,gold)
 seg(756,383,844,383,gold,1);end()
}
