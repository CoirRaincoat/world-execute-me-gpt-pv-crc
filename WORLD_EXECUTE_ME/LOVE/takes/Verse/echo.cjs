'use strict'
const {S}=require('./type.cjs')
const {sin,cos,PI}=Math
const ink='#C2B4FF',hot='#FFAB80'
function stroke(g,pts,col,a,w=1.75){
  if(a<=0)return
  g.save();g.globalAlpha*=Math.min(1,a);g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round'
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.stroke();g.restore()
}
function light(g,x,y,c,a){
  if(a<=0)return
  g.save();g.globalAlpha*=Math.min(1,a);g.fillStyle=c
  g.translate(x,y);g.rotate(PI/4);g.fillRect(-4,-4,8,8);g.restore()
}
function sample(fn,n=50){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function mark(g,at,u,a){
  stroke(g,sample(at),ink,.46*a)
  stroke(g,sample(t=>at(Math.max(0,u-.24*(1-t))),20),hot,.88*a,2.3)
  light(g,...at(u),hot,a)
}
function duplicate(g,f,c,T,arc){
  // Each repetition owns one musical accent. Open the second branch only
  // after the first one has established its shape.
  const at=arc?c.at[1]-25:c.at[1]-4,sw=S(at-15,at+15,f)
  const echo=f>=at-6
  const halves=c.en.split(', '),cn=c.zh.split('，')
  const x=arc?775-110*sw:93+46*sw
  const y=arc?845-25*sw:778+49*sw
  const ww=arc?376:370
  const open=S(c.start,c.start+12,f)*(1-S(c.end-13,c.end,f))
  const b=arc?8:22
  const words=(i,s,e,idx)=>({start:s,end:e,en:halves[i],zh:cn[i],hit:[idx],at:c.at[i]})
  const first=words(0,c.start,c.end,arc?2:0),second=words(1,at-6,c.end,arc?2:0)
  const dx=1
  const atLine=u=>[x+dx*(36+(ww-91+ww*sw)*u),y-51-b*4*u*(1-u)]
  mark(g,atLine,S(c.start+5,c.end-17,f),open)
  ;[first,second].forEach((q,i)=>{
    if(i===1&&!echo)return
    T(g,f,q,{x:x+i*ww,y:y-i*17*sw,align:'left',
      size:76,maxW:ww-35,zhSize:36,alpha:1-i*.01-(1-i)*.09*sw,
      accent:i?'#FFB78B':'#EEE5FF',rotation:(i?-.048:.022)*sw,stagger:1,
      fog:arc?.61:.23+.53*S(3564,3578,f),adorn:false})
  })
}
function wave(g,f,c,T){
  const q=S(3672,3750,f)
  const x=717+167*q,y=879-21*q
  const m=S(3666,3682,f)*(1-S(3761,3777,f))
  for(const s of [-1,1]){
    const tr=u=>[x+s*(462+182*u),y+29+22*sin(PI*u)*sin(2*PI*u-4*q)]
    mark(g,tr,S(3676,3762,f),m)
  }
  T(g,f,c,{x,y,align:'center',size:69,maxW:896,bend:11*(1-2*q),rotation:.032-.054*q,
    zhSize:39,adorn:false,fog:.72})
}
function glass(g,f,c,T){
  const p=S(3892,3966,f),settle=S(3945,3998,f),a=S(3886,3905,f)*(1-S(3984,3999,f))
  const x=1394-239*p,y=838+61*p
  const rot=.086*p-.045*settle
  g.save();g.translate(x,y);g.rotate(rot)
  for(const sign of [-1,1]){
    const dx=sign*(432-30*p)
    stroke(g,[[dx-sign*40,-45],[dx,-45],[dx,86],[dx-sign*40,86]],ink,.72*a)
    light(g,dx,-45+131*p,sign===-1?hot:ink,.8*a)
  }
  g.restore()
  T(g,f,c,{x,y,align:'center',size:69,maxW:753,zhSize:38,rotation:rot,track:2.3*(1-p),adorn:false,fog:.72})
}
function joy(g,f,c,T){
  const p=S(4006,4060,f)
  const x=1763-37*p,y=116+91*p
  T(g,f,c,{x,y,align:'right',size:66,maxW:620,split:4,rotation:.07*(1-p),track:1.24*p,zhSize:37,fog:.62})
}
function distance(g,f,c,T){
  const p=S(4105,4146,f),lock=S(4132,4198,f)
  const x=1794-51*lock,y=782-26*p
  const gap=169-153*lock,anchor=x-202
  const a=S(4101,4115,f)*(1-S(4200,4219,f))
  for(const s of [-1,1]){
    const px=anchor+gap*s
    stroke(g,[[anchor+s*202,y+189],[px,y+189]],ink,a*.63)
    light(g,px,y+189,s===1?ink:hot,a)
  }
  T(g,f,c,{x,y,align:'right',size:68,split:4,maxW:565,zhSize:37,track:2.3*(1-lock),
    rotation:-.065+.065*p,adorn:false,fog:.65})
}
function orbit(g,f,c,T){
  const p=S(4241,4299,f)
  const x=108+22*p,y=698+66*p
  const a=S(4227,4249,f)*(1-S(4292,4319,f))
  const cable=u=>[x+u*(495-62*p),y-70-42*sin(PI*u)*p]
  mark(g,cable,p,a)
  T(g,f,c,{x,y,split:3,rotation:-.046*(1-p),size:69,maxW:537,zhSize:38,adorn:false,
     track:.65+1.75*p,fog:.62-.37*S(4288,4302,f)})
}
function corridor(g,f,c,T){
  const p=S(4328,4379,f),zoom=S(4372,4406,f)
  const o=S(4434,4449,f)
  const x=117+488*zoom,y=768-48*p-295*zoom
  const angle=-.068*(1-zoom)
  const reach=S(4371,4393,f)
  const a=S(4320,4331,f)*(1-o)
  g.save();g.translate(x,y);g.rotate(angle)
  for(let i=0;i<3;i++){
    const depth=Math.max(0,reach-i*.29)
    const w=707+depth*(i+1)*23
    stroke(g,[[-20-i*depth*18,87],[-20-i*depth*18,-52-i*depth*8],[w,-52-i*depth*8],[w,-35]],ink,(i?depth*.25:.68)*a)
  }
  g.restore()
  const v={...c,zh:f<4347?'奇异的':f<4375?'奇异的，奇异的':c.zh,hit:[0,1,2],at:[4328,4356,4384]}
  T(g,f,v,{x,y,size:72,maxW:702,zhSize:40,rotation:angle,track:1.3*(1-p),adorn:false,
    delays:[0,29,54],fog:.78})
}
module.exports=function echo(g,f,c,T){
  if(c.id==='c1')return duplicate(g,f,c,T,false)
  if(c.id==='c3')return duplicate(g,f,c,T,true)
  return ({c2:wave,c4:glass,c5:joy,c6:distance,c7:orbit,c8:corridor})[c.id](g,f,c,T)
}
