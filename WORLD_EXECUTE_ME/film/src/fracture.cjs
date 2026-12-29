'use strict'
// A pressure test. The clutch releases on the piano pickup. The stylus records
// one excursion, including its time spent stuck between the second and third spikes.
module.exports=function fracture(g,z){
 const {t,b,low,air,hit,attack}=z
 const {c,gold,ink,red,P,T,C,S,ramp,ease,clamp,lerp,dial,pen,glass,teeth,ring,save,end,move,
   glow,slot,disk,linear,seg,box,shape,lightLine,sample,point,trace}=g
 const f=b-272
 function gear(r,a,sgn,n){
   save();c.rotate(a)
   let met=linear(-r,-r,r,r,'#201a11','#b38e57','#ead399','#6b563a','#15191a','#be9352','#63523c')
   ring(r,met,r*.084);ring(r*.94,'#fbf3ba99',1.3)
   for(let l=0;l<n;l++){
     save();c.rotate(T*l/n);box(-.015*r,r*.99,r*.03,r*.064,met)
     if(l%8===0){seg(0,r*.94,0,r*.25,met,r*.035);disk(0,r*.91,r*.015,ink)}
     end()
   }
   ring(r*.73,met,1.3);teeth(r*.78,120,r*.08,0,'#f7d2a787')
   ring(r*.28,met,r*.06);ring(r*.22,gold,1.5)
   for(let q=0;q<4;q++)slot(r*.28,q*P/2,4.5)
   glow(0,0,r*.22,sgn?red:ink,.32);disk(0,0,6,sgn?red:ink)
   end()
 }
 if(f<16){
   const k=clamp(f/16),d=ramp(2,12,f),lift=ramp(11.7,14,f)
   const X=lerp(300,800,d),Y=lerp(526,450,d)
   save();move(X,Y,-.25*(1-d),1.51-.45*d)
   for(let j=0;j<2;j++){
     save();move(j?428:-428,0)
     gear(257,(j?-1:1)*(.14*f+.13*S(f*.8)),j,96);end()
   }
   const feed=(f*.16+.09*S(f*.7))
   gear(150,-1.62*feed+.035,false,56)
   for(let s of [-1,1]){
     save();move(0,291*s)
     gear(122,1.98*feed+.013,true,48);end()
   }
   // The recording strip is seen between the two capstans.
   let brass=linear(0,-96,0,96,'#f4d394','#564e3b','#111e20','#091617','#37504c','#f5dc9c')
   save();c.rotate(.088*(1-d))
   for(let s of [-1,1]){
     save();c.translate(0,s*(90*lift+39*lift**3))
     box(-1300,s===1?0:-99,2600,99,'#091418')
     box(-1300,94*s,2600,6,brass)
     seg(-1300,53*s,1300,53*s,'#7ba2986a',1)
     let clr=s<0?ink:red
     for(let j=-38;j<=38;j++){
       let x=j*36-36*((feed*5)%1)
       box(x-11,s*76-5,22,10,'#bb9c694d')
       box(x-9,s*76-3,18,6,'#000708')
       if(j%4===0)seg(x,66*s,x,57*s,gold,1)
     }
     c.beginPath()
     for(let j=-610;j<=620;j++){
       let m=(j*2+feed*360+(s>0?74:0))*.018
       let y=s*(28+15*C(m)*C(m*.26)+6*S(m*2))
       if(j===-610)c.moveTo(j*2,y);else c.lineTo(j*2,y)
     }
     lightLine(clr,1.8,.78*(1-.8*lift))
     glow(0,28*s,70,clr,.52+.27*air)
     end()
   }
   end()
   for(let j=0;j<2;j++){
      const s=j?1:-1
      let x=62*s*(1-d),y=s*(24+143*lift+6*S(f*2.1))
      pen(x,y,s*P/2,j,1,1.26,lift)
   }
   end()
   save(ramp(14.4,16,f));g.atmosphere(t);move(800,450,0,1.01);dial(t,(f-16)/16,1);glass(t,.91);end()
   return
 }
 const pass=f>=32?1:0,p=clamp((f-16)/16-pass)
 const q=sample(clamp(p/.904),true), [x,y,a]=point(q,pass,true)
 const close=ramp(.05,.26,p)*(1-ramp(.62,.93,p))
 const follow=close*(pass?.24:.51)
 const zoom=1.01+(pass?.24:.88)*close+.11*ramp(29,47,f)
 let xx=800-x*zoom*follow+105*ramp(43,47,f),yy=450-y*zoom*follow
 save();move(xx,yy,0,zoom);dial(16.5+t-z.at(319),(f-47)/16+2,1)
 glass(16.5+t-z.at(319),.90)
 if(pass)trace(1,false,true,1,4)
 trace(q,pass,true,1,pass?4.9:4)
 const stalled=q===.54
 for(const m of [.397,.466,.555]){
   let k=ramp(m-.008,m+.002,q)*(1-ramp(m+.023,m+.106,q))
   const [px,py,dir]=point(m,pass,true)
   if(k>0){
     save(k);move(px,py,dir)
     ring(8+(q-m+.008)*477,pass?red:ink,.92)
     for(let j=0;j<18;j++){
       const a=P*.64+1.57*j/17,h=10+(q-m+.02)*(260+190*C(j*13.31))
       seg(h*C(a),h*S(a),(h+4)*C(a),(h+4)*S(a),j%3?gold:ink,.98)
     }
     end()
   }
 }
 pen(x+(stalled?1.14*S(t*85):0),y,a,pass,1-ramp(.876,.935,p),.95,ramp(.888,.935,p))
 glow(x,y,47+35*air,pass?red:ink,(1-ramp(.87,.93,p))*(.2+low*.23))
 end()
}
