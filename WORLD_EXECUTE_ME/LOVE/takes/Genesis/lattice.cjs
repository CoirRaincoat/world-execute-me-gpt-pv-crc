'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {PI,T,K,W,A,S,E,gate,mix,rand,fade,line,path,dot,glow,text}=require('../Refract/paint.cjs')
const {cos,sin,min,max,abs,sqrt,pow,exp,floor}=Math
const {memory}=require('../Refract/memory.cjs')
const symbols=' .:;!*#%@$'
const ink='#322052',indigo='#6547a1',gold='#c57537'
const atlas=new Map()
function raster(c){
 if(atlas.has(c))return atlas.get(c)
 const tex=createCanvas(96*27,46),ctx=tex.getContext('2d')
 ctx.font='bold 37px Consolas';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=c
 for(let i=0;i<95;i++)ctx.fillText(String.fromCharCode(i+32),i*27+13.5,23)
 atlas.set(c,tex);return tex
}
function glyph(g,c,p,x,y,w,h){
 if(!p||p===' '||w<.7||h<.7)return
 g.drawImage(raster(c),(p.charCodeAt(0)-32)*27,0,27,46,x-.38*w,y-.62*h,w*.76,h*1.24)
}
// Render the negative space between two intersecting arches, in variable-density
// type. Each column belongs to an actual turn of the outer cylinder.
function archTexture(){
 const tex=createCanvas(864,1200),g=tex.getContext('2d')
 const nx=54,ny=48
 g.font='bold 23px Consolas';g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<nx;i++){
   const x=2*(i+.5)/nx-1
   for(let j=0;j<ny;j++){
      const y=j/ny,u=i*16+8,v=25*j+13
      const a=abs(x),r=Math.hypot(x,2.2*(y-.48))
      const outer=abs(x)> .885,near=abs(x)>.76
      const swing=pow(abs(sin(PI*(x+1)/2)),.57)
      const k=(y-.61)+.41*swing
      let p='',color=indigo
      if((y>.91||y<.05)&&i%3!==1)p=j%2?'=':':'
      if(k<-.12||near){
        const q=abs(.5+.5*sin(x*8+y*17)*cos(y*27-x*11))
        p=symbols[floor((.31+.66*q)*9)]
        if(!near&&r<.67)p=''
      }
      if(k<-.055&&k>-.18)p=(a<.045?'*':k<-.124||k>-.09?a<.49?'=':x<0?'/':'\\':':')
      if(k<0&&k>-.022){color=gold;p='+'}
      if(outer)p= i%2?'|':String((j>>1)%2)
      if(near&&y>.68&&y<.83)p='-=+::'.charAt(j%5)
      if(j===3||j===4||j===43)p=':==+:  '.charAt(i%7)
      if(near&&j%14===0){p='@';color=gold}
      if(abs(y-.613)<.032&&a>.52){p='0';color=gold}
      if(r<.49 && y<.38){
        const d=sqrt(x*x+4.85*(y-.237)**2)
        if(d<.27){
           p=abs(d-.231)<.032?'o':d<.06?'@':abs(x)<.053||abs(y-.237)<.022?'*':' '
           color=gold
        }else if(d<.4)p='.'
      }
      if(!p)continue
      g.fillStyle=color;g.fillText(p,u,v)
   }
 }
 return tex
}
let arcade
function vault(g,f,e){
 const theta=e.theta,v=gate(40,92,627,691,f)
 if(v<.001)return
 arcade??=archTexture()
 const rot=theta*.20-.21,zoom=.10*gate(99,151,191,260,f)+.24*gate(452,564,634,673,f)
 const drift=72*cos(theta*.94)
 fade(g,v,()=>{
   for(let n=-3;n<=3;n++){
      for(let j=0;j<27;j++){
        const a=n*.91+rot+(j/27-.5)*.91,b=a+.91/27
        if(a< -1.39||a>1.39)continue
        const P=(a)=>{let m=(1+zoom)*1554/(875+703*cos(a));return [800+drift+1120*sin(a)*m,m]}
        const [x,q]=P(a),[X]=P(b)
        if(x>1680||X< -80)continue
        const h=895*q,y=515-664*q+29*sin(theta*.83)
        fade(g,(.083+.39*S(213,907,abs(x-800)))*(.9+.08*cos(a*3)),()=>{
            g.drawImage(arcade,32*j,0,32,1200,x,y,X-x+.13,h)
        })
      }
   }
 })
}
// Two counter-rotating rings. The longitudes intersect the same angular
// samples as the casting. Cells reuse the live I/O byte as it changes.
function band(g,f,e,proj){
 const bits=memory(f).toString(2).padStart(8,'0'),t=e.theta
 const tape='  <'+bits+'>  :  +  *  ==  { me }  *  '
 const N=152
 fade(g,.87,()=>{
   for(let i=0;i<N;i++){
     const a=i*T/N+.4*t
     const [x,y]=proj(a,41)
     if(x< -30||x>1630||y< -40||y>555)continue
     const [X,Y]=proj(a+.01,41)
     const [x1,y1]=proj(a,42)
     const z=Math.hypot(x1-x,y1-y)
     const c=tape[i%tape.length]
     g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x))
     glyph(g,i%tape.length<12?ink:gold,c,0,0,25*z,26*z)
     g.restore()
     const [u,v]=proj(a,-27)
     glyph(g,indigo,i%4?':':'*',u,v,15*z,18*z)
   }
 })
}
function platter(g,f,e,x,y,r,pitch){
 const bits=memory(f).toString(2).padStart(8,'0')
 const story=' { '+bits+' }  >>  '+bits+'  ,  *  .   '
 const t=e.theta
 for(let i=0;i<156;i++){
   const a=i*T/156+.51*t,u=cos(a),v=sin(a),k=y+(r-76)*pitch*v
   const xx=x+(r-76)*u
   const dx=-v,dy=pitch*u,sc=Math.hypot(dx,dy)
   if(sc<.34)continue
   g.save();g.translate(xx,k)
   g.transform(dx,dy,u*1.21,v*.77,0,0)
   glyph(g,i%story.length<13?ink:indigo,story[i%story.length],0,0,26,24);g.restore()
 }
 for(let i=0;i<178;i++){
   const a=i*T/178+t*.51,u=cos(a),v=sin(a)
   if(v<.06)continue
   const p=(i%9===0?'#':i%3===0?'+':'=')
   glyph(g,'#fff2c8',p,x+(r+4)*u,y+(r+1)*pitch*v+26,v*24,21)
 }
 for(let j=0;j<8;j++){
   for(let i=0;i<22;i++){
     const a=t+j*T/8+i/22*1.08,b=153+i/22*(r-284)
     const c=bits[(i+j)%8]
     const u=x+b*cos(a),v=y+b*pitch*sin(a)
     if(i%3||j%2===0)glyph(g,c==='1'?gold:indigo,c,u,v,17,15)
   }
 }
}
module.exports={glyph,vault,band,platter}
