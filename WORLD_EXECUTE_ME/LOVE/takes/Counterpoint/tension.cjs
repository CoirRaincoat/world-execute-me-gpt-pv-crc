'use strict'
// One mobile, two ends. All contact positions, spool turns, slack and
// return paths are derived from the same pair of 3D suspension points.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {sin,cos,atan2,hypot,abs,pow,min,max,exp}=Math
const Code=require('../Runtime/type.cjs')
const brass=['#ff6033','#ffc184','#fff1c3','#5a2730','#d56039']
const iris=['#8061ff','#bbaaff','#f4edff','#392876','#9576e6']
const rgb=d=>d===0?brass:iris
const bell=(f,t,w)=>exp(-(((f-t)/w)**2))
const cubic=(a,b,c,d,u)=>a*(1-u)**3+3*b*u*(1-u)**2+3*c*u*u*(1-u)+d*u**3
const curve=(a,b,c,d,u)=>[0,1].map(i=>cubic(a[i],b[i],c[i],d[i],u))
function at(g,x,y,roll,scale,draw){
 g.save();g.translate(x,y);g.rotate(roll);g.scale(scale,scale);draw();g.restore()
}
function pose(f){
 const input=E(439,502,f),exit=E(642,703,f)
 const handoff=E(554,602,f)
 const lead=gate(502,535,548,574,f),pull=gate(518,547,553,577,f)
 const other=gate(584,606,620,658,f),lift=gate(602,624,632,666,f)
 // A slight orbit with a delay in the following mass. At the instant
 // of exchange the two type cases pass each other at different depths.
 const yaw=-.44+.85*E(462,574,f)-.69*E(576,681,f)
 const tilt=-.10+.18*E(492,634,f)
 const az=.44-.13*input+2.44*handoff-1.36*exit
 const transit=sin(handoff*PI)
 const centre=836-32*input+4*E(481,544,f)+75*E(545,620,f)-95*exit
 const cy=448+16*sin((f-440)*.024)
 const get=(i)=>{
   const d=i?1:-1
   const half=218+90*transit+185*exit
   const lag=sin(.096*(f-526))*gate(517,546,551,583,f)
   const snatch=sin(.112*(f-608))*gate(600,629,637,678,f)
   let x=centre+d*half*sin(az)+(i? -149*pull+41*lag+41*other : -52*lead+174*lift-40*snatch)
   let y=cy+d*half*cos(az)+(i? -185*pull-58*other : -45*lead-190*lift)
   let z=d*109*cos(az)-d*142*transit+47*lead-53*other
   const xc=(x-800)*cos(yaw)+z*sin(yaw),zc=z*cos(yaw)-(x-800)*sin(yaw)
   const focal=1640, k=focal/(focal-zc)*(1+.085*lead+.115*other-.07*transit)
   return [800+k*(xc*cos(tilt)-(y-450)*sin(tilt)),450+k*(xc*sin(tilt)+(y-450)*cos(tilt)),k]
 }
 const a=get(0),b=get(1)
 const reelA=gate(437,486,555,585,f)
 const reelB=gate(565,592,646,685,f)
 const slack=(1-max(pull,lift))*(1-.94*transit)
 return {a,b,input,exit,lead,pull,other,lift,reelA,reelB,slack,yaw,tilt,transit,handoff}
}
function local(g,c,x,y,w){
 const [h,l,p,base]=c
 dot(g,x,y,w,w,base)
 dot(g,x,y,w,w,l,1.6)
 dot(g,x,y,w*.47,w*.47,h)
 dot(g,x-w*.17,y-w*.17,w*.18,w*.18,p)
}
// The second lever flicks up toward the incoming thread. The same
// angle drives its pivots, ray origins and the two metal end stops.
function angle(o,i){
 const m=i?o.other:o.lead,n=i?o.pull:o.lift
 return (i?-1:1)*(-.28+(i?.62:.44)*m-.32*n)+.22*o.yaw
}
function gears(g,f,o,i){
 const q=i?o.b:o.a, c=rgb(i),[core,light,pearl,shade,edge]=c
 const [x,y,z]=q, open=i?o.reelB:o.reelA
 const load=i?o.pull:o.lift
 const spin=(i?-1:1)*(f*.008+4.9*E(i?580:505,i?616:550,f))
 const theta=angle(o,i)
 // The crossarm is a threaded winding key. The passive collar is
 // small and pivots freely about the same pin, carried by the threads.
 at(g,x,y,theta,z,()=>{
   const r=55+40*open
   glow(g,0,0,r*2.9,r*2.55,core,.22+.24*open)
   fade(g,open,()=>{
     for(const d of [-1,1]){
       const e=42+179*open
       const frame=[[d*33,-21],[d*(e-29),-15],[d*e,-25],[d*(e+7),0],[d*e,25],[d*(e-30),15],[d*33,21]]
       path(g,frame.map(([x,y])=>[x-3,y+6]),'#120820')
       path(g,frame,grad(g,0,-16,0,16,edge,shade,K,shade))
       path(g,frame,light,2.1)
       for(let j=0;j<8;j++){
         const px=(103+j*13)*e/221
         const one='01001001'[d<0?7-j:j]==='1'
         dot(g,px*d,0,3.4,3.4,one?pearl:core,one?0:1.2)
       }
       local(g,c,d*(e-10),0,10)
       for(let j=0;j<=10;j++){
         const k=(116+j*8)*e/221
         line(g,[k*d,-16],[k*d,-16-(j%5?6:18)],light+'ad',1.6)
       }
       // A little side view of the spool and the winding wire.
       path(g,[[d*77,-7],[d*(e-9),-7],[d*(e-3),3]],pearl,1.1)
       path(g,[[d*79,4],[d*(e-6),4]],edge,1)
     }
     for(let j=0;j<3;j++)dot(g,0,0,r+17+9*j,r+17+9*j,light+(j?'61':'ba'),j?1.4:2.6,PI*1.10,PI*1.90)
   })
   // A spindle with actual perforations, not an S or M badge.
   dot(g,0,4,r,r,shade)
   dot(g,0,0,r,r,grad(g,-r,-r,r,r,shade,'#141028','#241531',shade))
   dot(g,0,0,r,r,light,2.1)
   dot(g,0,0,r-9,r-9,edge,2.4)
   dot(g,0,0,r-19,r-19,light+'80',1.4)
   for(let j=0;j<36;j++){
     const a=T*j/36+spin
     const mark=(j%9===0||j%9===3||j%9===7)
     const b=r-14
     dot(g,b*cos(a),b*sin(a),mark?3.2:1.5,mark?3.2:1.5,mark?pearl:edge)
     if(j%9===0)dot(g,0,0,r+6,r+6,pearl,3.6,a,a+.47)
   }
   // Fold a bearing round the suspended star. The 2nd bearing opens
   // into a crosspiece precisely as the first one retracts.
   for(let j=0;j<2;j++){
     const a=spin+PI*j
     dot(g,0,0,r-26,r-26,light+'cc',1.4,a,a+2.47)
     dot(g,(r-26)*cos(a),(r-26)*sin(a),3,3,pearl)
   }
   fade(g,1-open,()=>{
      const h=94-14*load
      path(g,[[0,-h],[36,-35],[r+9,0],[32,36],[0,h],[-32,36],[-r-9,0],[-36,-35],[0,-h]],light,2.25)
      local(g,c,0,h,5)
      dot(g,0,-h,10,10,pearl,1.7)
   })
 })
}
function arm(o,i,sign){
 const [x,y,p]=i?o.b:o.a
 const k=i?o.reelB:o.reelA
 const t=angle(o,i)
 const dx=sign*mix(32,211,k),dy=-25*(1-k)
 return [x+(dx*cos(t)-dy*sin(t))*p,y+(dx*sin(t)+dy*cos(t))*p]
}
function thread(o,sign,t){
 const a=arm(o,0,sign),b=arm(o,1,sign)
 const wind=45*o.slack+28*o.transit
 const pad=sign*wind
 const h=108*o.slack
 return curve(a,[mix(a[0],b[0],.3)+pad,mix(a[1],b[1],.3)+h*.73],
   [mix(a[0],b[0],.7)+pad,mix(a[1],b[1],.7)+h],b,t)
}
function cords(g,f,o){
 const u=E(501,532,f),v=E(590,613,f)
 const drive=gate(496,508,536,548,f),back=gate(586,596,615,629,f)
 for(const j of [-1,1]){
   const knots=seq(57,k=>thread(o,j,k/56))
   const gradient=grad(g,...knots[0],...knots[56],A,'#fff6e7','#cfc5ff',L)
   const active=drive+back+.62*(o.pull+o.lift)
   fade(g,active*.29,()=>path(g,knots,o.handoff<.5?A:L,13))
   path(g,knots,'#271530c2',6.5)
   path(g,knots,gradient,2.8+1.58*active)
   for(let k=4;k<54;k+=4){
     const [x,y]=knots[k]
     const a=atan2(knots[k+1][1]-y,knots[k+1][0]-x)
     at(g,x,y,a,1,()=>{
        line(g,[0,-5],[0,5],W+'aa',1.6)
        if(k%8===0)text(g,'01001001'[k/8],0,-14*j,13.5,L)
     })
   }
   for(const [t,alpha,c,dir] of [[u,drive,brass,1],[1-v,back,iris,-1]]){
     fade(g,alpha,()=>{
       const p=thread(o,j,t)
       for(let n=0;n<13;n++){
         const a=thread(o,j,clamp(t-dir*n*.019)),b=thread(o,j,clamp(t-dir*(n+1)*.019))
         line(g,a,b,c[0],(1-n/14)*8)
       }
       glow(g,...p,82,82,c[0],.94)
       dot(g,...p,8.4,8.4,W)
       dot(g,...p,17,17,c[1],2.25)
     })
   }
 }
}

