'use strict'
// One rejected write propagates through the same address planes as the slit.
// The pulse leaves the centre, crosses the walls, and the next read clears it.
const {S,E,gate,fade,glow,grad,line,text}=require('../Refract/paint.cjs')
const {abs,sin,exp,min,max}=Math
const pulse=t=>exp(-t*t)
module.exports=function faultfield(g,f,{half,pass,index,az}){
 if(f<=793||f>=929)return
 const wake=gate(793,837,890,929,f)
 const strike=pulse((f-827)/5.7)+.58*pulse((f-853)/8.2)
 const y0=215-az
 g.save()
 const alpha=g.globalAlpha
 // Light first leaks from the faulty operand, then reaches the outer rails.
 const span=min(half,1270)
 const spread=45+1230*E(802,864,f)
 const flare=g.createRadialGradient(22,y0,0,22,y0,spread*1.28)
 flare.addColorStop(0,'#180b1f');flare.addColorStop(.28,'#3b1025')
 flare.addColorStop(.57,'#911a30');flare.addColorStop(.78,'#591128');flare.addColorStop(1,'#3e0f2600')
 g.globalAlpha=alpha*wake*.84
 g.fillStyle=grad(g,-span,0,span,0,'#6c1628','#240c22','#130d1d','#2e0e26','#771729')
 g.fillRect(-span,-1200,span*2,2400)
 g.globalAlpha=alpha*wake*(.42+.25*strike)
 g.fillStyle=flare;g.fillRect(-span,-1200,span*2,2400)
 g.globalAlpha=alpha
 glow(g,22,y0,150+275*wake,85+54*wake,'#ff4c21',.40*strike)
 // The nested brackets use the depth, bank and off-axis projection of the bit rails.
 // Their arms leave an open channel around the I and the diagnostic.
 for(let n=22;n>=0;n--){
   const depth=n*.132+1.5-index
   if(depth<.28)continue
   const k=1/depth,par=(.4-k)*pass
   const x=153*par,y=-58*par,b=-.07*sin(n*.7+f*.012)-.023*par
   if(510*k-abs(x)>span+96)continue
   const front=E(811,863,f)*25
   const delay=(22-n)*1.16
   const fired=S(810+delay,824+delay,f)*(1-S(887+delay*.68,909+delay*.68,f))
   if(fired<.003)continue
   const edge=pulse((22-n-front)/2.9)
   const lit=S(.32,.79,depth)*(1-S(2.31,3.76,depth))*fired*wake
   const strong=n%4===0
   const intensity=lit*(strong?.82:.32)*(1+.27*strike)
   if(intensity<.002)continue
   const c=550,H=342
   g.save();g.translate(x,y);g.rotate(b);g.scale(k,k)
   const tint=strong?'#ff8665':'#ff5046'
   for(const side of [-1,1]){
     const X=c*side
     g.globalAlpha=alpha*min(.97,intensity+.26*lit*edge)
     g.fillStyle=grad(g,X,0,X+side*75,0,'#e2343468','#86133352','#7f172700')
     g.fillRect(X,-970,side*75,1940)
     line(g,[X,-970],[X,970],tint,1.35)
     if(strong){
       line(g,[X-side*8,-H],[X-side*8,H],tint,1.2)
       for(const sign of [-1,1]){
         const Y=sign*H
         line(g,[X,Y],[X-side*108,Y],tint,3)
         line(g,[X,Y+sign*7],[X-side*56,Y+sign*7],tint,1.2)
         text(g,sign>0?'++':'--',X-side*137,Y,22,'#ffae85')
       }
     }
     // Replace alternating memory cells with a flagged read. The two walls
     // sweep out in opposite directions from the failed address.
     const scan=(f-810-delay)*.31+1.3
     for(let j=-21;j<=21;j++){
       if(abs(j*46*k)>1080)continue
       const dist=abs(j-2)
       const peak=pulse((dist-scan)/1.5)
       const flagged=(j+n*2+22)%6===0
       const col=peak>.55?'#ffe1b0':flagged?'#ffad82':tint
       const py=j*46
       g.globalAlpha=alpha*min(.99,intensity*(flagged?1:.67)+lit*(.68*peak+.28*edge))
       if(j%2===0||strong){
         text(g,flagged?'!':dist<scan?((j+n)%2?'x':'0'):'1',X+side*22,py,flagged?29:21,col)
       }
       if(strong&&flagged){
         text(g,side<0?'>>':'<<',X+side*65,py,19,col)
         line(g,[X-side*4,py],[X-side*27,py],tint,2)
       }
     }
   }
   g.restore()
 }
 // Dark breathing room behind the readout without placing it in a box.
 g.globalAlpha=alpha*wake
 glow(g,0,-az+87,341,525,'#160c1f',.91)
 glow(g,0,y0,396,127,'#1b0c1b',.95)
 g.restore()
}
