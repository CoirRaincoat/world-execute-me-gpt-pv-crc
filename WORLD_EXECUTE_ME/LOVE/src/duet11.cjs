'use strict'
// Two conjugate foci. A reflection is an image of one body, not a
// second human. Spatial coordinates are expressed in the lens frame.
const {createCanvas}=require('@napi-rs/canvas')
const {set,K,W,L,V,R,D,N,PI,T,clamp,mix,S,cue}=require('./space5.cjs')
const {nova}=require('./nebula10.cjs')
const solo=require('./solo10.cjs')
const {sin,cos,hypot,exp,sqrt,min,max,abs,pow,floor,atan2}=Math
const {sample}=set(null)
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
function rand(n){let k=Math.imul(735449,n+3439);k=Math.imul(k^(k>>>14),271824977);return ((k^(k>>>16))>>>0)/4294967296}
const kick=(a,b,d=.66)=>S(b-.18,b+.03,a)*(1-S(b+.03,b+d,a))
const E=(l,r,t)=>{const k=clamp((t-l)/(r-l));return k**3*(10+k*(6*k-15))}
function grad(g,a,b,...colors){
 const v=g.createLinearGradient(a[0],a[1],b[0],b[1])
 colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
}
function field(g,c){g.fillStyle=c;g.fillRect(-30,-20,1660,940)}
function fade(g,k,fn){if(k<.001)return;g.save();g.globalAlpha*=min(k,1);fn();g.restore()}
function path(g,v,c,w=0){
 if(v.length<2)return
 g.beginPath();g.moveTo(v[0][0],v[0][1])
 for(let i=1;i<v.length;i++)g.lineTo(v[i][0],v[i][1])
 if(w>0){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
}
function clip(g,p,fn){
 g.save();g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath();g.clip();fn();g.restore()
}
function dot(g,[x,y],r,c,w=0,a=0,b=T){
 if(!(r>.01))return
 g.beginPath();g.arc(x,y,r,a,b)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function star(g,[x,y],r,c=W){
 if(r<.25)return
 path(g,[[x,y-1.34*r],[x+.15*r,y-.17*r],[x+r,y],[x+.15*r,y+.15*r],[x,y+1.34*r],[x-.16*r,y+.17*r],[x-r,y],[x-.17*r,y-.17*r]],c)
}
const splats=new Map()
function bloom(g,[x,y],w,h,col,a){
 if(a<.001||w<=0||h<=0)return
 let c=splats.get(col)
 if(!c){
   c=createCanvas(256,256);const p=c.getContext('2d')
   const gr=p.createRadialGradient(128,128,0,128,128,128)
   for(const [r,v] of [[0,'FF'],[.15,'C4'],[.34,'76'],[.53,'39'],[.76,'0D'],[1,'00']])gr.addColorStop(r,col+v)
   p.fillStyle=gr;p.fillRect(0,0,256,256);splats.set(col,c)
 }
 fade(g,a,()=>g.drawImage(c,x-w,y-h,w*2,h*2))
}
function sky(g,b,tint=V){
 bloom(g,[805+140*sin(.38*b),487-107*cos(b*.26)],1080,714,tint,.32)
 for(let i=0;i<87;i++){
   const x=1600*rand(10*i)+39*cos(b*.19+i),y=915*rand(i+95)+19*sin(.2*b+i)
   const r=(1.1+rand(i+554)*1.56)*(.79+.2*sin(b*1.47+i))
   if(i%13===0)star(g,[x,y],3*r,'#DFD9FFA3')
   else dot(g,[x,y],r,'#D8CFFFC1')
 }
}
function gleam(g,p,k,r=1){
 fade(g,k,()=>{bloom(g,p,242*r,8*r,W,.9);bloom(g,p,55*r,55*r,L,.86);star(g,p,12*r)})
}
function portrait(g,x,y,sc,ang,mirror,opts){
 g.save();g.translate(x,y);g.rotate(ang);g.scale(mirror?-sc:sc,sc);solo(g,opts);g.restore()
}
function opts(t,k,dark=false,heart=1){
 return {time:t*.47,attempt:2,phase:3.31-.74*k+.066*sin(t*1.6),tense:1,release:1,fold:k,dark,heart,returning:true}
}
// Parallel rays meet the biconvex element. The individual intersections
// are sampled twice, so the glass remains thick even at grazing incidence.
function optical(g,b){
 const rise=E(0,2.73,b),turn=cue(.22,4.46,b),lift=E(4.9,8.31,b),fly=E(8.54,13.55,b)
 const hit=kick(b,4)+kick(b,6)+kick(b,8)+kick(b,10)
 const az=1.13*turn+.65*lift+(PI-1.78)*fly,el=.34*sin(b*.63)*rise*(1-fly)
 const roll=rise*(-.24+.29*lift+.26*sin(b*.87)*sin(PI*fly*1.43))*(1-fly)
 const d=3280-940*turn+535*lift-1450*fly
 const z0=710-337*turn-309*lift-626*fly
 const {p}=set(g,{az,el,roll,d,at:[0,0,z0],focal:1670})
 const a=p(0,0,710),c=p(0,0,-710)
 const at=(u,r,z)=>p(r*cos(u),r*sin(u),z)
 const shell=(v,r=1)=>v*(17+97*(1-r*r))
 const circle=(r,z,n=120)=>sample(n,t=>at(t,r,z),0,T)
 const phi=.29*b+.91*E(3.15,5.46,b)+.8*lift
 fade(g,rise,()=>{
   sky(g,b)
   const rail=t=>at(t,572+129*sin(t*3+b*.63),1260*sin(t+.18*b))
   for(let i=0;i<3;i++){
     const a=i*T/3+.15*b,line=sample(84,t=>rail(t),a,a+1.9)
     path(g,line,'#A78AFF38',1.7);dot(g,line[0],3.4,L)
   }
   path(g,[p(0,0,1600),p(0,0,-1690)],'#C4BCFD86',1.8)
   for(let j=0;j<15;j++){
     const q=j/14,r=311+98*q,angle=j*T/7+.19*b
     const ring=sample(80,t=>at(t,r,28*cos(3*t+j*.1)+120*q),angle,angle+PI*.84)
     path(g,ring,j===0?'#FFFFFFBD':'#A17AE846',j===0?2.3:1.23)
   }
   // Ash violet enamel, two silver retaining rings and intermittent
   // engraved divisions. The divisions belong to the moving lens.
   const zfront=cos(az)>0?17:-17
   const near=circle(310,zfront),far=circle(310,-zfront)
   path(g,far,grad(g,far[14],far[74],'#E7DCFFA0','#644BA277','#241945AF','#B298FFCA'))
   for(let j=0;j<40;j++){
      const t=(j+phi)*T/40
      if(sin(az)*cos(t)*Math.sign(zfront)<0)continue
      const side=sample(5,u=>at(u,310,zfront),t,t+T/40)
      const back=sample(5,u=>at(u,310,-zfront),t+T/40,t)
      path(g,side.concat(back),j%5?'#7150CC':'#D6C8FF')
   }
   for(const side of [-1,1]){
      for(let j=0;j<12;j++){
        const r=pow(1-j/12,.52)
        const v=circle(310*r,shell(side,r))
        path(g,v,side<0?'#8062FC0F':'#CAC4FF09')
        path(g,v,j?'#E5DCFF49':'#FFFFFFE0',j?1.07:2.75)
      }
   }
   for(let i=0;i<96;i++){
      const an=i*T/96+phi
      const u=at(an,315,0),v=at(an,i%8?324:352,0)
      path(g,[u,v],i%4?L:W,i%8?1.2:3)
      if(i%12===0)star(g,at(an,371,0),6)
   }
   for(let j=0;j<4;j++){
      const an=phi+j*T/4,span=1.18
      path(g,sample(45,q=>at(q,338,0),an,an+span),'#AD9BFFCB',1.78)
      gleam(g,at(an,338,0),.48+.32*hit)
   }
   const focus=E(4.45,7.93,b),fire=E(1.29,3.97,b)
   function ray(a,j){
      const r=j%3?.87:.62
      const input=at(a,304*r,shell(1,r))
      const output=at(a,290*r,shell(-1,r))
      const exit=at(a,194*(1-focus),-710)
      return [a0,input,output,exit]
   }
   const a0=a
   for(let j=0;j<36;j++){
      const th=phi*.36+T*j/36
      const [q,i,o,e]=ray(th,j)
      const h=lerp(q,i,fire),k=lerp(o,e,focus)
      if(fire>.95){
         path(g,[i,o,k],j%3?'#EEE9FF70':L,j%3?1.55:2.25)
         if(j%3===1)path(g,[o,k,ray(th+T/36,j)[2]],'#9883FF18')
      }
      if(j%3===1)path(g,[q,h,lerp(q,ray(th+T/36,j)[1],fire)],'#FF68351A')
      path(g,[q,h],j%4?'#FF865E88':'#FFF8E4BE',j%4?1.48:2.47)
      if(j%2)dot(g,h,fire*3.3,j%4===1?W:R)
      const w=(b-1.43-.31*(j%3))*.55
      if(w>.1&&w<4){
         const t=w-floor(w)
         const pivot=t<.5?lerp(q,h,t*2):lerp(o,k,2*t-1)
         if(t<.5||fire>.95)star(g,pivot,6.2*(.84+.13*sin(j)),t<.5?'#FFAB7C':W)
      }
   }
   bloom(g,[800,450],575,445,L,.2*hit)
 })
 nova(g,a[0],a[1],24*(1+.25*hit)*(1-.63*fly),true)
 fade(g,S(4.09,6.26,b),()=>nova(g,c[0],c[1],(25+9*hit+14*fly)*c[2],false))
}

// A long skirt sweeps as weight passes from toe to flat foot. The hidden
// base of the portrait is clipped at the waist, above the cut-off hem.
function dancer(g,o,b,step){
 const {Path2D}=require('@napi-rs/canvas')
 const dark=o.dark
 const [white,shade,violet,ink]=dark?['#1F183B','#49357D','#8860E5','#100D23']:[W,L,V,K]
 function shape(d,c,w=0){
   const p=new Path2D(d)
   if(w){g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)}
   g.fillStyle=c;g.fill(p)
 }
 const bend=sin(step*PI),stride=cos(step*PI)
 for(const i of [1,-1]){
   g.save();g.translate(-48+i*49,531)
   const knee=i*45*stride+43*abs(bend),foot=101*i*stride
   const h=437-81*max(0,bend*i)
   path(g,[[-55,57],[knee-34,240],[foot-12,h],[foot+13,h],[knee+29,239],[43,32]],i===1?shade:white)
   path(g,[[knee+21,230],[foot+14,h],[foot-4,h],[knee,224]],violet)
   g.translate(foot,h)
   g.rotate(-.36*max(0,bend*i))
   shape('M-23 -29 Q-26 -3 -62 8 Q-87 12 -85 28 L-23 28 L7 9 L13 28 L19 28 L21 -14 L17 -33 Q-2 -23 -23 -29',violet,4)
   shape('M-22 -15 Q-39 10 -61 12 Q-27 18 -8 -6 L18 -11 L19 -21 Q-2 -11 -22 -15',white)
   g.restore()
 }
 g.save()
 const train=35*sin(.93*b)+36*abs(bend)
 const tail=371+train
 const skirt='M-124 357 Q-147 440 -195 587 L-299 804 Q-227 779 -185 832 Q-162 798 -102 849 Q-58 821 -15 830 Q65 896 178 885 Q230 820 320 842 Q375 773 '+tail+' 816 Q183 566 70 370 Z'
 shape(skirt,grad(g,[-174,650],[179,598],shade,white,white,shade,violet),5)
 shape('M-115 378 L-284 797 Q-219 758 -181 806 Q-145 768 -100 819 L-89 792 Q-200 746 -115 378',shade)
 shape('M-98 443 Q-102 712 -209 810 L-167 791 Z M0 465 Q-10 703 146 828 Q79 714 0 465 M50 423 L302 817 L232 810 Z',violet)
 shape('M-61 459 Q-101 773 41 851 Q-41 828 -98 811 Z M29 460 Q102 694 167 768 L234 814 Z',white)
 for(let j=0;j<19;j++){
    const u=j/18,x=mix(-246,tail-42,u),y=762+48*sin(u*PI)+22*sin(u*T*2)
    star(g,[x,y],j%3?4:10,j%3?white:violet)
 }
 g.restore()
 g.save();g.beginPath();g.moveTo(-900,-800);g.lineTo(1100,-800);g.lineTo(1100,776);g.lineTo(430,661);g.quadraticCurveTo(188,656,117,452);g.lineTo(-170,429);g.lineTo(-900,825);g.closePath();g.clip()
 solo(g,o);g.restore()
}
function circleMask(g,r,fn){
 if(r<1)return
 g.save();g.beginPath();g.arc(800,450,r,0,T);g.clip();fn();g.restore()
}
function mirror(g,b){
 const push=cue(14.84,18.92,b),run=cue(19.37,23.87,b),contact=E(23.89,26.02,b)
 const loose=cue(26.37,29.41,b),tilt=cue(28.23,31.96,b)
 const sc=.554-.05*sin(PI*push)+.25*push+.47*run+.33*contact-.52*loose
 const phase=cue(14.04,21.19,b)*3
 const bow=.79+.18*loose-.11*push-.015*run
 const zoom=1+.23*E(24.03,26,b)
 g.save();g.translate(800,450);g.rotate(-.071*(1-push)+.047*sin(PI*run)-.17*loose-1.4*tilt)
 g.scale(zoom,zoom);g.translate(-800,-450)
 const anchor=800
 const person=(q,left)=>{
   const o=opts(q,bow,left,1)
   const ro=-.19+.16*push-.075*run+.17*loose+.059*sin(PI*phase)
   const x=800+505-128*push-83*run+97*loose
   const y=mix(229,414,push)+24*sin(PI*phase)-41*run+92*loose
   const center=[x,y],{pin,hand}=solo.anchor(o)
   const pos=([u,v])=>[x+sc*(u*cos(ro)-v*sin(ro)),y+sc*(u*sin(ro)+v*cos(ro))]
   return {o,ro,x,y,center,pin:pos(pin),hand:pos(hand)}
 }
 const B=person(b,false)
 const ox=B.x-800,oy=B.y-450
 // At 24 the source and its image share the target and the same
 // apparatus. The image is wiped from alternating lamellae at 27.
 const point=800+55*(1-push)+16*(1-run)
 const height=437+53*cos(PI*phase)*(1-run)+44*loose
 const trial=2.5-1.5*push-.72*run
 const drawHalf=(left)=>{
    g.save()
    if(left){g.translate(1600,0);g.scale(-1,1)}
    g.beginPath();g.rect(800,-800,1600,2600);g.clip()
    const P=left?person(b+.14*(1-run),true):B
    const [fg,thin,dim,bright]=left?[K,'#46257B63','#AA91F9',V]:[W,'#CEBBFF64','#342870',L]
    const {x,y}=P,ax=point,ay=height
    const tint=left?grad(g,[0,-50],[0,850],'#FFFAE7','#F7F1FF','#B6A8FC'):grad(g,[0,-50],[0,887],'#120F24','#2C2163','#714FD3')
    g.fillStyle=tint;g.fillRect(-1000,-900,3600,3000)
    bloom(g,[x,y+22],480,627,left?W:V,.5)
    // A perspective array of fiducials. A single one lights with each step.
    const {p}=set(g,{az:-.27+.28*push,el:-.18+.15*push,cy:538-87*run,d:1940})
    for(let i=0;i<36;i++){
       const a=p(380*i-180,362,897),z=p(380*i-180,362,-6770)
       path(g,[a,z],thin,1.19)
    }
    for(let i=-6;i<24;i++){
       const z=-258*i
       path(g,[p(-540,363,z),p(3200,363,z)],i%4?thin:bright,i%4?1.15:2.27)
    }
    const center=[800,ay]
    const radius=(332+78*push+63*run+106*contact)*(1+.053*sin(b*.93))
    for(let h=0;h<7;h++){
       const r=radius+h*13
       dot(g,center,r,thin,h%3?1.3:2.6)
       const angle=(left?-1:1)*(.25*b+.417*h)
       dot(g,center,r,fg,2.9,angle,angle+.69)
    }
    for(let j=0;j<80;j++){
       const a=-1.56+j*(PI/80)+.08*cos(b*.61)
       const r=radius+94,at=u=>[800+(r+u)*cos(a),ay+(r+u)*sin(a)]
       path(g,[at(0),at(j%8?8:32)],j%4?thin:fg,j%4?1.4:2.2)
    }
    for(let j=0;j<33;j++){
      const u=rand(824+j)
      star(g,[809+rand(j)*860,u*810],3.4+sin(j+b)*2.2,fg)
    }
    // The sliding focus is defined by two rays from the hair ornament
    // and from the pendant. Successive solutions bisect the residual.
    const bend=[800+(P.pin[0]-800)*.36,ay+sin(PI*phase)*(1-run)*114]
    for(let j=-1;j<2;j++){
       const a=[bend[0],bend[1]+trial*77*j]
       const end=[800,ay+trial*45*j*(1-contact)]
       path(g,[P.pin,a,end],j?thin:bright,j?1.5:3)
       path(g,[a,end,[a[0],a[1]+44]],left?'#7C5AF21A':'#C0A7FF1F')
       dot(g,a,3.2,fg)
    }
    function figure(){
       g.save()
       const baseX=x+sin(-P.ro)*sc*940-49
       fade(g,1-S(15.39,17.61,b),()=>{
         for(let j=0;j<6;j++){
           g.beginPath();g.ellipse(baseX,y+sc*983,sc*(240+j*24),sc*(22+j*5),0,0,T)
           g.strokeStyle=j?thin:fg;g.lineWidth=1.9;g.stroke()
         }
       })
       g.translate(x,y);g.rotate(P.ro);g.scale(sc,sc);dancer(g,P.o,b,phase);g.restore()
       const line=[P.center,[bend[0],ay+33*sin(b)*(1-run)],[ax,ay]]
       path(g,line,left?K:'#FFE6C3',2.3)
       nova(g,P.center[0],P.center[1],13*sc,!left)
    }
    if(left&&loose>0){
       for(let i=0;i<12;i++){
          const amount=E(.04*i,.47+.04*i,loose)
          if(amount<.999)fade(g,1-amount,()=>{
             g.beginPath();g.rect(800+76*i,-600,77,2400);g.clip()
             g.translate(36*amount,-1160*amount)
             figure()
          })
       }
    }else figure()
    const pilot=[mix(P.center[0],ax,run),mix(P.center[1],ay,run)+80*sin(run*PI)]
    if(run>0&&run<1)fade(g,1-S(.48,.95,run),()=>nova(g,pilot[0],pilot[1],19,!left))
    g.restore()
 }
 drawHalf(true);drawHalf(false)
 // The bright doublet does not stay merged. A second axis appears.
 const span=(1-contact)*26+loose*62
 for(let j=-1;j<=1;j++){
    const x=800+j*(span*.47+2)
    path(g,[[x,-960],[x,1840]],j?L:W,j?2.4:4.6)
 }
 for(let j=-17;j<=17;j++){
    const yy=height+j*38
    path(g,[[785,yy],[815,yy]],j%4?V:K,1.4)
 }
 const hit=kick(b,24,1.21)+kick(b,26.14,.95)
 gleam(g,[800,height],.46+hit,1+hit*2.1)
 nova(g,800-span,height,29+15*hit,false)
 nova(g,800+span,height,23+15*hit,true)
 g.restore()
}

// The diagonal seam is pulled into a single non-orientable band. A
// single turn on it exchanges the warm and cold rails.
function braid(g,b){
 const rise=E(29.57,31.88,b),tilt=E(31.49,35.14,b),climb=cue(35.52,39.86,b)
 const drift=E(39.64,42.37,b),open=E(42.7,46.95,b)
 const sep=1-tilt,angle=.15*b+1.89*tilt+2.8*climb+2.28*drift
 const pitch=.05-1.02*tilt+.78*climb-.544*drift+.60*open
 const phi=1.14*rise-.75*tilt+.86*climb-1.41*drift+.57*open
 const focal=1490,d=1740+352*tilt-487*climb+440*drift-245*open
 const {p}=set(g,{d,az:angle,el:pitch,roll:phi,focal,cx:800+234*sin(climb*T)*rise,cy:450-90*sin(tilt*PI)})
 const spin=(b-30)*.64+.73*tilt+1.1*climb+drift
 const band=(u,v,offset=0)=>{
    const f=u+spin,a=.5*u-.24*b
    const r=(519+v*151*cos(a)+offset)*(1-open)
    const x=r*cos(f),z=r*sin(f),y=170*v*sin(a)+100*sin(2*f+.13*b)
    return p(x,y*(1-open),z)
 }
 sky(g,b)
 for(let j=0;j<10;j++){
    const r=648+j*28
    const orbit=sample(91,u=>p(r*cos(u),162+35*j,r*sin(u)),0,T)
    path(g,orbit,j%4?'#AA8DFF4A':'#E4D5FFA5',j%4?1.25:1.85)
 }
 const petals=[]
 const count=148
 for(let j=0;j<count;j++){
    const u=j*T/count,phase=u+spin
    const a=band(u,0)
    petals.push([j,a[3]])
 }
 const end=.22*b+.82*climb+.55*drift
 const points=[band(end,-1),band(end,1)]
 petals.push([-1,points[0][3]],[-2,points[1][3]])
 petals.sort((a,b)=>b[1]-a[1])
 const hit=kick(b,32)+kick(b,34)+kick(b,36)+kick(b,38)+kick(b,40)+kick(b,42)
 for(const [j,depth] of petals){
    if(j<0){
       const [x,y,k]=points[-1-j]
       if(!open)nova(g,x,y,28*k*(1+.24*hit),j===-1)
       continue
    }
    if(open>.999)continue
    const u=j*T/count,w=(j+1)*T/count
    const light=.5+.5*cos(u*2+spin*.65)
    const [a,c,e,f]=[band(u,-1),band(w,-1),band(w,1),band(u,1)]
    const s=.3+.7*clamp((d+615-depth)/930)
    const colors=['#292048AC','#37256DA4','#6541BB98','#8565E2A5','#C3B1EEAA']
    fade(g,s*(1-open),()=>{
       path(g,[a,c,e,f],colors[floor(light*4.99)])
       path(g,[a,f],j%4?'#CCBDFF64':L,j%4?1.02:1.83)
       for(let i=0;i<7;i++){
          const v=i/3-1,A=band(u,v),B=band(w,v)
          path(g,[A,B],i%3?'#D8C0FC87':i===0?'#FFAD84':W,(i%3?1.54:4.6)*max(.72,A[2]))
       }
       if(j%4===0){
          const k=band(u,.82)
          star(g,k,6.8*k[2],W)
          dot(g,band(u,-.86),4*k[2],R)
       }
    })
 }
 for(const [i,[x,y,k]] of points.entries()){
    bloom(g,[x,y],210,100,i?V:R,.39+.16*hit)
    if(open>0)nova(g,x,y,26*k,!i)
 }
}
function iris(g,b,from,to,dir,fn){
 let r=E(from,to,b)
 if(dir<0)r=1-r
 if(!r)return
 if(r>=.9999)return fn()
 circleMask(g,r*943,fn)
 dot(g,[800,450],r*943,W,3.9)
 dot(g,[800,450],r*943+8,L,1.7)
}
function duet(g,f,N){
 const b=f*13/360
 g.save();field(g,K)
 if(b<13.99)optical(g,b)
 if(b>12.41&&b<31.91)iris(g,b,12.41,13.94,1,()=>mirror(g,b))
 if(b>29.57){
   iris(g,b,29.57,31.88,1,()=>{
     field(g,K)
     fade(g,1-E(46.18,47.92,b),()=>braid(g,b))
     fade(g,E(46.31,47.92,b),()=>nova(g,800,450,24,true))
   })
 }
 g.restore()
}
module.exports=duet
module.exports.tools={K,W,V,L,R,D,N,PI,T,S,E,kick,lerp,mix,cue,set,clamp,sample,rand,grad,field,fade,path,clip,dot,star,bloom,sky,gleam,portrait,opts,solo,nova,dancer,iris}
