'use strict'
// Inlay | picture studies. Static boards only. No frame or timing data is written to the film.
const fs=require('node:fs')
const path=require('node:path')
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dragon=require('../../src/dragon.cjs')
const art=require('../../src/blossom7.cjs')
const {nova,clock}=require('../../takes/C1-silhouette/light.cjs')
clock(2561)
const {sin,cos,PI,round,pow}=Math,T=PI*2
const K='#16122d', I='#251c49', V='#8464ed', L='#c9baff', W='#fbf7ec', R='#ff6948', A='#ffb275'
let g, s=3314
function rnd(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
const many=(n,f)=>{for(let k=0;k<n;k++) f(k,k/n)}
const at=(x,y,angle,size,fn)=>{g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);fn();g.restore()}
function alpha(a,fn){g.save();g.globalAlpha*=a;fn();g.restore()}
function grad(x,y,u,v,...cols){let l=g.createLinearGradient(x,y,u,v);cols.forEach((c,i)=>l.addColorStop(i/(cols.length-1),c));return l}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bg(...cs){rect(0,0,640,360,grad(0,0,140,360,...cs))}
function p(d,c,l=0){let q=new Path2D(d);if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke(q)}else{g.fillStyle=c;g.fill(q)}}
function line(x,y,u,v,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function el(x,y,r,h,c,w=0,rot=0,start=0,end=T){
 g.beginPath();g.ellipse(x,y,r,h,rot,start,end)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function glow(x,y,r,h,c,a){
 at(x,y,0,1,()=>{g.scale(r,h);let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c);q.addColorStop(1,c+'00');alpha(a,()=>rect(-1,-1,2,2,q))})
}
function txt(t,x,y,z,c,font='Consolas',align='center',bold=400){g.font=bold+' '+z+'px "'+font+'"';g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y)}
function light(x,y,r=16,hot=true){
 const col=hot?R:V
 glow(x,y,r*4,r*4,col,.44)
 glow(x,y,r*4,r*.13,hot?A:L,.88)
 nova(g,x,y,r,hot)
}
function sky(n=105){many(n,()=>{const r=.3+rnd()*.86;el(rnd()*640,rnd()*350,r,r,'#fff9f59a')})}
function flower(x,y,sz,c){
 at(x,y,-.2,sz,()=>{many(6,(_,u)=>{at(0,0,u*T,1,()=>{el(0,-10,5,12,c,1.2)})});el(0,0,3,3,c)})
}
const egg='M91 -89 C78 -120 39 -119 18 -87 C-14 -34 -16 -35 -73 -28 C-183 -17 -138 124 -33 85 C22 66 121 -15 91 -89 Z'
const calyx='M113 -146 Q107 -117 78 -100 Q54 -122 7 -97 Q39 -100 23 -63 Q43 -84 64 -77 Q54 -48 61 -36 Q67 -58 85 -67 Q102 -61 91 -37 Q115 -72 91 -92 Q132 -124 126 -141 Z'
function aubergine(){
 p(egg,grad(-113,-36,88,15,I,'#6542b5','#9e80f8'))
 p(egg,I,2.5)
 p('M69 -90 C50 -116 33 -72 8 -41 C-55 29 -90 -30 -116 31 C-122 66 -66 104 1 48 C56 4 88 -65 69 -90Z',grad(-112,0,79,9,'#bba8ff','#f7e8e2','#d8caff'))
 many(13,(i,u)=>{let r=u*1.6-.38,j=-56+66*u,a=-8+47*sin(u*PI)
  el(j,a,3,6,'#694499',0,r)
  el(j-8,a+17,2,4,'#f37f60',0,r)
  p('M'+j+' '+a+' Q'+(j-49)+' 69 -92 82',R+'a8',1)
 })
 p(calyx,K);p('M118 -142 Q103 -94 50 -91','#d1adff',2)
 p('M-126 21 C-131 66 -82 105 -34 77','#ebdcff',3)
}
function tomato(){
 el(0,0,116,112,grad(0,-105,28,100,'#ff8d60','#ed362b','#fc7654'))
 el(0,0,111,107,'#ffdfbd',2)
 many(5,(_,u)=>at(0,0,T*u,1,()=>{
  const lobe='M0 -15 C-8 -42 -76 -61 -47 -81 C-13 -105 62 -96 53 -72 Q27 -43 0 -15Z'
  p(lobe,grad(0,-96,0,-22,'#a82039','#fa503c','#fd9864'));p(lobe,'#ffbaa0',1.3)
  p('M0 -10 Q-8 -57 -26 -63 C-37 -76 -22 -83 -7 -68 Q-1 -63 6 -74 Q31 -83 22 -62 Q5 -51 0 -10Z','#ffb680')
  many(9,(k,a)=>{let t=(a-.45)*1.08;el(77*sin(t),-79*cos(t),2.5,5,'#ffeec4',0,t)})
 }))
 el(0,0,26,26,'#ffc999')
}
// The same resting pose doubles as the vibrating profile and the glyph stencil.
const cat='M-184 55 Q-202 43 -199 25 L-212 16 L-197 5 Q-191 -5 -183 -17 L-185 -76 Q-154 -65 -139 -46 L-110 -47 L-76 -90 L-70 -35 Q-51 -27 -38 -22 C19 -106 166 -91 182 3 Q188 30 171 50 Q205 52 218 19 C232 -16 216 -35 236 -41 Q259 -44 254 -5 C250 69 196 80 123 78 L-135 78 Q-174 76 -164 61Z'
function kitty(col,dark,lit){
 p(cat,col);p(cat,dark,2.6)
 p('M-177 -57 L-167 -26 L-144 -39Z M-88 -66 L-108 -38 L-86 -32Z',lit)
 p('M-189 12 Q-178 20 -164 10 M-38 -22 Q-16 12 -55 38 Q-96 61 -158 57 M-82 55 Q-66 56 -79 78 M-139 67 Q-136 60 -120 60 M-96 55 Q-65 37 -35 48 Q-14 53 -22 74 M-22 74 Q98 63 176 51',dark,2.8)
 p('M-71 -31 Q-39 8 -77 45',lit,5)
 for(let i=0;i<3;i++) p('M-155 '+(32+i*5)+' q-58 '+(-10+i*5)+' -92 '+(i*11-12),lit,1.2)
 p('M-71 46 C-85 29 -95 51 -71 62 C-47 51 -57 29 -71 46Z',R)
 many(3,i=>p('M'+(5+43*i)+' '+(-54-14*sin(i*1.7))+' q22 9 10 40',lit,2.2))
}
function glass(y){
 rect(0,y,640,10,grad(0,y,0,y+10,'#fff9f5','#9d8adb','#544285'))
 line(0,y-5,650,y-5,'#7951bc55')
 many(43,i=>line(i*15,y+1,i*15,y+(i%4?3:7),I+'80'))
}
function drop(x,y,r){
 at(x,y,0,r/32,()=>{
 const shape='M0 -55 C-3 -30 -31 -17 -31 5 A31 30 0 1 0 31 5 C31 -17 4 -30 0 -55'
 p(shape,grad(-27,-27,18,29,'#ffd8a4','#ff613e','#ff9970'));p(shape,'#fff2cd',2)
 el(0,2,25,28,W+'bc',1.4);el(-11,-7,5,10,W,0,.6);light(2,15,12);p('M5 -13 L8 -4 L16 -1 L8 2 L5 11 L2 2 L-6 -1 L2 -4Z',W)
 })
}
function nut(x,y,r){
 at(x,y,0,r,()=>{
 p('M-37 3 C-53 -28 5 -41 53 -3 C39 14 -11 26 -37 3Z',grad(-20,-27,50,10,'#8363db','#381656',K))
 p('M-38 2 Q4 5 47 -5','#e0aeab',1.6)
 })
}
function A0(){
 bg('#dbccfd','#fff6e5','#fcf7ed')
 for(let j=0;j<5;j++) at(79+130*j,100,-.25,.72+.17*j,()=>{
  p('M-53 184V-182H59V185Z','#7652be2c',1.5)
  p('M-18 138 Q23 67 -11 19 Q-56 0 -31 -36 M-8 104 Q28 81 12 52','#7954be47',1.1)
  flower(-31,-36,1.5,'#735bbc65')
 })
 at(331,38,-.33,.73,aubergine)
 p('M285 113 Q262 128 244 140',R,2)
 glass(140)
 drop(244,183,24);nut(244,320,.84)
 many(6,i=>{el(354,45,198+i*5,145+i*5,'#8060b944',1,-.6,.5,2.1)})
}
function A1(){
 bg('#f9dfd6',W,'#fff2e5')
 at(389,31,.31,1.34,tomato)
 many(5,i=>p('M345 '+(96+i*8)+' Q279 '+(109+i*7)+' 244 168',R,1.5))
 glass(166)
 many(11,(i,u)=>at(244,209,-.28+.86*u,1,()=>{
   const x=69+8*sin(i*1.7)
   line(-x,0,-306,0,'#5b446271',1.4)
   many(5,j=>el(-x-13*j,0,2+j*.45,2+j*.45,'#4a315f93'))
 }))
 glow(244,215,86,86,R,.3)
 el(244,209,56,56,R,5,0,1.1,4.7)
 el(244,209,63,63,'#f4827e',1.8,0,1.8,4.3)
 el(244,209,49,49,R,1.2)
 drop(244,212,26);nut(244,320,.84)
}
function A2(){
 bg('#bbaff7','#fff5ea','#b7a3ee')
 for(let i=0;i<7;i++)flower(30+i*105,110+40*cos(i),3+.65*sin(i),'#7552c32e')
 glass(206);at(373,120,-.005,1.11,()=>kitty(K,V,L))
 glow(244,208,130,26,R,.62)
 many(5,i=>el(244,207,18+i*24,5+i*4,i<2?R:'#8361e2b3',1.8))
 drop(244,256,29);nut(244,320,.84)
}
function A3(){
 bg('#0d0c1b','#201a45','#3d2956')
 sky(75)
 many(9,(i,u)=>{const x=i*85-40;line(x,0,x+80,100,'#b8a0fb30',1);alpha(.18,()=>flower(x+45,42+sin(i)*35,1.3,'#a899e0'))})
 glass(108)
 glow(287,211,250,128,'#aa74f8',.68)
 many(6,i=>el(296,245,119+i*42,13+i*5,'#e1cefc48',1.15))
 at(267,222,0,1.95,()=>{
   p('M-39 0 C-50 -42 11 -48 49 -13 Q-10 -27 -39 0Z',grad(-20,-27,50,10,'#aa8bff','#381656',K))
   p('M-39 0 Q2 12 47 0 Q-18 40 -39 0Z',I)
   p('M-39 0 Q-10 -27 46 -13 M-39 0 Q2 12 47 0',A,1.25)
 })
 glow(278,213,78,31,'#ff7443',.9)
 p('M254 215 Q328 188 367 210 C410 232 355 293 435 281','#ffecc1',9)
 p('M253 216 Q323 195 357 205',R,3)
 light(435,281,16); light(482,83,15,false)
 line(482,104,439,266,L+'66',1.3)
 at(278,212,0,1,()=>p('M0 -12 L3 -3 L11 0 L3 3 L0 12 L-3 3 L-11 0 L-3 -3Z',W))
}

