// LOVE / V11. A reflection which stops keeping time with its source.
// The title is an anamorphosis in space. The six depth planes hold a
// displaced engraving, visible as type only along the new line of sight.
'use strict'
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const art=require('./blossom7.cjs'),solo=require('./solo10.cjs')
const {nova}=require('./nebula10.cjs')
const {sin,cos,sqrt,pow,min,max,abs,floor,hypot,atan2,exp,PI}=Math,T=2*PI
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clamp=x=>max(0,min(1,x)),mix=(x,y,a)=>x+(y-x)*a
const s=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const e=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u**3*(10+u*(6*u-15))}
const hit=(b,t,w=.77)=>s(t-.21,t,b)*(1-s(t,t+w,b))
const rnd=i=>{let k=Math.imul(i+47824,3450619);k=Math.imul(k^(k>>>15),0x7feb352d);return ((k^(k>>>16))>>>0)/4294967296}
const arc=(n,fn,a=0,b=1)=>Array.from({length:n+1},(_,j)=>fn(mix(a,b,j/n),j))
function fade(g,a,fn){
 if(a<.002)return
 g.save();g.globalAlpha*=min(a,1);fn();g.restore()
}
function line(g,p,c,w=0){
 if(p.length<2)return
 g.beginPath()
 for(const [x,y] of p)g.lineTo(x,y)
 if(!w){g.closePath();g.fillStyle=c;g.fill()}
 else {g.lineWidth=w;g.strokeStyle=c;g.stroke()}
}
function dot(g,x,y,r,c){if(r<.05)return;g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()}
function ramp(g,x,y,u,v,...cs){
 const a=g.createLinearGradient(x,y,u,v);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a
}
function glow(g,x,y,w,h,c,a){
 if(a<.001||w<=0||h<=0)return
 const q=g.createRadialGradient(0,0,0,0,0,1)
 q.addColorStop(0,c+'FF');q.addColorStop(.25,c+'81');q.addColorStop(.6,c+'25');q.addColorStop(1,c+'00')
 g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(w,h);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
function fill(g,c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
function gates(g,b,x,y,z,roll,pitch,yaw,F=2080){
 const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 return (X,Y,Z)=>{
    const u=X*ca+Z*sa,t=Z*ca-X*sa,v=Y*cp-t*sp,h=Y*sp+t*cp
    const k=F/max(200,F/z-h)
    return [x+k*(u*cr-v*sr),y+k*(u*sr+v*cr),k]
 }
}
const paths=new Map()
function cloth(g,d,c,border=0){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
 if(border){g.strokeStyle=K;g.lineWidth=border;g.stroke(p)}
 g.fillStyle=c;g.fill(p)
}
// Calf, pointed shoes and tiered trailing silk extend the existing
// shoulder rig. Feet alternate support during the shift of viewpoint.
function body(g,opt,step=0){
 const {time:t,dark,fold}=opt
 const a=dark?'#1D1939':W,d=dark?'#574094':L,v=dark?'#38286B':V
 const lean=mix(.114-.059*s(.89,1.61,opt.phase)-.03*s(2.08,3.4,opt.phase),-.156,s(.08,.87,fold))+.01*sin(1.89*t)
 const drape=-622*sin(lean),gust=sin(t*2.7)*.08
 g.save();g.translate(drape,0)
 for(let i=0;i<2;i++){
   const f=i===1,stance=f?step:0
   g.save();g.translate(-95+52*i,654);g.rotate((f?.061:-.11)+stance*.22)
   cloth(g,'M-45 0L-32 270 Q-32 321 -8 450L-2 503L23 503Q37 408 45 350L44 225L64 0 Z',f?a:d,5)
   g.translate(7,483);g.rotate((f?-.061:.11)-stance*.23)
   cloth(g,'M-20 -16L22 -12Q34 9 25 24L24 75L17 75Q17 29 -16 38L-66 71Q-113 78 -138 65L-78 39Q-41 22 -20 -16Z',f?a:d,5)
   cloth(g,'M-139 65Q-90 70 -73 61L-15 30Q4 24 22 14L24 75L17 75Q17 29 -16 38L-66 71Q-113 78 -138 65Z',v)
   cloth(g,'M-45 0 L-39 -17 L-25 -23 L-31 -9 L15 -14 L28 -21 L27 -8 L-11 12 Z',v,2)
   g.restore()
 }
 g.save();g.translate(5,620);g.transform(1,0,gust+.23*step,1,0,0)
 cloth(g,'M-159 -49C-165 70 -196 256 -305 406Q-285 447 -229 443 L-176 395 Q-110 471 -52 472 L46 562Q80 608 140 567Q215 628 290 584Q342 625 417 569 Q500 582 552 534 C306 535 299 265 176 -35Z',d,5.4)
 cloth(g,'M-144 -47 Q-122 53 -203 338 L-247 405 Q-177 385 -170 361 L-167 388 Q-81 371 -78 311 L-18 300 L-44 -93Z',a)
 cloth(g,'M-92 -36 Q-83 289 -236 422 Q-220 351 -190 325 Q-105 226 -92 -36Z',v)
 cloth(g,'M-118 -42 Q-114 181 -194 332 Q-148 322 -141 297 L-134 330 L-103 313 Q-112 357 -168 395 L-105 340 L-86 365 L-53 345 L-17 -32 Z',d)
 cloth(g,'M-130 -28 Q-105 106 -96 210 Q-57 398 -114 475 Q-64 531 19 499 Q25 549 116 576 Q200 597 240 561 Q302 577 350 554 Q396 579 443 548 Q386 521 359 484 C276 393 247 183 153 -41 Z',a,4)
 cloth(g,'M-114 475 Q-35 395 -96 210 Q-49 286 -48 333 Q20 481 -114 475 M41 0Q85 529 350 554Q168 568 111 387 Q38 255 41 0 M175 52Q228 444 443 548 Q236 532 175 52',d)
 cloth(g,'M41 0Q78 368 212 462 Q199 430 202 418 Q142 358 41 0 M282 254Q335 476 484 520 Q405 544 365 460Z',v)
 for(let j=0;j<7;j++){
   const x=-92+70*j,y=439+84*sin(j*.37)
   g.save();g.translate(x,y);g.rotate(-.47+.12*j)
   cloth(g,'M-15 0 L0 -25 L13 0 L0 27Z',d,2.2)
   cloth(g,'M-5 0 L0 -13 L5 0 L0 14Z',v)
   g.restore()
 }
 g.restore();g.restore()
 g.save()
 // The overskirt has a two-layer scalloped selvage. Clip on the same
 // contour as the trim, retaining the two independent sashes.
 g.translate(drape,0)
 const hem='M-174 547 Q-184 632 -258 721 Q-215 733 -182 693 Q-137 788 -56 704 Q-7 822 85 721 Q191 793 260 697 Q311 734 357 708 Q263 634 151 525'
 const mask=new Path2D(hem+' L310 484 L680 680 L1400 1024 L1400 -1800 L-1400 -1800 L-1400 397 Z')
 g.clip(mask);g.translate(-drape,0)
 solo(g,opt);g.restore()
 g.save();g.translate(drape,0)
 cloth(g,'M-174 534 Q-184 632 -258 721 Q-215 733 -182 693 Q-137 788 -56 704 Q-7 822 85 721 Q191 793 260 697 Q311 734 357 708 Q263 634 139 511 Q156 566 209 601 Q153 578 136 561 L169 608 Q17 566 -25 492 Q-53 598 -121 654 Z',a,4.6)
 cloth(g,'M-179 610 Q-189 681 -258 721 Q-200 730 -175 675 Q-161 693 -139 707 Q-134 619 -77 561 Q-126 641 -174 655 Z M-7 540 Q-38 709 -133 743 Q-100 752 -56 704 Q-45 741 7 753 Q-46 707 -7 540 M53 600 Q142 739 260 697 Q191 793 85 721 Q73 738 44 759 Q97 696 53 600 M140 573 Q300 714 357 708 Q301 727 254 672Z',d)
 cloth(g,'M-184 631 Q-213 693 -258 721 Q-212 708 -184 683 Z M-56 704 Q-50 751 11 757 Q-48 733 -30 663Z M93 698 Q143 762 232 725 Q185 743 93 698',v)
 g.restore()
}
function stars(g,b,bright){
 for(let j=0;j<113;j++){
    const x=1700*rnd(j)-50+41*sin(b*.26+j),y=886*rnd(j+152)
    const l=.56+.44*cos(j+b*1.18),r=.61+l*1.39
    const ink=bright?'#402962A0':'#FCFBFFBC'
    dot(g,x,y,r,ink)
    if(!(j%15)){line(g,[[x-4*r,y],[x+4*r,y]],ink,1.3);line(g,[[x,y-6*r],[x,y+6*r]],ink,1.5)}
 }
}
const layer=createCanvas(1600,900),lc=layer.getContext('2d')
function portrait(g,x,y,z,roll,opt,step){
 if(g.globalAlpha<.997&&g!==lc){
   lc.clearRect(0,0,1600,900);lc.lineJoin=lc.lineCap='round'
   portrait(lc,x,y,z,roll,opt,step)
   g.drawImage(layer,0,0,1600,900);return
 }
 g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z)
 if(z<1.27) body(g,opt,step)
 else solo(g,opt)
 g.restore()
}
function sky(g,b,light,h){
 fill(g,ramp(g,0,0,0,900,...(light?['#FFFBEE','#E8DDFE','#A07AF9']:['#110E22','#34236F','#8664F1','#1A112C'])))
 stars(g,b,light)
 glow(g,460+195*sin(.37*b),h-30,920,543,light?'#FFFFFF':'#A986FF',.77)
 for(let j=0;j<16;j++){
   const y=h-35-7.3*j
   const r=arc(82,u=>[u*1640-10,y+29*sin(6*u-.37*b+j*.03)+12*cos(u*18+j*.1+b*.28)])
   line(g,r,light?'#6D51BD45':'#EFE8FF60',j?1.16:2.41)
 }
 fillFloor(g,b,light,h)
}
function fillFloor(g,b,light,h){
 const grad=ramp(g,0,h,0,920,...(light?['#D4C4F8','#F5F3FE','#FFFEEE']:['#6144C5','#2B2155','#17132B']))
 g.fillStyle=grad;g.fillRect(0,h,1600,950-h)
 line(g,[[0,h],[1600,h]],light?V:W,2.4)
 for(let j=0;j<56;j++){
    const y=h+(914-h)*((j+1)/56)**2
    const x=1980*rnd(j+1543)-290+130*sin(j+b*.47)
    line(g,[[x,y],[x+52+300*rnd(j+50),y]],light?'#8A65D956':'#DED4FF56',1.4)
 }
}
function iris(g,b,C,scale,tilt,theta,warm,side,part){
 const P=gates(g,b,C[0],C[1],scale,tilt,theta,.21*cos(b*.6))
 const ink=warm?'#4A2687':W,lav=warm?'#4B328D8F':'#D8C9FF9B'
 const u=b*.28+.37*s(3,6,b)+.36*s(7,10,b)
 const def=(a,r,q=0)=>P(r*cos(a),q,r*sin(a))
 for(let j=0;j<5;j++){
   const r=365+j*15+13*sin(.89*b+j)
   const q=(j-2)*17
   const p=arc(75,t=>def(t,r,q),side*PI,(side+1)*PI)
   line(g,p,j===2?ink:lav,j===2?3.1:1.42)
 }
 for(let j=0;j<96;j++){
   const a=(j*T/96+u)%T
   if((a>PI?1:0)!==side)continue
   const H=26*sin(7*a+2*u)*part
   const p=def(a,391,H)
   const q=def(a,j%8?j%4?403:418:482,H)
   line(g,[p,q],j%4?lav:ink,(j%8?1.4:3.2)*p[2])
   if(!(j%8)){
     line(g,[def(a,363,H),def(a+.25,363,H)],V,3)
     dot(g,q[0],q[1],4*q[2],ink)
   }
 }
}
function water(g,b){
 const light=b>=16,t=light?min(16,b-16):b
 const depart=e(0,4,b),leave=e(27.2,31.92,b)
 
 const advance=e(5.7,8.34,t),stop=e(8.95,11.55,t),rush=e(12.42,16,t)
 const step=light?e(1.5,6,t):0
 const opt={time:b*.43,phase:2.77-.98*s(2.5,6,b)+.93*s(10,14,b)-.94*step+.51*leave,fold:.97-.39*s(1,6,b)-.32*step+.39*leave,returning:true,attempt:2,heart:1-s(4,5,b)+s(20.1,24.2,b),dark:light}
 const {pin:[px,py,pr],tilt}=solo.anchor(opt)
 const stages=.555+.59*advance-.66*stop+1.16*rush
 const z=light?.49+.25*s(.3,3,t)-.294*step+1.39*advance-.92*stop-.40*rush:(326/pr)*pow(stages*pr/326,depart)
 const roll=mix(-tilt,-.048+.08*sin(.57*b)+.21*advance-.29*stop+.06*rush,depart)
 const sx=light?1162-375*step+429*advance-238*stop-242*rush:1073-76*advance+139*stop-71*rush
 const sy=light?227+62*sin(PI*step)-20*step+244*advance-103*stop-143*rush:209+176*advance-190*stop+318*rush
 const x=mix(800-z*(px*cos(roll)-py*sin(roll)),sx,depart)
 const y=mix(450-z*(px*sin(roll)+py*cos(roll)),sy,depart)
 const h=light?723-212*step+99*advance-123*stop:742-287*advance+220*stop-254*rush
 const eyeX=light?470+268*step-205*advance+79*stop:423+92*advance+304*stop-212*rush
 const eyeY=light?391-72*step+76*advance:349+71*sin(b*.65)
 const rot=-.22+.41*advance-.58*stop+.74*rush
 const pitch=.28+.27*sin(b*.61)+.71*stop-.82*rush
 const k=.82+.27*advance+.67*rush
 const orb=[eyeX,eyeY]
 const cool=[eyeX+187*cos(b*.92),eyeY+135*sin(b*.92)]
 const ga=clamp((b-4)/11.93)
 const away=light?e(1.17,7.66,t):e(4.03,8.4,t)
 const theta=T*ga*1.77
 const hotPos=light?[mix(561+97*cos(t*1.57),x,away),mix(389+140*sin(t*1.57),y,away)]:[mix(x,eyeX+235*cos(theta),away),mix(y+61*sin(PI*away),eyeY+235*sin(theta)*.73,away)]
 const returnHome=light?s(8.65,11.82,t):e(12,15.86,t)
 const bluePos=light?[mix(...[eyeX+307*cos(.81*t),x-17,returnHome]),mix(eyeY+97*sin(t*.81)+127*sin(PI*returnHome),y-4,returnHome)]:[mix(cool[0],hotPos[0],returnHome),mix(cool[1],hotPos[1],returnHome)]
 sky(g,b,light,h)
 const ink=light?'#342274':W
 const wide=225+53*advance+95*rush
 if(!light){
   glow(g,eyeX,eyeY,wide*2.2,wide*2.2,L,.67)
   dot(g,eyeX,eyeY,wide,W)
   dot(g,eyeX+48-46*stop,eyeY-27,wide-3,ramp(g,0,eyeY-wide,0,eyeY+wide,'#251D4D','#805BE4'))
 } else {
   glow(g,eyeX,eyeY,wide*1.7,wide*1.7,W,.95)
   dot(g,eyeX,eyeY,wide+6,'#342265');dot(g,eyeX,eyeY,wide+3,W)
   dot(g,eyeX,eyeY,wide,ramp(g,0,eyeY-wide,0,eyeY+wide,'#281C58','#7953EB','#FFB1AD'))
   for(let j=0;j<48;j++){
     const a=j*T/48+b*.23,dist=(j%3?31:70)+24*cos(5*a+b)
     line(g,[[eyeX+cos(a)*(wide+10),eyeY+sin(a)*(wide+10)],[eyeX+cos(a)*(wide+dist+12),eyeY+sin(a)*(wide+dist+12)]],V,j%3?1.37:2.28)
   }
 }
 iris(g,b,orb,k,rot,pitch,light,1,advance)
 // The earlier curve comes back as the sheet that supports her weight.
 const feetY=y+1125*z
 const shX=x-100*z-1060*z*sin(roll)
 if(feetY<950){
   glow(g,shX,feetY,356*z,32*z,light?'#5C31DB':'#C7ADFF',.83)
   for(let j=0;j<7;j++){
     const r=(177+j*64+54*cos(.86*b+j*.14))*z
     line(g,arc(78,a=>[shX+cos(a)*r,feetY+sin(a)*(.157*r)+6*cos(4*a+b)],0,T),light?'#55358C6C':'#F9EFFF7C',1.4)
   }
 }
 portrait(g,x,y,z,roll,opt,.44*step+.38*sin(PI*step))
 fade(g,.71,()=>iris(g,b,orb,k,rot,pitch,light,0,advance))
 const [a,b0]=hotPos,[c,d]=bluePos
 const spark=e(.18,3.65,b)
 const hx=mix(x+z*(px*cos(roll)-py*sin(roll)),a,spark)
 const hy=mix(y+z*(px*sin(roll)+py*cos(roll)),b0,spark)
 for(let j=-3;j<=3;j++){
   const shape=u=>{
     const f=sin(PI*u),q=sin(PI*2*u+.53*b)
     const w=light?-161:109
     return [mix(hx,c,u)+f*(48*q+j*7),mix(hy,d,u)+f*(w*cos(3*u+b*.67)+j*13*sin(4*u+b*.37))]
   }
   const path=arc(76,shape)
   line(g,path,j?(light?'#6D48CD93':'#D2CBFF9E'):ramp(g,hx,hy,c,d,R,ink,V),j?1.37:3.05)
   if(!j)for(let n=0;n<14;n++)dot(g,...shape((n/14+b*.23)%1),n%2?2.1:4.31,ink)
 }
 nova(g,c,d,28+4*hit(t,7),false)
 nova(g,hx,hy,24+6*hit(t,11),true)
 // A sliding sector of the pool reflects her last pose one beat after
 // she has moved. The tilted glass drains as the two lights converge.
 if(b>9&&b<22){
   const f=s(9.55,11.95,b)*(1-s(19.53,22,b))
   fade(g,f,()=>{
      const p0=[0,617+63*sin(.71*b)],p1=[1600,315+87*cos(b*.72)]
      line(g,[p0,p1,[1600,900],[0,900]],ramp(g,0,411,0,900,...(light?['#A492F8','#EAE2FF']:['#6245AB','#1A1431'])))
      line(g,[p0,p1],W,3.2)
      g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.lineTo(1600,900);g.lineTo(0,900);g.clip()
      for(let j=0;j<17;j++){
         const path=arc(74,v=>[1620*v,563+j*23+54*sin(v*9-b*.68+j*.11)+35*cos(3*v+b*.57)])
         line(g,path,light?'#6A4BC059':'#BEABFF4B',1.33)
      }
      g.translate(800,(p0[1]+p1[1])*.5);g.rotate(2*atan2(p1[1]-p0[1],1600));g.scale(1,-1)
      g.translate(-800,-(p0[1]+p1[1])*.5)
      const ref={...opt,phase:1.38,fold:.89,dark:!light,heart:1}
      fade(g,.99,()=>portrait(g,x-24,y,z,roll,ref,0))
   })
 }
 const fadein=1-s(.14,.81,depart)
 if(fadein>.001){
   fade(g,fadein,()=>fill(g,K))
   g.save();g.translate(x+z*(px*cos(roll)-py*sin(roll)),y+z*(px*sin(roll)+py*cos(roll)))
   g.rotate(tilt+roll);art.paint(g,0,0,z*pr);g.restore()
   nova(g,hx,hy,20,true)
 }
 const burst=s(15.39,15.99,b)*(1-s(16,16.79,b))
 if(burst>0)fade(g,burst,()=>fill(g,W))
}
// Painted negatives are cached once, one for each retained observation.
const memories=[]
function memory(j,beat){
 if(memories[j])return memories[j]
 const b=createCanvas(720,405),g=b.getContext('2d')
 g.scale(.45,.45);g.lineCap=g.lineJoin='round'
 const draw=j<3?require('./dimension10.cjs'):j<6?require('./sequence-v10.cjs'):require('./loop10.cjs')
 draw(g,[77,312,810,143,485,733,281,864][j])
 require('./nebula10.cjs').clock(10652+Math.round(360*beat/13))
 return memories[j]=b
}
function archive(g,b){
 const place=clamp((b-32)/16)*8-1.02*(1-s(29,32,b))
 const idx=floor(place),r=place-idx
 const cursor=idx+.45*r+.55*s(.45,1,r)
 const fold=e(45,50,b)
 const roll=.29*sin(b*.66)*(1-.71*fold)
 fill(g,ramp(g,0,0,0,900,K,'#37265D','#130F25'))
 stars(g,b,false)
 glow(g,740,450,870,580,V,.47)
 // Head-on flight through plaques which alternate their open sides.
 g.save();g.translate(800,445);g.rotate(roll)
 for(let j=0;j<16;j++){
   const a=j*PI/8+b*.017
   const p=arc(48,u=>{
      const l=48+1280*u,th=a+.28*cos(4*u+.37*b)
      return [l*cos(th),l*sin(th)*.64]
   })
   line(g,p,j%4?'#B49BF96C':'#DAD1FFAC',j%4?1.2:2.5)
 }
 for(let j=11;j>=0;j--){
   const dif=j-cursor
   const size=1/(1.23+.67*dif)
   if(size<=0||size>2.41)continue
   const sign=j%2?-1:1
   const burst=hit(b,32+2*j,.64)
   const x=sign*(212+330*e(.01,1.03,-dif))*size,y=117*cos(1.17*j+1.13*b)*size
   const alpha=s(-1.14,-.23,dif)*(1-s(3,7,dif))
   fade(g,alpha,()=>{
      g.translate(x,y);g.rotate(cos(j)*.22-.21*sin(b*.64))
      g.scale(size,size)
      const shear=sign*.24*s(-.34,.4,dif)
      g.transform(1,shear,0,1,0,0)
      const w=866*(1-.26*s(-.14,.43,dif)),h=487
      g.fillStyle='#2D1A5A';g.fillRect(-w/2+14,-h/2+13,w,h)
      const p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2],[-w/2,-h/2]]
      if(j<8)g.drawImage(memory(j,b),-w/2,-h/2,w,h)
      else line(g,p,'#251940')
      line(g,p,'#A170EF',9);line(g,p,W,2.95)
      for(let i=0;i<4;i++){
        const [u,v]=p[i]
        dot(g,u,v,9,W);dot(g,u,v,5,V)
      }
      for(let i=0;i<46;i++){
        const x=(i/45-.5)*w
        line(g,[[x,h*.5+12],[x,h*.5+12+(i%5===0?16:7)]],i%5?L:W,2)
      }
      const scan=(.5-s(-.58,1.71,dif))*w
      g.fillStyle=ramp(g,scan-141,0,scan+68,0,'#FFFFFF00','#E7DDF344','#FFFFFF00')
      g.fillRect(scan-141,-h/2,209,h)
      glow(g,scan,-h*.5,264,44,W,burst*.97)
      line(g,[[scan,-h/2],[scan,h/2]],W,1.75)
   })
 }
 g.restore()
 const chain=u=>{
   const x=mix(69,1531,u),w=sin(u*PI)
   return [x,450+142*sin(u*T+cursor*PI)*w+87*cos(PI*u)]
 }
 line(g,arc(128,chain),'#FDF0FFB5',2.5)
 const t=.5+.33*cos(PI*cursor)
 nova(g,...chain(t),22,true);nova(g,...chain(1-t),22,false)
}
function pass(g,b){
 // A large reflected strip peels off the surface before the key change.
 const a=e(29.96,32.05,b)
 if(a<=0)return
 if(a>=1){archive(g,b);return}
 g.save()
 const x=2190*a-440
 g.beginPath();g.moveTo(0,0);g.lineTo(x,0);g.lineTo(x+390,900);g.lineTo(0,900);g.clip()
 archive(g,b)
 line(g,[[x,0],[x+390,900]],L,10);g.restore()
}
const linePts=(x,y,u,v,n=34)=>arc(n,t=>[mix(x,u,t),mix(y,v,t)])
const ellipse=(x,y,a,b,start,end,n=64)=>arc(n,t=>[x+a*cos(t),y+b*sin(t)],start,end)
const strokes=[]
function pen(j,w,p){strokes.push({j,w,p})}
// A high-contrast roman face. Every edge is a distinct path in depth.
pen(0,43,linePts(-556,-165,-556,165))
pen(0,6,linePts(-611,-165,-492,-165))
pen(0,9,linePts(-615,165,-378,165))
pen(0,6,arc(40,t=>[-458+80*sin(t*PI*.5),165-95*(1-cos(t*PI*.5))]))
pen(1,42,ellipse(-163,0,146,171,-PI/2,PI/2))
pen(1,42,ellipse(-163,0,146,171,PI/2,PI*1.5))
pen(2,42,linePts(53,-165,184,170))
pen(2,8,linePts(184,170,312,-165))
pen(2,6,linePts(5,-165,123,-165))
pen(2,6,linePts(249,-165,357,-165))
pen(3,42,linePts(426,-165,426,165))
for(let d of [-1,1]){
 pen(3,8,linePts(370,d*165,609,d*165))
 pen(3,6,arc(33,t=>[550+59*sin(t*PI*.5),d*(165-76*(1-cos(t*PI*.5)))]))
}
pen(3,7,linePts(403,-4,553,-4))
pen(3,6,linePts(550,-57,550,49))
const decks=strokes.map(({j,w,p},n)=>{
 const bands=arc(5,i=>i-.5)
 const paths=bands.map(h=>p.map(([x,y],i)=>{
   const a=p[max(i-1,0)],c=p[min(i+1,p.length-1)]
   const k=atan2(c[1]-a[1],c[0]-a[0]),u=i/(p.length-1)
   const width=j===1?w*(.16+.84*abs(sin(PI*u))**1.5):w
   const z=(j-1.5)*152+147*sin(n*2.2+u*T)+186*cos(n*1.18)+76*h
   const x2=x-sin(k)*width*h+(j===2?-18:0),y2=y+cos(k)*width*h
   // Exact compensation for a 2300-unit focal plane at the last cue.
   const f=1-z/2300
   return [x2*f,y2*f,z]
 }))
 return {j,w,paths,n}
})
function sculpture(g,b){
 const pull=e(47.38,52.14,b),yaw=1.418-.378*e(47.6,50,b)+.42*e(50.1,52,b)-1.462*e(52,58.45,b)
 const pitch=.177*(1-pull)+.48*sin(PI*e(49.5,58,b))
 const align=e(52,58.45,b)
 const post=e(58.6,61.94,b)
 const distance=1.1+1.26*(1-pull)-.1*post
 const tx=582+218*align,ty=419+17*(1-align)
 const roll=-.35*(1-align)+.54*sin(PI*pull)
 const P=gates(g,b,tx,ty,distance,roll,pitch,yaw,2300)
 const burst=hit(b,62,1.69)
 const ink=ramp(g,0,0,0,900,'#0E0D1A','#251C46','#110F1B')
 fill(g,ink);glow(g,790,390,960,570,V,.34-.2*align)
 fade(g,1-s(56,64,b),()=>stars(g,b,false))
 // After the cut, each inscribed plane is still moving along the old
 // axis. A last step leaves them locked in their common projection.
 const person=e(45.42,48.65,b)*(1-s(52.87,55.1,b))
 const step=e(48.77,52.36,b)
 const u=1-s(59.01,62,b)
 fade(g,1-s(57,64,b),()=>{
   for(let n=0;n<23;n++){
     const path=arc(70,t=>P(-1300+2600*t,302+26*cos(t*13-.63*b+n*.08),-1312+n*88))
     line(g,path,n%6?'#B09CEC39':'#EBDCFFA9',n%6?1.18:1.56)
   }
 })
 const groups=decks.map(d=>{
   const {paths,n,j}=d
   const scatter=(1-align)*(155+97*sin(n*7+b*.72)),dy=scatter*cos(n*23+b*.5)
   const stroke=paths.map((rail,h)=>rail.map(([x,y,z],i)=>{
     const t=i/(rail.length-1)
     const zShift=scatter*1.79*sin(n*1.32+b*.26)
     const disp=sin(t*T*2+b*2.27+n)*15*(1-align)
     return P(x+scatter*cos(n),y+dy+disp,z+zShift)
   }))
   return {...d,stroke,depth:stroke[2][12][2]}
 }).sort((a,b)=>a.depth-b.depth)
 for(const {stroke:A,w,j,n,depth} of groups){
   const pulse=hit(b,54+j*1.5,.94)
   const solid=clamp(s(54+j*.35,58+j*.4,b)+pulse*.58)
   const edge=1+.76*depth
   const shell=[...A[0],...A[5].slice().reverse()]
   line(g,shell,'#553DA3A9')
   line(g,A[0],L,edge);line(g,A[5],W,edge)
   if(w>15){
      for(let m=1;m<=4;m++)line(g,A[m],m%2?'#DCD4FDDC':'#A488FC',1.05)
      for(let i=0;i<A[0].length;i+=3)line(g,[A[0][i],A[5][i]],'#C0AEFFAF',1.31)
   }
   fade(g,solid*.82,()=>line(g,shell,ramp(g,0,270,0,585,'#FEFAF4','#D9C8FF','#FFF9EF')))
   fade(g,1-solid*.94,()=>{
     const k=clamp((b-48-n*.029)%2/2)
     const pt=A[2][floor(k*(A[2].length-1))]
     dot(g,pt[0],pt[1],2.3*depth,W)
   })
 }
 fade(g,person,()=>{
    const x=1130-246*step+1060*e(52,55.61,b),y=243+18*sin(PI*step)-89*e(52.6,55,b),z=.493+.36*e(52.5,55,b)
    const opt={time:.39*b,phase:2.28-.86*step,fold:.87-.56*step,heart:1,returning:true}
    const roll=.077-.187*sin(PI*step)
    const toe=[x-69*z-132*step-1140*z*sin(roll),y+1174*z]
    for(let j=0;j<4;j++){
       const r=(39+j*115)*s(48.76,51.86+j*.39,b)
       line(g,ellipse(...toe,r,r*.13,0,T),j%2?L:W,1.89)
    }
    glow(g,...toe,348,32,L,.63)
    portrait(g,x,y,z,roll,opt,.79*sin(PI*step)+.265*step)
 })
 const together=s(56.07,61.98,b)
 for(const h of [-1,1]){
   const angle=PI*.5+h*(1-together)*PI*1.88
   const rad=146+188*(1-align)
   const z=h*275
   const f=1-z/2300
   const center=a=>P((-163+rad*cos(a))*f,(rad+25)*sin(a)*f,z)
   const [x,y]=center(angle)
   fade(g,1-s(60,63,b),()=>{
     const track=arc(89,t=>center(angle+h*t*1.64*u))
     line(g,track,h<0?'#FFA0799A':'#C3B5FFB0',3.5)
   })
   if(h<0||b<62.2)fade(g,h<0?1:1-s(61.75,62.2,b),()=>nova(g,x,y,24+11*sin(b*2.33+h)*u,h<0))
 }
 if(burst){
    glow(g,637,590,880,58,W,.78*burst)
    glow(g,637,590,354,311,R,burst*.65)
    fade(g,burst,()=>line(g,ellipse(637,590,61+678*s(61.92,63.42,b),66+691*s(61.92,63.42,b),0,T,128),W,2))
 }
 fade(g,s(61.94,63.44,b),()=>{
   const y=703+11*(1-s(62,64,b))
   g.textAlign='center';g.textBaseline='middle';g.font='21px Consolas, monospace'
   g.fillStyle=L;g.fillText('MUSIC',457,y);g.fillText('CHARACTER DESIGN',997,y)
   g.fillStyle=W;g.font='italic 33px Georgia, serif'
   g.fillText('Mili',557,y);g.fillText('ZipZipPipe',1213,y)
   line(g,[[712,y],[853,y]],'#BEAFFBA4',1.8)
 })
 fade(g,s(67,73.14,b),()=>fill(g,K))
}
module.exports=function answer11(g,f,N){
 const b=f*13/360
 g.save();g.lineJoin=g.lineCap='round'
 if(b<32.05)water(g,b)
 if(b>=29.96&&b<49.02)pass(g,b)
 if(b>=45.42)fade(g,s(45.42,49,b),()=>sculpture(g,b))
 g.restore()
}
