// LOVE · Out of Sample. Coordinates in a 1600 by 900 film gate.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const profiles=require('./profiles.cjs')
const P=Math.PI,T=P*2,S=Math.sin,C=Math.cos,abs=Math.abs
const A='#ff4c19',B='#111216',W='#f8f5e9'
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(x,y,t)=>x+(y-x)*t
const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const out=x=>1-(1-clamp(x))**4
const hash=(x,y)=>{const n=S(x*12.981+y*47.631)*9173.19;return n-Math.floor(n)}
const human=new Path2D(profiles.human),ai=new Path2D(profiles.ai)
function raster(path,n){
  const cvs=createCanvas(720,840),g=cvs.getContext('2d')
  g.translate(90,0);g.fill(path)
  const data=g.getImageData(0,0,720,840).data, list=[]
  for(let y=n/2;y<840;y+=n)for(let x=n/2;x<720;x+=n){
    if(data[(y*720+x)*4+3]>100)list.push([x-90,y,hash(x,y),hash(-y,x)])
  }
  return list
}
const pix=raster(ai,8),ghost=raster(human,10)
module.exports=function film(width=1920){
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
   square(160+40*b,46,10,col===A?W:A)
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
 // Wordmark. The V vertex is also the landing coordinate of the two traces.
 function word(b,final,hit){
   const col=B,top=231,foot=669
   let p=final?smooth(28,29.72,b):1
   let zoom=final?1+6*(1-p)**2:1+.22*(1-out(b*1.5))+.013*hit
   save();move(mix(800,974,p),mix(450,foot,p),zoom)
   g.translate(-974,-foot)
   const lift=i=>final?0:110*(1-out((b-i*.13+.08)*2))
   save();g.translate(0,lift(0));rect(82,top,133,438,col);rect(82,546,299,123,col);restore()
   save();g.translate(0,lift(1))
   flower(579,450,223+hit*6,b*.84,A,26,.65+.31*C(b*.63))
   disk(579,450,9.5,A);circle(579,450,38,1.6,A)
   restore()
   save();g.translate(0,lift(2))
   polygon(col,738,top,892,top,974,504,974,foot,889,foot)
   polygon(final?A:col,974,504,1056,top,1210,top,1059,foot,974,foot)
   restore()
   save();g.translate(0,lift(3))
   rect(1202,top,129,438,col)
   rect(1202,top,316,108,col);rect(1202,396,276,102,col);rect(1202,561,316,108,col)
   restore()
   if(final){disk(974,foot,13+24*(1-p),W);disk(974,foot,6,B)}
   restore()
   save(p);frame(B,b)
   type('MILI',84,126,21,B);type('world.execute(me);',1516,126,21,B,'right')
   type('x(t)',84,777,22,B);type('ŷ(t)',1516,777,22,A,'right')
   for(let i=-3;i<=3;i++)if(i===0)burst(800,777,25,b*.23,A,W)
   else plus(800+i*49,777,4,B)
   restore()
 }
 function pointField(cells,b,amount,color,mode=0){
   const n=cells===pix?8:10
   g.fillStyle=color
   for(const [x,y,h,v] of cells){
     const edge=clamp((330-x)/330), level=amount+.62*edge**2
     const q=clamp(level*1.73-h+.14*edge*S(y*.05+b*2))
     if(q>.93||mode===1&&h<.57)continue
     const span=(mode===1?.5:.995)*n*(1-.72*q)
     let X=x-Math.floor(q*(.25+v)*46)*n,Y=y+Math.round(q*(h-.5)*22)*n
     if(q>.16){X+=Math.round(2*S(y+b*2))*n}
     g.fillRect(X-span/2,Y-span/2,span+.45,span+.45)
   }
 }
 function person(which,x,y,z,theta,b,amount=0,simulation=false,mono=false){
   save();move(x,y,z,theta);if(which)g.scale(-1,1);g.translate(-560,-425)
   if(!which){
     if(simulation)pointField(ghost,b,amount,mono?W:A,1)
     else{g.fillStyle=mono?W:B;g.fill(human)}
   }else{
     pointField(pix,b,amount,A)
     save(1-smooth(.34,.78,amount))
     const co=mono?B:W
     circle(395,225,77,1.4,co);circle(395,225,93,1.1,co)
     ticks(395,225,84,60,10,co)
     burst(395,225,66+3*C(T*b),b*.23,co,A)
     restore()
   }
   restore()
 }
 function single(b,hit){
   const right=b>=6,t=b-(right?6:4), ink=right?W:B
   clear(right?B:W);lattice(ink,.2)
   const approach=out(t*1.77)
   const tip=right?735+175*(1-approach):865-175*(1-approach)
   const mid=485-16*t, z=1.24+.15*t
   const x=right?443:1157
   for(let j=0;j<7;j++)circle(x,450,90+j*33,1,ink)
   ticks(x,450,301,170,27,ink)
   line(x,91,x,809,1.1,ink);line(x-334,450,x+334,450,1.1,ink)
   const d=right?-.6:.6
   save();move(x,450,1,d*t)
   for(let j=0;j<18;j++){
     let a=j*P/18
     g.beginPath();g.ellipse(0,0,240,36+104*abs(C(.15*t)),a,0,T)
     g.strokeStyle=A;g.lineWidth=1.25;g.stroke()
   }restore()
   person(right,tip,mid,z,(right?-1:1)*(.08-.065*t),b,right?.56*(1-approach):0)
   const q=right?-1:1
   line(tip+q*20,mid,x,450,1.2,A);square(tip+q*19,mid,15,A);disk(x,450,11+hit*9,A)
   type(right?'ŷ(t)':'x(t)',x,86,23,ink,'center')
   frame(ink,b)
 }
 function split(b,hit,virtual=false){
   const t=b-(virtual?16:8),ink=virtual?W:B
   clear(virtual?B:W)
   const z=1.11+.062*t
   let d=79+114*(1-out(t*.8))-16*smooth(2,3.64,t)
   const y=465+26*(1-out(t)),a=.067*(1-smooth(0,2,t))+.013*S(P*t)
   const vanish=smooth(.11,.78,t),phase=virtual?vanish:0
   save(.33);for(let j=0;j<17;j++){
     const yy=90+j*45
     line(118,yy,1482,yy,.72,ink)
   }restore()
   for(let i=0;i<3;i++)circle(800,450,226+i*67,1.25,ink)
   ticks(800,450,378,160,19,ink)
   if(virtual){
     save();g.beginPath();g.rect(0,vanish*910,810,920);g.clip()
     person(false,800-d,y,z,a,b,0,false,true);restore()
     save();g.beginPath();g.rect(0,0,810,vanish*910);g.clip()
     person(false,800-d,y,z,a,b,.025,true);restore()
     if(vanish>0&&vanish<1)rect(0,vanish*910-5,790,10,A)
   }else person(false,800-d,y,z,a,b)
   person(true,800+d,y-4,z,-a,b,.13*(1-out(t)),false,virtual)
   line(800,44,800,853,1.3,ink)
   for(let i=-19;i<=19;i++){
     let w=i%5===0?14:4;line(800-w,450+i*20,800+w,450+i*20,1.3,ink)
   }
   save();move(800,y+4);disk(0,0,21,virtual?B:W)
   const dx=35*(1-smooth(.25,2.45,t))+9
   square(-dx,0,16,phase>.5?A:ink);square(dx,0,16,A)
   if(t>2.5){circle(0,0,35+(t-2.5)*52,1.35,A);plus(0,-69,6,A)}
   restore()
   save(.76)
   for(let j=0;j<2;j++){
     const cx=j?1274:326,col=j?W:virtual?A:W
     drawpath(130,q=>[cx+310*(q-.5),486+(30+hit*12)*S(T*(2*q-.3*b)-j*.71)*S(P*q)],2,col)
   }restore()
   if(virtual&&t>1)type('x(t) = ∅',95,798,28,W)
 }
 function phasePortrait(b,hit){
   const t=b-12
   clear(B);lattice(W,.2);frame(W,b)
   const r=301+26*hit+155*(1-out(t*1.8))
   const a=t*.47-.05
   for(let i=-1;i<=1;i+=2){
     const x=800+i*595
     for(let j=0;j<45;j++)rect(x-63,209+j*11,j%5===0?27:8,1,W)
     type(i<0?'sin θ':'sin(θ+φ)',x,173,20,W,'center')
     drawpath(220,q=>[x+54*S(3*T*q+a+(i<0?0:1.15)),210+q*484],3,i<0?W:A)
   }
   circle(800,450,366,1,W);ticks(800,450,369,240,16,W)
   plus(800,450,405,W,1)
   save();move(800,450,1,-.48)
   for(let j=0;j<36;j++){
     const phi=1.33*C(t*1.54)+j*.018
     drawpath(380,q=>[r*S(q*T),r*S(q*T+phi+.18*S(q*3*T+t))],j%9?1.45:3,j<18?W:A)
   }
   const v=t*T*.37
   disk(r*S(v),r*S(v+1.33*C(t*1.54)+.63+.18*S(3*v+t)),11,A)
   restore()
 }
 function loss(b){
   let t=b-20
   clear(A)
   const rows=9,dy=900/rows
   for(let j=0;j<rows;j++){
     const off=(1-smooth(j*.225,j*.225+.62,t))*1550
     const y=j*dy,shift=(j%2===0?1:-1)*off
     save();g.beginPath();g.rect(0,y,1600,dy-1);g.clip()
     rect(shift,y,1600,dy,B)
     for(let l=0;l<5;l++){
       const x=shift+160+l*320,cy=y+dy/2
       let gone=smooth(2+j*.105+l*.081,2.58+j*.107+l*.081,t)
       save(1-gone)
       drawpath(100,q=>[x-132+264*q,cy+(28-gone*22)*S(T*q*(1+l*.5)+t*1.4)*S(P*q)],1.5,W)
       plus(x-132,cy,5,A);square(x+132,cy,8,A);restore()
     }
     restore()
   }
   const f=smooth(2.7,3.87,t)
   if(f>0)for(let j=0;j<18;j++){
     const s=smooth(0,.53,f-.46*hash(j,33))
     rect(j*89,900*(1-s),90,900*s,W)
   }
 }
 function wait(b){
   const t=b-24
   clear(W)
   const x=800,y=450
   save(1-smooth(2,3.5,t));lattice(B,.4);frame(B,b)
   ticks(x,y,308,130,22,B);circle(x,y,305,1.5,B);restore()
   const lag=smooth(.23,2.7,t)
   const gap=30*(1-smooth(3,3.83,t))
   const Y=y-200*(1-lag)
   const X=x+gap+210*(1-lag)
   line(X,Y,1450,-170,3,A)
   square(X,Y,30,A)
   if(t>.84){
     const u=out((t-.84)*1.1),p=x-gap-210*(1-u),q=y-200*(1-u)
     line(150,-170,p,q,3,B);square(p,q,30,B)
   }
   save(1-smooth(2.3,3.3,t))
   if(t>.84){circle(x-gap,y,34+(t-.84)*47,1.6,B)}
   circle(x+gap,y,36+t*49,1.6,A)
   restore()
   if(t>3.63)disk(x,y,21*smooth(3.63,4,t),B)
 }
 return function draw(b,envelope=[.4,.4,.4,.4]){
   const hit=Math.exp(-6*(b%1))*.66+.34*envelope[3]
   g.setTransform(k,0,0,k,0,0);g.lineJoin='round';g.lineCap='butt'
   clear(W)
   if(b<4)word(b,false,hit)
   else if(b<8)single(b,hit)
   else if(b<12)split(b,hit)
   else if(b<16)phasePortrait(b,hit)
   else if(b<20)split(b,hit,true)
   else if(b<24)loss(b)
   else if(b<28)wait(b)
   else word(b,true,hit)
   return canvas
 }
}
