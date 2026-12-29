'use strict'
// 0–323 | 她找不到自己在哪里。从暗处亮起的列阵里跟进一根光纤。
// 光脉冲合上开关，读出一个字节。三个为 1 的位置折出字母 I 的衬线和竖笔。
// 三处高电平汇成 I，下面的星云由下一镜接走。
const {painter,between,seq,circ,E,S,mix,clamp,W,L,V,B,A,H,K,D,T}=require('./draw.cjs')
const {abs,sin,cos,min,max,exp,pow,sqrt,floor,PI,hypot,atan2}=Math
const ink='#21193D', ice='#CCC1FF',lav='#A198F9', violet='#7764FC', ember='#FF8156'
const mono='JetBrains Mono', dusk='#100D21'
const chip=require('./chip.cjs'),byte=chip.bits
const code=['01001001 00100000 01110011 01110100 01101001 01101100 01101100 ',
 '00001111 10110110 00000001 11000011 ', 'movzx eax, byte ptr [rcx]   ', '49 20 73 74 69 6C 6C 20 6D 69 73 73 20 79 6F 75 ']
const bitrow=code[1].trim().split(' ')
const frac=x=>x-floor(x),rnd=n=>frac(sin(n*311.13+13.21)*43758.55)
const strike=(f,b,h)=>exp(-((f-b)**2)/(2*h*h))
const reset=(g,x,y,r=0)=>{g.save();g.translate(x,y);g.rotate(r)}
const unit=(u,a,b)=>clamp((u-a)/(b-a))
function flare(g,P,p,r,a,c){
 reset(g,...p);g.scale(1,.068)
 P.glow([0,0],r,c,a);g.restore()
}
// The aisle is open at both ends. Distance controls the pitch and opacity of
// the glyphs, the edge light and the delay of the moving power front.
function choir(g,P,f){
 const {alpha,shape,grad,mark,glow,ball}=P
 const pull=S(56,99,f),lift=E(0,71,f)
 const horizon=[mix(1000,824,lift)-44*pull,mix(350,446,lift)]
 const roll=mix(-.24,.035,lift)+.4*pull
 const speed=.030*f+.00017*f*f+6.5*pull
 const wave=-.6+.156*max(0,f-20)+2.25*S(27,36,f)+4.72*S(43,51,f)
 reset(g,...horizon,roll)
 chip.corridor(P,f,speed,wave)
 glow([0,0],801, '#543EB9',.40*clamp(f/40))
 glow([0,36],584,'#FF6865',.16*clamp(f/36))
 for(let i=22;i>=0;i--){
   const z=i+.93-speed
   if(z<.67)continue
   const scale=2.65/z, stagger=(i%3===0?1:.62)
   const near=clamp(scale*.7),far=clamp(.14+scale*.7)
   for(const sign of [-1,1]){
     const id=i*3+sign+1
     const k=wave-i-.3*(sign===1)-.17*rnd(id), lit=S(-1.1,.10,k)
     const pulse=strike(k,.03,.45)
     const x=sign*(310+38*cos(i*.96)-29*sin(i*.76+f*.018))*scale
     const y=scale*(211+56*sin(i*.89)+25*(1-stagger))
     const tall=scale*(490+245*rnd(id+301)+100*stagger)
     const dx=scale*(63+31*stagger)
     if(abs(x)>1420)continue
     const bank=(.61*strike(f,33,2.6)+strike(f,46.6+.22*i,2.8))*lit
     const bright=(.105+.84*lit+.14*pulse+.19*bank)*far
     const heat=(pulse>.16||i%6===4)
     let top= -tall+y +(.7-lit)*59*scale
     if(i<20){
       // A point on each row connects the line of sight to the lit entrance.
       const u=sign*(310+38*cos((i+1)*.96)-29*sin((i+1)*.76+f*.018))*2.65/(z+1)
       const v=(211+56*sin((i+1)*.89)+25*(1-((i+1)%3===0?1:.62)))*2.65/(z+1)
       shape([[x,y],[u,v]],i%4===0?H:lav,max(.6,1.3*scale),bright*.42)
     }
     reset(g,x,y)
     g.scale(sign,1)
     const h=y-top
     chip.rack(P,i,id,f,dx,h,k,bright)
     shape([[1,0],[1,-h]],H,max(4,scale*10),bank*.84)
     glow([0,-h*.48],dx*4.2,ember,.44*bank)
     const shade=grad(-1,0,dx*1.24,0,'#9E86FF5A','#5945D524','#472FBA03')
     shape([[0,0],[0,-h],[dx,-h-.18*dx],[dx,dx*.11]], shade,0,bright*stagger)
     shape([[0,-h],[0,0],[dx,dx*.11]],heat?H:ice,max(.72,1.35*scale),bright*.95)
     shape([[-dx*.21,-h*.64],[-dx*.21,0]],ice,max(.65,1.3*scale),bright*.2)
     // Five uneven vertical frequencies, read from a single program.
     for(let j=0;j<4;j++){
       const random=rnd(30*i+j+sign),run=code[(id+j)%code.length]
       const l= h*(j===0?1:(.46+random*.5))
       const w=dx*[.27,.15,.36,.105][j],px=dx*[.17,.395,.68,.935][j]
       const rise=frac(random+f*(.0019+.0016*j))
       const lead=-l*rise
       const color=j===0||j===3?ice:j===2&&heat?H:lav
       if(w>4){
         reset(g,px,-l/2,PI*.5)
         g.scale(1,sign)
         let maxn=floor(l/(w*.614))
         const stream=run.repeat(5).slice(0,maxn)
         mark(stream,[0,0],w,color,bright*(j===0?1:.52+.3*stagger),0,mono,j===0?'bold':'500')
         g.restore()
       }
       if(j!==2)shape([[px,lead],[px,lead+min(-lead,dx*(.27+lit))]],color,max(1,scale*2),bright*.74)
       if(j===2){
         const beam=grad(0,0,0,-h,heat?'#FFF7E4':'#D6C9FF','#9784FFAE','#7056EF14')
         shape([[px+w*.55,0],[px+w*.55,-h]],beam,scale*(3+4*stagger),bright*.87)
       }
     }
     const font=dx*.84
     g.scale(sign,1)
     mark(bitrow[i%3][id%8],[sign*.47*dx,dx*.67],font,heat?H:ice,bright*.8,0,mono,'400')
     g.scale(sign,1)
     const foot=-h*E(-.52,1.22,k)
     glow([0,foot],dx*2.3,heat?ember:violet,far*pulse*.52)
     shape([[0,0],[0,foot]],heat?H:W,max(.85,scale*2.5),lit*far)
     if(pulse>.06)ball([0,foot],scale*(4+4*pulse),W,pulse)
     shape([[0,dx*1.42],[0,dx*6]], grad(0,dx,0,dx*6,'#BEAEFF60','#947EFF00'),max(1,2*scale),bright*.55)
     g.restore()
   }
 }
 g.restore()
}
// Curved descent. The same moving glow will be inside the fibre at f74.
function flight(f){
 const t=unit(f<=20?15:f-5*(1-S(20,36,f)),0,74)
 const a=t*6.60-.90
 const r=1-t
 return [mix(816,235,r*r)+676*sin(a)*r+175*r-100*r*r+632*r**5, 446+sin(a*1.03-.58)*501*r-19*r*r+233*r**4]
}
function swoop(g,P,f){
 const {shape,grad,star,alpha,glow}=P
 const p=flight(f), trail=seq(76,u=>{
   const moment=f-31+31*u,origin=flight(0)
   return flight(moment)
 })
 for(let j=0;j<15;j++){
   const u=(j+1)/15,q=trail.slice(j*5,j*5+6)
   const a=u*(1-S(71,87,f))
   shape(q,A,16,.08*a);shape(q,ember,4,.68*a);shape(q,'#FFF1C3',1.8,.94*a)
 }
 if(f<35){
   const on=E(11,19,f),fade=1-E(20,34,f)
   const q=flight(0)
   reset(g,...q,-.26+.26*on)
   g.scale(1+.47*(1-fade),1+.47*(1-fade))
   const arc=(r)=>seq(98,t=>[r*sin(.58+t*(T-1.16)),-r*cos(.58+t*(T-1.16))])
   for(const side of [-1,1]){
     const travel=E(13,19,f)
     const run=[[side*144,0],[side*211,0],[side*276,-61],[side*620,-61]]
     shape(run,lav,3,.35*fade)
     const contact=144+67*travel
     shape([[side*144,0],[side*contact,0]],H,5,fade)
     const node=[side*211,0]
     shape(circ(...node,10),ice,2,fade*.83)
     const release=S(19,31,f)
     if(f>19){
       const lit=[node,[side*(211+65*min(1,release*2.2)),-61*min(1,release*2.2)]]
       if(release>1/2.2)lit.push([side*(276+(release*2.2-1)*287),-61])
       shape(lit,H,4.4,fade)
       glow(lit.at(-1),89,ember,fade)
     }
     glow(node,94,ember,fade*travel)
     P.ball(node,5,H,travel*fade)
   }
   shape(circ(0,0,145),dusk,0,fade*.86)
   shape(circ(0,0,145),ice,2,fade*.42)
   shape(arc(98),on>.8?H:ice,13,fade*.91)
   shape([[0,-131+24*on],[0,-61+61*on]],H,15,fade)
   glow([0,-61+61*on],113+180*on,A,fade*(.35+.47*on))
   glow([0,0],450,A,fade*on*.56)
   g.restore()
 }
 if(f<17||f>=74)return
 const r=46+11*strike(f,20,4)+6*strike(f,46,4)+15*strike(f,74,5)
 glow(p,300,A,.13*E(17,20,f))
 flare(g,P,p,297+81*strike(f,18,3),.42,'#FF6652')
 star(p,r,true,E(17,20,f))
}