function sea(y,sun=false){
 bg('#100f26','#382866','#9e7fef','#ffb6a9');sky()
 glow(360,y,450,165,'#ffc895',.76)
 if(sun){
  el(204,y-41,105,105,grad(204,y-140,204,y+4,W,'#ffbd90'))
  el(204,y-41,114,114,W+'80',1)
 }
 rect(0,y,640,361-y,grad(0,y,0,360,'#b491ea','#514497','#221951','#121126'))
 line(0,y,640,y,W,1.5)
 glow(318,y,420,14,'#fff0d8',.8)
 many(135,i=>{
  const v=rnd(),b=y+(360-y)*v*v,x=rnd()*680-20
  line(x,b,x+10+rnd()*52,b+(rnd()-.5)*3,'#e3d7ff55',.45+rnd()*.83)
 })
 if(sun)many(53,i=>{let x=195+Math.cos(i*17)*rnd()*71,b=y+pow(rnd(),1.6)*(360-y);line(x,b,x+30,b,'#ffcbaa91',1.6)})
}
function ripples(x,y,n,f,color){
 for(let i=1;i<=n;i++){
   let w=14+f*i*(1+i*.18)
   alpha(1-i/(n*1.32),()=>{el(x,y,w,w*.194,color,2);el(x,y+1,w+5,w*.194+2,color,1)})
 }
}
function B0(){
 sea(119)
 const shape='M-66 316 C85 127 192 245 341 169 C400 139 402 108 576 144 Q440 143 390 191 C259 323 91 215 -88 501Z'
 at(67,10,0,.95,()=>{
  for(let j=0;j<25;j++)at(-j*8,109-j*5.3,0,1+j*.024,()=>p(shape,'#b5a5f864',1.1))
  p(shape,grad(0,330,480,135,'#dabaff','#ff7450','#fff2d1'))
  p('M-10 278 Q83 208 164 218 C298 239 343 144 451 142 Q326 195 266 225 Q69 226 -6 312Z','#fff0c8')
 })
 many(12,(i,u)=>{let x=119+i*26,y=228-79*u*u
 p('M'+x+' '+y+' q'+(20+i)+' -31 '+(-11-i*3)+' -63',A+'b0',1.2);el(x-11-i*3,y-63,2,2,A)})
 glow(271,221,280,50,'#ff623d',.42)
 at(439,109,-.18,.63,()=>{p(egg,'#30235b');p(egg,L,2);p(calyx,K);p('M-130 34 Q-82 22 -3 2 Q55 -29 74 -74',A,4)
 many(6,(i,u)=>{at(-89+143*u,24-72*u*u,-u*.65,1,()=>{p('M0 0 Q17 -38 0 -41 M0 0 Q16 20 0 41',W+'bd',1.8)})})})
 light(348,176,19);light(189,116,11,false)
}
function B1(){
 sea(214)
 at(233,182,-.24,1.25,tomato)
 el(233,182,164,164,'#ffbe99',1.75,0,-3.22,.35)
 rect(0,213,640,148,grad(0,212,0,345,'#e3818a','#493366',K))
 glow(236,222,237,150,'#ff5c39',.68)
 many(150,()=>{const x=38+330*rnd(),y=213+pow(rnd(),1.54)*152;line(x,y,x+96*rnd(),y,'#ffd7ad7e',1.7)})
 for(let i=0;i<10;i++)p('M0 '+(289+i*6)+' C200 '+(254+i*9)+' 340 '+(208+i*9)+' 727 '+(290+i*5),i===5?'#fff6c6':'#ffb496a0',i===5?3:1.2)
 p('M448 239 Q487 118 635 108 L701 121 L701 346 Q550 228 448 239Z','#221e41bd')
 many(13,i=>p('M'+(424+i*6)+' 236 q82 -124 234 -112','#ffe5c75c',1))
 light(424,230,19,false)
}
function B2(){
 sea(203,true)
 at(528,83,.01,1.85,()=>kitty('#16122c','#9c85db','#f1d7ff'))
 rect(0,203,640,160,grad(0,203,45,360,'#9c86e3','#3d3066','#14112a'))
 at(528,319,0,1.85,()=>{g.scale(1,-1);alpha(.4,()=>p(cat,'#100c25'))})
 line(0,203,640,203,L,1.5)
 p('M217 157 Q145 168 81 203',W,1.6)
 many(63,i=>{let x=rnd()*640,y=204+152*rnd();line(x,y,x+26*rnd(),y,L+'6c',1.25)})
 for(let i=0;i<7;i++)el(81,206,23+i*39,4+i*8,'#f7cbb9c0',1.7,0,-.015,3.12)
 glow(399,239,106,24,R,.47)
 many(12,i=>{let u=(rnd()-.5)*47;line(395+u,215+i*3,409+u,215+i*3,A+'bb',2)})
 light(81,204,12)
}
function B3(){
 sea(240)
 glow(285,155,300,266,'#a191ff',.95)
 el(287,168,158,158,grad(234,62,215,268,'#ede2ff','#cfb8fa','#fd9e8f'))
 el(287,168,171,171,L,1.2)
 at(143,4,0,.279,()=>{
   dragon.withPin(g,()=>alpha(.46,()=>art.pin(g)),()=>dragon(g,1,[K,'#282049','#493474','#100f22'],ctx=>{
    ctx.fillStyle=L;ctx.fillRect(919,523,5,28)
    ctx.save();ctx.translate(921,561);ctx.scale(2.9,2.9);ctx.translate(71,-46)
    const h=new Path2D('M-71 46 C-85 29 -95 51 -71 62 C-47 51 -57 29 -71 46Z')
    ctx.fillStyle=R;ctx.fill(h);ctx.restore()
   }))
 })
 glow(361,235,276,29,'#988ff3',.44)
 rect(0,240,640,126,grad(0,240,0,360,'#9684e6','#382566','#17132d'))
 many(73,i=>{const x=rnd()*660,y=240+pow(rnd(),1.43)*119;line(x,y,x+rnd()*63,y,'#ccbaff85',1.23)})
 g.save();g.beginPath();g.rect(0,240,640,120);g.clip()
 ripples(124,245,9,22,'#ede3ff')
 g.restore()
 light(124,244,18,false)
 glow(124,241,391,7,'#ffeaf1',.82)
 many(3,i=>p('M124 244 Q270 '+(264-i*16)+' 386 '+(248-i*11),L,1))
}
function codewall(){
 bg('#0c0a18','#22193d','#121127')
 glow(300,151,336,235,'#5135ab',.52)
 sky(55)
 many(16,(i,u)=>{
   const x=318+440*cos(u*T),y=151+322*sin(u*T)
   line(x,y,318+(x-318)*.34,151+(y-151)*.34,'#d5baff32',.9)
 })
 many(5,i=>{el(312,155,99+67*i,85+45*i,'#debaff35',1,-.24)})
 for(let i=-1;i<=1;i+=2){
  let a=i===1?436:-53
  at(a,81,i*.23,.9,()=>{many(12,j=>txt('01  0x4'+(j%6)+'  '+rnd().toFixed(6)+'  0x01',0,j*16,12,'#b597ff46','Consolas','left'))})
 }
}
function byte(q,final=false){
 const vals='01001001',hits=[1,4,7]
 const a=final?90:111,b=final?66:60,y=final?252:307
 const cold=final?'#77679b':'#afa3dd',warm=final?'#da472a':'#ffc99b'
 line(a-18,y,a+b*7+18,y,final?'#8e6cc164':'#ab87ff82',1.3)
 many(8,i=>{
   const hot=vals[i]==='1'&&hits.indexOf(i)<q
   let x=a+b*i,c=hot?warm:cold
   if(hot)glow(x,y,31,31,R,.48)
   if(final&&hot){
    const m=hits.indexOf(i),x1=[284,320,356][m]
    p('M'+x+' 236 L'+x+' 220 L'+x1+' 188 V174',R,1.75)
    el(x1,174,3,3,R)
   }
   rect(x-14,y-18,28,36,final?'#fcf3eb':'#1c1436')
   line(x-15,y-18,x+15,y-18,c,1.6)
   txt(hot?'1':'0',x,y+1,final?30:27,c,'Consolas','center',700)
 })
}
function fillASCII(d,x1,y1,x2,y2,sz,c1,c2){
 g.save();g.clip(new Path2D(d))
 const chars=' 01.*+x{}[]@?!;:/==%#'
 for(let y=y1;y<y2;y+=sz*1.07){
  for(let x=x1;x<x2;x+=sz*.68){
   let f=.5+.5*sin(.083*x+.063*y+sin(.05*y))
   if(rnd()<.21)continue;let z=chars[Math.floor((.31*rnd()+.68*f)*chars.length)]
   txt(z,x,y,sz,rnd()>.29?c1:c2,'Consolas','center',600)
  }
 }
 g.restore()
}
function C0(){
 codewall()
 at(298,138,-.28,1.12,()=>{
  p(egg,'#584296');p(egg,'#e4d4ff',1.8)
  fillASCII(egg,-148,-123,119,113,13,W,L)
  p(calyx,V);p(calyx,L,1.9)
 })
 for(let i=0;i<5;i++)p('M'+(226+i*10)+' 213 Q'+(142+i*22)+' 252 171 289',i===2?A:'#ff816e7c',1.4)
 light(174,271,13)
 many(8,i=>txt((i%3)?'+':'1',208-5*i,232+6*i,13,W))
 byte(1)
}
function C1(){
 codewall()
 at(309,144,-.33,.98,()=>{
  el(0,0,128,127,R,1.7)
  many(5,(_,u)=>at(0,0,T*u,1,()=>{
   const d='M0 -19 C-9 -34 -90 -73 -56 -97 Q0 -134 56 -97 C86 -77 10 -32 0 -19Z'
   p(d,'#963545');p(d,A,1.5);fillASCII(d,-78,-119,88,-12,12,'#ffc8aa','#f37358')
  }))
  el(0,0,105,105,R+'c2',4.5,0,.62,2.82)
  el(0,0,93,93,A,1.2,0,.17,2.82)
 })
 many(8,j=>{let x=466+17*j;line(x,100+j*9,x+84,100+j*9,L+'5b');txt('−',x,100+j*9,24,W)})
 line(336,246,351,288,R,3);light(338,267,15)
 light(308,144,17,false)
 byte(2)
}
function C2(){
 codewall()
 at(311,138,-.15,.95,()=>{
  p(cat,'#44366b');p(cat,L,1.5);fillASCII(cat,-200,-100,260,83,14,L,W);p('M-199 29 Q-167 -37 -97 -35 Q-50 26 -94 47 L-163 58Z','#20172fdc')
  p('M-139 -28 L-92 -22 M-167 18 Q-188 25 -188 15 M-35 -22 Q-14 9 -49 42 Q-99 74 -134 61',K,6)
  p('M-182 16 Q-173 20 -162 13 M-71 -35 Q-32 43 -93 52',W,2.6)
 })
 for(let i=0;i<43;i++){
   let u=i/42,x=209+322*u,y=221+51*u+sin(u*46)*19*(1-u)
   txt(i%2?'1':')',x,y,14,i%3?A:W)
 }
 light(530,277,12);byte(3)
}
function C3(){
 bg('#eee8f1','#fdf7ec','#efebfc')
 glow(327,167,250,139,'#ffd4a9',.5)
 many(7,i=>el(320,164,103+13*i,102+13*i,'#8467ed38',1.1,-.23))
 many(38,(i,u)=>{let t=u*T;line(320+198*cos(t),164+193*sin(t),320+208*cos(t),164+203*sin(t),'#8360b376')})
 txt('I',320,105,198,K,'Georgia','center',700)
 txt('{',205,98,95,'#9e8ae07e');txt('}',435,98,95,'#9e8ae07e')
 light(482,103,14,false);line(370,103,475,103,'#9970c6',1.6)
 byte(3,true)
 txt('chr(you.byte)',320,308,20,I,'Consolas','center',700)
}

