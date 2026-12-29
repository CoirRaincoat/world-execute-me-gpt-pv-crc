'use strict'
// A bank of sixteen shutters. Looking outward from the emitter, each
// half of the rose reads top to bottom, most significant bit first.
// Each mask is an operand. The word seen by the next pane is the result.
const {font,advance,baseline}=require('./mask.cjs')
const {glass,transmission}=require('./faceted.cjs')
const {S,E,gate,fade,glow,star,grad,path,line,mix,rand}=require('../Refract/paint.cjs')
const {PI,sin,cos,max,exp}=Math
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
function camera(f){
 const turn=.72*S(390,442,f)+.28*E(390,438,f),toward=E(471,553,f)
 const yaw=turn*(1.147-.09*S(431,486,f)-1.057*toward)
 const tilt=turn*(.123-.274*S(428,484,f)+.151*S(485,552,f))
 const roll=-.182*turn+.327*S(430,493,f)-.145*S(493,554,f)
 const target=534*turn+110*S(425,466,f)+64*S(468,506,f)+572*E(506,558,f)
 const init=1100*425/230-1280
 const dist=init+(1150-init)*S(390,437,f)+156*S(421,490,f)+306*S(479,550,f)+(1100*425/278-1612)*E(540,590,f)
 const down=126*E(512,572,f)+71*gate(327,373,373,424,f)
 const C=cos(yaw),D=sin(yaw),U=cos(tilt),V=sin(tilt),R=cos(roll),L=sin(roll)
 const c0=-target*D*R-target*C*V*L
 const scale0=1100/(dist-target*C*U)
 const glide=S(312,407,f)*Math.max(0,1+c0*scale0/575)*(1-S(407,433,f))
 function P(x,y,d=1280){
   const v=d-target,A=x*C+v*D,B=-x*D+v*C,H=y*U-B*V
   const depth=dist+B*U+y*V,k=1100/max(65,depth)
   return [800+glide*(335-376*k)+k*(A*R-H*L),430-down+k*(H*R+A*L),k,depth]
 }
 P.roll=roll
 return require('./drift.cjs').tilt(P,f)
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
 const adv=i===1?1-(1-S(t,u,f))**2.35:S(t,u,f)
 if(adv<=0)return
 const from=z[i-1],to=z[i]
 const start=depthOf(i-1,f),end=depthOf(i,f)
 const ray=(a,r,t,k)=>{
   const d=mix(from,to,k)
   return P((r*cos(a)-t*sin(a))*d/z[3],(r*sin(a)+t*cos(a))*d/z[3],mix(start,end,k))
 }
 g.save();g.globalCompositeOperation='screen'
 const layerAlpha=g.globalAlpha
 for(const node of iris){
   if(!node.pass[i-1])continue
   // For the first moments of the pulse each bank shares one colour
   // and one axis. The four paths split as they reach the shutter.
   const bundle=-PI/2+(node.side?1:-1)*((node.bit>>2)*4+2)*step
   const spread=i===1?S(396,413,f):1
   if(spread===0 && node.bit%4)continue
   g.globalAlpha=layerAlpha*(node.bit%4?.18+.82*S(0,.55,spread):1)
   const color=require('./pickup.cjs').filters[2*node.side+(node.bit>>2)].color
   const a=mix(bundle,node.angle,spread)
   for(let j=-1;j<=1;j++){
     const R=310+29*j,slope=j*4
     const A=ray(a,R,slope,0),B=ray(a,R,slope,adv)
     const ink=j%2&&i>1?'#e9dfff':color
     const q=grad(g,...A.slice(0,2),...B.slice(0,2),ink+'65',ink+'f4',i===1?ink:'#fff3c9cf')
     line(g,A,B,q,j===0?3.35+3*(1-spread):.83)
     const v=(.033*(f-t)+rand((node.bit+7)*15+j))%1
     if(v<adv)line(g,ray(a,R,slope,max(0,v-.054)),ray(a,R,slope,v),'#fff9dd',2.1)
   }
   path(g,[ray(a,249,-31,0),ray(a,249,-31,adv),ray(a,377,31,adv),ray(a,377,31,0)],'#ffb48910')
   if(adv<1){
     const [x,y]=ray(a,310,0,adv)
     glow(g,x,y,27,25,i===1?color:'#ffc374',.62)
   }
   if(node.off===i&&f>=u-2){
     const [x,y]=ray(a,310,0,1)
     glow(g,x,y,70,70,'#ff2e25',pulse(f,u+2,9))
   }
 }
 g.restore()
}
// The two intervening gates are thin and open, so the fixed glass
// remains the only solid silhouette when viewed along the optical axis.
function plate(g,P,f,i){
 const p=plane(P,i,f),t=arrive[i],spark=pulse(f,t+1,7),hit=S(t-2,t+5,f)
 if(i===3)return glass(g,p,f,iris,glyph,rim)
 const [x,y,k]=p(0,0),size=k*(z[i]/z[3])
 const hue=i===2?'#62cfdd':'#ffaf66'
 if(hit>0)glow(g,x,y,454*size,454*size,hue,.11*hit+.44*spark)
 rim(g,p,411,'#8f82bf96',2.8*size,15)
 rim(g,p,412,hit>.44?'#ffd994be':'#b8ddf5ad',2.4*size)
 for(const node of iris){
   const a=node.angle,live=node.pass[i]&&hit>.44,burn=node.off===i&&hit>.44&&f<t+18
   const Q=(r,b=0)=>p(a,r,b), [x0,y0]=Q(304)
   const sides=[Q(217),Q(293,48),Q(349,42),Q(409),Q(349,-42),Q(293,-48),Q(217)]
   path(g,sides,live?'#bb794f79':burn?'#a52a4185':'#1628449a')
   path(g,sides,live?'#ffc88ccc':burn?'#ff625294':'#6bbacb85',1.55*size)
   if(burn||live)glow(g,x0,y0,61*size,74*size,burn?'#ff3614':'#ff9844',burn?.18+.78*spark:.28+.54*spark)
   const ink=burn?'#ff6848':live?'#fff4ce':node.pass[i]?'#dce9fc':'#8cbbcd'
   fade(g,hit,()=>glyph(g,p,a,304,0,-a,node.pass[i]?'1':'0',83,ink))
   glyph(g,p,a,392,0,0,'>',28,ink)
 }
}
function wheel(g,P,f){
 const bright=pulse(f,571,15),p=P(0,0,z[3]),lock=S(516,579,f)
 g.save();g.textAlign='center';g.textBaseline='middle'
 if(f>=515){
   glow(g,p[0],p[1],1249*p[2],887*p[2],'#7951ff',.27*lock)
   glow(g,p[0],p[1],821*p[2],812*p[2],'#ff9c47',.46*bright)
 }
 // Back to front. Only rays that cleared the previous shutter are emitted.
 for(let i=3;i>=1;i--){
   const on=i===3?1:S(i===1?390:417,i===1?407:444,f)
   const alpha=i===3?.63+.37*S(496,514,f):on*(1-.7*S(arrive[i]+19,arrive[i]+41,f))*(1-S(i===1?477:491,i===1?501:518,f))
   fade(g,alpha,()=>plate(g,P,f,i))
   const decay=i===3?1-S(512,533,f):(1-.8*S(arrive[i]+5,arrive[i]+38,f))*(1-S(arrive[i]+42,arrive[i]+68,f))
   fade(g,decay,()=>fire(g,P,f,i))
 }
 transmission(g,plane(P,3,f),f)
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
// The projection converges at a plane in front of the window, then reads
// each group of eight across a single type slug. Position is in world units.
const GAP=210, pitch=44, Y=698, scale=.4
const PAIR=scale*advance*.5, focus=1100*425/278
const paper=(P,x)=>P(x*(focus-620)/1100,(Y-304)*(focus-620)/1100,660)
const glyphCenter=(s,f)=>800+s*mix(GAP,PAIR,E(611,645,f))
const typeY=(f,side)=>698+29*gate(586+side*4,607+side*4,607+side*4,632+side*4,f)
const hot='#ff8257',gold='#ffce88',cream='#ffefbd',cold='#b1d5ff'
function letter(g,x,y,ch,size,color){
 g.save();g.translate(x,y);g.scale(size,size)
 g.textAlign='center';g.textBaseline='alphabetic'
 g.font=font;g.fillStyle=color;g.fillText(ch,0,baseline)
 g.restore()
}
function type(g,f){
 for(let side=0;side<2;side++){
   const s=side*2-1,x=glyphCenter(s,f),y=typeY(f,side),ch=argument[side]
   const reveal=S(592+side*4,611+side*4,f)
   if(!reveal)continue
   const glowUp=pulse(f,612+side*4,9)
   glow(g,x,y,135,117,'#ff6634',reveal*.48+.23*glowUp)
   g.save()
   if(reveal<1){
     g.beginPath()
     g.rect(x-72,y-69,144,138*reveal)
     g.clip()
   }
   letter(g,x,y,ch,scale,hot)
   fade(g,1-S(611+side*4,628+side*4,f),()=>letter(g,x,y,ch,scale,cream))
   g.restore()
 }
}
// Each gate produces exactly one digit. Keep it attached to its own ray
// until the word has settled at the receiving plane.
function decoder(g,P,f){
 const drift=require('./drift.cjs'),floor=drift.floor(f,P)
 const paper=(P,x)=>floor(x,-8)
 const p=plane(P,3,f),lit=gate(518,538,567,601,f)
 const beam=gate(513,528,557,587,f)
 if(f<515||f>627)return
 g.save()
 g.textAlign='center';g.textBaseline='middle';g.globalCompositeOperation='screen'
 const arrival=pulse(f,554,9)
 for(let side=0;side<2;side++){
   const [x,y]=paper(P,(side*2-1)*GAP)
   glow(g,x,y,265,66,'#ff8137',.15*lit+.27*arrival)
   glow(g,x,y,246,2.7,'#ffecab',.54*arrival)
 }
 for(const node of iris){
   const {angle:a,bit,side,pass}=node,s=side*2-1,active=pass[3]
   const x=s*GAP+(bit-3.5)*pitch
   const src=p(a,304),dst=paper(P,x),color=active?'#ffc078':'#909dff'
   const reach=E(514,550,f)
   if(beam>0){
     const ray=(t,w)=>[mix(src[0],dst[0],t)+w*mix(src[2]*32,18,t),mix(src[1],dst[1],t)]
     const A=ray(0,0),B=ray(reach,0)
     const q=grad(g,...A,...B,color+'00',color+'58',color+'95',color+'16')
     fade(g,.27*beam,()=>path(g,[ray(0,-1),ray(0,1),ray(reach,1),ray(reach,-1)],q))
     fade(g,beam,()=>line(g,ray(.08,0),B,q,1.85))
     const u=E(517,550,f)
     line(g,ray(Math.max(0,u-.114),0),ray(u,0),color,1.9*beam)
   }
 }
 g.restore()
 for(const node of iris){
   const {angle:a,bit,side,pass}=node,s=side*2-1,active=pass[3]
   const x=s*GAP+(bit-3.5)*pitch
   const src=p(a,304),dst=paper(P,x)
   const t=f-4*side, slide=E(573,599,t), write=drift.readHead(f,side)
   const u=E(517,550,f), ink=S(518,525,f)*(1-S(599,619,t))
   const anchor=floor(drift.glyph(f,s)+(bit-3.5)*16,-73+153*write)
   const X=mix(mix(src[0],dst[0],u),anchor[0],slide)
   const y=mix(mix(src[1],dst[1],u),anchor[1],slide)
   const size=mix(mix(src[2]*69,68,u),24,slide)
   fade(g,ink,()=>{
     glow(g,X,y,size*.96,size*.81,active?'#ff9a40':'#5979ff',.54-.24*slide)
     g.font='bold '+size+'px Consolas';g.textAlign='center';g.textBaseline='middle'
     g.lineWidth=6-4*slide;g.strokeStyle='#190e33';g.strokeText(active?'1':'0',X,y)
     g.fillStyle=active?'#fff1be':cold;g.fillText(active?'1':'0',X,y)
   })
 }
 for(let side=0;side<2;side++){
   const t=f-6*side,[x,y]=floor(drift.glyph(f,2*side-1),-73+153*drift.readHead(f,side))
   const a=gate(578,592,606,624,t)
   glow(g,x,y,113,12,'#ff9149',a*.77)
   glow(g,x,y,92,2,'#fff8b2',a)
 }
}
function brackets(g,f){
 const t=E(623,662,f)
 fade(g,S(623,638,f),()=>{
   for(const s of [-1,1]){
     const x=800+s*mix(438,PAIR*3,t),y=Y-58*(1-t)
     glow(g,x,y,80,118,'#ff853d',.28)
     letter(g,x,y,s<0?'(':')',scale,gold)
   }
 })
}
function prism(g,f,drawType=true){
 const P=camera(f),o=P(0,0,0)
 // Once head-on, use exactly the same local axes as the next shot.
 // It keeps the fine etched pattern phase-locked through the handoff.
 wheel(g,P,f)
 if(f<416)require('./bridge.cjs').carry(g,f,P)
 // As the emitter swings into line with the rose it dims and is
 // re-imaged as the pair of projected bytes beneath the glass.
 fade(g,1-S(516,541,f),()=>{
   const flash=.58*pulse(f,396,5)+pulse(f,509,6)
   glow(g,o[0],o[1],320,278,'#ff472e',.44+.38*flash)
   glow(g,o[0],o[1],678,6,'#ffb372',.64+.29*flash)
   star(g,o[0],o[1],26+flash*20,true)
 })
 if(drawType&&f>=592)type(g,f)
 if(f>=513)decoder(g,P,f)
 if(drawType&&f>=623)brackets(g,f)
}
prism.origin=f=>camera(f)(0,0,0)
prism.window=window
prism.wheel=wheel
prism.rose=rose
prism.dormant=dormant
prism.camera=camera
prism.type=type
prism.brackets=brackets
module.exports=prism