// The core is always the same strand. The surrounding fibres turn edge-on,
// with a small phase offset so near and far strands cross in the right order.
function optic(g,P,f){
 const {shape,grad,mark,glow,ball,alpha}=P
 const zoom=E(38,93,f), turn=E(76,123,f)
 const x=816+37*(1-zoom)-114*turn,y=446-94*turn
 const r=14+299*zoom+223*E(77,108,f)
 const a=1.07-.016*f-.8*turn
 const region=E(42,58,f)
 const catchLight=strike(f,47,3)+.43*strike(f,74,3.1)
 glow([x,y],106+3*r,ember,.49*catchLight)
 
 const center=(s)=>[x+s*(1100*turn+41),y+s*turn*(105-90*sin(s*2.9+1.2))]
 const path=(ang,s,k=1)=>{
   const R=r*k*(1+(.68-.49*turn)*s)
   const phi=ang+a+s*(.96+1.46*turn)
   const d=center(s)
   return [d[0]+R*cos(phi)*(1-turn),d[1]+R*sin(phi)*(1-.71*turn)]
 }
 const ring=(s,k=1)=>seq(140,t=>path(t*T,s,k))
 shape(ring(-.43,1.14),H,3,catchLight);const order=[]
 for(let i=0;i<9;i++)order.push(i*T/9)
 order.sort((m,n)=>cos(m+a)-cos(n+a))
 glow([x,y],r*2.6,'#8967FA',.28*region)
 alpha(1-S(81,97,f),()=>{
  shape(ring(-.66,1.02),grad(x-r,y,x+r,y,'#1D153A','#150E2E','#37215F'),0,.92)
  glow([x,y],r*1.04,'#EE726A',.26)
 })
 for(let i=0;i<order.length;i++){
   const theta=order[i],z=cos(theta+a),w=(z+1)*.5
   const pts=seq(70,t=>path(theta,mix(-.73,1.55,t)))
   const n=(theta*9/T+.5)|0
   const color=n===1||n===6?H:n%2?ice:lav
   const weight=(.45+.49*w)*(1-.3*turn)
   shape(pts,color,r*(.057+.041*w),.18*weight)
   shape(pts,color,r*(.012+.014*(n%3===0)),.82*weight)
   shape(seq(70,t=>path(theta+.08,mix(-.73,1.55,t))),color,max(.7,r*.0045),weight*.82)
   const s=frac(f*.011+n*.146)
   let p=path(theta,1.9*s-.42)
   shape(seq(7,t=>path(theta,1.9*s-.42-.08*t)),W,max(1,r*.009),.81*weight)
 }
 for(let i=0;i<8;i++){
   const s=i*.28-.62
   const strength=(i===2?.85:i===3?.5:.23)*(1-S(.62,1,turn))
   shape(ring(s,1.0),ice,(i===2?4:1.15),strength)
   if(i===2||i===4)shape(ring(s,.89),L,1.2,strength)
 }
 alpha(region*(1-S(86,103,f)),()=>{
   for(let i=0;i<32;i++){
     const theta=T*i/32
     const p=path(theta,.08,.825),end=path(theta+.001,.08,.825)
     const a0=atan2(end[1]-p[1],end[0]-p[0])
     mark(byte[i%8],p,.121*r,byte[i%8]==='1'?H:L,.9,a0,mono,'500')
   }
   const p=path(0,.08,.63),q=path(PI,.08,.63)
   shape(ring(.08,.63),grad(...p,...q,A+'44',H,L+'11'),2,.8)
   glow([x,y],r*.68,A,.23)
 })
}
// A travelling high level kinks the core without changing its tangent at the lens.
function wire(f){
 const u=E(80,128,f),bend=E(93,131,f),gate=E(130,157,f)
 const base=mix(446,516,u),xx=mix(816,477,S(78,111,f))+337*E(109,139,f)
 function at(x){
    const kink=S(532,652,x)-S(974,1094,x)
    const lift=S(727,799,x)-S(852,951,x)
    return [x,base-202*kink*bend+gate*(146*lift)-sin(x*.0046+f*.036)*128*u*(1-bend)]
 }
 return {at,p:at(xx),xx}
}
function channel(g,P,f){
 const {shape,grad,glow,alpha,mark,star}=P
 const {p,xx,at}=wire(f)
 const bend=E(93,131,f)
 const low=at(50)[1]
 const disappear=1-E(145,174,f)
 alpha(S(73,100,f)*disappear,()=>{
    const line=seq(198,t=>at(-25+t*1650))
    for(let j=-2;j<=2;j++){
      const offset=j*31,b=abs(j)
      shape(line.map(([x,y])=>[x,y+offset*(.35+.8*abs(x-810)/810)]),lav,j===0?3.4:1,j===0?.65:.24)
    }
    const trail=seq(117,t=>at(-25+t*(xx+25)))
    for(const [w,a,c] of [[22,.11,A],[7,.58,A],[3,.98,H],[1,.92,W]])shape(trail,c,w,a)
    alpha(S(106,129,f)*(1-S(134,144,f)),()=>{
      for(let i=-2;i<=2;i+=2){
        
        const dy=i===0?-82:92
        const x=i===0?804:806+i*219
        mark(i===0?'1':'0',[x,at(x)[1]+dy],90,i===0?H:ice,i===0?.96:.61*(1-S(121,132,f)),0,mono,'400')
      }
    })
 })
}

