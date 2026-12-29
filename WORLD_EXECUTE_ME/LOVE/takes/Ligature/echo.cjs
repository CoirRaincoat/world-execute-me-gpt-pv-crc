'use strict'
const {Path2D}=require('@napi-rs/canvas')
const {zh,en,S,haze,glyph,dots}=require('./type.cjs')
const paths=require('./cache/glyphs.json')
const {sin,cos,PI,exp,min,max,pow}=Math
const warm='#FFAB83',rice='#FFFAED',lilac='#D5C9FF',chalk='#F7E9D2',dark='#151026',violet='#9B85FE'
const mix=(a,b,t)=>a+(b-a)*t
function E(a,b,t){let u=max(0,min(1,(t-a)/(b-a)));return u*u*u*(10+u*(6*u-15))}
function fade(g,a,draw){if(a<.001)return;g.save();g.globalAlpha*=min(1,a);draw();g.restore()}
function tr(g,x,y,r,draw){g.save();g.translate(x,y);g.rotate(r);draw();g.restore()}
function line(g,pts,col,w,a,fill=false){
  if(a<.001)return
  g.save();g.globalAlpha*=min(1,a);g.lineWidth=w;g.lineJoin='round';g.lineCap='round'
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y)
  if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.stroke()}
  g.restore()
}
function sample(fn,n=72){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function part(ch,k,n){
  const s=paths[ch].d.split('M').slice(1)
  return new Path2D(s.slice(k,n).map(d=>'M'+d).join(''))
}
const outer=part('困',0,2),inside=part('困',2),ifLeft=part('如',0,2),ifRight=part('如',2)
function component(g,path,x,y,w,h,color,alpha=1,a=0,outline=0){
 fade(g,alpha,()=>{
   g.translate(x,y);g.rotate(a);g.scale(w/1000,h/1000)
   g.fillStyle=color;g.strokeStyle=color;g.lineJoin='round'
   if(!outline)g.fill(path)
   g.lineWidth=outline||5.5;g.stroke(path)
 })
}
// A condition is a hole in the knot. The right component of 如 leaves
// its stem, encloses the aperture, and writes the second occurrence.
function branch(g,f,c){
 const u=E(3555,3577,f),wind=E(3594,3618,f),sail=E(3612,3636,f),out=E(3648,3664,f)
 const a=S(3555,3564,f),phase=E(3594,3611,f),back=E(3611,3629,f)
 const x=174+4*u-12*wind,y=562-145*u
 const size=186-16*(1-u)
 fade(g,a*(1-S(3603,3618,f)),()=>{
   haze(g,x+95,y+85,421,362,false,.32+.30*u)
   component(g,ifLeft,x,y,size,size,warm)
   component(g,ifRight,x,y,size,size,warm,.92*S(3593,3601,f))
   zh(g,'果',x+size+8,y,size,{color:warm})
   zh(g,'我能',x+165,y+187,127,{color:rice,track:12})
   en(g,c.en.split(' ')[0]+' I can,',x+70,y-146,70,{italic:true,angle:-.14,track:2.3})
 })
 const A=phase*(1-back)
 const X=mix(x+size*.24,963,phase)*(1-back)+(181+72*sail)*back
 const Y=mix(y,538,phase)*(1-back)+(779+36*sail)*back
 const sx=mix(size,1940,phase)*(1-back)+144*back
 const sy=mix(size,755,phase)*(1-back)+144*back
 const t=S(3610,3623,f)
 fade(g,t*(1-out),()=>{
   const px=181+72*sail-.24*144,py=779+36*sail
   haze(g,px+269,py,567,218,false,.74)
   component(g,ifLeft,px,py,144,144,warm)
   component(g,ifRight,px,py,144,144,warm,.97*(1-back))
   zh(g,'果',px+148,py,144,{color:warm})
   zh(g,'我能',px+392,py-14,128,{track:23,angle:-.075,haze:.3})
   en(g,'if I can',px+233,py+124,65,{italic:true,track:2.4,angle:-.055,haze:.6})
 })
 component(g,ifRight,X-.24*sx,Y,sx,sy,warm,a*(1-.95*S(.02,.23,A))*(1-out))
 component(g,ifRight,X-.24*sx,Y,sx,sy,rice,.84*S(.24,.72,A)*(1-out),0,4.1)
}
// Stretch the lower row into a cardiac trace. The same displacement
// that drives the letter slices feeds the two spikes at the pendant.
function stimulus(g,f,c){
 const u=E(3670,3730,f),t=E(3719,3761,f),exit=E(3763,3778,f)
 const x=139+41*u,y=871-44*u,fall=S(3699,3718,f)
 const peak=z=>exp(-z*z)
 const pulse=r=>-83*peak((r-t)*20)+34*peak((r-t-.058)*24)-12*peak((r-t-.135)*20)
 fade(g,S(3664,3675,f)*(1-exit),()=>{
   haze(g,x+498,y+37,774,273,false,.64)
   const P=r=>[x-80+r*1210,y+77+11*sin(6*r+u*2)+pulse(r)*fall]
   line(g,sample(P,144),lilac,1.3,.6)
   line(g,sample(r=>P(max(0,t-.16+.16*r)),48),warm,3,fall)
   const [px,py]=P(t)
   tr(g,px,py,PI/4,()=>{g.fillStyle=warm;g.fillRect(-5,-5,10,10)})
   const l=c.zh.slice(0,5)
   for(let i=0;i<l.length;i++){
     const r=.09+i*.085
     zh(g,l[i],x+31+i*101,y+14+.55*pulse(r)*fall,86,{color:rice,angle:-.07+.03*i})
   }
   for(let i=0;i<2;i++){
     const X=x+609+i*177,Y=y-14,h=S(3677+i*3,3692+i*3,f),q=peak((f-3745-6*i)*.19)
     const ch=c.zh[i+5]
     tr(g,X,Y,0,()=>{
       g.scale(.88+.12*h,.55+.45*h+q*.20)
       zh(g,ch,0,0,165,{color:warm,alpha:h})
     })
   }
   en(g,c.en,x+494,y+142,59,{italic:true,track:.5,maxW:940,color:rice,haze:.3})
 })
}
// The last three reflected characters rotate through the waterline and
// replace the first reading. No second caption remains under the sunset.
function answer(g,f,c){
 const u=E(3780,3815,f),turn=E(3821,3847,f),depart=E(3871,3884,f)
 const x=684+216*u,y=893-145*u
 fade(g,S(3778,3789,f)*(1-depart),()=>{
   const yy=y+64
   const sub=1-S(3823,3839,f)
   const lift=E(3825,3841,f)
   const base=yy+41-96*turn
   const width=331+165*turn
   const light=f<3798
   haze(g,x+62,yy-38,930,230,light,light?.49:.16+.29*u)
   fade(g,sub,()=>{
     en(g,'Then I can,',x-244,y-8-40*lift,58,{italic:true,light,haze:.13+.22*u})
     zh(g,'那么我就能',x+169,y-8-40*lift,93,{track:7,light,haze:.12+.19*u})
   })
   const water=sample(r=>[x-425+r*1090,yy+2.6*sin(11*r+f*.13)],66)
   line(g,water,chalk,1.8,(.43-.21*turn)*u)
   const height=-.56+1.56*turn
   if(Math.abs(height)>.01){
     tr(g,x+272-60*turn,base,0,()=>{
       const ink=turn>.36?warm:rice
       g.scale(1,height)
       if(turn>.39){
         zh(g,'我就能',0,0,98+32*turn,{track:12,color:ink,haze:.32,alpha:turn})
       }else{
         for(let i=0;i<9;i++){
           g.save();g.beginPath();g.rect(-width/2,-54+i*12,width,12);g.clip()
           zh(g,'我就能',5*sin(i*1.28+f*.19),0,93,{track:7,edge:false,alpha:(.37-i*.012)*u})
           g.restore()
         }
       }
     })
   }
   const s=S(3830,3846,f)
   en(g,'then I can',x-200+32*turn,base,62,{italic:true,haze:.42,color:rice,alpha:s})
 })
}
// The long horizontal stroke is both 一 and the sun's mirrored horizon.
function only(g,f,c){
 const q=E(3900,3966,f),tilt=.09*q-.04*S(3976,3999,f),leave=E(3982,3999,f)
 const x=1230-127*q,y=748+101*q
 const size=155-22*q
 fade(g,S(3884,3895,f)*(1-leave),()=>{
   tr(g,x,y,tilt,()=>{
     haze(g,7,26,790,223,false,.71)
     zh(g,'成为你',-395,0,76,{track:9})
     zh(g,'唯',-155,0,size,{color:warm})
     const extent=1+.25*sin(PI*E(3898,3963,f))
     component(g,glyph('一'),72,0,237*extent,130,warm)
     zh(g,'的满足',413,4,93,{track:16})
     en(g,c.en,81,132,58,{italic:true,maxW:801,track:1,haze:.53})
     for(const side of [-1,1]){
       const xx=side*(600+72*q)
       line(g,[[xx-side*59,-77],[xx,-77],[xx,82],[xx-side*59,82]],lilac,2,.57)
     }
   })
 })
}
module.exports=function echo(g,f,c){
  return ({c1:branch,c2:stimulus,c3:answer,c4:only,c5:joy,c6:execute,c7:prison,c8:mirrors})[c.id](g,f,c)
}
// Four glass panes resolve into one sentence. Only the two lower
// components leave the common baseline with the red return traces.
function joy(g,f,c){
 const a=S(3999,4008,f),u=E(4014,4062,f),gather=E(4060,4078,f),leave=E(4084,4098,f)
 const y=861+7*u+4*gather
 const x=500-280*u
 const dy=102-98*u
 fade(g,a*(1-leave),()=>{
   const r=.105-.122*u
   const baseline=(dx)=>[x+dx,y+(dx-440)*r]
   const place=(text,offset,size,col,w=5)=>{
     const [X,Y]=baseline(offset)
     zh(g,text,X,Y,size,{angle:r,track:w,color:col,haze:.52})
   }
   const frame=sample(v=>baseline(v*1004-113),56)
   line(g,frame.map(([x,y])=>[x,y+64]),lilac,1.5,.72)
   place('若我能',35,79,rice)
   place('让你',302,79,rice,13)
   for(let i=0;i<2;i++){
     const [X,Y]=baseline(568+i*238)
     const isHot=S(4060+8*i,4080+8*i,f)
     const rise=E(3999+3*i,4018+3*i,f)
     const size=126+46*u+16*isHot
     tr(g,X,Y-11-dy*(1-rise)-i*24*u,r,()=>{
       g.scale(.8+.2*rise,max(.04,rise))
       const ch=c.zh[i+5]
       for(let j=1;j<4;j++){
         zh(g,ch,j*26*(1-gather),-j*10*(1-gather),size,{outline:true,alpha:.35*(1-gather)/j,color:lilac})
       }
       zh(g,ch,0,0,size,{color:i===0?warm:rice,haze:.56})
     })
   }
   en(g,c.en,x+347,y+122,57,{italic:true,track:1,angle:r,haze:.55,maxW:840})
 })
}
// Transfer every contour into a thin bundle along the plane. The words
// settle above and below its tangent, never crossing the centre of the shot.
function execute(g,f,c){
 const a=S(4098,4106,f),up=E(4100,4154,f),flow=E(4190,4219,f)
 const x=120+10*up,y=563+115*up
 const r=-.155-.25*up+.38*E(4189,4215,f)
 fade(g,a,()=>{
   tr(g,x,y,r,()=>{
     const drop=1-S(4204,4218,f)
     haze(g,250,103,425,290,false,.55*drop)
     zh(g,'我就',96,-51,78,{color:lilac,alpha:drop})
     zh(g,'这条指令',202,95,85,{color:rice,track:13,alpha:drop})
     line(g,[[-28,18],[619+flow*122,18]],rice,2,.55*drop)
     for(let i=0;i<2;i++){
       const ch=c.zh[i+2],dx=291+167*i,Y=-73
       const k=S(4105+7*i,4140+10*i,f)
       zh(g,ch,dx,Y,155,{color:lilac,alpha:.48*(1-flow)})
       zh(g,ch,dx,Y,155,{color:k>.50?warm:lilac,outline:true,alpha:.94*(1-flow),lineWidth:2.6})
       g.save();g.beginPath();g.rect(dx-85,Y-85,170,170);g.clip()
       g.beginPath();g.rect(dx-85,Y+85-175*k,170,175*k);g.clip()
       zh(g,ch,dx,Y,155,{color:warm,alpha:1-flow,edge:false})
       g.restore()
       if(flow>.001){
         const pts=dots(ch)
         for(const [j,[px,py]] of pts.entries()){
           const t=E(4188+j%7,4213+j%6,f)
           const x0=dx+px*.155,y0=Y+py*.155
           const end=745+200*sin(j*.18+i)
           const tip=[mix(x0,end,t),mix(y0,18,t)+j%3*flow]
           line(g,[[tip[0]-24*t,tip[1]-3*t],tip],i?warm:lilac,2,flow*(1-flow)*3)
         }
       }
     }
     en(g,c.en,352,-205-96*up,54,{italic:true,maxW:572,alpha:drop,haze:.58})
   })
 })
}
function cage(g,x,y,w,h,r,a,stretched){
  const angle=r||0
  component(g,outer,x,y,w,h,chalk,a*(1-stretched))
  component(g,outer,x,y,w,h,lilac,.89*a*stretched,angle,5)
}
// 困 is built out of its real calligraphic enclosure and 木. The enclosure
// comes off the knot and later becomes the first layer of the mirror stack.
function prison(g,f,c){
 const u=E(4219,4244,f),close=E(4227,4258,f),v=E(4291,4319,f)
 const alpha=S(4219,4227,f)*(1-S(4291,4316,f))
 const x=326-32*u,y=663-8*u
 const fly=1-close+v
 const X=mix(x,1006,1-close)-47*v
 const Y=mix(y,552,1-close)+81*v
 const w=228+852*(1-close)+587*v,h=228+687*(1-close)+277*v
 fade(g,alpha,()=>{
    haze(g,317,659,439,364,false,.60)
    zh(g,'尽管你我',295,384,84,{track:12,haze:.5})
    zh(g,'被',124,664,85,{color:lilac})
    zh(g,'在这场',488,835,82,{color:rice,track:7})
    en(g,c.en,358,955,50,{maxW:598,italic:true,haze:.5})
    component(g,outer,x,y,228,228,chalk,.70*(1-S(4289,4305,f)))
    component(g,inside,x,y,228,228,warm,1-S(4289,4305,f))
 })
 const glow=S(4219,4228,f)*(1-S(4317,4328,f))
 cage(g,X,Y,w,h,0,glow,S(.015,.25,fly))
 if(fly>.1){
   for(let i=1;i<=2;i++){
     component(g,outer,X+12*i,Y+10*i,w+67*i,h+45*i,violet,.31*fly/i*glow,0,2.5)
   }
 }
}
function mirrors(g,f,c){
 const t=E(4319,4335,f),s=E(4345,4359,f),launch=E(4375,4408,f),r=S(4436,4449,f)
 // The replay traverses real depth. Two earlier words become distant
 // impressions as their large counterpart locks between the glass planes.
 const a=(1-r)
 const rail=E(4378,4449,f)
 const X=mix(267,960,launch),Y=mix(735,513,launch)
 const dx=mix(325,342,launch)
 const key='奇异的'
 fade(g,a,()=>{
    if(launch>.002){
      for(let j=0;j<6;j++){
        const z=(j+rail*2)%6
        const sz=pow(.72,z)
        const side=j%2?1:-1
        const x=960+side*(1090*sz),y=551-144*sz
        const opacity=.64*sin(PI*z/6)*S(4378,4396,f)*(1-S(4396,4419,f))
        tr(g,x,y,-side*.04,()=>{
          g.scale(sz,sz)
          component(g,outer,0,0,874,474,lilac,opacity,0,5)
          zh(g,key,0,3,146,{color:rice,alpha:.37*opacity,track:16,edge:false})
          zh(g,key,0,3,146,{color:rice,outline:true,alpha:opacity,track:16})
        })
      }
    }
    const prev=1-S(4328,4340,f)
    if(prev>0)component(g,outer,247+23*t,736,815-181*t,505-206*t,lilac,prev*.57,0,2.7)
    const oneX=X-182*launch,otherX=X+dx-182*launch
    for(let j=0;j<2;j++){
      const born=j?s:t
      const x=(j?otherX:oneX)+(1-born)*35
      const y=Y+54*j*(1-launch)-148*launch
      const scale=(.48+.52*born)*(1-.20*launch)
      if(born<=0)continue
      tr(g,x,y,(-.077+j*.023)*(1-launch),()=>{
         g.scale(scale,scale)
         haze(g,0,20,277,194,false,(.62+.1*launch)*born)
         zh(g,key,0,0,94,{track:1,color:j?warm:rice,alpha:born})
         en(g,j?'strange':'Strange,',0,86,57,{italic:true,track:3,color:rice,alpha:born})
      })
    }
    const b=S(4373,4385,f)
    if(b>.001){
       const mx=mix(1303,960,launch),my=mix(846,583,launch)+100*sin(PI*launch)
       const k=1+.13*(1-launch)
       fade(g,b,()=>{
         tr(g,mx,my,-.08*(1-launch),()=>{
           g.scale(k,k);haze(g,0,32,556,274,false,.81)
           zh(g,'模拟之中',0,0,119,{track:22-9*launch,color:rice})
           en(g,'simulation',0,117,68,{italic:true,track:8, color:warm,haze:.35})
         })
       })
    }
 })
}
