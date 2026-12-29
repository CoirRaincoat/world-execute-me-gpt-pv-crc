'use strict'
// One pulse crosses the gate. A four-word bank turns into view with that
// signal at its enable input. The selected word drives eight bit-line pairs.
// The previous and next shots both follow the orange light, not the camera.
const {rig,rect,circ,seq,E,S,between,clamp,mix,W,H,L,V,A,T}=require('./draw.cjs')
const {min,max,abs,sin,cos,PI,exp}=Math
const mono='JetBrains Mono', cool='#AB9AFF', warm='#FF8256'
const binary=(v,w)=>v.toString(2).padStart(w,'0')
const addr=0b10
const words=['s','t','I',' '].map(c=>binary(c.charCodeAt(0),8))
const bits=words[addr], onset=i=>187+4*(7-i)
const ready=(i,f)=>E(onset(i)+12,onset(i)+24,f)
const gain=(f,t,n)=>exp(-(((f-t)/n)**2))
function corridor(P,f,speed,wave){
 const {shape,glow,ball,grad}=P
 // Fixed raceways in the floor and ceiling. Parallax is shared with racks.
 for(const side of [-1,1]){
   for(const h of [-305,260]){
     let ray=(x,z)=>[side*x*2.65/z,h*2.65/z]
     for(const [x,d,w] of [[102,9,3],[132,1,1],[241,28,5],[280,1,1]]){
       shape([ray(x,.52),ray(x,23),ray(x+d,23),ray(x+d,.52)],cool,0,.12)
       const start=ray(x,.58),end=ray(x,23)
       shape([start,end],grad(...start,...end,'#8C6CF700',cool,'#54369B84'),w,.47)
     }
     for(let j=0;j<23;j++){
        let z=j+.93-speed
        if(z<.49)continue
        const power=S(-1,.3,wave-j)
        const pt=ray(241,z),back=ray(241,z+.54)
        shape([pt,ray(277,z),ray(277,z+.54),back],'#100B25',0,.94)
        shape([ray(247,z),ray(247,z+.49)],h>0?H:cool,6/z,.15+power*.64)
        shape([ray(0,z),ray(277,z)],cool,1.2/z,.2)
        if(j%3===0)shape([ray(132,z),ray(188,z),ray(202,z+.13),ray(240,z+.13)],L,2/z,.4)
        glow(pt,47/z,h>0?warm:V,power*.39)
     }
   }
 }
}
function rack(P,i,id,f,dx,h,k,bright){
 const {shape,ball,glow,grad}=P
 // Narrow faces carry disk bays; power propagates upwards on the inner edge.
 const w=dx*.59
 shape([[dx,-h],[dx+w,-h+.61*w],[dx+w,-.28*w],[dx,.11*dx]],grad(dx,0,dx+w,0,'#514384','#141129'),0,.77*bright)
 for(let b=0;b<12;b++){
   const y=-h*(b+.53)/12, dy=(.5-b/12)*w*.69
   const live=S(-.9,.1,k-b*.084)
   const pulse=gain(k,b*.084,.28)
   const p=[dx+.19*w,y+dy*.19],q=[dx+.84*w,y+dy*.84]
   shape([p,q],L,dx*.08,bright*.23)
   shape([p,q],'#130F2C',dx*.045,bright*.93)
   const hot=((id+b)%5===0||pulse>.54)
   ball(p,w*.05,hot?H:L,live)
   if(hot)glow(p,.59*w,warm,live*.65)
   if((b+id)%3===0)shape([between(p,q,.57),q],L,.043*w,live*.84)
 }
}
// Receding signal planes. Closely paired wires pass vias into each layer.
// The foreshortened packages at the two near edges mask the wide shot.
function silicon(P,f,fade=1){
 const {alpha,shape,plate,glow,ball,grad}=P
 const tilt=E(101,168,f),open=E(157,222,f)
 const drift=E(83,144,f)*388+222*open
 const cam=rig(814,485,.98-.09*open,.2-.33*open,.84-.28*tilt-.22*open,-.17+.23*open,2250)
 alpha(fade,()=>{
   for(const z of [-528,-256,118]){
     const near=z>0
     // Offset is applied before projection, keeping all via pads on their tracks.
     for(const s of [-1,1]){
       for(let i=-4;i<16;i++){
         const x=(i-8)*168+drift
         const y=s*((near?579:224)+(i%3)*27)
         const p=(u,v,d=0)=>cam(x+u,y+v*s,z+d)
         let a=p(0,0);if(a[0]<-400||a[0]>2000||a[1]<-430||a[1]>1350)continue
         const front=(near?.53:z< -300?.23:.39)*(1-.38*E(150,175,f))
         for(let j=0;j<4;j++){
           const e=13*j
           const run=[p(e,370),p(e,118+e*.49),p(69+e,49+e*.49),p(69+e,0)]
           shape(run,j===0?L:cool,j===0?2.5:1.4,front*.7)
           ball(run[3],j===0?5.7:2.7,cool,front)
         }
         if(i%2===0){
            const top=p(56,352,60)
            const face=grad(...a.slice(0,2),...top.slice(0,2),'#6552B3','#211733','#42377E')
            alpha(front,()=>plate(p,rect(-118,211,276,126,13),49,42,face,'#231936',cool))
            for(let j=0;j<12;j++)shape([p(j*21-99,211,36),p(j*21-99,186,20),p(j*21-99,172)],L,5.2,front*.69)
         }
         if(i%4===1){
           shape([p(-1,-7),p(-1,-7,130)],L,3,front*.64)
           glow(a,47,z===-256?V:warm,.19)
         }
       }
     }
   }
 })
}
// Cross-section of the substrate under the suspended gate; the oxide
// remains intact. The channel below it brightens only under a high gate.
function wafer(P,f){
 const {shape,glow,mark,grad,ball}=P
 const high=E(140,156,f),away=1-E(158,177,f)
 const width=122+80*(1-E(113,149,f))
 const die=[[-679,0],[679,0],[583,201],[-583,201]]
 shape(die,grad(0,1,0,208,'#8573E0','#3D326C','#221639'),0,.4*away)
 shape(die,cool,2,.41*away,true)
 shape([[-583,201],[583,201],[583,216],[-583,216]],cool,0,.22*away)
 for(let j=0;j<4;j++){
   const y=120+j*16
   shape([[-654+j*11,y],[654-j*11,y]],cool,j?1:3,away*.28)
 }
 for(let j=0;j<19;j++){
   let x=(j-9)*58
   const y=141+17*(j%3)
   shape([[x-5,y],[x+5,y]],L,2,.45*away)
   shape([[x,y-5],[x,y+5]],L,2,.45*away)
 }
 shape([[-width,-12],[width,-12]],L,9,.42*away)
 for(let j=0;j<11;j++){
   let x=(j-5)*22
   const gap=-125+69*E(146,158,f)
   const y=gap+10
   shape([[x-4,y],[x+4,y]],H,2,high*away)
   shape([[x,y-4],[x,y+4]],H,2,high*away)
   shape([[x,y+9],[x,-16]],H,1.3,high*away*.72)
   shape([[x-4,-24],[x,-16],[x+4,-24]],H,1.5,high*away*.87)
   const t=E(142+abs(j-5),156+abs(j-5),f)
   const pt=[x,91-70*t]
   shape([[x-6,pt[1]],[x+6,pt[1]]],t>.7?W:L,2.7,away*(.45+t*.54))
 }
 for(const side of [-1,1]){
   const x=side*(width+179)
   mark('n+',[x,71],35,L,.71*away,0,mono)
   shape([[x-36,2],[x-36,-78],[x-66,-108],[x+66,-108],[x+36,-78],[x+36,2]],
        grad(x-36,0,x+36,0,'#665398','#E3DBFF','#553881'),0,.45*away)
   shape([[x,-108],[x,-174],[x+side*86,-260],[x+side*740,-260]],cool,5,.51*away)
   for(const u of [-19,0,19])shape([[x+u,0],[x+u,-85]],L,1.5,.61*away)
 }
 mark('p',[0,164],36,L,.73*away,0,mono)
}
// y=0 is the selected word line. Right to left ordering matches the
// direction of the previous shot. All eight taps share one address.
function memory(P,f){
 const {alpha,shape,glow,ball,plate,print,mark,grad}=P
 const unfold=E(154,220,f),settle=E(202,245,f),leave=E(257,289,f)
 const cam=rig(800+159*(1-unfold),321+211*(1-unfold)-152*leave,
     1.26-.26*unfold+.06*leave,-.43+.49*unfold-.06*settle,1.18-.78*unfold-.38*settle,
     .108-.20*unfold+.092*settle,2150)
 const x=i=>(i-3.5)*110
 const hit=(i)=>S(onset(i)-2,onset(i)+3,f)
 const path=(coords,c,w,a)=>shape(coords.map(t=>cam(...t)),c,w,a)
 const scan=clamp((f-184)/35)
 const head=mix(470,-470,scan)
 const gate=E(174,184,f)
 const release=S(197,245,f)
 const port=cam(515,0,34)
 // The read head continues across all eight pins. The red carrier
   // peels off at the middle pin instead of retracing the entire row.
   const lamp=cam(55+415*(1-S(181,208,f)),0,34)
 const pin=i=>cam(x(i),193,32).slice(0,2)
 alpha(S(154,182,f)*(1-E(260,288,f)),()=>{
   // The edges of adjacent banks recede behind the main die.
   for(const side of [-1,1]){
     for(let j=0;j<4;j++){
       let y=(j-addr)*97
       const a=side>0?728:-540
       const c=(u,v,z)=>cam(a+side*u,y+v,z)
       for(let i=0;i<5;i++){
         const k=113*i
         alpha(.44,()=>plate(c,rect(k,-35,93,70,8),-33,20,'#433376','#201636','#7661B5'))
         for(let n=0;n<3;n++)shape([c(k+20,-20+9*n,-31),c(k+74,-20+9*n,-31)],L,1.5,.26)
       }
       shape([c(0,17,-30),c(700,17,-30)],L,2,.29)
     }
   }
   plate(cam,rect(-478,-264,958,482,30),0,36,'#211541','#120F25','#6A55AF',2.2)
   // Pin fields and the mirrored pair of bitlines continue under the cells.
   for(let i=0;i<8;i++){
     const u=x(i),high=bits[i]==='1'
     const data=high?H:L
     const arrive=onset(i)
     const q=S(arrive,arrive+14,f)
     const end=159*q
     for(const s of [-1,1]){
       const hot=high===(s===1)
       const track=u+s*26
       path([[track,-247,26],[track,158,26]],L,3,.39)
       path([[track,-249,26],[track,-278,26],[track+s*8,-286,26],[track+s*8,-440,26]],L,1.7,.38)
       if(hot&&q>0){
         path([[track,0,27],[track,end,27]],data,12,.21)
         path([[track,0,27],[track,end,27]],data,3.2,.91)
         ball(cam(track,end,27),5,data,.97)
       }
     }
     const amp=[[u-36,147,32],[u+36,147,32],[u,193,32]]
     shape(amp.map(t=>cam(...t)),'#302158',0,.92)
     path([...amp,amp[0]],data,2,.46+.53*q)
     const fire=E(arrive+11,arrive+16,f)
     shape(amp.map(t=>cam(...t)),data,0,.62*fire)
     if(fire>0)glow(cam(u,161,32),84,high?warm:V,.55*fire)
   }
   for(let j=0;j<4;j++){
     const y=(j-addr)*97
     const active=addr===j
     const power=active?gate:0
     const color=active?H:L
     path([[-458,y,32],[490,y,32]],color,2.5,.31+power*.36)
     // Compact two-input decoder. An inverted input has an open circle.
     const gatePath=[...seq(30,t=>[520-33*sin(t*PI),y-33*cos(t*PI),32]),[564,y+33,32],[564,y-33,32],[520,y-33,32]]
     shape(gatePath.map(t=>cam(...t)),active?'#773C51':'#342660',0,.87)
     path(gatePath,color,2,.7+.27*power)
     for(const [n,c] of [...binary(j,2)].entries()){
       const v=y+16*(2*n-1)
       if(c==='0')shape(circ(...cam(571,v,32).slice(0,2),6),color,1.7,.81)
       path([[c==='0'?577:564,v,32],[603,v,32],[621,v+(n===0?-6:6),32],[825,v+(n===0?-6:6),32]],color,2,.37+power*.58)
     }
     print(cam,529,y,35,binary(j,2),34,active?W:L,.58+.42*power,mono)
     if(active)glow(cam(529,y,36),135,warm,gate*.56)
     for(let i=0;i<8;i++){
       const u=x(i),v=y-9
       const high=words[j][i]==='1'
       const on=active?hit(i):0
       const c=high?H:L
       const die=rect(u-43,v-29,86,60,9)
       plate(cam,die,16,11,on?(high?'#854758':'#4C3F94'):'#362762','#19132F',on?c:'#6853A7',on?2.1:1)
       for(const s of [-1,1]){
         const k=u+26*s
         const h=high===(s===1)
         path([[k,v-29,28],[k,v+31,28]],h&&on?c:cool,2.5,h?.81:.4)
         path([[k,v-16,28],[u+s*9,v-16,28],[u+s*9,v+8,28],[k,v+8,28]],h?c:cool,2,h?.72:.27)
         if(h)ball(cam(k,y,32),3.6+3*on,c,.5+.49*on)
       }
       if(on){
         const q=cam(u,y-5,37)
         glow(q,72,high?warm:V,on*.6)
         print(cam,u,y-14,38,words[j][i],38,high?H:W,on,mono)
       }
     }
     path([[-457,y,33],[485,y,33]],active?H:L,2,active?.59:.32)
   }
   if(gate){
     const row=[[505,0,35],[head,0,35]]
     path(row,warm,22,.19*gate)
     path(row,H,6,.79*gate)
     path(row,W,2.2,.96*gate)
   }
   // Eight short output leads follow the sense amplifiers as they turn.
   for(let i=0;i<8;i++){
     const begin=pin(i),end=[800+x(i),536]
     const t=E(onset(i)+10,onset(i)+19,f)
     const c=bits[i]==='1'?H:L
     const p=between(begin,end,t)
     shape([begin,p],c,3,.92*(1-E(259,268,f)))
     ball(p,4,c,t*(1-E(259,268,f)))
   }
 })
 // Rejoin the travelling charge and the handwritten stem at the seam.
 const a=between(port.slice(0,2),lamp.slice(0,2),E(180,185,f))
 const pos=between(a,[855,517],release)
 pos[0]-=48*sin(PI*release)
 return pos
}
module.exports={corridor,rack,silicon,wafer,memory,bits,ready}