// Source and drain are two open prongs. An insulated gate turns broadside
// when the pulse goes high. A bridge of light can then run underneath it.
function switchOn(g,P,f){
 const {alpha,grad,mark,shape,glow,ball}=P
 const t=E(113,149,f), voltage=E(130,157,f)
 
 const closed=E(146,158,f)
 const spill=E(157,185,f)
 const off=1-S(162,190,f)
 const Y=520
 
 reset(g,815,Y)
 g.scale(.81+.2*t+.22*spill,1)

 chip.wafer(P,f)
 for(const side of [-1,1]){
   g.save();g.scale(side,1)
   const gap=122+80*(1-t)
   const end=238+gap
   const outline=[[gap,-8],[gap,50],[gap+51,106],[end+119,106],[end+146,79],[end+146,33],[end+103,-8]]
   const railColor=side<0||f>=157?H:ice
   const edge=grad(gap,-2,end+146,97,'#DADEFF','#927CF5','#5C37AF','#2E1E57')
   shape(outline,edge,0,.17*off)
   shape(outline,ice,2,.44*off,true)
   shape([[gap,-4],[gap+47,-49],[gap+82,-49],[gap+145,7],[gap+300,7],[gap+390,7],[1050,7]],ice,2,.6)
   shape([[gap,-4],[gap+47,-49],[gap+82,-49],[gap+145,7],[gap+300,7],[gap+390,7],[1050,7]],railColor,7,side<0?.69:.47*closed)
   for(let k=0;k<5;k++){
     const y=26+k*12
     shape([[gap+21+k*9,y],[gap+205+k*23,y]],ice,1.1,(.36-k*.03)*off)
   }
   for(let j=0;j<2;j++){
   
      const a=j*37+24
      shape([[gap+a,-25],[gap+a,-93],[gap+102+a,-200],[1300,-200]],lav,1.3,.21*off)
      shape([[gap+a,105],[gap+a,163],[gap+102+a,270],[1300,270]],lav,1.3,.21*off)
   }
   g.scale(side,1)

   // Slowed at the unlit contact; release once the channel forms.
   const flow=side===1?max(0,f-156):f
   const laneWidth=28
   for(let j=0;j<25;j++){
      const u=frac((j+side*flow*.52)/25)
      const x=(gap+145+u*25*laneWidth)
      const s=byte[(j+2)%8]
      const lit=side<0||x<(f-157)*61
      mark(s,[x*side,-29],35,lit?s==='1'?H:ice:lav,off*(lit?.88:.24),0,mono)
   }
   g.restore()
 }
 const y=-122+closed*69
 const ang=(1-closed)*-.085
 reset(g,0,y,ang)
 const bridge=[[-133,-17],[-101,-47],[93,-47],[130,-18],[112,-6],[-124,-6]]
 const gate=grad(-124,-37,134,-6,ice,W,ember)
 shape(bridge,gate,0,.19*off)
 shape(bridge,gate,1.9,.9*off,true)
 shape([[-132,2],[130,2]],W,3,.96*off)

 g.restore()
 const light=grad(-130,-8,130,-8,A,H,W,A)
 const z=closed*145
 shape([[-z,0],[z,0]],light,22,.36*off)
 shape([[-z,0],[z,0]],W,5,.95*off)
 glow([0,0],253,ember,.38*closed*off)
 const lane=seq(84,q=>{
   let x=q*2100-1050
   return [x,-14*clamp(abs(x)/212)+16]
 })
 const span=90+(f-156)*68
 alpha(closed,()=>{
    shape(lane.slice(0,floor(42+max(1,span*.04))),grad(-1100,0,1100,0,ember,W,ember),6,.79*off)
 })
 g.restore()
}

