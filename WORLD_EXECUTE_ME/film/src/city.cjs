// Late light in a paper station. Four plates of engraved scenery, a glass
// canopy, and a pair of lanterns; the scene may be sampled in any order.
const P=Math.PI, T=P*2, sin=Math.sin, cos=Math.cos
const cream='#f2e7cd',sand='#ddc59d',amber='#b5824c',ink='#123337',patina='#53736b',gold='#e6bb78',red='#d83c22'
const sat=x=>Math.max(0,Math.min(x,1)),s=x=>sat(x)**2*(3-2*sat(x))
let cache={}
module.exports=function city(ctx,t,makeCanvas){
 let c=ctx,u=t/3.6875
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const save=(x=0,y=0,k=1,a=1,r=0)=>{c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);c.globalAlpha*=sat(a)}
 const pop=()=>c.restore()
 function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function paint(col){c.fillStyle=col;c.fill()}
 function line(x,y,a,b,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);stroke(col,w)}
 function poly(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();paint(col)}
 function circle(x,y,r,col,w=0,a=0,b=T){c.beginPath();c.arc(x,y,r,a,b);w?stroke(col,w):paint(col)}
 function fade(x,y,w,h,...cols){let g=c.createLinearGradient(x,y,w,h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function flare(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g)}
 function plate(id,w,h,fn){
   if(!cache[id]){
     let old=c,im=makeCanvas(w,h);c=im.getContext('2d')
     save();fn();pop();c=old;cache[id]=im
   }
   return cache[id]
 }
 function paper(){
   const texture=plate('grain',512,512,()=>{
     let v=30054;function rnd(){v=(v*16807)%2147483647;return v/2147483647}
     let tex=c.createImageData(512,512)
     for(let i=0;i<tex.data.length;i+=4){
       let m=rnd()>.48?255:0
       tex.data[i]=tex.data[i+1]=tex.data[i+2]=m;tex.data[i+3]=rnd()*22
     }
     c.putImageData(tex,0,0)
     for(let i=0;i<1800;i++){let x=rnd()*512,y=rnd()*512;line(x,y,x+16*(rnd()-.5),y+4*(rnd()-.5),'#87603d21',.65)}
   })
   c.globalAlpha=.65
   for(let j=0;j<2;j++)for(let i=0;i<4;i++)c.drawImage(texture,512*i,512*j)
   c.globalAlpha=1
 }
 function dial(x,y,r,rotation=0){
   let window=plate('rosette',1160,1160,()=>{
     c.translate(580,580)
     for(let [d,col,w] of [[557,amber,2],[535,ink,3],[501,ink,13],[494,amber,2],[468,patina,1],[295,patina,1],[182,amber,3],[135,ink,5],[69,ink,1],[43,ink,6]])circle(0,0,d,col,w)
     for(let i=0;i<240;i++){
       save(0,0,1,1,T*i/240)
       line(0,532,0,i%5?526:513,ink,i%5?1:3)
       if(!(i%10)){
         line(0,182,0,490,ink,2)
         circle(0,503,4,gold)
         circle(0,445,7,amber,2)
         for(let k=0;k<4;k++){
           let w=53-k*6
           c.beginPath();c.ellipse(0,327,w,160-k*5,0,0,T);stroke(k===0?ink:patina,k===0?4:1)
         }
         poly(amber,0,194,7,310,0,382,-7,310)
         poly(ink,-12,433,0,409,12,433,0,425)
         line(0,45,0,135,patina,1.3)
       }
       pop()
     }
     for(let i=0;i<12;i++){
       save(0,0,1,1,T*i/12)
       c.beginPath();c.ellipse(0,127,35,114,0,0,T);stroke(ink,4)
       circle(0,157,8,amber);pop()
     }
   })
   save(x,y,r/500,1,rotation);c.drawImage(window,-580,-580);pop()
 }
 function glass(x,y,r,rot,opacity=1){
   save(x,y,r/320,opacity,rot)
   for(let j=0;j<2;j++){
     c.rotate(P)
     for(let k=0;k<16;k++){
       c.beginPath()
       for(let i=0;i<=310;i++){
         let a=i*T/310,d=212+79*cos(a*7+k*.18)
         c.lineTo(d*cos(a+k*.023),d*sin(a+k*.023))
       }
       stroke(j?'#184046a6':'#c94f34ac',k%4===0?2.1:1)
     }
   }
   pop()
 }
 function light(path,b,sz=1){
   let col=b?'#ff4829':'#fffee3',[x,y]=path(0)
   const points=Array.from({length:51},(_,i)=>path(i/50))
   for(let j=0;j<5;j++){
     save(0,0,1,1-j*.132)
     for(let w of [10,5,2.6]){
       c.beginPath();for(let i=j*10;i<=j*10+10;i++)c.lineTo(...points[i])
       stroke(w===10?(b?'#bf2b1f3b':'#103a3e66'):w===5?col+'a5':col,w*sz*(1-.176*j))
     }
     pop()
   }
   flare(x,y,65*sz,b?'#ff512bec':'#fff9bdd0')
   circle(x,y,13*sz,b?red:ink);circle(x,y,11*sz,col)
   circle(x,y,5*sz,'#fffef3')
   circle(x,y,(18+3*sin(t*7))*sz,b?red:'#f8f4d0',1.5*sz)
   for(let k=0;k<4;k++){save(x,y,sz,.8,k*P*.5);poly(col,0,46,2,6,-2,6);pop()}
 }
 function sunrise(){
   fill(0,0,1600,900,fade(0,0,1550,820,'#d6bc91','#f9eed4','#f9efd8','#d2b58c'))
   let r=338+100*s(u)+450*s((u-.69)*2.4),y=450+175*s((u-.67)*2.6)
   save(800,y,1,.16,-.37)
   for(let k=0;k<96;k++){
     c.rotate(T/96);line(0,r*.93,0,1400,amber,k%4?1:5)
   }
   pop()
   save(0,0,1,.35+.58*s(u*2));dial(800,y,r,-.37+.33*u);pop()
   glass(800,y,r*.87,.64*u,1-s((u-.43)*2))
   flare(800,y,225,'#fffdd8ba')
   for(let j=0;j<2;j++)light(q=>[800+cos(u*4.9-q*.92+P*j)*r*.89,y+sin(u*4.9-q*.92+P*j)*r*.89],j)
 }
 function skyline(index){
   return plate('town'+index,1820,900,()=>{
     let n=724+index,f=()=>((n=n*16807%2147483647)/2147483647)
     let dark=index?'#496760':'#939d87',mid=index?'#b1b49a':'#c9c7ab'
     for(let x=0;x<1800;){
       let w=45+Math.floor(f()*76),y=Math.floor(250+f()*195),h=20+f()*26
       if(f()<.22)y-=110
       fill(x,y,w,565,dark)
       fill(x+2,y+4,w*.63,470,mid)
       for(let k=0;k<w*.6;k+=5)line(x+k+3,y+8,x+k+3,y+493,'#fce8c1a5',.8)
       for(let b=0;b<4;b++)for(let i=8;i<w-8;i+=18){
         fill(x+i,y+b*37+15,8,21,dark)
         fill(x+i+1,y+b*37+15,3,14,sand)
       }
       if(f()<.36){
         circle(x+w/2,y,w*.48,dark,0,P,T)
         for(let a=1;a<=6;a++){c.beginPath();c.ellipse(x+w/2,y,w*.07*a,w*.46,0,P,T);stroke(mid,1)}
         fill(x+w/2-6,y-w*.48-22,12,28,dark)
         poly(dark,x+w/2-10,y-w*.48-17,x+w/2,y-w*.48-62,x+w/2+10,y-w*.48-17)
       }else{
         poly(dark,x-4,y,x+14,y-h,x+w-14,y-h,x+w+3,y)
         fill(x+w-20,y-h-14,8,23,dark)
         if(y<225)poly(dark,x,y,x+w/2,y-118,x+w,y)
       }
       fill(x-2,y,w+4,5,dark)
       x+=w
     }
   })
 }
 function arcade(){
   return plate('bridge',500,570,()=>{
     fill(0,0,500,44,ink);fill(0,9,500,3,gold);fill(0,37,500,2,sand)
     for(let i=0;i<500;i+=10)line(i,14,i+7,32,patina,2)
     for(let j of [0,1]){
       save(125+j*250,156)
       c.beginPath();c.moveTo(-125,-113);c.lineTo(125,-113);c.lineTo(125,15);c.lineTo(101,15);c.arc(0,0,101,0,-P,true);c.lineTo(-101,15);c.lineTo(-125,15);c.closePath();paint(ink)
       for(let i=0;i<=16;i++){let a=P+i*P/16;line(103*cos(a),103*sin(a),114*cos(a),114*sin(a),gold,2)}
       circle(0,0,114,amber,2,P,T);circle(0,0,98,ink,6,P,T)
       for(let k of [-1,1]){
         save(125*k,0)
         fill(-22,0,44,428,ink);fill(-30,2,60,9,gold);fill(-35,12,70,7,ink)
         for(let i=-15;i<20;i+=8)line(i,21,i,423,patina,2)
         pop()
       }
       circle(0,-91,9,gold);circle(0,-91,5,ink);pop()
     }
   })
 }
 function viaduct(){
   let h=u-1,d=h*835
   fill(0,0,1600,900,fade(0,0,0,900,cream,'#f6e7c8','#c9b27d'))
   let sunX=1180-h*92
   circle(sunX,311,193,'#ebb770');circle(sunX,311,205,'#eaba7a',2)
   for(let i=0;i<16;i++)line(0,100+16*i,1600,100+16*i,'#ae95683a')
   for(let j=0;j<2;j++){
     save(0,30+j*74+14*sin(h*2),1,.6+j*.34)
     let offset=d*(j?.37:.15)
     c.drawImage(skyline(j),-offset,0);c.drawImage(skyline(j),1820-offset,0)
     pop()
   }
   for(let i=0;i<13;i++){
     let x=1910-i*43-h*401,y=110+42*cos(i*2.1)+i*4,r=5+4*sin(t*4+i)
     c.beginPath();c.moveTo(x-12,y-r);c.quadraticCurveTo(x-4,y-r,x,y);c.quadraticCurveTo(x+5,y-r,x+12,y-r);stroke(ink,2.2)
   }
   save(0,0,1,.78)
   for(let i=0;i<5;i++)c.drawImage(arcade(),-(d*.70%400)+i*400,407,400,456)
   pop()
   fill(0,390,1600,510,fade(0,400,0,900,'#f6ddae00','#efcf8d50','#183838a0'))
   for(let i=0;i<5;i++)c.drawImage(arcade(),-(d%500)+i*500,632)
   for(let i=0;i<3;i++){
     c.beginPath();c.moveTo(0,8+i*28);c.quadraticCurveTo(935,247+i*28,1600,33+i*26);stroke(ink,1.7)
   }
   for(let b=0;b<2;b++)light(q=>{
     let a=h-q*.40-b*.34
     return [440+490*a+70*cos(7*a),526+90*cos(5.2*a)-149*b+35*sin(15*a)]
   },b,1.3)
   for(let i=0;i<3;i++){
     let x=1210-((d*1.77+193)%1380)+(i-1)*1380
     fill(x-12,0,24,900,ink);fill(x-9,0,2,900,gold)
     for(let k of [-1,1]){
       save(x,0);c.scale(k,1)
       poly(ink,0,332,0,264,245,0,283,0)
       poly(ink,0,244,0,229,193,0,211,0)
       for(let j=0;j<10;j++)line(10+18*j,251-22*j,32+18*j,238-22*j,ink,5)
       pop()
     }
   }
   fill(0,835,1600,65,ink)
   for(let i=0;i<45;i++){
     let x=i*42-d*2%42
     fill(x,766,6,74,ink);circle(x+3,788,19,ink,3)
   }
   fill(0,758,1600,10,ink);fill(0,854,1600,3,amber)
 }
 function girder(){
   return plate('girder',1600,1000,()=>{
     c.translate(800,584)
     for(let r of [498,505,514,570,579])circle(0,0,r,ink,r===514?12:4,P,T)
     for(let j=0;j<48;j++){
       save(0,0,1,1,P*j/48)
       line(-516,0,-574,0,ink,5)
       line(-518,0,-568,-36,ink,3);circle(-542,-17,8,amber,2)
       pop()
     }
     for(let j of [-1,1]){
       save();c.scale(j,1)
       fill(499,0,75,420,ink)
       for(let x=509;x<570;x+=9)line(x,14,x,420,patina,3)
       fill(476,-9,120,14,ink);fill(480,8,111,5,amber)
       c.beginPath();c.arc(1098,0,502,P,T*0.73);stroke(ink,13)
       pop()
     }
     poly(ink,-36,-570,36,-570,20,-469,-20,-469)
     circle(0,-511,12,gold);circle(0,-511,6,ink)
   })
 }
 function cathedral(){
   let h=u-3,x=800+124*sin(h*P),y=478-64*sin(h*.5*P)
   fill(0,0,1600,900,fade(0,0,0,900,'#a2b5a5',cream,'#fff0bb'))
   c.drawImage(skyline(1),-118,99)
   fill(0,0,1600,900,'#f2deb198')
   save(x,y,1,1,.047*sin(h*P))
   fill(-1400,0,2800,780,fade(0,0,0,680,'#ffedc2',patina,ink))
   for(let i=-20;i<=20;i++){
     let a=P*i/40
     line(0,0,sin(a)*1550,-cos(a)*1550,'#4b635da6',i%5?1.5:5)
   }
   for(let k of [-1,1]){
     save();c.scale(k,1)
     poly('#1e43454a',0,0,1800,860,1500,860)
     poly('#f8e9c454',0,0,1000,860,932,860)
     for(let i=0;i<11;i++)line(0,0,i*251,886,ink,i%3===0?4:2)
     for(let i=0;i<7;i++)line(0,0,i*330+120,900,'#efdaac95',3)
     line(0,0,1664,850,ink,9);line(0,0,1640,850,sand,3)
     pop()
   }
   for(let j=0;j<12;j++){
     let z=Math.pow(1.5,j-8+(h*2.7)%1),a=s((z-.075)*4.5)
     save(0,258*z,z,a)
     c.drawImage(girder(),-800,-1000)
     line(-850,0,850,0,ink,5);line(-810,4,810,4,sand,2)
     line(-850,16,850,16,'#f2dfac7d',1)
     for(let l=1;l<4;l++)line(-850,32*l,850,32*l,'#12333782',1.7)
     for(let side of [-1,1]){
       let xx=385*side
       fill(484*side,-39,103*side,39,ink)
       fill(479*side,-5,115*side,5,amber)
       fill(487*side,-37,96*side,4,gold)
       poly('#12333734',503*side,4,574*side,4,1014*side,185,903*side,185)
       line(xx,-788,xx,-366,ink,4)
       poly(ink,xx-38,-341,xx,-379,xx+38,-341)
       fill(xx-19,-340,38,51,ink);fill(xx-12,-338,24,42,'#fff2be');circle(xx,-283,5,ink)
       flare(xx,-323,70,'#fff0bda4')
       save(xx,89,1,.38);c.scale(.45,1.82);flare(0,0,58,'#fff0bda4');pop()
     }
     pop()
   }
   flare(0,-25,275,'#ffffedeb')
   circle(0,-40,65+29*h,cream)
   save(0,-40,1,.83,h*.15)
   let rr=57+28*h
   circle(0,0,rr,ink,4);circle(0,0,rr*.91,amber,2);circle(0,0,rr*.216,ink,3)
   for(let l=0;l<12;l++){
     c.rotate(P/6)
     c.beginPath();c.ellipse(0,rr*.49,rr*.136,rr*.395,0,0,T);stroke(ink,2)
     circle(0,rr*.75,3,amber)
   }
   pop()
   for(let b=0;b<2;b++)light(q=>{
     let a=h-b*.17-q*.34
     return [(b?-1:1)*(665-230*a)*cos(a*4.1),-68+171*sin(a*4.1)*(b?-1:1)-46*a]
   },b,1.12)
   pop()
 }
 function hinge(){
   let h=u-5,meet=s((h-.51)/.78),future=s((h-1.60)/1.39)
   let split=800+79*cos(h*2.32)*(1-meet),y=465+30*sin(2*h)
   fill(0,0,1600,900,cream)
   for(let i of [-1,1]){
     save(split,0);c.scale(i,1)
     const skew=(.18+.06*sin(h*4))*(1-future)
     c.transform(1,-skew,0,1,0,0)
     fill(0,0,1200,1400,fade(0,0,900,0,i<0?'#e0c497':'#a98355',i<0?'#f6e7c9':'#efdbad',cream))
     save(0,0,1,1-s((h-1.54)/.68))
     for(let j=0;j<=3;j++){
       let xx=198+372*j
       save(xx,445)
       c.beginPath();c.moveTo(-169,660);c.arc(0,0,169,P,T);c.lineTo(169,660);paint(ink)
       c.beginPath();c.arc(0,0,153,P,T);c.lineTo(153,627);c.lineTo(-153,627);paint(fade(0,-160,0,587,'#517771','#214747','#0e282d'))
       for(let k=0;k<7;k++)line(k*39-117,-23,k*39-117,673,'#9db29a66',1.5)
       for(let k=0;k<6;k++)line(-143,55+89*k,143,55+89*k,'#d8c9997d',1.8)
       circle(0,0,185,amber,7,P,T)
       for(let k=0;k<=24;k++){let a=P+k*P/24;line(168*cos(a),168*sin(a),187*cos(a),187*sin(a),cream,2)}
       for(let k=0;k<2;k++){
         let xx=k?170:-170;fill(xx-11,0,22,637,ink)
         line(xx,3,xx,639,amber,3);fill(xx-19,0,38,12,amber)
       }
       circle(0,-55,67,gold,2)
       for(let k=0;k<10;k++){
         save(0,-55,1,1,k*T/10)
         c.beginPath();c.ellipse(0,29,12,35,0,0,T);stroke(gold,1.5)
         pop()
       }
       pop()
     }
     for(let k=0;k<9;k++)line(0,174+8*k,1150,174+8*k,ink,k%4===0?3:1)
     for(let k=0;k<69;k++)line(17*k,192,17*k,222,amber,4)
     pop();pop()
   }
   let H=1-s((h-1.58)/.66)
   save(0,0,1,H)
   for(let i of [-1,1]){
     light(q=>{
       let a=h-q*.51,join=s((a-.45)/.90),dist=(533+73*cos(a*6))*(1-join)+14
       return [split+i*dist,y+42+155*cos(8*a+i*.6)*(1-join)+34*i*(1-join)]
     },i>0,1.55)
   }
   pop()
   save(split,0,1,1-s((h-1.51)/1.2))
   fill(-64,0,64,900,fade(-64,0,0,0,'#fff4cc00','#fffad599'))
   fill(0,0,93,900,fade(0,0,93,0,'#70412380','#e5cda400'))
   line(0,0,0,900,cream,2);pop()
   let r=42+324*s((h-1.48)/.68)+264*s((h-2.15)/1.08)
   let yy=y+42-60*s((h-1.35)/.94)
   flare(split,yy,Math.max(1,380*s((h-1.38)/.25)),'#fffcd4f7')
   save(0,0,1,s((h-1.42)/.23))
   dial(split,yy,r,.42*(h-1.73))
   glass(split,yy,r*.72,-.82*h,.85)
   for(let j=0;j<2;j++)light(q=>[split+r*.7*cos((h-1.5)*2.7+j*P-q),yy+r*.7*sin((h-1.5)*2.7+j*P-q)],j,1.25)
   pop()
 }
 save()
 c.beginPath();c.rect(0,0,1600,900);c.clip()
 if(u<1)sunrise()
 else if(u<3)viaduct()
 else if(u<5)cathedral()
 else hinge()
 paper()
 pop()
}
