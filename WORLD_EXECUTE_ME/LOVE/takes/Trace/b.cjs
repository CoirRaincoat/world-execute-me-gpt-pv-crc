// Middle reel. All times are local frames at 60 fps. The image underneath
// is the original V10 middle reel, including its moving camera.
'use strict'
const {PI,sin,cos,round,abs,max,min}=Math
const {S,cue,clamp,mix,set}=require('../../src/space5.cjs')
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
 const alpha=S(0,6,f)*(1-S(32,43,f))
 const s=48
 const x=X-D.width('power',s),y=Y-114
 D.code(g,'power.on();',x,y,{line:10,size:s,alpha,reveal:cue(0,16,f),cursor:f<17})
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
 const alpha=S(76,95,f)*(1-S(189,206,f))
 const s=40,swap=cue(147,166,f),a=x-D.width('power.use(AC);',s)/2
 const type=cue(77,98,f),begin=a+D.width('power.use(',s)
 D.code(g,'power.use(',a,y,{line:11,alpha,size:s,reveal:min(1,type*1.4)})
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

// Angular travel is the 24-tooth escapement's primary phase in vision10.
// The pointer on the outer rim is the unprojected value of the tilted pin.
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
 const x=95
 const s=min(34,(800-zoom*407-39-x)/D.width('me.turn(180);',1))
 D.code(g,'me.turn('+round(marker*180/PI)+');',x,421,{
  size:s,light:true,alpha,line:12,reveal:cue(229,258,f),cursor:f<259
 })
 // Marks fill from the zero stop and empty in reverse as she turns back.
 const r=zoom*407
 const pos=(a,offset)=>[800+(r+offset)*cos(a),450+(r+offset)*sin(a)]
 const arc=[]
 for(let j=0;j<=120;j++)arc.push(pos(marker*j/120,0))
 stroke(g,arc,flame,3.1,alpha*.72)
 for(let i=-3;i<=12;i++){
   const angle=PI*i/12
   if(angle*marker>0 && abs(angle)<abs(marker))
     stroke(g,[pos(angle,0),pos(angle,10)],flame,2,alpha*.75)
 }
 stroke(g,[pos(marker-.019,19),pos(marker,7),pos(marker+.019,19)],flame,4.3,alpha)
 // A degree scale shares the right-hand datum with the fixed central axle.
 const right=800+r+54
 stroke(g,[[right-15,449],[right-15,435],[right+12,435]],ink,1.8,.55*alpha)
 D.text(g,'0°',right+2,421,{size:26,light:true,color:violet,alpha:alpha*.85})
}

// Project the two probes with the annulus itself, including its heave,
// counter-rotation and independent local lean. No screen-space keyframes.
function calendar(g,f){
 const take=cue(428,476,f,.51,.48),slide=cue(429,477,f,.56,.50)
 const rise=cue(494,553,f,.42,.45),crank=cue(565,610,f,.32,.44)
 const dive=cue(622,679,f,.52,.39),release=cue(624,662,f,.38,.58)
 const pivot=cue(437,544,f,.44,.53),slot=PI/12
 const swing=mix(1.04,-.22,pivot)+.37*crank
 const elev=.49+.08*sin(.04*f-1)+.57*rise+.09*crank
 const az=swing*(1-dive)*take,el=-mix(PI/2,mix(elev,PI/2,dive),take)
 const d=mix(7000,mix(3590-80*sin((f-472)*.039),1870+147*crank,rise),take)*(1-.79*dive)
 const travel=1.5+3.4*(1-rise)-3*crank
 const follow=rise*(1-S(624,660,f))
 const cx=800+take*(133*cos(.041*(f-480))-145*crank)*(1-dive)
 const cy=mix(450,421-53*(1-rise)+72*rise-57*crank+14*dive,take)
 const {p}=set(g,{az,el,d,focal:mix(2120,1360+325*rise+112*dive,take),
   at:[0,0,-940*follow],cx,cy,roll:take*.115*cos(.043*(f-472))*(1-dive)+.13*sin(dive*PI)})
 const tick=(f-451)/60, bob=take*60*cos(2*tick+.3)
 const tilt=take*.106*sin(tick*2.4+.24),lean=take*.10*cos(1.7*tick)
 const spin=mix(4.9*slot-PI/2,mix(1.53+.65*(1-pivot),travel*slot-.27+.62*crank,rise)+.035*sin(1.8*tick),slide)
 function probe(k,dir){
   const a=k*slot-spin,fill=cue(428,451,f,.41,.37)
   const r=1310-89*fill,h=-98*fill
   const x=r*sin(a),z=-r*cos(a)
   const u=x*cos(tilt)-h*sin(tilt),v=x*sin(tilt)+h*cos(tilt)
   const q=p(u,v*cos(lean)-z*sin(lean)+bob,z*cos(lean)+v*sin(lean))
   return [mix(q[0],800+dir*276,release),mix(q[1],450,release)-sin(release*PI)*66*dir]
 }
 return {travel,first:probe(travel,-1),second:probe(1.5,1)}
}

function clockwork(g,f,D){
 const {travel,first,second}=calendar(g,f)
 const size=38
 const probe=(side,[X,Y],name,k)=>{
   const tile=Math.floor(k)+.5
   const expr='.at('+(tile<0?'BC':'AD')+'['+Math.ceil(abs(tile))+']);'
   const width=D.width(name+expr,size)
   const x=side<0?max(129,X-width-72):min(1515-width,X+66)
   const y=max(77,Y-(side<0?98:120))
   const appear=side<0?S(451,465,f):S(566,581,f)
   const alpha=appear*(1-S(623,638,f))
   const at=x+(side<0?width:0)
   const col=side<0?flame:violet
   const lead=side<0?min(at+25,X-20):max(at-25,X+20)
   stroke(g,[[at,y+11],[lead,y+11],[X,Y-26]],col,2,alpha*.85)
   const write=side<0?cue(452,477,f):cue(567,589,f)
   D.code(g,name+expr,x,y,{alpha,light:true,size,line:side<0?13:0,reveal:write})
 }
 probe(-1,first,'me',travel)
 probe(1,second,'you',1.5)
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
 D.code(g,'heart = join(',start,baseline,{...group,line:14,reveal:cue(699,725,f)})
 D.code(g,',',left+D.width('me',size),baseline,{...group,alpha:group.alpha*S(721,726,f)})
 D.code(g,');',right+D.width('you',size),baseline,{...group,alpha:group.alpha*S(721,726,f)})
}

function transmit(g,f,D){
 // Use the original camera's shadow-side reveal to write the outgoing call.
 const far=ease(813,863,f)
 const alpha=S(833,851,f)*(1-S(871,884,f))
 const x=169+89*far,y=495-23*far
 D.code(g,'send(heart);',x,y,{line:15,size:48,alpha,reveal:cue(832,855,f),cursor:f>854&&f<875})
 const dest=x+D.width('send(heart);',48)
 const t=cue(853,882,f)
 const p=mix(dest,x-325,t)
 stroke(g,[[mix(dest,p,.46),y+24],[p,y+24]],hot,2.3,alpha*sin(PI*t))
 stroke(g,[[p+10,y+16],[p,y+24],[p+10,y+32]],chalk,3,alpha*sin(PI*t))
}

module.exports=function middle(g,f,D){
 if(f<47)switchOn(g,f,D)
 if(f>76&&f<206)carrier(g,f,D)
 if(f>224&&f<436)gyroscope(g,f,D)
 if(f>451&&f<638)clockwork(g,f,D)
 if(f>658&&f<766)bind(g,f,D)
 if(f>832)transmit(g,f,D)
}

