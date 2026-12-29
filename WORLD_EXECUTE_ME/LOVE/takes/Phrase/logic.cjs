'use strict'
const {rig,rect,E,S,between,clamp,mix,W,H,L,V}=require('../Legato/draw.cjs')
const diagram=require('./diagram.cjs')
const symbol=require('./symbol.cjs')
const {PI,sin}=Math
const binary=(v,w)=>v.toString(2).padStart(w,'0')
const addr=2,words=['s','t','I',' '].map(c=>binary(c.charCodeAt(0),8))
const bits=words[addr],onset=i=>187+4*(7-i)
if(bits!==require('../Legato/chip.cjs').bits)throw Error('Incompatible output pins')
const silk='#DCD4FF',cool='#9074FF',warm='#FF7541'
const col=i=>(i-3.5)*110

module.exports=function memory(P,f){
 const {shape,glow,alpha,print}=P
 const unfold=E(154,220,f),settle=E(202,245,f),leave=E(257,289,f)
 const cam=rig(800+159*(1-unfold),321+211*(1-unfold)-152*leave,
   1.26-.26*unfold+.06*leave,-.43+.49*unfold-.06*settle,1.18-.78*unfold-.38*settle,
   .108-.20*unfold+.092*settle,2150)
 const gate=E(174,184,f),release=S(197,245,f)
 const head=mix(470,-470,clamp((f-184)/35))
 const line=(pts,c,w,a=1,closed=false)=>shape(pts.map(t=>cam(...t)),c,w,a,closed)
 const path=(z,pts,c,w,a,close)=>line(pts.map(([u,v])=>[u,v,z]),c,w,a,close)
 // The data is drawn in the same notation as the later embedding array.
 // At rest each pair of rails is an open column, no enclosed packages.
 function pair(i){
   const u=col(i),high=bits[i]==='1',data=high?H:L
   const q=S(onset(i),onset(i)+13,f)
   const hot=q*(1-.47*E(223,248,f))
   for(const s of [-1,1]){
     const x=u+29*s
     const live=high===(s===1)
     path(9,[[x+s*28,-462],[x+s*28,-305],[x,-277],[x,143]],L,1.7,.34)
     path(10,[[x,-253],[x,-243]],silk,3.5,.58)
     if(live&&q>0){
       const p=[[x,10],[x,10+133*q]]
       path(11,p,data,9,.16*hot)
       path(11,p,data,2.8,.96*hot)
       P.ball(cam(x,10+133*q,11),3.6,W,hot)
     }
   }
 }
 // A pair of offset chevrons collapses to one caret at the output.
 function sense(i){
   const u=col(i),high=bits[i]==='1',data=high?H:L
   const t=onset(i),fire=E(t+11,t+16,f),light=fire*(1-.68*S(t+23,t+44,f))
   const glide=E(t+11,t+19,f),v=158+19*glide
   for(const s of [-1,1]){
     const x=u+s*29
     line([[x,137,9],[x,146,23],[u,176,28]],data,2,.4+.48*light)
   }
   const wedge=[[u-35,144],[u+35,144],[u,180]]
   path(24,wedge,L,0,.13+.14*light)
   path(25,wedge,data,0,.6*light)
   path(26,[[u-35,144],[u+35,144]],silk,2.4,.61+.29*fire)
   path(28,[[u-35,145],[u,180],[u+35,145]],fire?data:L,2.25,.68+.3*fire)
   const w=14+4*glide
   path(30,[[u-w,v-8],[u,v+6],[u+w,v-8]],W,2.9,.8*light)
   path(32,[[u,180],[u,193]],data,2,.46+.51*light)
   if(light)glow(cam(u,177,32),72,high?warm:V,light*.45)
 }
 // The four addresses sit on translucent arrowheads. Their two incoming
 // lines are the only accents outside the active word.
 function decoder(j,y,power){
   const color=j===addr?H:L
   const key=[[486,y],[512,y-29],[567,y-29],[567,y+29],[512,y+29]]
   for(const s of [-1,1]){
     const trace=[[567,y+s*12,32],[600,y+s*12,32],[610,y+s*22,32],[682,y+s*22,32],[747,y+s*22,0]]
     line(trace,color,1.8,.31+.56*power)
   }
   path(32,key,j===addr?warm:cool,0,.12+.20*power)
   path(32,key,color,1.7,.40+.55*power,true)
   path(34,[[503,y-10],[493,y],[503,y+10]],W,2.4,power)
   if(power)glow(cam(529,y,36),110,warm,power*.42)
   print(cam,534,y-1,35,binary(j,2),33,power?W:L,.67+.33*power,'JetBrains Mono')
 }
 alpha(S(154,182,f)*(1-E(260,288,f)),()=>{
   shape(rect(0,0,1600,900),'#18142F',0,.70*E(160,190,f))
   glow([805,408],888,'#5239B6',.25*E(161,196,f))
   diagram(P,cam,f)
   alpha(1-.38*E(229,256,f),()=>{
     for(let i=0;i<8;i++)pair(i)
     for(let j=0;j<4;j++){
        const y=(j-addr)*97,active=j===addr,power=active?gate:0
        const color=active?H:L
        path(6,[[-461,y+10],[463,y+10],[473,y],[490,y]],color,6,.08+.13*power)
        for(let i=0;i<8;i++){
           const on=active?S(onset(i)-2,onset(i)+3,f):0
           symbol(P,cam,col(i),y,words[j][i]==='1',on,active,f)
           if(on>0)glow(cam(col(i),y-8,29),108,words[j][i]==='1'?warm:V,.23*on)
        }
        path(35,[[-459,y+10],[463,y+10],[473,y],[490,y]],color,1.65,.24+.49*power)
        path(35,[[-459,y+5],[-459,y+15]],color,2.5,.69)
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