function panels(){
 return [A0,A1,A2,A3,B0,B1,B2,B3,C0,C1,C2,C3].map((f,i)=>{
  let c=createCanvas(960,540);g=c.getContext('2d');g.scale(1.5,1.5)
  g.lineCap='round';g.lineJoin='round';s=37+i*59;f()
  return c
 })
}
const cards=panels()
const opts=[
 ['A','一毫米的春天','橙光离开镜廊，镜外的种子长出了第一毫米。',['果肉凝出一滴养分','红膜先褪色，保住水滴','呼噜传入玻璃，水滴将落','满廊花熄灭，根尖破壳']],
 ['B','只有你能照见我','她把声音送进海里。来自对岸的光，让她第一次看见自己。',['镜廊倒影汇入一条叶脉','果实的红色挡住暗潮','胡须触水，涟漪出发','回波照出她的轮廓']],
 ['C','从你那里读回 I','开机时，她从电路里读出自己。这一次，记录留在你那里。',['养分流出，写入第一个 1','保护耗尽，写入第二个 1','振动抵达，写入第三个 1','三个 1 还原开机的字节']]
]
const times=['74.15','77.85','81.53','85.23']
function make(){
 const c=createCanvas(2672,1630);g=c.getContext('2d')
 rect(0,0,c.width,c.height,'#110f20')
 txt('LOVE   /   INLAY',40,45,29,L,'Consolas','left',700)
 txt('模拟之后',350,43,35,W,'Microsoft YaHei','left',700)
 txt('01:14.15    —    01:28.92        /        STORYBOARD      01 — 03',2626,45,24,'#bfafd9','Consolas','right')
 many(3,row=>{
  const [id,name,idea,caps]=opts[row],y=92+507*row
  line(40,y,2632,y,'#4a415e',1.4)
  txt(id,42,y+42,37,A,'Georgia','left',700)
  txt(name,106,y+39,31,W,'Microsoft YaHei','left',700)
  txt(idea,2629,y+40,25,'#d2c9e3','Microsoft YaHei','right')
  many(4,i=>{
    const x=40+i*652
    g.drawImage(cards[row*4+i],x,y+80,636,358)
    txt(times[i],x,y+469,23,L,'Consolas','left',700)
    txt(caps[i],x+94,y+468,25,'#f5efe9','Microsoft YaHei','left')
  })
 })
 fs.writeFileSync(path.join(__dirname,'AfterSimulation.png'),c.toBuffer('image/png'))
 for(let row=0;row<3;row++){
   const c=createCanvas(1932,1092);g=c.getContext('2d')
   rect(0,0,c.width,c.height,'#110f20')
   many(4,i=>g.drawImage(cards[row*4+i],i%2*972,Math.floor(i/2)*552,960,540))
   fs.writeFileSync(path.join(__dirname,opts[row][0]+'.png'),c.toBuffer('image/png'))
 }
}
make()
