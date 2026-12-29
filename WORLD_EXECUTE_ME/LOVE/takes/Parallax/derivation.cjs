'use strict'
// Each construction is fixed to its own oblique plane in the same world as
// the flight. Coordinates on a plane are expressed in local drawing units.
// Values are those of the first sentence, immediately before update zero.
const {E,S,mix,painter,seq,T}=require('./draw.cjs')
const {tokens,vocab,steps:[m]}=require('../Learn/trace.json')
const {min,max,cos,sin,atan2,abs,exp,sqrt,PI}=Math
const index=tokens.map(t=>vocab.indexOf(t))
const silu=x=>x/(1+exp(-x))
module.exports=function derive(g,f,{map},{edge,hue,vellum}){
 const {shape,alpha,ball,glow,mark}=painter(g)
 const violet=hue(0),orange=hue(1)
 const e=(a,b)=>E(a,b,f)
 function plane(origin,scale,angle,tilt,range,opacity,fn){
   const [a,b,c,d]=range,life=e(a,b)*(1-e(c,d))
   if(life<.004)return
   const [x,y,k,z]=map(origin)
   const r=k*scale
   if(z<630||x< -500*r||x>1600+500*r||y< -300*r||y>900+300*r)return
   const C=cos(angle),D=sin(angle)
   const p=(u,v,w=0)=>map([origin[0]+scale*(u*C-v*D),origin[1]+scale*(u*D+v*C),origin[2]+scale*(w+tilt*u+.12*v)])
   function write(s,u,v,em,col=edge,al=.96,style='italic',family='Cambria'){
     const P=p(u,v),U=p(u+1,v),V=p(u,v+1)
     if(P[2]*em*scale<6||P[0]<-350||P[0]>1950)return
     g.save()
     g.transform(U[0]-P[0],U[1]-P[1],V[0]-P[0],V[1]-P[1],P[0],P[1])
     mark(s,[0,0],em,col,al,0,family,style)
     g.restore()
   }
   const line=(pts,col=violet,w=1.5,al=.65)=>shape(pts.map(q=>p(...q)),col,w===0?0:max(.87,w*r),al)
   const curve=(fn,col,w,al,n=44)=>line(seq(n,fn),col,w,al)
   const dot=(x,y,r0,c=orange,a=.94,z=0)=>{const q=p(x,y,z),s=r0*q[2]*scale;ball(q,s,c,a);if(s>3)glow(q,5*s,c,a*.29)}
   function brackets(x,y,w,h,col=violet){
     for(const side of [-1,1]){
       const X=x+side*w/2,t=y-h/2,b=y+h/2
       line([[X-side*10,t],[X,t],[X,b],[X-side*10,b]],col,2.5,.92)
     }
   }
   alpha(life*opacity*S(630,1250,z),()=>fn({line,curve,write,dot,brackets,r}))
 }
 // P is one-hot, E is dense. A pulse travels from the selected vocabulary
 // column to the corresponding eight signed coordinates of X = PE.
 plane([592,795,2600],2.93,.045,-.19,[487,512,563,594],.82,({line,curve,write,dot,brackets})=>{
   const col=j=>-173+j*13.6,row=i=>-30+i*27
   brackets(-57,-1,265,113)
   brackets(193,-1,144,113)
   write('X = PE',-118,-88,44)
   write('4 × 18',-65,78,21,vellum,.83,'normal')
   write('4 × 8',193,78,21,vellum,.83,'normal')
   for(let i=0;i<4;i++){
     const y=row(i)-12,x=col(index[i]),on=e(494+i*4,520+i*4)
     write(tokens[i],-249,y,23,edge,.85,'italic bold')
     for(let j=0;j<vocab.length;j++){
       if(j===index[i]){dot(x,y,6.3,orange);continue}
       dot(col(j),y,1.63,violet,.66)
     }
     const route=t=>[mix(x,128,t),y-11*sin(PI*t)]
     curve(route,orange,1.3,.58*on)
     if(on>0&&on<1)dot(...route(on),4,orange)
     for(let j=0;j<8;j++){
       const v=m.embedding[i][j],X=140+j*15
       const c=v<0?orange:violet
       line([[X,y+10*v*on],[X,y-10*v*on]],c,8,.28+.67*on)
     }
   }
 })
 // First RMS scale is exactly one at update zero. The two envelopes share
 // eight abscissas, switching from the raw 'miss' vector to x / rms(x).
 plane([2830,-1120,2740],3.32,.085,.11,[489,514,553,579],.85,({line,write,dot})=>{
   const u=e(504,549)
   write('x',-92,-48,39)
   line([[-209,-25],[32,-25]],edge,2.15,.93)
   line([[-208,5],[-199,5],[-192,24],[-183,-14],[30,-14]],edge,1.85,.94)
   write('mean(x²) + ε',-79,9,32)
   const point=(i,q)=>[62+26*i,9-47*mix(m.embedding[3][i],m.norm1[3][i],q)]
   line([[45,9],[277,9]],edge,1.4,.73)
   for(let j=0;j<8;j++){
     const [x,y]=point(j,u),c=y>9?orange:violet
     if(j)line([point(j-1,0),point(j,0),point(j,u),point(j-1,u)],c,0,.18)
     line([[x,9],[x,y]],c,2.6,.91)
     dot(x,y,3.9,c)
   }
   line(seq(7,(_,i)=>point(i,0)),edge,1.4,.54)
   line(seq(7,(_,i)=>point(i,u)),violet,2.3,.92)
 })
 // RoPE on the first pair of head zero, in standard y-up coordinates.
 // Each key rotates through its position in radians, in sync with flight.
 plane([-1250,-1030,3900],3.57,-.065,-.18,[508,539,584,611],.82,({line,write,curve,dot,brackets})=>{
   const u=e(544,615)
   const wheel=(a,r)=>[-137+cos(a)*r,-r*sin(a)]
   line([[-278,0],[9,0]],violet,1.45,.66)
   line([[-137,-129],[-137,129]],violet,1.45,.66)
   for(let i=0;i<4;i++){
      const a=atan2(m.kRaw[i][1],m.kRaw[i][0]),v=50+i*20,b=a+i*u
      const col=i===2?orange:violet
      curve(t=>wheel(t*T,v),col,1.2,.44,64)
      if(i>0){
        curve(t=>wheel(mix(a,b,t),v),col,5.4,.92)
        line([wheel(a,v),wheel(a,0)],col,1.2,.57)
      }
      line([wheel(0,0),wheel(b,v)],col,1.9,.94)
      dot(...wheel(b,v),i===2?7:4.5,col)
   }
   for(let i=0;i<48;i++)line([wheel(i*T/48,114),wheel(i*T/48,i%4?119:125)],violet,1.2,.7)
   write('R(θ)',112,-67,43)
   brackets(130,8,234,90)
   for(const [i,t] of ['cos θ','−sin θ','sin θ','cos θ'].entries())write(t,77+(i%2)*108,i<2?-13:29,31)
   write('θ = pω',114,84,30,orange)
 })
 // Values fork from the upright embedding profiles. The literal Wv matrix
 // is seen in relief. Its columns split into the two four-channel heads.
 plane([2550,1330,3520],3.67,-.28,.39,[501,532,570,596],.81,({line,write,dot})=>{
   const pt=(i,j,z=0)=>[(j-3.5)*26+(i-3.5)*13,(i-3.5)*21-z,z*.75]
   const spread=e(515,563)
   for(let i=0;i<8;i++){
     line([pt(i,-.6),pt(i,7.6)],violet,1.35,.66)
     line([pt(-.5,i),pt(7.5,i)],violet,1.3,.56)
   }
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const val=m.weights[i][j],q=pt(i,j,val*spread*79),c=val<0?orange:violet
     line([pt(i,j),q],c,5.4,.82)
     line([pt(i,j),q],edge,1.1,.74)
     dot(q[0],q[1],2.5,c,.94,q[2])
   }
   write('V =',-189,-113,39)
   write('X',-138,-113,39)
   line([[-144,-137],[-135,-143],[-126,-137]],edge,2,.86)
   write('W',-104,-113,39)
   write('v',-83,-100,23)
 })
 // A key above the causal diagonal receives minus infinity BEFORE softmax.
 // Disc area tracks the measured attention weight on each row.
 plane([2280,1020,5550],4.14,.036,.23,[533,567,635,664],.86,({line,write,dot,brackets})=>{
   brackets(-140,0,215,197)
   const side=45
   for(let i=0;i<4;i++){
     const y=(i-1.5)*side,u=e(542+8*i,577+8*i)
     for(let j=0;j<4;j++){
       const x=-140+(j-1.5)*side,w=m.heads[0][i][j]
       if(j>i)write('−∞',x,y,22,orange,.9,'normal')
       else{
         line([[x-20,y-20],[x+20,y-20],[x+20,y+20],[x-20,y+20]],violet,0,.14)
         dot(x,y,18*sqrt(w*u),i===3&&j===2?orange:violet)
       }
     }
     if(i===3)line([[-270,y+23],[15,y+23]],orange,2.4,.87*u)
   }
   write('M',49,-21,48)
   write('ij',74,-7,24)
   write('=',103,-21,35)
   write('−∞',160,-22,47,orange,.94,'normal')
   write('j > i',123,32,34)
 })
 // Weighted value sum. Show the four measured incoming vectors as a
 // tip-to-tail construction, projected onto channels 0 and 1.
 plane([-1570,-1075,6620],4.36,-.115,-.15,[570,598,630,657],.79,({line,write,dot})=>{
   const path=[[-115,0]],a=m.heads[0][3]
   for(let j=0;j<4;j++){
      const [x,y]=path[j],X=x+153*m.v[j][0]*a[j],Y=y-153*m.v[j][1]*a[j]
      path.push([X,Y])
   }
   const mid=path.reduce((v,p)=>v+p[1],0)/5
   for(const p of path)p[1]-=mid
   for(let j=0;j<4;j++){
     const u=e(576+6*j,597+6*j),[x,y]=path[j],[X,Y]=path[j+1],c=j===2?orange:violet
     line([[x,y],[mix(x,X,u),mix(y,Y,u)]],c,3.8,.93)
     dot(x,y,5,c,u)
   }
   line([path[0],path[4]],edge,1.6,.93)
   dot(...path[4],7,edge)
   write('(AV)',69,-29,43)
   write('i',117,-16,24)
   write('=',15,33,34)
   write('Σ',51,33,38)
   write('j',52,64,20)
   write('a',92,33,38)
   write('ij',112,46,22)
   write('v',138,33,38)
   write('j',151,47,22)
 })
 // C is the concatenated context. Follow the residual bypass from x to y
 // in each of the eight channels before the two streams are gated.
 plane([3400,-1830,9720],4.94,-.18,.19,[636,658,679,699],.65,({line,write,dot,curve})=>{
   const s=e(643,678)
   write('Y = X + CW',-37,-89,43)
   write('o',86,-76,25)
   for(let j=0;j<8;j++){
     const v=m.embedding[3][j],w=m.residual1[3][j],x=(j-3.5)*42
     const path=u=>[x-48+96*u,(j-3.5)*11-43*mix(v,w,S(.18,.83,u))]
     const col=w-v<0?orange:violet
     curve(path,col,2.8,.88)
     dot(...path(0),3.5,edge,.75)
     dot(...path(s),5,col)
   }
 })
 // The same sixteen products that set the fin lengths. Each dot sits on
 // the SiLU transfer function. Its signed vertical whisker leads to gσ(g)u.
 plane([-1290,-1080,10700],4.66,-.17,-.18,[628,666,702,738],.82,({line,write,curve,dot})=>{
   const pt=(x,y)=>[x*91,39-y*72]
   line([pt(-2.7,0),pt(2.5,0)],vellum,1.55,.7)
   line([pt(0,-1.82),pt(0,2.3)],vellum,1.55,.7)
   for(let j=-2;j<=2;j++)line([pt(j,0),pt(j,-.09)],edge,1.4,.8)
   curve(t=>{const x=-2.7+5.1*t;return pt(x,silu(x))},edge,3.4,.95,66)
   write('g σ(g)',-127,-47,46)
   for(let j=0;j<16;j++){
     const x=m.gate[3][j],y=silu(x),z=m.swiglu[3][j],u=e(649+j*.8,684+j*.48),col=z<0?orange:violet
     const out=pt(x,mix(y,z,u))
     line([pt(x,y),out],col,2.45,.83)
     dot(...pt(x,y),3.2,edge,.8)
     dot(...out,4.8,col,u)
   }
 })
 plane([2500,795,11500],4.13,.044,.22,[642,674,718,743],.81,({line,write,dot})=>{
   write('SiLU(g)',-96,-76,44)
   write('⊙',1,-76,36,orange,.97,'normal','Segoe UI Symbol')
   write('u',48,-76,44)
   line([[-242,-31],[240,-31]],vellum,1.5,.63)
   for(let j=0;j<16;j++){
      const x=(j-7.5)*29,key=m.gate[3][j],a=silu(key),b=m.up[3][j],v=m.swiglu[3][j]
      const u=e(658+j*.65,695+j*.6),c=v<0?orange:violet
      const left=[x-11,36-a*29],right=[x+11,36-b*29],tip=[x,36-v*66*u]
      line([left,tip,right,[x,36]],c,0,.35)
      line([left,tip,right],c,1.65,.91)
      dot(...tip,3.35,c)
   }
 })
}