function unwind(o,j,t){
 const s=j<4?-1:1
 const [x,y]=thread(o,s,t)
 const left=arm(o,0,s),right=arm(o,1,s)
 const join=E(0,.42,o.exit)
 const dx=join*mix(o.a[0]-left[0],o.b[0]-right[0],t)
 const dy=join*mix(o.a[1]-left[1],o.b[1]-right[1],t)
 const spread=(j%4-1.5)*sin(PI*t)
 return [x+dx+.42*spread*23*o.exit,y+dy+spread*(6+32*o.exit),mix(o.a[2],o.b[2],t)]
}
function stroke(g,f,source){
 const o=pose(f)
 for(const d of [-1,1]){
    const start=source(d), q=d<0?o.a:o.b
    for(let i=0;i<3;i++)q[i]=mix(start[i],q[i],o.input)
 }
 const a=gate(438,467,641,659,f)
 const frame=gate(452,495,646,684,f)
 // The trailing point keeps going for a moment after its reel stops.
 for(let i=0;i<2;i++){
    const q=i?o.b:o.a,c=rgb(i),d=i?1:-1
    const receive=i?gate(517,538,552,581,f):gate(600,623,634,664,f)
    const t=i?546:625
    fade(g,frame*receive*.8,()=>{
       for(let n=1;n<=25;n++){
          const prev=pose(f-n),next=pose(f-n+1)
          const p=i?prev.b:prev.a,end=i?next.b:next.a
          fade(g,(1-n/26)**2,()=>{
             line(g,p,end,c[0],11)
             line(g,p,end,c[2],2)
          })
       }
       const u=S(t-8,t+27,f)
       dot(g,q[0],q[1],79+86*u,72+75*u,c[1],2)
    })
 }
 fade(g,gate(454,495,643,695,f),()=>cords(g,f,o))
 fade(g,frame,()=>{
    for(const i of o.a[2]>o.b[2]?[1,0]:[0,1])gears(g,f,o,i)
 })
 fade(g,a,()=>{
    for(let i=0;i<2;i++){
       const [x,y,k]=i?o.b:o.a, force=i?o.other:o.lead
       const hit=i?bell(f,545,9):bell(f,625,9)
       glow(g,x,y,152,149,rgb(i)[0],.38+.34*force)
       star(g,x,y,(24+5*force+6*hit)*k,!i)
    }
 })
 const phase=gate(479,501,558,572,f)+gate(580,598,646,671,f)
 fade(g,phase,()=>{
    const role=f<576?'S':'M'
    for(let i=0;i<2;i++){
       const q=i?o.b:o.a, c=rgb(i), s=i?1:-1,k=q[2],h=i?o.reelB:o.reelA
       const x=q[0]+(132+(i?163:133)*h)*s*k, y=q[1]+(i?67:76)*k+32*h
       line(g,[q[0]+(49+h*26)*k*s,q[1]+(41+h*37)*k],[x,y],c[1]+'aa',1.6)
       dot(g,x,y,4,4,c[1])
       Code.code(g,i?'you':"me.role='"+role+"';",x+17*s,y+9,{size:34,align:i?'left':'right'})
    }
 })
}
module.exports={pose,stroke,unwind}
