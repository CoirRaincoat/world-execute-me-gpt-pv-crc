'use strict'
// A | A query takes the place of one strand of samples. A radial search
// misses the centre, a tangent predicts the next point, and its finite
// residual becomes the distance to the asymptote in dimension10.
// These are the projected coordinates of the v10 material, in its local
// 1600 x 900 space. No previous-frame state is used, including for trails.
const {PI, sin, cos, hypot, exp, atan2, min, max}=Math, TAU=2*PI
const ink='#13121E', warm='#FF946D', white='#FAF7EF', lilac='#C8B6FF'
const clamp=t=>min(1,max(0,t))
const ease=(a,b,f)=>{const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const mix=(a,b,t)=>a+(b-a)*t
const xy=(p,v,u=1)=>p.map((x,i)=>x+v[i]*u)
const delta=(p,q)=>p.map((x,i)=>x-q[i])
const blend=(a,b,u)=>xy(a,delta(b,a),u)
function camera(yaw,pitch,roll,z,ox=800,oy=450,lens=1780){
  const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
  return ([x,y,h])=>{
    const X=c*x-s*h,d=s*x+c*h,Y=cp*y-sp*d,k=z*lens/max(lens===1780?370:380,lens-sp*y-cp*d)
    return [ox+k*(cr*X-sr*Y),oy+k*(sr*X+cr*Y),k]
  }
}
module.exports=function(g,f,D){
 const e=(a,b)=>ease(a,b,f), q=(a,b)=>1-(1-clamp((f-a)/(b-a)))**4
 function line(a,b,col,alpha=1,w=1.8){
   if(alpha<=.001)return
   g.save();g.globalAlpha=alpha;g.strokeStyle=col;g.lineWidth=w
   g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.restore()
 }
 function glyph(t,p,r,col,a,rotate=0){
   if(a<=.001)return
   D.text(g,t,p[0]-.32*r*sin(rotate),p[1]+.32*r*cos(rotate),{size:r,color:col,alpha:a,align:'center',angle:rotate})
 }
 if(f<151){
   // A1. The beads at j=0 turn to letters at the same material address.
   // Their spacing is the projected pitch of the row. They roll back
   // into individual nodes before the fold makes the row edge-on.
   const open=e(25,102),fold=e(80,159),burst=e(131,172),grid=e(9,63)
   const cam=camera(.64*open-.88*e(103,171),.73*open-.28*fold,
      -.24*e(26,73)+.56*e(74,158),1+.51*e(47,105)-.51*e(101,153),800-95*open+95*fold)
   function station(i){
     const u=i/32,v=PI*u,w=2.12*burst,r=292+144*cos(w)
     const p=[u*658*q(4,43),0,(148*sin(4.5*u-2.9*open)+68)*open]
     const h=[r*sin(v),-r*cos(v),144*sin(w)]
     const d=blend([0,0,1],[cos(w)*sin(v),-cos(w)*cos(v),sin(w)],fold)
     const heat=clamp([8,55,110,138].reduce((z,a)=>z+exp(-(((f-Math.abs(u)*41-a)/5.9)**2)),0))*grid
     return cam(xy(blend(p,h,fold),d,51*.17*sin(2*TAU*u-f*.043)*e(25,67)+heat*32))
   }
   const phrase='me.find(you);'
   for(let j=0;j<phrase.length;j++){
      const i=j-15,p=station(i),v=delta(station(i+1),station(i-1))
      const t=atan2(v[1],v[0]),r=min(47,hypot(v[0],v[1])*.91)
      const onset=10+j*1.65,off=93+j*2.1
      const a=e(onset,onset+7)*(1-e(off,off+15))
      if(a<.001)continue
      const color=j<2?warm:j>=8&&j<=10?lilac:white
      g.save();g.globalAlpha=a;g.fillStyle=ink;g.beginPath();g.arc(p[0],p[1],r*.43,0,TAU);g.fill();g.restore()
      glyph(phrase[j],p,r*(.65+.35*a),f<onset+9?warm:color,a,t)
   }
   return
 }
 if(f<443){
   // A2. Address i is the actual order in which loom10 fires its 96 rays.
   // The inscription bends with the same hoop, even as the hoop unrolls.
   const swing=e(238,316),cut=e(326,435),wind=e(222,318),u=1-cut
   const flat=e(163,214),turn=swing-cut
   const cam=f<222?camera(-.24+.24*flat,.45-.45*flat,.32-.32*flat,1):
     camera(.44*turn,.53*turn,-.52*turn,1+.205*e(228,289)-.205*e(308,359),800+71*turn)
   function ring(theta,offset=0){
     const a=u*theta
     return cam([(u<.00005?292*theta:292*sin(a)/u)+offset*sin(a),
       (u<.00005?0:292*(1-cos(a))/u)-292*u-offset*cos(a),0])
   }
   const word='me.orbit(you);'
   for(let j=0;j<word.length;j++){
      const phase=-1.16+j*.063+.16*e(164,224),a=e(157+j*2.4,168+j*2.4)*(1-e(228+j*.45,242+j*.45))
      const p=ring(phase,88),v=delta(ring(phase+.003,88),ring(phase-.003,88))
      glyph(word[j],p,39*p[2],j<2?warm:j>=9&&j<12?lilac:white,a,atan2(v[1],v[0]))
   }
   const running=e(235,249)*(1-e(349,376)),idx=min(95,Math.floor(wind*96))
   if(running>0){
     const pin=ring(-1.34,116),x=pin[0]-24,y=pin[1]
     for(let i=0;i<=idx;i++){
       const t=TAU*(i/96-(i>48?1:0)),r=i%8===0?28:i%4===0?17:9
       const local=running*clamp(1-(idx-i)/30)
       line(ring(t,119),ring(t,119+r),i===idx?warm:lilac,local,i===idx?4:1.8)
     }
     D.code(g,'castRay(i);',x,y,{size:35,alpha:running,align:'right',line:2,reveal:e(232,259),cursor:f<260})
     D.code(g,'i = '+idx,x,y+46,{size:29,alpha:running*.94,align:'right'})
     line([x+9,y-11],pin,warm,running)
   }
   // Return the sweep to a line. This trace carries the wave parameter
   // across the cut. It is sampled on the straightening arc itself.
   if(f>=343){
     const word='me = wave(t);'
     for(let j=0;j<word.length;j++){
       const t=.14+j*23.36/(292-159*u),alpha=e(348+j*2.4,360+j*2.4),p=ring(t,-159)
       const v=delta(ring(t+.01,-159),ring(t-.01,-159))
       glyph(word[j],p,39*p[2],j<2?warm:j===10?lilac:white,alpha,atan2(v[1],v[0]))
     }
   }
   return
 }
 if(f<621){
   const rise=e(443,502),bend=e(465,550),release=e(590,658),slip=e(509,629),amp=rise*(1-release)
   const cam=camera(-.38*bend+.38*release,.34*rise-.34*release,.163*rise-.34*slip+.177*release,1+.107*bend-.107*release,800,450-30*amp)
   const curve=t=>[TAU*292*(t-.5),191*amp*sin((t-.5)*TAU*1.49-TAU*slip*.45),92*amp*cos((t-.5)*TAU*1.49-TAU*slip*.45)]
   const t=.232+.427*e(473,590)-.159*e(608,663)
   const o=curve(t),p=cam(o),ticket=cam([o[0],o[1]*.22+117*amp,o[2]-267*amp])
   if(f<500){
      const word='me = wave(t);'
      for(let j=0;j<word.length;j++){
        const s=.5+(.14+j*.08)/TAU
        const below=v=>cam(xy(curve(v),[0,159,0]))
        const a=below(s),v=delta(below(s+.001),below(s-.001))
        glyph(word[j],a,39*a[2],j<2?warm:j===10?lilac:white,1-e(457+j,482+j),atan2(v[1],v[0]))
      }
   }
   // A3. Extrapolate in material coordinates. The predicted endpoint
   // and the sample at t+dt share x. The orange stitch closes the error.
   const cycle=max(0,(f-478)/27.6923), beat=cycle%1
   const dt=.162*ease(0,.57,beat)*e(478,514)
   const a=e(481,504)*(1-e(590,613)),v=delta(curve(t+.00015),curve(t-.00015))
   const tip=cam(xy(o,v,dt/.0003)),next=cam(curve(t+dt))
   const punch=a*ease(.12,.38,beat)*(1-ease(.84,1,beat)),fall=ease(.51,.78,beat)
   const at=blend(tip,next,fall)
   line(blend(p,tip,.13),tip,warm,.95*punch,3.6)
   line(tip,at,warm,punch,2.5)
   if(punch>.001){
     g.save();g.globalAlpha=punch;g.fillStyle=ink;g.strokeStyle=white;g.lineWidth=2.6
     g.beginPath();g.arc(at[0],at[1],8,0,TAU);g.fill();g.stroke();g.restore()
   }
   const anchor=blend(ticket,[580,725,1],.45),alpha=e(460,481)*(1-e(589,612))
   const x=anchor[0],y=anchor[1]+79
   line(xy(ticket,[0,31,0]),[x,y-48],lilac,alpha*.8)
   D.code(g,'predict(t + dt);',x,y,{line:4,align:'center',size:41,reveal:e(463,495),alpha,cursor:f<495})
   if(cycle>=.78){
      // The last measured miss is held until the next stitch lands.
      const j=Math.floor(cycle-.78),hit=478+(j+.78)*27.6923
      const h=.162*ease(478,514,hit)
      const u=.232+.427*ease(473,590,hit)-.159*ease(608,663,hit)
      const b=ease(443,502,hit)*(1-ease(590,658,hit)),sl=ease(509,629,hit)
      const sample=v=>[TAU*292*(v-.5),191*b*sin((v-.5)*TAU*1.49-TAU*sl*.45),92*b*cos((v-.5)*TAU*1.49-TAU*sl*.45)]
      const slope=delta(sample(u+.00015),sample(u-.00015))
      const dy=hypot(...delta(sample(u+h),xy(sample(u),slope,h/.0003)))
      D.code(g,'error['+j+'] = '+dy.toFixed(1),x,y+45,{size:28,alpha:a*.91*e(499,506),align:'center'})
   }
 }
 if(f<600)return
 // A4. The coordinate transforms, moving camera centre and fractional
 // tail are the ones in dimension10. Sample labels represent 2^-j only
 // at complete integer steps. The macro lens magnifies the true gap.
 const n=e(662,696)+e(689,724)+e(716,751)+.99*e(744,778)+.066*e(776,830)+.043*e(824,878)
 const enter=e(623,688),lift=e(671,742),track=e(713,772),zoom=e(771,813),exit=e(824,873)
 const roll=-.124*enter+.19*lift-.066*track-.54*zoom+.54*exit
 const cam=camera(.18*enter-.36*lift+.18*track,-.26*enter+.40*lift-.14*track,roll,
     mix(1-.075*enter+.08*lift+1.24*track+8.65*zoom,19/15,exit),
     mix(mix(800-554*enter,1038-325*zoom,track),331,exit),
     mix(mix(450+298*enter,404-104*zoom,track),686,exit),2350)
 const A=(x,y)=>cam([(x-track*n)*224,(track-y)*520,0])
 const gap=2**(-n),me=A(n,1-gap),you=A(n,1)
 if(f<688){
    const p=A(0,0),a=e(601,618)*(1-e(646,660))
    D.code(g,'let gap = 1;',p[0]-65,p[1]-68,{size:41,angle:roll,align:'right',line:5,reveal:e(600,632),alpha:a,cursor:f<632})
 }
 if(f<792){
   const a=e(674,683)*(1-e(760,779)),x=me[0]+137,y=me[1]+63
   D.code(g,'gap /= 2;',x,y,{size:41,line:6,angle:roll,alpha:a,reveal:e(674,691),cursor:f<691})
   for(let j=1;j<=3;j++){
     const p=A(j,1-2**(-j)),s=ease(j-.025,j+.28,n)*(1-e(750,782))
     if(s<.001)continue
     const fade=s*ease(70,150,p[0])*(1-ease(607,701,p[1]))
     line([p[0],p[1]+9],[p[0],p[1]+122],lilac,fade*.88)
     D.code(g,'1/'+2**j,p[0],p[1]+152,{size:31,alpha:fade,align:'center',angle:roll})
   }
 }
 if(f<657||f>865)return
 const a=e(664,683)*(1-e(850,865))
 const offset=69+139*zoom*(1-exit)
 const P=xy(you,[offset,0,0]),Q=xy(me,[offset,0,0])
 for(const [p,s] of [[P,you],[Q,me]]){
   line(blend(s,p,.56),p,lilac,a*.85)
   line([p[0],p[1]-9],[p[0],p[1]+9],white,a,2.6)
 }
 line(P,Q,lilac,a*.91,2.5)
 const c=blend(P,Q,.5)
 if(f<781){
   D.code(g,'you',you[0]+24,you[1]-43,{size:30,alpha:a*(1-e(753,781))})
 }
 const test=e(780,795)*(1-e(843,862))
 D.code(g,'gap > 0',c[0]+125,c[1]+15,{line:7,alpha:test,size:47,reveal:e(784,801),cursor:f<805})
}
