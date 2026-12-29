// Text on the live switch, carrier, gimbal and pendant.
'use strict'
const {PI,sin,cos,round,abs,max,min}=Math
const {glyph}=require('./glyph.cjs')
const {S,cue,clamp,mix}=require('../../src/space5.cjs')
const ink='#392864', violet='#6043BC', flame='#D54621', hot='#FF8458', chalk='#FBF5EB'
const ease=(a,b,f)=>{const t=clamp((f-a)/(b-a));return t**3*(10+t*(6*t-15))}
function stroke(g,points,color,width,opacity){
 if(opacity<=.002)return
 g.save()
 g.globalAlpha*=opacity
 g.lineWidth=width
 g.strokeStyle=color
 g.beginPath()
 for(const [x,y] of points)g.lineTo(x,y)
 g.stroke()
 g.restore()
}

function switchOn(g,f,D){
 // The line drops with the closing arm. The contact discharges on closure.
 const pan=cue(28,56,f,.28,.36)
 const a=.52*(1-ease(-2,17,f))
 const X=1679*pan+555-224*cos(a),Y=686-152*pan-224*sin(a)
 const alpha=S(0,6,f)*(1-S(58,66,f))
 const s=52,cmd='power.on();',adv=D.width('0',s)
 const x=X-D.width('power',s),y=Y-114
 const px=X-1176*ease(17,56,f)
 // On contact, the actual instruction descends into the wire, in order.
 const typed=cue(0,15,f)*cmd.length
 if(f<=18)D.code(g,cmd,x,y,{size:s,alpha,reveal:typed/cmd.length,cursor:f<16})
 else for(let i=0;i<cmd.length;i++){
   const k=cue(18+.91*i,30+.91*i,f)
   const c=i<5?chalk:i===5||i>=8?'#D5CBFF':'#F9F6FF'
   const color=k>.58&&i%2?'#FF9A73':c
   const lead=px+43+i*adv
   const yy=mix(y-.32*s,Y-35+6*sin((f-i)*.47),k)
   glyph(g,cmd[i],mix(x+(i+.5)*adv,lead,k),yy,s-8*k,color,alpha*(1-S(41+.77*i,53+.77*i,f)),.21*sin(PI*k))
 }
 const z=cue(8,17,f),travel=cue(17,30,f)
 stroke(g,[[X+3,y+17+74*travel],[X+3,y+17+74*z]],hot,3,alpha)
 const pulse=X-1176*ease(17,56,f)
 if(f>17){
   const k=S(17,25,f)*(1-S(34,47,f))
   stroke(g,[[pulse+15,Y-11],[pulse,Y],[pulse+15,Y+11]],chalk,3,k)
 }
}

function carrier(g,f,D){
 // The two branches of the AC function straighten with the camera tilt.
 const pull=cue(58,110,f,.28,.46),orbit=cue(133,166,f,.37,.29)
 const gain=211*cue(70,104,f,.6,.25)
 const phase=1.8*S(56,110,f)+1.38*S(109,159,f)
 const x=829-128*(1-pull),y=103+49*(1-pull)+15*orbit
 const alpha=S(76,95,f)*(1-S(185,201,f))
 const s=40,swap=cue(147,166,f),a=x-D.width('power.use(AC);',s)/2
 const type=cue(77,98,f),begin=a+D.width('power.use(',s)
 D.code(g,'power.use(',a,y,{alpha,size:s,reveal:min(1,type*1.4)})
 D.code(g,');',begin+D.width('AC',s),y,{alpha:alpha*S(91,98,f),size:s})
 for(let i=0;i<2;i++){
   const k=i?swap:1-swap
   D.text(g,i?'DC':'AC',begin,y+42*(i-swap),{alpha:alpha*k*S(88,94,f),size:s,color:i?hot:'#CFC4FF'})
 }
 const light=alpha*S(91,104,f)
 for(let side of [-1,1]){
   const wave=[]
   for(let i=0;i<=84;i++){
      const t=i/84
      const xx=side*(212+119*t)-(side<0?66:0)
      wave.push([x+xx,y-14+(1-orbit)*gain*.116*sin(xx*PI/64+phase-2.25)])
   }
   stroke(g,wave,orbit>.78?hot:'#CFC4FF',2.3,light*.89)
 }
}

