'use strict'
const {PI,cos,sin,sqrt,floor,min,max,exp,abs,pow}=Math,T=PI*2
const K='#141022',L='#c5b6ff',V='#8364ec',R='#ff6942',A='#ffaf7e',W='#fff9eb'
const {clock,nova}=require('../C1-silhouette/light.cjs')
const clamp=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u
const S=(a,b,f)=>{let u=clamp((f-a)/(b-a));return u*u*(3-2*u)}
const E=(a,b,f)=>{let u=clamp((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
const gate=(a,b,c,d,f)=>S(a,b,f)*(1-S(c,d,f))
const seq=(n,F)=>Array.from({length:n},(_,i)=>F(i,i/n))
const rand=n=>{const x=sin(431.9*n+19.2523)*14139.2598;return x-floor(x)}
function fade(g,a,fn){if(a<=.001)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function grad(g,x,y,u,v,...cs){let l=g.createLinearGradient(x,y,u,v);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));return l}
function line(g,p,q,c,w=1){g.beginPath();g.moveTo(...p);g.lineTo(...q);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function dot(g,x,y,r,h,c,w=0,a=0,b=T,turn=0){
 if(r<=.05||h<=.05)return
 g.beginPath();g.ellipse(x,y,r,h,turn,a,b)
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function path(g,points,c,w=0){
 if(points.length<2)return
 g.beginPath();g.moveTo(...points[0])
 for(let j=1;j<points.length;j++)g.lineTo(...points[j])
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function glow(g,x,y,r,h,c,a=1){
 if(a<.005||r<.1||h<.1)return
 g.save();g.translate(x,y);g.scale(r,h)
 const q=g.createRadialGradient(0,0,.003,0,0,1)
 q.addColorStop(0,c);q.addColorStop(.35,c+'87');q.addColorStop(1,c+'00')
 g.globalAlpha*=min(1,a);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()
}
function text(g,s,x,y,size,col,font='Consolas',weight=600,align='center'){
 g.font=weight+' '+size+'px "'+font+'"';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)
}
function star(g,x,y,r,hot){
 if(r<.2)return
 const c=hot?R:V
 glow(g,x,y,5.6*r,5.6*r,c,.40)
 glow(g,x,y,5.4*r,.18*r,hot?A:L,.82)
 nova(g,x,y,r,hot)
}
module.exports={PI,T,K,L,V,R,A,W,clock,nova,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}
