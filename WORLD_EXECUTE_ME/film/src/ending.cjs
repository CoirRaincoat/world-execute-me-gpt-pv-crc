'use strict'
const sky=require('./sky.cjs'),city=require('./city.cjs')
// The last rotation revisits the places stored in the glass. No new recording
// enters the return head once the writer lifts and travels across the centre.
module.exports=function ending(g,z){
 const {c,ink,red,gold,steel,clamp,lerp,step,ease,save,end,move,glow,P,T,C,S,box,seg,disk,ring,
    ramp,dial,glass,pen,teeth,slot,shape,linear,radial,trace,sample,point,label,create}=g
 const {i,t,u,b,hit,voice,low,air}=z
 if(i===10){
   const f=b-384
   let fade=ramp(0,3,f),rise=ramp(0,9,f),fadeOut=ramp(24,32,f)
   let r=192+106*rise+33*S(f*.4)*rise*(1-fadeOut)-22*fadeOut
   let roll=.23*S(f*.304)
   save();move(800,450,roll)
   save(fade*(1-.32*fadeOut))
   let z1=1+.45*S(P*u)**4
   c.scale(z1,z1)
   dial(t,f/32,.9);glass(t,.82)
   end()
   // Brass aperture, with its blades centred on the pitch circle.
   save(fade*(1-fadeOut));c.rotate(f*.12)
   for(let l=0;l<24;l++){
     save();c.rotate(l*T/24)
     let d=r+82+84*(1-rise)+15*S(f*.28)
     c.beginPath();c.moveTo(r+2,0)
     c.bezierCurveTo(r+56,-67,d-39,-87,d+65,-67)
     c.lineTo(d+45,29);c.quadraticCurveTo(d+12,6,r+3,r*.28);c.closePath()
     c.fillStyle=linear(r,-27,d+57,-62,'#876949','#314240','#101e23','#223433','#0b1618')
     c.fill();c.strokeStyle='#cfb479ae';c.lineWidth=1.1;c.stroke()
     seg(r+13,-6,d+31,-54,'#f3dfb499',.9);slot(d+13,-.042,6)
     end()
   }
   ring(r+8,gold,2);ring(r+13,'#e1cb9687',1);teeth(r+46,240,24,f*.046)
   end()
   end()
   let alpha=ramp(0,1.7,f)*(1-ramp(22.6,25.5,f))
   if(alpha>0){
     save(alpha);move(800,450,roll*.25)
     c.beginPath();c.arc(0,0,r-2,0,T);c.clip()
     const scale=(r+2)/444
     c.scale(scale,scale);c.translate(-800,-450)
     if(f<8){
       sky(c,3.2+f*.63,create)
     }else if(f<16){
       city(c,5.4+(f-8)*.526,create)
     }else{
       city(c,19.42+(f-16)*.565,create)
     }
     end()
   }
   save();move(800,450)
   ring(r,ink,1.66);ring(r-4,'#ead9a383',.84)
   for(let l=0;l<2;l++){
     const col=l?red:ink
     let a=-P/2+P*l+(.119*f*f*.37+f*.53)*(1-.4*fadeOut)
     a=lerp(a,4*T-P/2+l*P,ramp(23,31.5,f))
     save(fade*(1-ramp(29,32,f)))
     for(let h=0;h<8;h++)ring(r+9+h*4.8,col,h===0?3:1,a-.81+.081*h,a)
     glow(r*C(a),r*S(a),92,col,.58+air*.27)
     disk(r*C(a),r*S(a),4.8,col)
     end()
   }
   glow(0,0,r,ink,.078*low)
   end()
   return
 }
 const f=b-416
 const phase=f/15
 const q=clamp(phase),v=clamp(phase-1)
 // Equal drive for the two engraved arcs, including their slowdown at twelve.
 const advance=s=>.33*s+.67*ease(s)
 const Q=advance(q),R=advance(v)
 const cross=ramp(15.5,24.25,f),lift=ramp(15.01,15.74,f)
 const bend=ramp(206.42,207.25,t),gap=27*bend
 let follow=ramp(17,22,f)*(1-ramp(23,27,f))
 const k=1+.53*follow+.28*ramp(27,30,f)-.39*ramp(206.48,207.42,t)
 let ycam=450+44*follow+155*ramp(26,30,f)*(1-ramp(206.48,207.42,t))
 const dim=ramp(207.16,209.87,t)
 save(1-dim);move(800,ycam,0,k);c.scale(1-.062*bend,1)
 dial(t,phase, .72-.36*bend)
 save(1-ramp(0,3,f));ring(276,ink,1.6);end()
 let [x,y,a]=point(Q,false,false),[X,Y,A]=point(R,true,false)
 if(f>15){
   x=-17*S(P*cross)
   y=277-554*cross
   a=-P*1.5+P*cross
 }
 save();c.translate(gap,0);glass(t,.58);end()
 save();c.translate(-gap,0);glass(t,.91)
 trace(Q,0,false,1,4.2)
 pen(x,y,a,false,ramp(-.1,.52,f),.99,lift)
 if(f>15&&f<25){
   // The white nib's reflection separates, but the lift leaves no ink.
   const k=clamp((f-15)/10)
   save(.36*S(k*P));disk(x+13,y+14,6,'#080c0e')
   seg(x+15,y+14,x+15+88*C(a),y+14+88*S(a),'#071011',6)
   end()
 }
 end()
 save();c.translate(gap,0);trace(R,true,false,1,4.8)
 pen(X,Y,A,true,ramp(14.92,15.61,f),.99,ramp(207.15,207.62,t))
 end()
 const touch=ramp(205.78,206.13,t)*(1-ramp(206.3,207.06,t))
 if(touch>0){
   glow(0,-277,148,ink,.42*touch);glow(0,-277,38,ink,touch)
   save(touch*.72)
   const flare=linear(-154,0,154,0,'#f0e3bd00',ink,'#f0e3bd00')
   seg(-154,-277,154,-277,flare,1.5);end()
 }
 if(gap>1){
   save(bend)
   seg(-gap,-277,gap,-277,'#d7ede47d',.84)
   seg(-gap,277,gap,277,'#e2ddaf57',.84)
   glow(-gap,-277,64,ink,.36);glow(gap,-277,64,red,.36)
   end()
 }
 end()
 if(t>207.13){
   const blackout=ramp(207.8,210.31,t)
   save(blackout);box(0,0,1600,900,'#030809');end()
   const amount=ramp(207.13,207.72,t), show=amount*(1-ramp(209.46,210.24,t))
   const txt='world.execute(me)'
   save(show)
   disk(800,450,223,radial(800,450,223,'#08161a','#08161af1','#08161a00'))
   label(txt,789,434,44,ink,'center','Georgia,serif')
   const offset=c.measureText(txt).width*.5
   label('M   I   L   I',800,490,16,gold)
   end()
   const center=ramp(209.66,210.72,t)
   save(amount);label(';',lerp(789+offset+10,800,center),434+16*center,48+23*center,red,'center','Georgia,serif');end()
 }
}