// Angular travel is the 24-tooth escapement's primary phase in bvision.
// Read its drive angle here. The swept arc itself follows the actual pin.
function gyroscope(g,f,D){
 const stop=(a,b)=>{
   const q=clamp((f-a)/(b-a))
   return q*q*(3-2*q)+.055*sin(PI*q)**2*sin((q-.36)*PI*2)
 }
 const rebound=at=>f<at?0:sin((f-at)*.24)*Math.exp(-.108*(f-at))*(1-ease(15,30,f-at))
 const intro=1-ease(234,305,f),wake=ease(212,254,f)
 const zoom=1+.205*intro+.065*sin(stop(305,347)*PI)+.065*sin(stop(361,400)*PI)+.018*rebound(345)+.016*rebound(399)
 const marker=-.75*intro*wake+PI*(stop(309,353)-stop(365,406))
 const alpha=S(224,242,f)*(1-S(413,436,f))
 const x=73
 const s=min(39,(800-zoom*407-39-x)/D.width('me.turn(180);',1))
 D.code(g,'me.turn('+round(marker*180/PI)+');',x,421,{
  size:s,light:true,alpha,reveal:cue(229,258,f),cursor:f<259
 })
 const r=zoom*407
 // A degree scale shares the right-hand datum with the fixed central axle.
 const right=800+r+54
 stroke(g,[[right-15,449],[right-15,435],[right+12,435]],ink,1.8,.55*alpha)
 D.text(g,'0°',right+2,421,{size:26,light:true,color:violet,alpha:alpha*.85})
}

function bind(g,f,D){
 const alpha=S(658,670,f)*(1-S(751,766,f))
 const pivot=cue(674,733,f,.48,.43)
 const tilt=(1-pivot)*.34*sin(PI*(f-648)/70)
 const contraction=cue(683,725,f,.47,.53)
 const size=43
 const start=800-D.width('heart = join(me, you);',size)/2
 const baseline=158
 const left=start+D.width('heart = join(',size)
 const right=start+D.width('heart = join(me, ',size)
 const assembled=S(694,723,f)
 for(const side of [-1,1]){
   const token=side<0?'me':'you'
   const width=D.width(token,size)
   const X=side*mix(276,132,pivot),Y=-38*pivot
   const cx=800+X*cos(tilt)-Y*sin(tilt),cy=450+X*sin(tilt)+Y*cos(tilt)
   const edge=side<0?left:right
   const x=mix(cx+side*146-width/2,edge,contraction)
   const y=mix(cy-191,baseline,contraction)-92*sin(PI*contraction)
   const color=side<0?flame:violet
   D.code(g,token,x,y,{alpha,light:true,size})
   const tau=alpha*(1-S(677,699,f))
   stroke(g,[[x+width/2,y+14],[x+width/2,y+46],[cx+side*38,cy-40]],color,1.8,tau*.66)
 }
 const group={size,light:true,alpha:alpha*assembled}
 D.code(g,'heart = join(',start,baseline,{...group,reveal:cue(699,725,f)})
 D.code(g,',',left+D.width('me',size),baseline,{...group,alpha:group.alpha*S(721,726,f)})
 D.code(g,');',right+D.width('you',size),baseline,{...group,alpha:group.alpha*S(721,726,f)})
}

function transmit(g,f,D){
 // Use the original camera's shadow-side reveal to write the outgoing call.
 const far=ease(813,863,f)
 const alpha=S(833,851,f)*(1-S(862,875,f))
 const x=169+89*far-78*ease(862,876,f),y=495-23*far
 D.code(g,'send(heart);',x,y,{size:48,alpha,reveal:cue(832,855,f),cursor:f>854&&f<867})
 const dest=x+D.width('send(heart);',48)
 const t=cue(853,882,f)
 const p=mix(dest,x-325,t)
 stroke(g,[[mix(dest,p,.46),y+24],[p,y+24]],hot,2.3,alpha*sin(PI*t))
 stroke(g,[[p+10,y+16],[p,y+24],[p+10,y+32]],chalk,3,alpha*sin(PI*t))
}

module.exports=function middle(g,f,D){
 if(f<65)switchOn(g,f,D)
 if(f>76&&f<206)carrier(g,f,D)
 if(f>224&&f<436)gyroscope(g,f,D)
 if(f>658&&f<766)bind(g,f,D)
 if(f>832)transmit(g,f,D)
}