// A clean sheet opens along the reader. Ones persist as the stem and
// both serifs. The zeros drain away through the moving seam.
function loadByte(g,P,f){
 const {alpha,grad,shape,mark,glow,ball,star}=P
 const read=1
 const day=E(274,312,f)
 const flip=E(268,296,f)
 const rise=E(267,296,f)
 const scale=1-.61*flip
 const center=[800,718-128*read-140*rise]
 const spacing=110*scale
 const angle=-.13*(1-read)+PI*.5*flip
 const point=(i,h=0)=>{
   let u=mix(i-3.5,i-4,flip)
   let x=spacing*u, y=32*(1-read)*sin(.64*i)+h
   return [center[0]+x*cos(angle)-y*sin(angle),center[1]+x*sin(angle)+y*cos(angle)]
 }
 if(day>0){
    reset(g,...center,angle)
    const R=1090*day
    shape(circ(0,0,R,144),W)
    shape(circ(0,0,R+14,144),ice,2,.68)
    shape(circ(0,0,R+36,144),H,1.4,.51)
    g.restore()
 }
 if(f>=187&&f<313){
   const stem=E(278,298,f)
   const consume=E(290,310,f)
   for(let i=0;i<8;i++){
      const bit=byte[i],light=bit==='1'
      const u=chip.ready(i,f)
      // The three high bits are picked up in turn. Keep the selected
      // stroke, drain its neighbours, then fold all three into the serif I.
      const beat=240+(i-1)*14/3
      const picked=light?E(beat-4,beat+1,f)*(1-E(269,284,f)):0
      const q=point(i,86*(1-u)-17*picked)
      const em=110*scale
      const heat=4*u*(1-u)
      alpha(u*(1-consume),()=>{
         glow(q,129*scale,light?ember:violet,(.13+.21*heat)*(1-stem))
         if(light){
           const length=(16+92*rise+32*picked)*scale
           const held=picked*(1-E(268,280,f))
           const capture=point(i,-68)
           if(held>.001){
              shape([capture,[q[0],q[1]-32]],H,3,.82*held)
              glow(q,93,ember,.50*held)
              ball(capture,4.5,H,held)
           }
           shape([point(i,72*scale),point(i,72*scale+length)],H,3.2,.68*(1-stem))
           ball(point(i,72*scale),4.2,H,.87*(1-stem))
         }
         const draw=(dark)=>mark(bit,q,em,light?(dark?ink:picked>.5?W:'#FFB387'):(dark?B:ice),(1-stem)*(light?1:1-.82*E(244+i*2.1,260+i*2.1,f)),angle,mono,light?'bold':'400')
         const distance=hypot(q[0]-center[0],q[1]-center[1])
         if(distance+em>1090*day){
           if(day<=0||distance-em>=1090*day)draw(false)
           else{
              g.save();g.beginPath();g.rect(0,0,1600,900);g.arc(...center,1090*day,0,T);g.clip('evenodd')
              draw(false)
              g.restore()
           }
         }
         if(day>0&&distance-em<1090*day){
           g.save();g.beginPath();g.arc(...center,1090*day,0,T);g.clip()
           draw(true)
           g.restore()
         }
         if(light){
            reset(g,...q)
            const y=57*stem
            if(i===4)shape([[0,-y],[0,y]],ink,24,stem)
            else{
              g.translate((800-q[0])*stem,((i===1?392:508)-q[1])*stem)
              shape([[-33*stem,0],[33*stem,0]],ink,5,stem)
            }
            g.restore()
         }
      })
   }
 }
 alpha(E(292,309,f),()=>mark('I',[800,450],182,ink,1,0,'Bodoni MT','bold'))
}

