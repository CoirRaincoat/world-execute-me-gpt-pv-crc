'use strict'
// Two reversed banks of eight apertures, one for each byte of the argument.
// The central gate is also the source of the call's two delimiters.
const {mask,pitch,font,advance,baseline}=require('./mask.cjs')
const {S,E,gate,fade,glow,star,grad,path,line,mix,rand}=require('../Refract/paint.cjs')
const {PI,sin,cos,min,max,abs,exp,atan2,floor}=Math
const TAU=PI*2,step=PI/8,z=[0,520,900,1280],arrive=[390,414,468,518]
const pulse=(f,t,h)=>exp(-(((f-t)/h)**2))
const iris=Array.from({length:16},(_,j)=>{
 const left=j<8,bit=j%8,letter=left?'m':'e',byte=letter.charCodeAt(0).toString(2).padStart(8,'0')
 const angle=-PI/2+(left?-1:1)*(bit+.5)*step
 // Mask 1 clears the low channels on the left. Mask 2 changes only
 // bit 3 (0x08) on the right; mask 3 clears its other low channels.
 const off=byte[bit]==='1'?4:left?1:bit===4?2:3
 return {left,bit,angle,off,byte,letter}
})
const cells=[]
for(let r=0;r<mask.length;r++)for(let c=0;c<mask[r].length;c++)if(mask[r][c]){
 const x=(c-22)*pitch,y=(r-9)*pitch,l=x<0?'m':'e',h=rand(r*45+c+19)
 const lit=iris.filter(a=>a.letter===l&&a.off===4)
 const src=lit[min(lit.length-1,floor((r+.95*h)/19*lit.length))]
 cells.push({x,y,h,l,src,t:567+16*h+19*(1-abs(y)/145)+3*(l==='e')})
}
// The same serif I as the failed edits. Do not ask the viewer to
// decode a logical operator. The surviving gates illuminate its strokes.
{
 const points=[]
 for(let j=-10;j<=10;j++){
   const w=abs(j)>=9?9:abs(j)===8?4:2
   for(let i=-w;i<=w;i++)points.push([i*9.8,j*11.9])
 }
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const core=cells.filter(c=>c.h<.47||abs(c.x)<66).sort((a,b)=>a.x-b.x||a.y-b.y)
 for(const [i,c] of core.entries()){
   c.from=points[floor(i*points.length/core.length)]
   c.t=568+7*rand(i+89)+12*(1-abs(c.y)/145)
 }
}
function camera(f){
 const turn=E(390,428,f),toward=E(460,555,f)
 const yaw=turn*(1.089-.12*S(431,486,f)-.969*toward)
 const tilt=turn*(-.23+.42*S(433,497,f)-.19*E(498,553,f))
 const roll=-.22*turn+.411*S(428,497,f)-.191*E(493,553,f)
 const target=346*turn+341*S(425,467,f)+300*S(468,521,f)+293*E(517,555,f)
 const dist=950+190*S(405,462,f)+428*E(467,551,f)-468*E(542,590,f)
 const C=cos(yaw),D=sin(yaw),U=cos(tilt),V=sin(tilt),R=cos(roll),L=sin(roll)
 const join=1-S(537,588,f)
 return (x,y,d)=>{
   const v=(d-target)*join,A=x*C+v*D,B=x*D-v*C,H=y*U-B*V
   const k=1100/max(65,dist+B*U+y*V)
   return [800+k*(A*R-H*L),430+k*(H*R+A*L),k]
 }
}
const face=(x,y)=>[800+x,430+y,1]
function plane(P,i,f){
 const d=z[i],scale=d/z[3],grow=i===1?.06+.94*S(390,416,f):1
 const s=scale*grow
 return (a,r,t=0,oz=0)=>P((r*cos(a)-t*sin(a))*s,(r*sin(a)+t*cos(a))*s,d+oz*s)
}
function glyph(g,p,a,r,t,turn,ch,size,ink){
 const [x,y]=p(a,r,t)
 if(x< -90||x>1690||y< -90||y>990)return
 const c=cos(turn),s=sin(turn)
 const b=p(a,r+c,t+s),d=p(a,r-s,t+c)
 g.save()
 g.transform(b[0]-x,b[1]-y,d[0]-x,d[1]-y,x,y)
 g.fillStyle=ink;g.font='bold '+size+'px Consolas';g.fillText(ch,0,0)
 g.restore()
}
function ring(g,p,a,r,n,chars,size,ink){
 for(let j=0;j<n;j++)glyph(g,p,a+j*TAU/n,r,0,PI/2,chars[j%chars.length],size,ink)
}
function rim(g,p,r,ink,w,d=0){
 g.beginPath()
 for(let j=0;j<=104;j++){
   const [x,y]=p(j*TAU/104,r,0,d)
   if(j)g.lineTo(x,y);else g.moveTo(x,y)
 }
 g.strokeStyle=ink;g.lineWidth=w;g.stroke()
}
function fire(g,P,f,i){
 const t=arrive[i-1],u=arrive[i]
 const adv=S(t,u,f)
 if(adv<=0)return
 const from=z[i-1],to=z[i]
 const ray=(a,r,t,k)=>{
   const d=mix(from,to,k)
   return P((r*cos(a)-t*sin(a))*d/z[3],(r*sin(a)+t*cos(a))*d/z[3],d)
 }
 g.save();g.globalCompositeOperation='screen'
 for(const node of iris){
   if(node.off<i)continue
   const a=node.angle
   for(let j=-2;j<=2;j++){
     const R=310+29*j,slope=j*4
     const A=ray(a,R,slope,0),B=ray(a,R,slope,adv)
     const ink=j%2?'#ba97ff':'#ffce90'
     const q=grad(g,...A.slice(0,2),...B.slice(0,2),ink+'18',ink+'69','#fff3c9b8')
     line(g,A,B,q,j===0?2:1)
     const v=(.033*(f-t)+rand((node.bit+7)*15+j))%1
     if(v<adv)line(g,ray(a,R,slope,max(0,v-.054)),ray(a,R,slope,v),'#fff9dd',2.1)
   }
   path(g,[ray(a,249,-31,0),ray(a,249,-31,adv),ray(a,377,31,adv),ray(a,377,31,0)],'#ffb48910')
   if(node.off===i&&f>=u-2){
     const [x,y]=ray(a,310,0,1)
     glow(g,x,y,70,70,'#ff2e25',pulse(f,u+2,9))
   }
 }
 g.restore()
}
// Lancet arches are made from pairs of curved or sloping printing marks.
// They converge on a chevron. Neighbouring arches share a foot.
function petal(g,p,a,live,warm,i){
 const long=i===3,ink=live?'#fff1bd':warm?'#ff7d56':'#a894f8'
 const stroke=live?'#eb975e':warm?'#cc4054':'#7260cb'
 const h=long?190:153,r=long?219:236
 const apex=r+h
 const pts=[]
 for(const s of [-1,1])for(let b=0;b<=9;b++){
   const k=s<0?b/9:1-b/9
   const t=(42+9*sin(k*PI)-42*k**3)*s
   pts.push(p(a,r+h*k,t))
 }
 path(g,pts,live?'#ff963c16':warm?'#79132725':'#3e2f8227')
 path(g,pts,stroke+'ad',1.15)
 for(const s of [-1,1]){
   for(let j=0;j<9;j++){
     const k=(j+.45)/9,t=s*(42+9*sin(k*PI)-42*k**3)
     const v=s*(9*PI*cos(k*PI)-126*k*k)/h
     const c=j===0?'+':j===7||j===8?'|':j%3===1?':':s>0?'(':')'
     glyph(g,p,a,r+h*k,t,atan2(v,1)-PI/2,c,24,ink)
   }
   glyph(g,p,a,apex-47,s*14,0,s<0?'/':'\\',22,stroke)
   glyph(g,p,a,r+25,s*20,PI/2,s<0?'[':']',26,stroke)
 }
 glyph(g,p,a,apex-9,0,0,'>',30,ink)
 glyph(g,p,a,apex+7,0,0,'+',22,ink)
 glyph(g,p,a,r+16,0,PI/2,'*',32,ink)
}
function plate(g,P,f,i){
 const p=plane(P,i,f),t=arrive[i],spark=pulse(f,t,7),hit=S(t-3,t+6,f)
 const shade=1-S(550,591,f)
 const spin=(i===2?-1:1)*(1.75*(1-E(t-37,t+4,f))+.18*(1-S(t-9,t+12,f)))
 const w=f-t,orbit=(i===2?-1:1)*(.0019*w+.36*E(534,588,f))
 const outer=i===3
 const [x,y,k]=p(0,0),size=k*(z[i]/z[3])
 const hue=i===2?'#815cee':'#ff8049'
 glow(g,x,y,454*size,454*size,hue,.14+.52*spark)
 const cool=outer?'#d0bcff':'#a695e4',gold='#ffc989'
 const tint=hit>.44?gold:cool
 rim(g,p,423,'#8a66ff95',1.6,20)
 rim(g,p,424,hit>.44?'#ef9e6faa':'#cebbffac',1.3)
 rim(g,p,385,'#ae91ff75',1.2)
 rim(g,p,214,'#ffb97a85',1.1)
 ring(g,p,orbit+spin,405,144,'1:0:11:0:',25,tint)
 ring(g,p,-orbit*.98-spin,220,88,'|::+::',25,'#cabfff')
 for(const node of iris){
   const a=node.angle+spin
   const live=node.off>i&&hit>.44,burn=node.off===i&&hit>.44
   const [x0,y0]=p(a,302)
   const inc=pulse(f,t+2,9)
   petal(g,p,a,live,burn,i)
   if(burn||live)glow(g,x0,y0,63*size,72*size,burn?'#ff2514':'#ff8834',burn?.18+.78*inc:.28+.54*inc)
   const ch=node.off<=i?'0':'1'
   glyph(g,p,a,304,0,PI/2,ch,68,burn?'#ff603e':live?'#fff4ce':'#c4bafc')
   glyph(g,p,a,341,0,PI/2,'*',31,live?'#ffb872':'#b0a4e9')
   const b=node.angle+.5*step-spin
   for(let j=0;j<8;j++)glyph(g,p,b,240+j*22,0,PI/2,node.byte[j],21,j===node.bit?'#fff8d4':'#a385d6')
 }
 fade(g,shade,()=>{
   ring(g,p,-orbit-spin,163,54,'<>:()::',31,'#b5acff')
   ring(g,p,orbit+spin,109,40,'1|0|11||',24,gold)
   fade(g,1-S(501,521,f),()=>glyph(g,p,0,0,0,spin,'&',131,hit>.5?'#fff4c3':'#c7b7ff'))
 })
 if(outer)halo(g,p,f)
}
function halo(g,p,f){
 const flare=pulse(f,573,13),o=E(526,588,f)
 const move=.0027*(f-552)+.21*E(535,579,f)
 fade(g,S(510,543,f),()=>{
   rim(g,p,441,'#ffcc8490',1.55)
   ring(g,p,-move,449,192,'|:-:|:.:',27,'#ffd8a6')
   ring(g,p,move*.54,521,154,':::.*.::',21,'#c2b7ffbb')
   for(let j=0;j<32;j++){
     const a=j*step*.5+move
     const h=(j%4===0?289:j%2===0?133:64)*o
     const A=p(a,435),B=p(a,449+h)
     line(g,A,B,grad(g,...A.slice(0,2),...B.slice(0,2),'#fff3c5','#f9986a00'),1.5)
     for(let n=0;n<(j%4===0?8:3);n++){
       glyph(g,p,a,454+(21*n+8)*o,0,PI/2,'+|:1*|:+ '[n],n===0?36:22,n===0?'#fff8cf':'#ffbf89')
     }
     if(j%4===0){
       for(let s of [-1,1]){
         for(let n=0;n<10;n++){
           const k=n/9,b=(64*(1-k)+16*sin(k*2*PI))*s
           glyph(g,p,a,449+214*k*o,b*o,PI/2-.32*s,'()|:|::|:+'[n],25,'#bfacfd')
         }
       }
       glyph(g,p,a,449+246*o,0,0,'>',39,'#ffe1b0')
       const [x,y]=p(a,446);star(g,x,y,7+11*flare,true)
     }
   }
 })
}
function wheel(g,P,f){
 const bright=pulse(f,571,15),p=P(0,0,z[3]),lock=S(522,579,f)
 g.save();g.textAlign='center';g.textBaseline='middle'
 if(f>=515){
   glow(g,p[0],p[1],817,580,'#7951ff',.27*lock)
   glow(g,p[0],p[1],537,531,'#ff9c47',.46*bright)
 }
 for(let i=1;i<=3;i++){
   fade(g,1-S(519,550,f),()=>fire(g,P,f,i))
   const on=S(arrive[i]-(i===1?26:51),arrive[i]-9,f)
   const low=i===1?.35:i===2?.53:1
   fade(g,on*mix(1,low,S(531,584,f)),()=>plate(g,P,f,i))
 }
 if(f>=513){
   const alpha=S(513,546,f)
   glow(g,800,430,420,290,'#100a28',alpha)
   glow(g,800,430,446,244,'#170e31',alpha)
   for(const s of [-1,1])glow(g,800+s*178,430,296,247,'#0d0721',.94*S(577,622,f))
   const strike=pulse(f,568,12)
   glow(g,800,430,816,108,'#fa7044',strike*.39)
   glow(g,800,430,755,3,'#ffd990',strike*.72)
   if(f<606)star(g,800,430,23*strike,true)
 }
 g.restore()
}
function window(g,f){wheel(g,face,f)}
function type(g,f){
 g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 23px Consolas'
 const size=1100/(1568-468*E(542,590,f))
 for(const sign of [-1,1]){
   glow(g,800+sign*154,430,209,179,'#ff7144',.28*S(588,625,f))
 }
 for(const cell of cells){
   const {x,y,h,t,src,l,from}=cell
   if(f<t&&!from)continue
   const duration=from?34+7*h:31
   const v=S(t,t+duration,f),trail=S(t+5,t+duration+5,f)
   const A=src.angle,m=302+22*(h-.5)
   const loc=k=>{
     if(from){
       const q=1.16*size
       const bend=sin(k*PI)*(h-.5)*123
       return [800+mix(from[0]*q,x,k),430+mix(from[1]*q,y,k)+bend]
     }
     const r=m*(1-k)*size,a=A+.28*sin(k*PI)*(l==='m'?1:-1)
     return [800+r*cos(a)+k*x,430+r*sin(a)+k*y]
   }
   const p=loc(v)
   if(v>0&&v<1)line(g,p,loc(trail),'#ffbe7361',1.2)
   const char=v>.46?l:from?abs(from[0])<23?'1':'+':'1'
   const ink=v>.82?'#fff9d9':v>.28?'#ffbd76':'#fff4cf'
   g.fillStyle=ink
   if(from&&v<.46){
     fade(g,S(519,536,f),()=>{
       g.font='bold '+Math.round(19+12*v)+'px Consolas';g.fillText(char,p[0],p[1])
     })
   }else g.fillText(char,p[0],p[1])
 }
 g.restore()
}
function brackets(g,f){
 const close=E(635,665,f)
 fade(g,S(635,647,f),()=>{
   for(const s of [-1,1]){
     const x=800+s*(1.5*advance+233*(1-close)),y=430
     glow(g,x,y,122,284,'#ff7944',.32)
     g.save();g.translate(x,y);g.rotate(s*.41*(1-close));g.scale(.6+.4*close,1)
     g.font=font;g.textAlign='center';g.textBaseline='alphabetic'
     g.fillStyle='#ffc881';g.fillText(s<0?'(':')',0,baseline);g.restore()
   }
 })
}
function prism(g,f){
 const P=f>=590?face:camera(f),o=P(0,0,0)
 wheel(g,P,f)
 fade(g,1-S(535,557,f),()=>{
   const flash=pulse(f,389,7)+pulse(f,538,8)
   glow(g,o[0],o[1],320,278,'#ff472e',.44+.38*flash)
   glow(g,o[0],o[1],678,6,'#ffb372',.64+.29*flash)
   star(g,o[0],o[1],28+flash*30,true)
 })
 if(f>=519)type(g,f)
 if(f>=635)brackets(g,f)
}
prism.origin=f=>camera(f)(0,0,0)
prism.window=window
prism.type=type
prism.brackets=brackets
module.exports=prism
