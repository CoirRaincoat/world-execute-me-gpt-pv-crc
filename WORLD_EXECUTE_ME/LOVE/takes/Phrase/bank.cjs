'use strict'
const {rig,rect,circ,seq,E,S,between,clamp,mix,W,H,L,V}=require('../Legato/draw.cjs')
const substrate=require('./substrate.cjs')
const latch=require('./latch.cjs')
const {PI,sin,cos}=Math
const binary=(v,w)=>v.toString(2).padStart(w,'0')
const addr=2,words=['s','t','I',' '].map(c=>binary(c.charCodeAt(0),8))
const bits=words[addr],onset=i=>187+4*(7-i)
if(bits!==require('../Legato/chip.cjs').bits)throw Error('Incompatible output pins')
const silk='#C7BFFE',cool='#9682F5',warm='#FF7541',ink='#0E0B24'
const col=i=>(i-3.5)*110

module.exports=function memory(P,f){
 const {shape,glow,alpha,plate,print,grad}=P
 const unfold=E(154,220,f),settle=E(202,245,f),leave=E(257,289,f)
 const cam=rig(800+159*(1-unfold),321+211*(1-unfold)-152*leave,
   1.26-.26*unfold+.06*leave,-.43+.49*unfold-.06*settle,1.18-.78*unfold-.38*settle,
   .108-.20*unfold+.092*settle,2150)
 const gate=E(174,184,f),release=S(197,245,f)
 const head=mix(470,-470,clamp((f-184)/35))
 const line=(pts,c,w,a=1,closed=false)=>shape(pts.map(t=>cam(...t)),c,w,a,closed)
 const path=(z,pts,c,w,a,close)=>line(pts.map(([u,v])=>[u,v,z]),c,w,a,close)
 const pad=(x,y,z,r,c,a,core=ink)=>{
    const p=circ(x,y,r,12)
    path(z,p,core,0,a)
    path(z,p,c,r<4?1.3:1.8,a,true)
 }
 // Top edge, the precharge bridge and its paired bitlines. Two separated
 // metal levels allow the word line to cross a sense line without a via.
 function pair(i){
   const u=col(i),high=bits[i]==='1',data=high?H:L
   const q=S(onset(i),onset(i)+13,f)
   const hot=q*(1-.60*E(225,249,f))
   path(8,rect(u-37,-256,74,18,5),'#423379',0,.7)
   path(9,rect(u-37,-256,74,18,5),'#9075D6',1.15,.68,true)
   path(9,[[u-29,-247],[u+29,-247]],silk,1.4,.62)
   for(const side of [-1,1]){
      const x=u+side*29
      const live=high===(side===1)
      const sideLight=live?hot:0
      for(let k=0;k<2;k++){
        const a=x+side*6*k
        path(8,[[a,-248],[a,-278-6*k],[a+side*14,-292-6*k],[a+side*14,-443]],k?cool:L,k?1.2:2,k?.19:.43)
      }
      path(9,[[x,-247],[x,153]],ink,6,.78)
      path(9,[[x,-247],[x,153]],silk,2,.57)
      path(9,[[x+side*6,-245],[x+side*6,143]],cool,1,.46)
      pad(x,-247,10,4.6,silk,.79)
      path(10,rect(u+side*11-4,-251,8,8,1),L,0,.75)
      for(const y of [-156,-59,38]){
         pad(x,y,11,3.4,silk,.78)
         path(10,[[x+side*6,y-6],[x+side*11,y-1],[x+side*11,y+4]],silk,1.2,.52)
      }
      // Lift the active column to a second contact layer outside the
      // lower latch. Its path must remain visible as it crosses row 11.
      if(live&&q>0){
        const y=10+141*q
        path(11,[[x,10],[x,y]],data,13,.19*hot)
        const cross=[[x,10],[x,36],[x+side*19,55],[x+side*19,127],[x+side*5,141],[x,151]]
        const p=[cross[0]]
        for(let k=1;k<cross.length;k++){
           const a=cross[k-1],b=cross[k]
           if(a[1]>=y)break
           p.push(b[1]<=y?b:between(a,b,(y-a[1])/(b[1]-a[1])))
        }
        path(12,p,data,7,.19*hot)
        path(12,p,data,2.5,hot)
        pad(...p.at(-1),13,3.5,W,hot,data)
      }
      path(8,[[x,36],[x+side*19,55],[x+side*19,127],[x+side*5,141],[x,151]],cool,1.5,.55)
   }
 }
 // A pair of input pads feeds a tapered differential sense amplifier.
 // Keep the dark seam and the short output leg even at full voltage.
 function sense(i){
    const u=col(i),high=bits[i]==='1',data=high?H:L
    const a=onset(i),fire=E(a+11,a+16,f),on=fire*(1-.67*S(a+22,a+38,f))
    const c=high?warm:V
    const aperture=[[u-38,145],[u+38,145],[u+38,155],[u+10,184],[u-10,184],[u-38,155]]
    const A=cam(u,143,26),B=cam(u,185,26)
    plate(cam,aperture,23,13,grad(A[0],A[1],B[0],B[1],'#241B4A','#524086','#22193E'),'#130F2C','#8572CC',1.65)
    path(25,aperture,c,0,.40*on)
    path(25,aperture,data,2,on,true)
    for(const s of [-1,1]){
       const side=high===(s===1),k=side?on:0
       line([[u+29*s,139,9],[u+29*s,151,26]],side?data:L,2,.57+.41*k)
       pad(u+29*s,151,26,3.8,k?data:silk,.82,k?data:ink)
       const elbow=[[u+24*s,151],[u+13*s,151],[u+6*s,158],[u+6*s,169],[u,175]]
       path(26,elbow,ink,5,.87)
       path(26,elbow,silk,1.5,.63)
       path(26,elbow,data,3,k)
       path(26,[[u+s*24,159],[u+s*8,175]],L,1.5,.61)
    }
    path(28,[[u,172],[u,194]],ink,6,.87)
    path(29,[[u,172],[u,194]],data,2.3,.44+.55*fire)
    pad(u,193,32,5,data,.7+.3*fire,fire>.8?data:ink)
    if(on)glow(cam(u,164,31),66,c,.55*on)
 }
 // Four decoder gates, each fed by its own straight or inverted inputs.
 function decoder(j,y,power){
   const color=j===addr?H:L
   const gatePath=[...seq(26,t=>[520-33*sin(t*PI),y-33*cos(t*PI)]),[564,y+33],[564,y-33]]
   for(const [n,c] of [...binary(j,2)].entries()){
      const s=n===0?-1:1,v=y+16*s
      const trace=[[c==='0'?578:564,v,32],[604,v,32],[621,y+s*22,32],[676,y+s*22,32],[709,y+s*22,0],[743,y+s*22,0]]
      line(trace,ink,7,.66)
      line(trace,color,2,.43+.50*power)
      if(c==='0')pad(571,v,32,6,color,.84)
      for(const x of [637,644,651])path(32,[[x,y+22*s-3],[x,y+22*s+3]],color,2,.53+.38*power)
      pad(675,y+s*22,32,3,color,.64+.36*power)
   }
   plate(cam,gatePath,32,21,j===addr?'#74384A':'#2F2557','#15102C',color,1.7)
   path(33,[[554,y-27],[558,y-27],[558,y+27],[554,y+27]],color,1.7,.67)
   if(power)glow(cam(529,y,36),103,warm,power*.53)
   print(cam,524,y,35,binary(j,2),32,power?W:L,.68+.32*power,'JetBrains Mono')
 }
 alpha(S(154,182,f)*(1-E(260,288,f)),()=>{
   substrate(P,cam,f)
   alpha(1-.38*E(229,256,f),()=>{
     for(let i=0;i<8;i++)pair(i)
     for(let j=0;j<4;j++){
        const y=(j-addr)*97,active=j===addr,power=active?gate:0
        const color=active?H:L
        path(6,[[-461,y+10],[463,y+10],[473,y],[490,y]],color,6,.08+.13*power)
        for(let i=0;i<8;i++){
           const on=active?S(onset(i)-2,onset(i)+3,f):0
           latch(P,cam,col(i),y,words[j][i]==='1',on,active,f)
           if(!active)path(32,rect(col(i)-45,y-39,90,63,8),ink,0,.21*gate)
           if(on>0)glow(cam(col(i),y-8,29),94,words[j][i]==='1'?warm:V,.18*on)
        }
        path(35,[[-459,y+10],[463,y+10],[473,y],[490,y]],color,1.8,.38+.37*power)
        pad(-458,y+10,35,4.5,color,.73)
        decoder(j,y,power)
     }
     if(gate){
        const row=[[494,0],[473,0],[463,10],[head,10]]
        const a=gate*(1-.68*E(211,238,f))
        path(36,row,warm,15,.21*a)
        path(36,row,H,4.4,.83*a)
        path(36,row,W,1.6,.98*a)
     }
     for(let i=0;i<8;i++)sense(i)
   })
   for(let i=0;i<8;i++){
     const u=col(i),a=onset(i),data=bits[i]==='1'?H:L
     const start=cam(u,193,32).slice(0,2),t=E(a+11,a+20,f)
     const p=between(start,[800+u,535],t),k=1-E(258,268,f)
     shape([start,p],data,2.5,k*.87)
     P.ball(p,3.8,data,t*k)
   }
 })
 const port=cam(515,0,34).slice(0,2)
 const lamp=cam(55+415*(1-S(181,208,f)),10,35).slice(0,2)
 const a=between(port,lamp,E(180,185,f))
 const pos=between(a,[855,517],release)
 pos[0]-=48*sin(PI*release)
 return pos
}
