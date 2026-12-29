// LOVE / uncommitted. All motion is evaluated in beats, in a 1600 x 900 gate.
const { createCanvas, loadImage }=require('@napi-rs/canvas')
const path=require('node:path')
const dragon=require('./dragon.cjs')
const P=Math.PI,T=2*P,S=Math.sin,C=Math.cos,abs=Math.abs
const A='#8563FA',B='#100F19',W='#F8F7F2',V='#C3B5FF',H='#FF572B'
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(x,y,t)=>x+(y-x)*t
const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const out=x=>1-(1-clamp(x))**4
const hash=(x,y)=>{const n=S(x*12.981+y*47.631)*9173.19;return n-Math.floor(n)}
module.exports=async function film(width=1920){
 const orbit=await loadImage(path.resolve(__dirname,'../frames/orbit.png'))
 const canvas=createCanvas(width,width*9/16),g=canvas.getContext('2d'),k=width/1600
 const save=(o=1)=>{g.save();g.globalAlpha*=clamp(o)},restore=()=>g.restore()
 function move(x,y,z=1,angle=0){g.translate(x,y);g.rotate(angle);g.scale(z,z)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 const clear=col=>rect(0,0,1600,900,col)
 function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
 function square(x,y,size,c){rect(x-size*.5,y-size*.5,size,size,c)}
 function line(x,y,X,Y,w,c){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function circle(x,y,r,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,T);g.stroke()}
 function plus(x,y,r,c,w=1.8){line(x-r,y,x+r,y,w,c);line(x,y-r,x,y+r,w,c)}
 function polygon(col,...pts){
   g.fillStyle=col;g.beginPath()
   for(let i=0;i<pts.length;i+=2)i?g.lineTo(pts[i],pts[i+1]):g.moveTo(pts[i],pts[i+1])
   g.closePath();g.fill()
 }
 function type(str,x,y,sz,col,align='left'){
   g.fillStyle=col;g.font='bold '+sz+'px Consolas, monospace';g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y)
 }
 function drawpath(N,fn,w,col){
   g.beginPath()
   for(let j=0;j<=N;j++){const [x,y]=fn(j/N);j?g.lineTo(x,y):g.moveTo(x,y)}
   g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 function ticks(x,y,r,n,size,col,start=0,end=T){
   g.beginPath()
   for(let i=0;i<n;i++){
     const a=mix(start,end,i/n),l=size*(i%10===0?1:i%5===0?.56:.22)
     g.moveTo(x+r*C(a),y+r*S(a));g.lineTo(x+(r+l)*C(a),y+(r+l)*S(a))
   }
   g.lineWidth=1.2;g.strokeStyle=col;g.stroke()
 }
 function frame(col,b,level=1){
   save(level)
   for(const x of [49,1551])for(const y of [49,851])plus(x,y,14,col,2.1)
   for(let i=0;i<=32;i++){
     const x=160+i*40
     const l=i%8===0?16:i%4===0?10:4
     rect(x,46,1.4,l,col);rect(x,854-l,1.4,l,col)
   }
   square(160+40*b,46,10,H)
   restore()
 }
 function burst(x,y,r,angle,color,hole,n=11){
   save();move(x,y,r,angle)
   for(let i=0;i<n;i++){
     g.rotate(T/n)
     polygon(color,-.097,.19,-.066,.91,0,1,.066,.91,.097,.19)
   }
   disk(0,0,.298,color);disk(0,0,.135,hole);restore()
 }
 function flower(x,y,r,u,col,n=22,spread=1){
   save();move(x,y,r,u*.42)
   for(let j=0;j<n;j++){
     const a=j*P/n
     g.beginPath()
     g.ellipse(0,0,1,.70-spread*(.19+.18*C(2*a+u)),a,0,T)
     g.strokeStyle=col;g.lineWidth=2.5/r;g.stroke()
   }
   restore()
 }
 function lattice(col,alpha){
   save(alpha);g.fillStyle=col
   for(let j=0;j<20;j++)for(let i=0;i<40;i++)g.fillRect(i*40+19,j*40+69,2,2)
   restore()
 }

 // Six strips pass over and under their neighbours, like the knot in her hair.
 function knot(x,y,r,t,fg,bg){
   save();move(x,y,r,t)
   function strip(i,w,col){
     save();g.rotate(i*T/6)
     g.beginPath();g.moveTo(-.397,.158)
     g.lineTo(-.397,-.44)
     g.bezierCurveTo(-.397,-.83,-.14,-.95,.079,-.95)
     g.bezierCurveTo(.32,-.95,.49,-.8,.595,-.618)
     g.lineTo(.79,-.27)
     g.lineWidth=w;g.strokeStyle=col;g.stroke();restore()
   }
   for(let i=0;i<6;i++)strip(i,.236,bg)
   for(let i=0;i<6;i++)strip(i,.159,fg)
   for(let i=0;i<6;i++){
     save();g.rotate(i*T/6)
     line(-.397,-.48,-.397,-.008,.243,bg)
     line(-.397,-.51,-.397,.02,.159,fg);restore()
   }
   restore()
 }
 function word(b,reprise,hit){
   const u=reprise?b-28:b
   const p=reprise?smooth(.2,1.36,u):out(u-.6)
   const enter=reprise?0:1-out((u-.57)*1.1)
   const x0=reprise?mix(800,579,p):579
   const zoom=1+enter*2.4+hit*.009
   const bottom=reprise?B:W,ink=reprise?W:B
   clear(bottom)
   if(!reprise&&u<.68){
     clear(B)
     rect(793,382,14,136, u<.5?W:H)
     return
   }
   save();move(800,450,zoom);g.translate(-800,-450)
   const top=231,foot=669
   const lift=i=>reprise?460*(1-out((u-.45-i*.16)*1.66)):168*(1-out((u-.57-i*.099)*2.3))
   save(smooth(.02,.68,p))
   save();g.translate(0,lift(0));rect(82,top,128,438,ink);rect(82,552,285,117,ink);restore()
   save();g.translate(0,lift(2))
   polygon(ink,756,top,895,top,974,493,1053,top,1192,top,1044,foot,904,foot)
   restore()
   save();g.translate(0,lift(3))
   rect(1206,top,122,438,ink)
   rect(1206,top,308,108,ink);rect(1206,396,267,102,ink);rect(1206,561,308,108,ink)
   restore();restore()
   const r=205+hit*5+(reprise?90*(1-p):0)
   flower(x0,450,r,b*.48,reprise?V:A,28,.58+.14*S(b))
   disk(x0,450,68,bottom)
   knot(x0,450,58,.12*b,ink,bottom)
   restore()
   save(p);frame(ink,b)
   type('Mili',84,126,22,ink);type('world.execute(me);',1516,126,22,ink,'right')
   for(let j=-2;j<=2;j++){ if(j===0) square(800,780,16,H);else plus(800+j*45,780,5,ink) }
   restore()
   if(reprise&&u>2.3&&u%1<.67)rect(1538,551,11,118,H)
 }
 function scope(b,hit){
   const t=b-4
   clear(B);lattice(V,.31);frame(V,b)
   const r=292+24*hit+145*(1-out(t*1.8))
   const a=t*.47-.05
   for(let i=-1;i<=1;i+=2){
     const x=800+i*595
     for(let j=0;j<45;j++)rect(x-63,209+j*11,j%5===0?27:8,1,V)
     type(i<0?'sin θ':'sin(θ+φ)',x,172,22,W,'center')
     drawpath(220,q=>[x+54*S(3*T*q+a+(i<0?0:1.15)),210+q*484],3,i<0?W:V)
   }
   circle(800,450,366,1,V);ticks(800,450,369,240,16,V)
   plus(800,450,404,V,1)
   save();move(800,450,1,-.68+.3*S(t))
   for(let j=0;j<34;j++){
     const phi=1.41*C(t*1.94)+j*.019
     drawpath(300,q=>[r*S(q*T),r*S(q*T+phi)],j%9?1.65:3,j<17?W:A)
   }
   const v=t*T*.37
   disk(r*S(v),r*S(v+1.41*C(t*1.94)+.627),12,H)
   restore()
   let m=smooth(2.85,4,t)
   if(m>0){disk(800,450,950*m,B);knot(mix(800,920,m),mix(450,355,m),m*(61+690*(1-m)),1.9*(1-m),W,B)}
 }
 function head(b,hit,echo=false){
   const u=b-(echo?24:8)
   clear(B)
   if(!echo){
     save(.38);lattice(V,.38)
     for(let i=0;i<4;i++)circle(930,406,327+i*90,1,V)
     restore()
     ticks(920,355,513,160,24,V)
   }else{
     clear(A)
     for(let j=0;j<25;j++){
       let f=j/24
       drawpath(155,q=>[q*1630,461+f*50+330*C(q*6.31+f*1.6+b*.31)*S(q*5.3+f*.44)],1.5,j%4?V:W)
     }
   }
   save()
   if(echo){move(650,494,1.68-.22*out(u),-.1+.045*u);g.translate(-650,-494)}
   else{move(920,355,.94+.028*u,.018*S(b*1.1));g.translate(-920,-355)}
   dragon(g,b)
   restore()
   if(!echo){
     const x=322,y=455, rr=165+20*S(b*1.3)
     ticks(x,y,215,128,24,W);circle(x,y,201,1,V)
     line(32,y,640,y,1.3,V);line(x,131,x,769,1.3,V)
     for(let j=0;j<13;j++){
       let a=j*P/13
       g.beginPath();g.ellipse(x,y,rr,rr*(.47+.22*C(2*a+b)),a+b*.25,0,T)
       g.strokeStyle=j%3===0?W:A;g.lineWidth=1.75;g.stroke()
     }
     let f=out(u*.6)
     let xx=x+rr*C(b*2)*f,yy=y+rr*S(b*2)*f
     disk(xx,yy,12+hit*5,H);circle(xx,yy,24,1.2,H)
     plus(x,y,9,W);plus(45,48,15,W);plus(45,851,15,W)
     for(let j=0;j<22;j++)rect(39,262+j*18,j%4===0?18:7,1,W)
   }
   if(echo){
     const s=smooth(1.16,3.82,u)
     for(let j=0;j<57;j++){
       let p=clamp(s*1.53-.5*hash(j,7))
       rect(0,j*16,p*1610,16.4,B)
       if(p>0&&p<1)rect(p*1610-15,j*16,16,16,j%4===0?H:V)
     }
     const z=smooth(2.88,4,u)
     save(z);flower(800,450,295+hit*5,b*.48,V,28,.58+.14*S(b));disk(800,450,68,B);knot(800,450,58,.12*b,W,B);restore()
   }
 }
 function suspension(b,hit){
   const u=b-12;clear(B);g.drawImage(orbit,0,0,1600,900)
   // Held illustration with independently plotted orbiting markers.
   save();move(800,450,1,.34)
   for(let j=0;j<4;j++){
     const a=u*1.08+j*P*.5-.58
     let x=766*C(a),y=330*S(a)
     if(y>0||x<-495||x>530){
       square(x,y,10+hit*6,j%2?V:W)
       for(let n=1;n<8;n++){
         let h=a-n*.033;square(766*C(h),330*S(h),7-n*.7,V)
       }
     }
   }
   restore()
   if(u>3.44){
     const p=smooth(3.44,4,u)
     for(let i=0;i<80;i++){
       const x=i*20,h=clamp(p*1.61-.6*hash(i,0))*902
       rect(x,i%2===0?0:900-h,20.1,h,i%3===0?V:A)
     }
   }
 }
 // A rotating torus, projected with proper front/back occlusion.
 function toroid(b,hit){
   const u=b-16, p=out(u*1.2)
   clear(W);frame(B,b);lattice(B,.16)
   const rot=-.61+.16*u, tilt=.3+1.25*smooth(0,3.64,u)
   const R=285+hit*9, r=108+26*S(u*1.65)
   const project=(v,w)=>{
     let x=(R+r*C(w))*C(v), y=(R+r*C(w))*S(v), z=r*S(w)
     const Y=y*C(tilt)-z*S(tilt), Z=z*C(tilt)+y*S(tilt)
     const scale=1200/(1200-Z)*(1+.65*(1-p))
     return [800+(x*C(rot)-Y*S(rot))*scale,420+(Y*C(rot)+x*S(rot))*scale,Z]
   }
   let cells=[],N=68,M=20
   for(let i=0;i<N;i++)for(let j=0;j<M;j++){
     const at=(a,h)=>project((i+a)*T/N+u*.32,(j+h)*T/M+u*.35)
     const corners=[at(0,0),at(1,0),at(1,1),at(0,1)]
     cells.push([corners,corners.reduce((s,e)=>s+e[2],0)/4,(i+j)%10===0])
   }
   cells.sort((a,b)=>a[1]-b[1])
   g.lineWidth=1.65
   for(let [corners,z,mark] of cells){
     g.beginPath()
     corners.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()
     g.fillStyle=W;g.fill();g.strokeStyle=z<0?A:B;g.stroke()
     if(mark&&z>120)square(corners[0][0],corners[0][1],6,A)
   }
   const [x,y]=project(1.5+.65*S(2*u),1.5+.6*C(2*u));disk(x,y,12,H)
   for(let j=0;j<4;j++) {
     const dx=121+j*17
     line(dx,412,dx,488,1.4,B);line(1600-dx,412,1600-dx,488,1.4,B)
   }
 }
 function erase(b,hit){
   const t=b-20
   clear(A)
   const rows=8,dy=900/rows
   for(let j=0;j<rows;j++){
     const off=(1-smooth(j*.15,j*.15+.55,t))*1610
     const y=j*dy,shift=(j%2===0?1:-1)*off
     save();g.beginPath();g.rect(0,y,1600,dy-.7);g.clip()
     rect(shift,y,1600,dy,B)
     for(let l=0;l<5;l++){
       const x=shift+160+l*320,cy=y+dy/2
       let gone=smooth(1.52+j*.105+l*.086,2.21+j*.107+l*.095,t)
       save(1-gone)
       drawpath(100,q=>[x-132+264*q,cy+(29-gone*22+hit*5)*S(T*q*(1+l*.5)+t*2.4)*S(P*q)],2.5,j%2?V:W)
       plus(x-132,cy,5,A);square(x+132,cy,10,H);restore()
     }
     restore()
   }
   const f=smooth(2.4,3.93,t)
   if(f>0)for(let j=0;j<18;j++){
     const s=smooth(0,.52,f-.46*hash(j,33))
     rect(j*89,900*(1-s),90,900*s,A)
   }
 }
 return function draw(b,env=[.4,.4,.4,.4]){
   const hit=Math.exp(-6*(b%1))*.66+.34*env[3]
   g.setTransform(k,0,0,k,0,0);g.lineJoin='round';g.lineCap='butt'
   if(b<4)word(b,false,hit)
   else if(b<8)scope(b,hit)
   else if(b<12)head(b,hit)
   else if(b<16)suspension(b,hit)
   else if(b<20)toroid(b,hit)
   else if(b<24)erase(b,hit)
   else if(b<28)head(b,hit,true)
   else word(b,true,hit)
   return canvas
 }
}
