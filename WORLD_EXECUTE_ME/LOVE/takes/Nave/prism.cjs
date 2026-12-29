'use strict'
// A bank of sixteen shutters. Looking outward from the emitter, each
// half of the rose reads top to bottom, most significant bit first.
// Each mask is an operand. The word seen by the next pane is the result.
const {mask,pitch,font,advance,baseline}=require('./mask.cjs')
const {S,E,gate,fade,glow,star,grad,path,line,mix,rand}=require('../Refract/paint.cjs')
const {PI,sin,cos,max,exp,atan2}=Math
const TAU=PI*2,step=PI/8,z=[0,520,860,1280],arrive=[390,417,463,511]
const pulse=(f,t,h)=>exp(-(((f-t)/h)**2))
const gates=[0xffff,0x6dff,0xfff7,0xff6d]
const words=gates.map((_,i)=>gates.slice(0,i+1).reduce((n,m)=>n&m))
const bytes=[words[3]>>8,words[3]&255]
const argument=String.fromCharCode(...bytes)
if(argument!=='me')throw Error('Rose aperture mismatch')
const iris=Array.from({length:16},(_,j)=>{
 const side=j>>3,bit=j&7
 const angle=-PI/2+(side?1:-1)*(bit+.5)*step
 const channel=1<<(15-j)
 const pass=words.map(word=>!!(word&channel))
 const off=pass.indexOf(false)
 return {side,bit,angle,off:off<0?4:off,pass}
})
const cells=[]
for (let r=0;r<mask.length;r++)for(let c=0;c<mask[r].length;c++)if(mask[r][c]){
 const x=(c-22)*pitch,y=(r-9)*pitch,side=x<0?0:1
 cells.push({x,y,ch:argument[side]})
}
function camera(f){
 const turn=E(390,431,f),toward=E(471,553,f)
 const yaw=turn*(1.147-.09*S(431,486,f)-1.057*toward)
 const tilt=turn*(.123-.274*S(428,484,f)+.151*S(485,552,f))
 const roll=-.182*turn+.327*S(430,493,f)-.145*S(493,554,f)
 const target=534*turn+110*S(425,466,f)+64*S(468,506,f)+572*E(506,558,f)
 const init=1100*425/230-1280
 const dist=init+(1150-init)*S(390,437,f)+156*S(421,490,f)+306*S(479,550,f)-512*E(540,590,f)
 const C=cos(yaw),D=sin(yaw),U=cos(tilt),V=sin(tilt),R=cos(roll),L=sin(roll)
 function P(x,y,d=1280){
   const v=d-target,A=x*C+v*D,B=-x*D+v*C,H=y*U-B*V
   const depth=dist+B*U+y*V,k=1100/max(65,depth)
   return [800+k*(A*R-H*L),430+k*(H*R+A*L),k,depth]
 }
 P.roll=roll
 return P
}
function rose(f){
 const P=camera(f),[x,y,k]=P(0,0,1280)
 return {x,y,r:k*425,roll:P.roll,P}
}
const face=(x,y)=>[800+x,430+y,1]
const depthOf=(i,f)=>i===0?0:mix(z[i],1280,E(516,558,f))
function plane(P,i,f){
 // Only the inner shutters slide into the masonry, on guides parallel
 // to the optical axis. The fixed rose shares the nave camera exactly.
 const s=z[i]/z[3],depth=depthOf(i,f)
 return (a,r,t=0,oz=0)=>P((r*cos(a)-t*sin(a))*s,(r*sin(a)+t*cos(a))*s,depth+oz*s)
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
 const start=depthOf(i-1,f),end=depthOf(i,f)
 const ray=(a,r,t,k)=>{
   const d=mix(from,to,k)
   return P((r*cos(a)-t*sin(a))*d/z[3],(r*sin(a)+t*cos(a))*d/z[3],mix(start,end,k))
 }
 g.save();g.globalCompositeOperation='screen'
 for(const node of iris){
   if(!node.pass[i-1])continue
   const a=node.angle
   for(let j=-1;j<=1;j++){
     const R=310+29*j,slope=j*4
     const A=ray(a,R,slope,0),B=ray(a,R,slope,adv)
     const ink=j%2?'#c3adff':'#ffd797'
     const q=grad(g,...A.slice(0,2),...B.slice(0,2),ink+'48',ink+'96','#fff3c9cf')
     line(g,A,B,q,j===0?2.25:.95)
     const v=(.033*(f-t)+rand((node.bit+7)*15+j))%1
     if(v<adv)line(g,ray(a,R,slope,max(0,v-.054)),ray(a,R,slope,v),'#fff9dd',2.1)
   }
   path(g,[ray(a,249,-31,0),ray(a,249,-31,adv),ray(a,377,31,adv),ray(a,377,31,0)],'#ffb48910')
   if(adv<1){
     const [x,y]=ray(a,310,0,adv)
     glow(g,x,y,27,25,'#ffc374',.62)
   }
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
 path(g,pts,live?'#ff963c33':warm?'#951f3364':'#4430944c')
 path(g,pts,stroke+'cf',1.45)
 // Diamond facets sit between the leading and the aperture.
 for(const s of [-1,1]){
   const glass=live?s===1?'#ffca7150':'#ea705062':warm?'#b4143e56':s===1?'#887bd34e':'#5c319356'
   path(g,[p(a,r+15),p(a,r+52,s*39),p(a,r+96,s*36),p(a,r+122),p(a,r+86,s*20)],glass)
   path(g,[p(a,apex-12),p(a,apex-48,s*25),p(a,apex-43),p(a,apex-65)],glass)
 }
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
 const p=plane(P,i,f),t=arrive[i],spark=pulse(f,t+1,7),hit=S(t-2,t+5,f)
 const outer=i===3,spin=(i===2?-1:1)*(.0017*(f-390)+.19*E(526,588,f))
 const [x,y,k]=p(0,0),size=k*(z[i]/z[3])
 const hue=i===2?'#815cee':'#ff8049'
 if(hit>0)glow(g,x,y,454*size,454*size,hue,.14*hit+.58*spark)
 // The bezel remains seated in the last bay even before the light arrives.
 const contour=[]
 for(let j=0;j<=96;j++)contour.push(p(j*TAU/96,424))
 path(g,contour,outer?'#180d34d9':'#170e384b')
 rim(g,p,425,'#8060dd96',2.6,14)
 rim(g,p,424,hit>.44?'#ef9e6fcc':'#cebbffac',1.8)
 rim(g,p,385,'#ae91ff75',1.2)
 rim(g,p,214,'#ffb97a85',1.4)
 ring(g,p,spin,405,144,'+|:-:|:-:',25,hit>.44?'#ffce8f':'#b7a3f3')
 ring(g,p,-spin,220,88,'|::+::',25,'#cabfff')
 for(const node of iris){
   const a=node.angle,live=node.pass[i]&&hit>.44,burn=node.off===i&&hit>.44&&f<t+18
   const [x0,y0]=p(a,304)
   petal(g,p,a,live,burn,i)
   if(burn||live)glow(g,x0,y0,63*size,72*size,burn?'#ff2514':'#ff8834',burn?.18+.78*spark:.28+.54*spark)
   const ch=node.pass[i]?'1':'0'
   const ink=burn?'#ff6848':live?'#fff4ce':node.pass[i]?'#c6b8f3':'#978acf'
   glyph(g,p,a,304,0,-a,ch,71,ink)
   glyph(g,p,a,342,0,PI/2,'*',29,live?'#ffb872':'#a99add')
   const b=a+.5*step
   for(let j=0;j<8;j++)glyph(g,p,b,242+j*21,0,PI/2,j%4?'|':'+',21,j%4?'#ad94d9':'#ffddbc')
 }
 if(outer)halo(g,p,f)
}
function halo(g,p,f){
 const flare=pulse(f,573,13),o=E(526,588,f)
 const move=.0027*(f-552)+.21*E(535,579,f)
 fade(g,S(510,543,f),()=>{
   rim(g,p,441,'#ffcc8490',1.55)
   ring(g,p,-move,449,192,'|:-:|:.:',27,'#ffd8a6')
   ring(g,p,move*.54,492,154,':::.*.::',21,'#c2b7ffbb')
   for(let j=0;j<32;j++){
     const a=j*step*.5+move
     const h=(j%4===0?148:j%2===0?78:42)*o
     const A=p(a,435),B=p(a,449+h)
     line(g,A,B,grad(g,...A.slice(0,2),...B.slice(0,2),'#fff3c5','#f9986a00'),1.5)
     for(let n=0;n<(j%4===0?8:3);n++){
       glyph(g,p,a,454+(17*n+8)*o,0,PI/2,'+|:1*|:+ '[n],n===0?36:22,n===0?'#fff8cf':'#ffbf89')
     }
     if(j%4===0){
       for(let s of [-1,1]){
         for(let n=0;n<10;n++){
           const k=n/9,b=(64*(1-k)+16*sin(k*2*PI))*s
           glyph(g,p,a,449+127*k*o,b*o,PI/2-.32*s,'()|:|::|:+'[n],25,'#bfacfd')
         }
       }
       glyph(g,p,a,449+164*o,0,0,'>',39,'#ffe1b0')
       const [x,y]=p(a,446)
       glow(g,x,y,45,45,'#ff9041',.46+.42*flare)
       glyph(g,p,a,446,0,PI/2,'+',33+17*flare,'#fff4bb')
     }
   }
 })
}
function wheel(g,P,f){
 const bright=pulse(f,571,15),p=P(0,0,z[3]),lock=S(516,579,f)
 g.save();g.textAlign='center';g.textBaseline='middle'
 if(f>=515){
   glow(g,p[0],p[1],817,580,'#7951ff',.27*lock)
   glow(g,p[0],p[1],537,531,'#ff9c47',.46*bright)
 }
 // Back to front. Only rays that cleared the previous shutter are emitted.
 for(let i=3;i>=1;i--){
   const on=i===3?1:S(i===1?390:417,i===1?407:444,f)
   const low=i===1?.035:.054
   const alpha=i===3?.63+.37*S(496,514,f):on*mix(1,low,S(i===1?493:498,i===1?523:530,f))
   fade(g,alpha,()=>plate(g,P,f,i))
   fade(g,1-S(i===3?512:504,i===3?533:526,f),()=>fire(g,P,f,i))
 }
 if(f>=513){
   const alpha=S(513,541,f)
   glow(g,p[0],p[1],412*p[2],290*p[2],'#100a28',alpha)
   glow(g,p[0],p[1],446*p[2],244*p[2],'#170e31',alpha)
   for(const s of [-1,1])glow(g,p[0]+s*167*p[2],p[1],304*p[2],245*p[2],'#0d0721',.95*alpha)
   const strike=pulse(f,568,12)
   glow(g,800,430,816,108,'#fa7044',strike*.37)
   glow(g,800,430,755,3,'#ffd990',strike*.67)
 }
 g.restore()
}
function dormant(g,f,rose){
 const {x,y,r,roll=0}=rose
 if(!(r>0))return
 const k=r/425,u=k*cos(roll),v=k*sin(roll)
 const P=rose.P||((a,b)=>[x+a*u-b*v,y+b*u+a*v,k])
 g.save()
 g.textAlign='center';g.textBaseline='middle'
 fade(g,.63,()=>plate(g,P,390,3))
 g.restore()
}
function window(g,f){wheel(g,face,f)}
// Read out the two bytes onto a single line. The same two words travel
// over the face like the read head of a character generator.
function decoder(g,P,f){
 const p=plane(P,3,f),open=E(518,547,f),scan=S(569,614,f),hot=gate(559,570,608,619,f)
 const y=-151*E(560,570,f)+331*scan
 const level=gate(518,525,608,621,f)
 if(level<=0)return
 const [,cy,k]=P(0,y,z[3])
 g.save()
 g.textAlign='center';g.textBaseline='middle'
 for(const s of [-1,1]){
   const [x]=P(s*164,y,z[3])
   glow(g,x,cy,k*219,k*53,'#130d2b',open*level)
   glow(g,x,cy,k*203,k*28,'#ff8531',.51*hot)
   glow(g,x,cy-16*k,k*163,k*4,'#ffed94',.92*hot)
 }
 for(const node of iris){
   const {angle:a,bit,side,pass}=node,active=pass[3]
   const px=(side?164:-164)+34*(bit-3.5)
   const source=p(a,304),anchor=P(px,y,z[3])
   const loc=w=>{
     const drift=(side?1:-1)*38*sin(w*PI)
     return [mix(source[0],anchor[0],w)+drift,mix(source[1],anchor[1],w)]
   }
   const q=loc(open)
   if(open<1&&active){
     line(g,loc(E(522,551,f)),q,'#ffc274',1.95)
     glow(g,q[0],q[1],34,34,'#ffa05a',.65)
   }
   const height=k*mix(54,38,hot)
   g.font='bold '+height+'px Consolas'
   fade(g,level,()=>{
     g.lineWidth=5;g.strokeStyle='#180a2a'
     g.strokeText(active?'1':'0',...q)
     g.fillStyle=active?'#fff3c2':'#a490ea'
     g.fillText(active?'1':'0',...q)
   })
 }
 g.restore()
}
function type(g,f){
 if(f<566)return
 const size=camera(f)(0,0,1280)[2],scan=-151+331*S(569,614,f)-19+42*S(614,627,f)
 g.save();g.translate(800,430);g.scale(size,size)
 g.textAlign='center';g.textBaseline='middle';g.font='bold 23px Consolas'
 for(const s of [-1,1])glow(g,s*154,0,209,179,'#ff7144',.29*S(576,614,f))
 for(const cell of cells){
   const {x,y,ch}=cell
   if(y>scan)continue
   const t=S(y,y+28,scan)
   g.fillStyle=t<.54?'#ffad57':'#fff9d9'
   if(t>.22){
     g.lineWidth=ch==='m'?.53:.44;g.strokeStyle='#fff4c8'
     g.strokeText(ch,x,y)
   }
   g.fillText(t<.22?'1':ch,x,y)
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
 const P=camera(f),o=P(0,0,0)
 wheel(g,P,f)
 fade(g,1-S(553,575,f),()=>{
   const flash=pulse(f,401,7)+pulse(f,562,8)
   const dim=1-.65*gate(531,542,562,570,f)
   glow(g,o[0],o[1],320,278,'#ff472e',(.44+.38*flash)*dim)
   glow(g,o[0],o[1],678,6,'#ffb372',(.64+.29*flash)*dim)
   star(g,o[0],o[1],(26+flash*24)*dim,true)
 })
 if(f>=566)type(g,f)
 if(f>=518)decoder(g,P,f)
 if(f>=635)brackets(g,f)
}
prism.origin=f=>camera(f)(0,0,0)
prism.window=window
prism.rose=rose
prism.dormant=dormant
prism.camera=camera
prism.type=type
prism.brackets=brackets
module.exports=prism