module.exports=function beam(g,f){
 const P=painter(g),{alpha,shape,grad,bg,mark,glow,ball,star}=P
 bg(grad(0,0,1250,900,'#100D1F','#1C1537','#100D20'))
 glow([806,470],1048,'#5340BE',.17+.15*S(8,53,f))
 if(f<99)alpha((.31+.69*E(18,32,f))*(1-E(75,99,f)),()=>choir(g,P,f))
 if(f<29)shape([[0,0],[1600,0],[1600,900],[0,900]],'#060514',0,.62*(1-E(17,31,f)))
 if(f>=84&&f<290)chip.silicon(P,f,S(84,117,f)*(1-E(254,289,f)))
 if(f>=38&&f<129)alpha(S(38,55,f)*(1-E(104,129,f)),()=>optic(g,P,f))
 if(f<87)swoop(g,P,f)
 if(f>=74&&f<185){
    reset(g,800,450,-.17*E(101,139,f)*(1-E(139,179,f)))
    const zoom=1+.29*E(105,136,f)*(1-E(141,183,f))
    g.scale(zoom,zoom);g.translate(-800,-450)

    channel(g,P,f)
    if(f>116)alpha(E(116,146,f)*(1-E(161,178,f)),()=>switchOn(g,P,f))
    g.restore()
 }
 const scan=f>=154&&f<288?chip.memory(P,f):[1001,408]
 if(f>=187&&f<316) loadByte(g,P,f)
 if(f>=316){bg(W);mark('I',[800,450],182,ink,1,0,'Bodoni MT','bold')}
 if(f>305)require('./prompt.cjs').layers.field(g,P,f)
 if(f>=74){
    let p=wire(f).p
    p=between(p,[815,518],E(145,157,f))

    const rotation=-.17*E(101,139,f)*(1-E(139,179,f))
    const zoom=1+.29*E(105,136,f)*(1-E(141,183,f))
    const dx=zoom*(p[0]-800),dy=zoom*(p[1]-450)
    p=[800+dx*cos(rotation)-dy*sin(rotation),450+dy*cos(rotation)+dx*sin(rotation)]
    p=between(p,scan,E(157,181,f))
    p=between(p,[802,372],E(260,286,f))
    if(f>229&&f<286){
       const pick=E(229,240,f)*(1-E(268,286,f))
       const latch=[525+330*S(240,254,f)+330*S(254,268,f),522-49*(sin(PI*S(240,254,f))+sin(PI*S(254,268,f)))]
       p=between(p,latch,pick)
    }
    const settle=E(283,311,f)
    p=between(p,[800,557],settle)
    p[0]+=103*sin(PI*settle)
    const fall=E(199,312,f)
    glow(p,227,A,.18*(1-fall))
    flare(g,P,p,333,.36*(1-fall),'#FF785C')
    star(p,39-21*fall+32*strike(f,74,6)+12*strike(f,102,4)+16*strike(f,157,4)+9*strike(f,212,4)+6*strike(f,268,5))
 }
}

if(require.main===module){
  const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs')
  const {clock}=require('../../src/nebula10.cjs'),optics=require('../../src/optics9.cjs')
  const [file='rough',list='2,18,27,46,60,74,83,94,103,114,129,140,147,157,166,176',width='400',n='4']=process.argv.slice(2)
  const w=+width,h=w*9/16,arr=list.split(',').map(Number),cols=+n
  const c=createCanvas(1920,1080),g=c.getContext('2d')
  const s=createCanvas(w*cols,h*Math.ceil(arr.length/cols)),q=s.getContext('2d')
  console.time('beam')
  for(const [i,f] of arr.entries()){
    clock(f);g.save();g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
    module.exports(g,f);g.restore();optics(g,c)
    const x=i%cols*w,y=floor(i/cols)*h
    q.imageSmoothingQuality='high';q.drawImage(c,x,y,w,h)
    q.fillStyle='#080712CD';q.fillRect(x,y,47,19);q.fillStyle='white';q.font='14px Consolas';q.fillText(f+'',x+3,y+14)
  }
  fs.writeFileSync('studies/beam-'+file+'.jpg',s.toBuffer('image/jpeg',96))
  console.timeEnd('beam')
}
