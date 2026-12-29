'use strict'
// Guilloché. All tracks are parametrised in world space. The camera can follow
// the intersection, see the entire engraving, then hold still for the empty half.
module.exports=function flower(g,z){
 const {c,ink,red,gold,P,T,C,S,save,end,move,dial,glass,trace,lightLine,ring,
    teeth,disk,glow,clamp,ramp,lerp,pen,shape,seg,box,linear}=g
 const {b,t,i,u,hit,air,low,attack}=z
 const reprise=i===6
 const v=b-(i===3?96:i===4?128:224)
 function jewel(x,y,col,k,sz){
   save(k);move(x,y,.26*t,sz);glow(0,0,64,col,.62)
   for(let j=0;j<4;j++){
     shape([-2,0,0,-15-8*hit,2,0],col);c.rotate(P/2)
   }
   disk(0,0,3.2,'#ffffee');end()
 }
 function crown(rad,alpha,phase){
   save(alpha);c.rotate(phase)
   ring(rad,'#e4d1a094',1.2);ring(rad+6,'#d6af7580',1)
   for(let j=0;j<28;j++){
     c.rotate(T/28)
     seg(rad-7,0,rad+15,0,gold,1)
     shape([rad+18,0,rad+25,-3.7,rad+35,0,rad+25,3.7],j%4?'#ac8e56':ink)
     disk(rad-9,0,2.1,gold)
     c.beginPath();c.moveTo(rad,0)
     c.bezierCurveTo(rad-52,20,rad+13,44,rad*C(T/28),rad*S(T/28))
     c.strokeStyle='#dec58493';c.lineWidth=.93;c.stroke()
   }
   end()
 }
 if(i===3){
   const spread=ramp(0,7,v),k=ramp(9,20,v),quiet=ramp(28.8,31.2,v)
   // Two springs unwind into long ribbons, rise together and turn into a bud.
   let zoom=1.36+.95*S((v+1)*P/19)**2-.42*k
   const rot=-.08+.19*S(v*.28)+k*.12*v
   save();move(800+151*S(v*.19)*(1-k),450+43*C(v*.21)*(1-k),rot,zoom)
   dial(t,v/16,.75);glass(t,.9)
   crown(325,ramp(18,25,v)*.63,-v*.14)
   for(let j=0;j<2;j++){
     let col=j?red:ink
     save();c.rotate(P*j)
     let phase=(v-.6*j)*.53
     for(let n=0;n<23;n++){
        const r=n/22
        let pts=216
        c.beginPath()
        for(let l=0;l<=pts;l++){
           let p=T*l/pts,angle=p+phase*.45
           let x=(262+30*r)*C(p+phase*.2),y=(103+120*r)*S(2*p+.88*phase+r*1.1)
           let m=240+(98-51*r)*C(angle*7+r*2.7+phase*.36)
           x=lerp(x,m*C(angle+r*.32),k);y=lerp(y,m*S(angle+r*.32),k)
           if(l)c.lineTo(x,y);else c.moveTo(x,y)
        }
        save((.65+.35*spread)*(1-.91*quiet)*(n%7===0?.81:.41))
        c.lineWidth=n%7===0?1.58:.78;c.strokeStyle=col;c.stroke();end()
     }
     const p=phase,angle=p+phase*.45,m=240+98*C(angle*7+phase*.36)
     const x=lerp(262*C(p+phase*.2),m*C(angle),k),y=lerp(103*S(2*p+.88*phase),m*S(angle),k)
     jewel(x,y,col,1-quiet,1.2+low*.7)
     for(let j=0;j<7;j++){
       let a=T*j/7,d=(159+49*k)*(1-.81*quiet)
       jewel(d*C(a),d*S(a),col,quiet,.83)
     }end()
   }
   glow(0,0,197,ink,.11+.25*quiet)
   end()
   return
 }
 if(v<32){
   const single=reprise?ramp(15,17,v):0
   const age=reprise?Math.min(v,15):v
   const focus=1-ramp(1,8,v),turn=ramp(7,23,v),dense=ramp(0,21,age)
   const fade=reprise?ramp(24,32,v):0
   let sc=1.02+focus*.98+.34*S(turn*P)+single*.11
   let tx=800+(reprise?-182:282)*focus+84*S(v*.29)-196*single,ty=450-focus*90
   save();move(tx,ty,-.025*age-.17*S(age*.2)+(reprise?.43*focus:0),sc)
   dial(t,v/16,.93-fade*.6);glass(t,.92)
   crown(323,.75*dense*(1-fade),.24*turn+.07*v)
   for(let j=0;j<2;j++){
      const color=j?red:ink
      // The white nib rises in the reprise. Its ghost is left behind on the glass.
      let vv=reprise&&!j?Math.min(15,v):v
      let phase=vv*.092
      let stop=reprise?(j?ramp(23,30,v):ramp(15,20,v)):0
      save();c.rotate(P*j)
      for(let l=0;l<39;l++){
         let r=l/38,fill=clamp((vv+3-13.8*r-.7*j)/9.5)
         if(fill===0)break
         const count=Math.max(3,Math.ceil(fill*462))
         c.beginPath()
         for(let h=0;h<=count;h++){
           let p=fill*T*h/count
           let a=-P/2-p+phase+.77*r+.107*S(8*p-.54*phase)
           let d=219+89*C(7*p+3.3*r+1.72*phase)+26*r
           if(h)c.lineTo(d*C(a),d*S(a));else c.moveTo(d*C(a),d*S(a))
         }
         save((l%7===0?.87:.46)*(1-.98*stop))
         c.lineWidth=l%7===0?1.65:.81;c.strokeStyle=color;c.stroke();end()
      }
      for(let l=0;l<12;l++){
         save((.65+.1*air)*(1-stop))
         c.rotate(l*.05+.13*vv)
         c.strokeStyle=color;c.lineWidth=.97;c.beginPath()
         c.ellipse(0,0,126,37,P*l/12,0,T);c.stroke();end()
      }
      let p=T*(vv+2-.7*j)/10
      const a=-P/2-p+phase+.107*S(8*p-.54*phase)
      let d=219+89*C(7*p+1.72*phase)
      const up=reprise?(j?ramp(24,31,v):ramp(15,20,v)):0
      d+=up*135
      pen(d*C(a),d*S(a),a,j,1-.89*up,.91,up)
      jewel(d*C(a),d*S(a),color,1-up,1+hit*.9)
      end()
   }
   if(reprise){
     save(ramp(16,24,v)*(1-ramp(28,32,v)))
     // One side of the machine is empty. The other finishes the old movement.
     for(let l=0;l<14;l++)ring(225+l*3,'#fa614c9f',.85,-1.5+l*.04,1.45-l*.04)
     end()
   }
   glow(0,0,249,ink,.12+.11*low)
   end()
   if(!reprise&&v>30.25){
     // Light escapes through the instrument onto a sheet of paper.
     let h=ramp(30.25,32,v)
     save(h);box(0,0,1600,900,g.radial(800,450,1000,'#fff9dc','#f4debc','#e0bf91'));end()
   }
   return
 }
 // The same little retreat travels from the left pen to the right one, a turn late.
 const q=clamp((v-32)/16),walk=q*2
 save();move(800,450,.025*S(q*P),1.14+q*.40)
 dial(t,v/8,.69);glass(t,.92)
 for(let j=0;j<2;j++){
   const age=clamp(walk-j),col=j?red:ink
   let m=ramp(.04,.35,age)-.69*ramp(.49,.67,age)+.22*ramp(.77,.90,age)
   save();c.rotate(j*P)
   ring(242,'#94c6bc39',1,-.94,.94)
   const ang=-.45+.86*m
   ring(242,col,3.5,-.45,ang)
   for(let l=0;l<11;l++){
     const a=-.45+.086*l
     let lit=m>=l/10
     disk(219*C(a),219*S(a),lit?2.1:1.2,lit?gold:'#66807b')
   }
   pen(242*C(ang),242*S(ang),ang,j,1,.93,age===1?.85:0)
   jewel(242*C(ang),242*S(ang),col,age===1?0:.7,1.2)
   end()
 }
 end()
}
