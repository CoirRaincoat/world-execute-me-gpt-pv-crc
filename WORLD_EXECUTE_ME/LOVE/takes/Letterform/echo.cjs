'use strict'
const {Path2D}=require('@napi-rs/canvas')
const {en,haze,glyph,info,S}=require('./type.cjs')
const {sin,cos,atan2,PI,max,min,exp}=Math
const white='#FFF9EE',lilac='#D4CAFF',warm='#FFAC83',coral='#FF7753'
const it={italic:true}
const mix=(a,b,t)=>a+(b-a)*t
function E(a,b,t){const u=max(0,min(1,(t-a)/(b-a)));return u*u*u*(10+u*(6*u-15))}
function draw(g,x,y,angle,opacity,fn){
 if(opacity<=.001)return
 g.save();g.globalAlpha*=min(1,opacity);g.translate(x,y);g.rotate(angle);fn();g.restore()
}
function line(g,p,col,width=2,a=1){
 if(a<.001||width<.02)return
 g.save();g.globalAlpha*=min(1,a);g.strokeStyle=col;g.lineWidth=width
 g.lineCap='round';g.lineJoin='round';g.beginPath()
 for(const q of p)g.lineTo(...q)
 g.stroke();g.restore()
}
const curve=(count,fn)=>Array.from({length:count+1},(_,i)=>fn(i/count))
function metric(word,size,o={}){return en(null,word,0,0,size,{...o,alpha:0})}
function walk(str,size,o,fn){
 const total=metric(str,size,o)
 let dx=0
 for(const [i,ch] of [...str].entries()){
   const w=info(ch,o).w*size*.001
   fn(ch,dx+.5*w,i,w,total)
   dx+=w+(o.track||0)
 }
}
function spark(g,x,y,r,c,a=1){
 if(a<.001||r<.05)return
 draw(g,x,y,0,a,()=>{
   const grad=g.createRadialGradient(0,0,0,0,0,5*r)
   grad.addColorStop(0,white);grad.addColorStop(.14,c);grad.addColorStop(.27,c+'92');grad.addColorStop(1,c+'00')
   g.fillStyle=grad;g.fillRect(-5*r,-5*r,10*r,10*r)
   g.fillStyle=white;g.beginPath();g.arc(0,0,.46*r,0,2*PI);g.fill()
 })
}
const iStem=new Path2D(info('i',it).d.split('ZM')[0]+'Z')
// The first crossbar carries a pulse up into the opening. Its return
// arc drops the dot of the second lowercase i on the next condition.
function branch(g,f,c){
 const [one,two]=c.en.split(', ')
 const u=E(3555,3585,f),rise=E(3591,3614,f),curl=E(3609,3630,f)
 const x=115+18*u,y=399-75*u,k=286+44*u
 const sx=114+112*curl,sy=871-51*curl
 const full=E(3555,3564,f),off=1-E(3598,3617,f)
 const tx=x+k*.75,ty=y-k*.155
 const a=full*off,b=S(3608,3619,f)*(1-E(3646,3664,f))
 draw(g,x,y,0,a,()=>{
   haze(g,167,122,448,472,false,.49+.21*(1-u))
   en(g,one.slice(0,2),0,0,k,{...it,align:'left',color:warm})
   en(g,one.slice(3)+',',50,256-22*u,166,{align:'left',track:2})
 })
 const q=S(3563,3587,f),bridge=q*(1-S(3610,3624,f))
 if(bridge>.005){
   const xx=mix(tx+8,962,q),yy=mix(ty,540,q)
   const path=t=>[mix(tx,xx,t),mix(ty,yy,S(.16,.85,t))-24*sin(PI*t)*rise]
   line(g,curve(70,t=>path(t*(1-rise)+rise)),warm,2.5,bridge*.77)
   const head=path(rise)
   spark(g,...head,8,coral,sin(PI*rise)*bridge)
 }
 const k2=243
 draw(g,sx,sy,-.108,b,()=>{
   haze(g,320,0,568,251,false,.70)
   en(g,two.slice(3),222,4,160,{align:'left',track:2,haze:.27})
   en(g,'f',info('i',it).w*k2*.001,0,k2,{...it,align:'left',color:warm})
   g.translate(0,.30*k2);g.scale(.001*k2,.001*k2);g.fillStyle=warm;g.fill(iStem)
 })
 const dx=sx+48,dy=sy-97
 const dot=t=>[mix(963,dx,t)-105*sin(PI*t),mix(534,dy,t)-272*sin(PI*t)]
 const light=S(3605,3614,f)*(1-E(3646,3664,f))
 if(light>.005){
   line(g,curve(38,t=>dot(max(0,curl-.21+.21*t))),warm,2.7,light*sin(PI*curl))
   spark(g,...dot(curl),17+9*curl,coral,light)
   draw(g,...dot(curl),0,light,()=>{
     g.fillStyle=warm;g.beginPath();g.arc(0,0,15*curl,0,2*PI);g.fill()
   })
 }
}
// The upper line hands down its current to the two upright stems.
// The pulse travels right to left, in the same direction as the pendant.
function stimulus(g,f,c){
 const i=c.en.lastIndexOf(' '),head=c.en.slice(0,i),run=c.en.slice(i+1)
 const u=E(3664,3706,f),release=E(3722,3754,f),end=E(3763,3778,f)
 const x=110+20*u,y=914-29*u+30*release,size=152+15*release
 const width=metric(run,size,it),stroke=E(3731,3777,f)
 const P=k=>exp(-k*k)
 const wave=t=>-75*P(19*(t-stroke)) + 38*P(26*(t-stroke+.07))-9*P(22*(t-stroke+.112))
 const gate=S(3730,3740,f)
 draw(g,x,y,0,1-end,()=>{
   haze(g,411,-48,809,274,false,.46)
   en(g,head,4,-139-13*release,96,{align:'left',track:1.8,alpha:S(3664,3678,f),haze:.47})
   const pt=t=>[width+124-t*(width+139),79+wave(t)*gate]
   line(g,curve(138,pt),lilac,2,.59*S(3671,3697,f))
   line(g,curve(28,t=>pt(stroke-.14+.14*t)),warm,4,gate)
   walk(run,size,it,(ch,cx,j,w)=>{
     const t=(width+124-cx)/(width+139)
     const a=E(3672+j*1.65,3688+j*1.65,f),hot=S(3703+j*.9,3715+j*.9,f)
     const dy=wave(t)*gate
     draw(g,cx,dy*.24-.3*size*(1-a),.05*dy/75,a,()=>{
       g.scale(1,.62+.38*a-.11*dy/75)
       en(g,ch,0,0,size,{...it,color:hot<.5?lilac:warm})
       if(hot>0&&hot<1)en(g,ch,0,0,size,{...it,outline:true,color:white,alpha:sin(PI*hot),lineWidth:2})
     })
   })
   spark(g,...pt(stroke),9,coral,gate)
 })
}
// Turn the repeated line face up through the moving reflection.
function answer(g,f,c){
 const [first,repeat]=c.en.split(', ')
 const u=E(3780,3816,f),turn=E(3821,3849,f)
 const x=637+294*u,y=892-125*u,base=y+69
 const light=f<3798
 const sub=1-S(3821,3837,f)
 const phase=S(3780,3805,f)
 draw(g,x,base,0,S(3778,3789,f)*(1-E(3871,3884,f)),()=>{
   haze(g,0,-41,866,215,light,.38)
   en(g,first+',',0,-85-61*(1-sub),144,{alpha:sub,light,haze:.46,track:1})
   line(g,curve(86,t=>[-521+1050*t,3*sin(12*t+.14*f)]),white,2.4,phase*.55)
   const h=-.54+1.54*turn
   if(Math.abs(h)<.01)return
   draw(g,64*turn,48-128*turn,0,1,()=>{
     g.scale(1,h)
     const size=144+45*turn
     if(h<0){
       for(let i=0;i<14;i++){
         g.save();g.beginPath();g.rect(-451,-84+i*12,910,12);g.clip()
         en(g,repeat,8*sin(.17*f+i*1.17),0,size,{...it,alpha:phase*(.37-.012*i),edge:false})
         g.restore()
       }
     }else en(g,repeat,0,0,size,{...it,color:warm,haze:.39,alpha:S(3830,3840,f)})
   })
 })
}
// The two points sit inside the counter of the o. As the glass angles
// away this one letter comes back to its own advance, revealing the word.
function only(g,f,c){
 const [a,b,word,tail]=c.en.split(' ')
 const v=E(3887,3919,f),u=E(3915,3957,f),tilt=.084*u
 const x=1138-132*u,y=724+96*u
 const scale=1-.216*u
 const local=mix(1255,1075,E(3884,3918,f))
 const cx=mix(local,x,v),cy=mix(510+16*v,y,v)
 const z=231-49*u
 const s=mix(355,z,v)
 const h=S(3884,3895,f),off=1-E(3978,3999,f)
 const fit=E(3899,3923,f)
 const sz=metric('o',z,it)
 draw(g,x,y,tilt,h*off,()=>{
   g.scale(scale,scale)
   haze(g,28,52,827,248,false,.54)
   en(g,a+' '+b,-sz*.5-42-69*(1-v),6,120,{align:'right',haze:.48})
   en(g,word.slice(1),.5*sz+6,0,z,{...it,color:warm,align:'left',alpha:fit})
   const q=E(3908,3950,f)
   const t=E(3951,3989,f)
   walk(tail,138,it,(letter,pos,i,w,total)=>{
     const rise=E(3908+i*1.3,3929+i*1.3,f)
     const dx=pos-total/2
     const oy=193-13*q-6*t
     draw(g,dx+110*(1-q)-26,oy+24*(1-rise)+.00013*dx*dx*(1-q),0,rise,()=>{
       g.scale(1,.48+.52*rise)
       en(g,letter,0,0,138,{...it,color:lilac})
     })
   })
 })
 draw(g,cx,cy,tilt,h*off,()=>{
   g.scale(scale,scale)
   en(g,'o',0,-s*.060*(1-v),s,{...it,color:warm,edge:false,alpha:v})
   en(g,'o',0,-s*.060*(1-v),s,{...it,color:white,outline:true,lineWidth:3.6,alpha:1-v})
 })
}
module.exports=function echo(g,f,c){
 return ({c1:branch,c2:stimulus,c3:answer,c4:only,c5:joy,c6:execute,c7:trap,c8:replay})[c.id](g,f,c)
}
// The three clauses appear on the three tilted reflected plates. Their
// vanishing angle reverses when the red traces detach from the glass.
function joy(g,f,c){
 const words=c.en.split(' '),chunks=[words.slice(0,3).join(' '),words.slice(3,5).join(' '),words[5]]
 const roll=E(4030,4074,f),suppress=E(4081,4098,f)
 const follow=E(4001,4041,f)
 const face=.09-.17*roll
 for(const [i,str] of chunks.entries()){
   const q=E(3999+10*i,4013+11*i,f)
   const land=E(4046+i*4,4076+i*4,f)
   const x=mix([564,1022,1514][i]+[9,38,48][i]*follow,[253,677,1210][i],roll)
   const y=mix(840+46*i-10*follow,902-23*i,roll)
   const size=(i===2?144+36*land:116-6*roll)
   const opt={italic:i===2,color:i===2?warm:white,track:i===2?1:0}
   const w=metric(str,size,opt)
   draw(g,x,y,face,q*(1-suppress),()=>{
     haze(g,0,3,w*.84,188,false,.55)
     // The characters first read as the reflection below a pane,
     // then rotate through its lower edge to stand upright.
     g.translate(0,-37*(1-q));g.scale(1,1.33*q-.33)
     en(g,str,0,0,size,{...opt,haze:.33})
     if(i===2){
       const pause=E(4066,4087,f)
       const bob=sin(PI*pause)
       let px=-w*.5
       for(let k=0;k<str.length;k++){
         const ch=str[k]
         if(ch==='p'){
           const v=E(4046+(k-2)*6,4074+(k-2)*6,f)
           const dx=px+size*.07,dy=.49*size
           line(g,[[dx,dy],[dx-24*(1-v),dy+94*(1-v)]],warm,3.3,(1-v)*v*4)
           spark(g,px+.31*size,.065*size,9,lilac,bob*.92)
         }
         px+=metric(ch,size,opt)+1
       }
     }
   })
 }
}
// Execution travels along the same tangent as the separating plane.
// Sample the outlines into moving fragments at the point of return.
function execute(g,f,c){
 const [a,b,run,d,verb]=c.en.split(' ')
 const seek=E(4098,4155,f),flow=E(4190,4219,f)
 const x=106+13*seek,y=620+51*seek
 const theta=-.125-.28*seek+.375*E(4186,4211,f)
 const birth=S(4098,4108,f),sustain=1-E(4201,4218,f)
 draw(g,x,y,theta,birth,()=>{
   haze(g,280,8,447,300,false,.52*sustain)
   draw(g,0,-100-48*(1-E(4105,4141,f)),0,sustain,()=>{
     const scale=95
     const left=a+' '+b+' '
     const rx=metric(left,scale)
     en(g,left,0,0,scale,{align:'left'})
     en(g,run,rx+3,-18*(1-E(4098,4120,f)),scale,{italic:true,color:warm,align:'left'})
     en(g,' '+d,rx+5+metric(run,scale,it),0,scale,{align:'left'})
   })
   const size=132-9*seek
   const width=metric(verb,size,it)
   const t=E(4103,4146,f)
   line(g,[[-4,-21],[width+19,-21]],white,1.7,.66*sustain)
   line(g,[[-4,-21],[(width+19)*t,-21]],warm,4,sustain)
   spark(g,(width+19)*t,-21,8,coral,sin(PI*t))
   walk(verb,size,it,(ch,pos,i,w)=>{
     const press=E(4102+2.8*i,4125+2.8*i,f)
     const scatter=E(4191+i,4211+i,f)
     const yy=53+28*(1-press)
     const a=1-scatter
     draw(g,pos,yy,0,a,()=>{
       en(g,ch,0,0,size,{...it,color:lilac,alpha:.48*(1-press)})
       en(g,ch,0,0,size,{...it,color:lilac,outline:true,alpha:1-press,lineWidth:2})
       g.beginPath();g.rect(-w*.72,-size*.64,w*1.44*press,size*1.34);g.clip()
       en(g,ch,0,0,size,{...it,color:warm})
     })
     if(flow>.001){
       const pts=info(ch,it).pts
       for(let j=0;j<pts.length;j+=3){
         const t=E(4190+i+(j%6),4212+i*.12+(j%5),f)
         const [dx,dy]=pts[j],x0=pos-w/2+.001*size*dx,y0=yy+(.3+.001*dy)*size
         const xx=mix(x0,795+197*sin(j*.139+i),t)
         const y1=mix(y0,-160+27*cos(j*1.17),t)
         const length=(8+19*sin(j*1.14)**2)*t
         line(g,[[xx-length,y1+length*.23],[xx,y1]],j%2?lilac:warm,2.3,t*(1-t)*3.4)
       }
     }
   })
 })
}
function brace(g,side,x,y,height,col,opacity,angle=0){
 draw(g,x,y,angle,opacity,()=>{
   g.scale(.80-.49*S(240,510,height),height/184)
   en(g,side<0?'[':']',0,0,214,{mono:true,color:col,edge:false})
 })
}
// The two stems of pp form the base of a trap. The returning ligature
// closes the bracket pair. It opens again around the first mirror.
function trap(g,f,c){
 const words=c.en.split(' ')
 const verb=words[3],head=words.slice(0,3).join(' '),foot=words.slice(4).join(' ')
 const close=E(4228,4261,f),release=E(4292,4319,f)
 const gate=S(4219,4232,f),off=1-S(4291,4314,f)
 const x=333-13*close,y=676-16*close
 const size=137-15*close
 const lo=metric(verb,size,it)
 draw(g,x,y,0,gate*off,()=>{
   haze(g,0,-45,421,395,false,.67)
   en(g,head,-29,-288,82,{haze:.54,maxW:481})
   en(g,verb,0,0,size,{...it,haze:.55,color:warm})
   const top=metric('tra',size,it)-lo*.5
   for(let j=0;j<2;j++){
     const xx=top+metric('p',size,it)*j+.042*size
     const fwd=E(4242+j*6,4268+j*3,f)
     const dy=.489*size
     const pivot=xx+(j?1:-1)*79
     line(g,[[xx,dy],[xx-7,dy+27*fwd],[mix(xx-7,pivot,fwd),dy+27*fwd]],warm,2.3,.72*fwd)
   }
   en(g,foot,89,165,119,{color:lilac,alpha:S(4226,4244,f),haze:.5})
 })
 // Begin on the rim of the nebula and clamp to the word at the moment
 // the six arms of the emblem become solid. Draw through to the next cut.
 for(const side of [-1,1]){
   const cx=mix(1092,x,close)+17*release
   const cy=mix(555,y,close)+74*release
   const reach=mix(456,lo*.5+35,close)+18*release
   const h=mix(804,206,close)+53*release
   const px=cx+side*reach
   brace(g,side,px,cy,h,side<0?lilac:warm,gate*(.29+.63*S(.85,1,close)),side*.09*(1-close))
 }
}
// Two calls to the same word occupy successive layers. Their outward
// motion resizes two braces. The last word then recedes into the loop.
function replay(g,f,c){
 const words=c.en.split(' ')
 const turn=E(4373,4405,f),a=S(4319,4333,f),b=S(4342,4358,f)
 const z=E(4373,4449,f),end=1-E(4438,4449,f)
 const cx=mix(337,729,turn)
 const cy=mix(734,402,turn)
 const angle=mix(-.079,0,turn)
 const firstSize=116-15*turn
 const secondSize=119-18*turn
 draw(g,0,0,0,end,()=>{
   const ph=E(4376,4394,f)*(1-S(4393,4415,f))
   if(ph>.001){
     for(let k=0;k<6;k++){
       const side=k%2?1:-1
       const depth=(.26+k*.56+2*z)%3.4
       const factor=.77**depth
       const opacity=.66*ph*sin(PI*depth/3.4)
       draw(g,960+side*(1027*factor),580-78*factor,-side*.075,opacity,()=>{
         g.scale(factor,factor)
         en(g,words[1],0,0,147,{italic:true,outline:true,lineWidth:2.2,track:4})
         en(g,words[1],0,0,147,{italic:true,alpha:.36,edge:false,track:4})
       })
     }
   }
   for(let j=0;j<2;j++){
     const born=j?b:a,size=j?secondSize:firstSize
     const x=cx+(j?469-8*turn:0)
     const y=cy+(j?66*(1-turn):0)
     draw(g,x+28*(1-born),y,angle,born,()=>{
       g.scale(.78+.22*born,.78+.22*born)
       en(g,words[j],0,0,size,{...it,color:j?warm:white,track:1,haze:.83})
     })
   }
   const guard=1-S(4334,4368,f)
   if(guard>0){
     for(const side of [-1,1])brace(g,side,cx+side*(272-10*a),cy,259-94*a,side<0?lilac:warm,.88*guard)
   }
   const start=S(4369,4385,f)
   if(start>.001){
     const mid=mix(1368,960,turn),center=mix(855,589,turn)+100*sin(PI*turn)
     const sz=147-30*turn+8*sin(PI*z)
     const options={italic:true,track:2+13*turn}
     draw(g,mid,center,angle,start,()=>{
       haze(g,0,0,544,206,false,.78)
       walk(words[2],sz,options,(ch,pos,i,w,width)=>{
         const e=E(4371+1.1*i,4389+.97*i,f)
         const fly=E(4428+Math.abs(i-5)*1.6,4449,f)
         const dx=(pos-width/2)*(1-fly*.45)
         draw(g,dx,27*(1-e)-63*fly,0,1-fly,()=>{
           g.scale(1,(.66+.34*e)*(1-.53*fly))
           en(g,ch,0,0,sz,{...it,color:white,alpha:e})
           en(g,ch,0,0,sz,{...it,color:lilac,outline:true,alpha:1-e,lineWidth:2.2})
         })
       })
     })
   }
 })
}

