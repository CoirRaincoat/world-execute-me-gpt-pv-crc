'use strict'
// One datum, one label. The unprinted seam is the next-token boundary.
// A bracket pair is extruded from the quotes and the die separates the label.
const old=require('./prompt.cjs')
const {field,selected,lettering,signal,kite,stroke,vectors}=old.layers
const {painter,W,L,V,E,S,mix,seq}=require('./draw.cjs')
const {tokens,target}=require('../Learn/trace.json')
const {sin,PI}=Math
const ink='#231C42',royal='#5430B6',red='#EC4C2B',type='Bodoni MT'
function brace(g,d,x,y,sg,r,skew,alpha){
 // The unrolled spine of a pair of quotes becomes an object delimiter.
 d.alpha(alpha,()=>{
  g.save();g.translate(x,y);g.rotate(skew);g.scale(sg,1)
  const h=191*r
  const stroke=(k,n,off,shade)=>{
    g.beginPath();g.moveTo(49+off,n*h)
    g.bezierCurveTo(6+off,n*h*.94,24+off,n*h*.63,18+off,n*h*.34)
    g.bezierCurveTo(16+off,n*h*.16,6+off,n*h*.06,-13+off,0)
    g.bezierCurveTo(23+k+off,n*h*.08,37+k+off,n*h*.22,37+k+off,n*h*.43)
    g.bezierCurveTo(37+k+off,n*h*.78,32+k+off,n*h*.89,49+off,n*h)
    g.fillStyle=shade;g.fill()
  }
  for(const dir of [-1,1]){
    stroke(0,dir,-8,'#C8B6F7')
    stroke(0,dir,0,royal)
    d.shape([[52,dir*h],[72,dir*h]],royal,2,.8)
  }
  d.ball([-13,0],5,red)
  g.restore()
 })
}
module.exports=(g,f)=>{
 if(f<=360||f>=476)return old(g,f)
 const d=painter(g),e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const fit=e(360,389),exit=e(431,476),t=fit*(1-exit)
 // The perforations light up from the end of the underline. Keep the
 // pointer on the input while the answer peels away in one long arc.
 const cut=s(383,411)
 const detach=e(390,445),free=sin(PI*detach)
 const p=selected(f)
 const mobile=signal(f,p)
 const perspective=sin(PI*fit)
 const focusPose=i=>{
   const u=p[i]
   return [mix(u.x,[0,215,446,810,1256][i],t),mix(u.y,452+19*detach,t),mix(u.em,i===4?177:176,t)]
 }
 d.bg(W)
 d.alpha(1-.82*t,()=>field(g,d,f))
 const q=focusPose(4)
 d.alpha(t,()=>{
  d.glow([1205,550],462,'#E7DBFF',.37)
  d.glow([494,426],395,'#FFDBB1',.27)
 })
 // The sentence is set on a single sheet. Its left and right sections are
 // joined by perforations until the scan head reaches the last word.
 g.save()
 g.translate(800+t*(34*detach-17),450);g.rotate(-.032*perspective-.014*t*(1-detach))
 g.scale(1+.022*perspective,1-.035*perspective);g.translate(-800,-450)
 const y=mix(focusPose(1)[1],q[1],fit)
 const leading=1-s(365,378)
 d.alpha(leading,()=>{
   const a=p[1],b=p[4]
   for(const k of [-1,1]){
    const A=[a.x-160,a.y+112*k],B=[b.x+274,b.y+112*k]
    d.shape([A,B],royal,1.1,.26)
    for(const P of [A,B])kite(d,...P,9,royal,.7)
   }
   const spread=s(361,376)
   for(const [ch,Q,dx,x] of [['“',a,-113,114],['”',b,212,1469]])
      d.mark(ch,[mix(Q.x+dx,x,spread),mix(Q.y+10,y-17,spread)],188-54*spread,royal,.77,Q.tilt,type,'italic')
 })
 const bed=y+106
 const stamp=(w,h,a,b)=>[[w+14,a],[h-14,a],[h,a+14],[h,b-14],[h-14,b],[w+14,b],[w,b-14],[w,a+14]]
 d.alpha(t,()=>{
   const base=stamp(139,1044,y-119,bed)
   d.shape(base,'#FFFDFA',0,.8)
   d.shape(base,royal,1.7,.5,true)
   for(let k=0;k<3;k++)d.shape([[153,bed+5+4*k],[1030,bed+5+4*k]],royal,1,.45-.06*k)
   const label=stamp(1062,1440,y-119,bed)
   d.shape(label,'#D9CBFF',0,.35*detach)
   d.shape(label,royal,1.7,.55,true)
   stroke(g,target,q[0],y,q[2],royal,.52*detach,'italic bold',1.8)
   for(let i=0;i<=18;i++){
     const yy=bed-6-i*11.6
     const z=E(i/19,(i+1)/19,cut)
     d.shape([[1053-5*z,yy],[1053+5*z,yy-5]],z>.46?red:royal,2.5,.63)
     // A short separating edge stays on the input. The moving edge is
     // carried by the label. Its length follows the cut, not the camera.
     const peel=s(388,408)*(1-s(408,431))
     if(peel>0)d.shape([[1044,yy],[1044+8*z,yy-3]],red,2,peel)
   }
   for(let j=0;j<2;j++){
     const xx=[306,614][j]
     const height=1
     for(let i=0;i<=17*height;i++)d.shape([[xx,bed-10-12*i],[xx,bed-12-12*i]],royal,2,.48)
   }
   for(let i=0;i<4;i++){
     const xx=[147,305,614,1042][i]
     kite(d,xx,bed+1,5,royal,.84)
   }
   const rail=pos=>y+pos
   const title=(x,l,word,c,opacity)=>{
      d.mark(word,[x,rail(-158)],43,c,opacity,0,undefined,'600','left')
      d.shape([[x+l,rail(-154)],[x+(x<600?864:359),rail(-154)]],c,1.8,opacity*.64)
   }
   title(159,158,'input',ink,1)
   d.shape([[1247,rail(-154)],[1434,rail(-154)]],royal,1.8,.64*(1-detach))
   const mark=e(372,390)*(1-e(407,427))
   const level=rail(197)
   d.mark('sample[0]',[800,level],40,royal,mark,0,undefined,'bold')
   for(let k of [-1,1]){
      const edge=800+k*138
      d.shape([[edge,level],[edge+411*k,level]],royal,1.3,.64*mark)
      kite(d,edge,level,5,red,mark)
   }
 })
 const braceA=s(364,386)*(1-e(434,464))
 brace(g,d,88+19*(1-fit),y-17,1,.22+.78*braceA,-.035*(1-t),braceA)
 brace(g,d,1495-15*(1-fit)+32*free,y-17,-1,.22+.78*braceA,.035*(1-t),braceA)
 vectors(g,d,f,p)
 d.alpha(exit,()=>lettering(g,d,f,p,true,true))
 for(let i=0;i<4;i++){
   const o=p[i],a=i?focusPose(i):[o.x,o.y,o.em]
   d.mark(tokens[i],[a[0],a[1]],a[2],i?ink:royal,o.opacity,o.tilt*(1-t),type,o.weight)
 }
 // Eject the target. Its remaining outline is the prompt left for training.
 const fly=e(452,490),clear=e(413,463)
 const X=mix(q[0]+38*free,p[4].x-56,clear)+198*fly
 const Y=mix(q[1]-269*detach,p[4].y-301,clear)-138*fly
 const angle=-.135*free-.4*fly+p[4].tilt*(1-t)
 const z=1-.95*fly
 const em=mix(q[2]*(1-.11*detach),p[4].em-48,clear)
 d.alpha(1-fly,()=>{
   const slot=stamp(-194,186,-119,106)
   if(detach>.002){
     const pt=[X-155*z,Y+70*z]
     const bridge=seq(41,u=>[mix(1053,pt[0],u)+55*sin(PI*u),mix(y-112,pt[1],u)])
     d.shape(bridge,V,1.8,detach*(1-clear))
     d.ball(pt,4,red,detach*(1-clear))
     d.glow([X,Y],265,L,.34*free)
   }
   g.save();g.translate(X,Y);g.rotate(angle);g.scale(z,z)
   d.alpha(t*(1-e(405,432)),()=>{
     d.shape(slot,'#FCF9FF',0,.92)
     d.shape(slot,royal,2.4,.9,true)
     d.shape(slot,L,0,.35*detach)
     d.shape([[-194,89],[-194,89-184*cut]],red,3,cut*(1-e(403,427)))
   })
   d.mark(target,[0,0],em,royal,1,0,type,'italic bold')
   const shift=e(405,431),place=e(417,443)
   const ox=mix(0,-.84*em-23,shift)
   d.mark('target',[ox-106-11*shift,mix(-161,8,place)],mix(43,39,place),royal,fit,
           0,undefined,'600','center')
   d.mark('=',[ox-9,8],39,royal,e(427,438),0,undefined,'600','right')
   const under=em*.61
   const tip=[em*.92,under]
   d.shape([[ox+12,under],tip],royal,2,.74*place)
   kite(d,...tip,8,royal,place)
   g.restore()
 })
 // Carry the same underline into the rightmost embedding. Switching to
 // the moving baseline before the columns move avoids a second wind-up.
 const head=[mobile[0],mix(mobile[1],bed,t)]
 const trace=1-s(436,486)
 const start=[mix(p[1].x-46,150,t),mix(p[1].y+.588*p[1].em,bed,t)]
 d.shape([start,[head[0],mix(head[1],bed,t)],head],red,3.5,.8*trace)
 kite(d,...start,6,red,trace)
 d.star(head,18+4*sin(PI*E(378,436,f)),true)
 g.restore()
}
