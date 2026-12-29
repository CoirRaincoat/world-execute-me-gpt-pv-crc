'use strict'
// Verse II, beats 160..224. A seed carries a message across four media:
// vascular growth, sympathetic vibration, a pulse and a nodal surface.
const {createCanvas}=require('@napi-rs/canvas')
const {nova,clock}=require('./nebula10.cjs')
const solo=require('./solo10.cjs')
const {sin,cos,atan2,sqrt,hypot,exp,max,min,abs,PI,floor,pow}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429',D='#38295E'
const C=v=>max(0,min(1,v)),mix=(a,b,u)=>a+(b-a)*u,fract=x=>x-floor(x)
const S=(a,b,t)=>{const u=C((t-a)/(b-a));return u*u*(3-2*u)}
const E=(a,b,t)=>{const u=C((t-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
const ping=(b,at,d=.83)=>S(at-.13,at,b)*(1-S(at,at+d,b))
const pulse=b=>ping(b,Math.round(b),.49)
const seq=(n,fn,a=0,b=1)=>{const z=[];for(let i=0;i<=n;i++)z.push(fn(mix(a,b,i/n),i));return z}
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const stars=seq(474,(_,j)=>[fract(j*.754877+.21),fract(j*.618033989+.48),fract(j*.391052+.76),fract(j*.95627+.83)])
function alpha(g,a,fn){if(a<.001)return;const prev=g.globalAlpha;g.globalAlpha=prev*C(a);fn();g.globalAlpha=prev}
function path(g,p,c,w=0){
 if(!p.length)return
 g.beginPath();g.moveTo(p[0][0],p[0][1])
 for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
}
function dot(g,p,r,c){
 if(r<.04)return
 g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,T);g.fill()
}
function grad(g,a,b,...cs){
 const col=g.createLinearGradient(a[0],a[1],b[0],b[1])
 cs.forEach((c,i)=>col.addColorStop(i/(cs.length-1),c));return col
}
function fill(g,c){g.fillStyle=c;g.fillRect(-1,-1,1602,902)}
function spark(g,p,r,c){
 const x=p[0],y=p[1]
 path(g,[[x,y-r*1.5],[x+r*.16,y-r*.19],[x+r,y],[x+r*.16,y+r*.19],[x,y+r*1.5],[x-r*.16,y+r*.19],[x-r,y],[x-r*.16,y-r*.19]],c)
}
const sprites={}
function glow(g,p,w,h,c,a){
 if(a<.003||w<.1||h<.1)return
 if(!sprites[c]){
   const img=createCanvas(256,256),ctx=img.getContext('2d'),col=ctx.createRadialGradient(128,128,0,128,128,128)
   for(const [f,v] of [[0,'FF'],[.16,'A8'],[.43,'44'],[.73,'0B'],[1,'00']])col.addColorStop(f,c+v)
   ctx.fillStyle=col;ctx.fillRect(0,0,256,256);sprites[c]=img
 }
 alpha(g,a,()=>g.drawImage(sprites[c],p[0]-w,p[1]-h,w*2,h*2))
}
function signal(g,p,r,hot=true){nova(g,p[0],p[1],r,hot)}
// A moving camera, with the projected focus held during each rack.
function lens(x,y,z,az,el,roll=0,F=1780){
 const ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=cos(roll),sr=sin(roll)
 return (X,Y,Z)=>{
   const u=X*ca-Z*sa,v=X*sa+Z*ca,q=Y*ce-v*se
   const d=Y*se+v*ce,s=F/max(255,F/z-d)
   return [x+s*(cr*u-sr*q),y+s*(sr*u+cr*q),s,d]
 }
}
function sky(g,t,a=1){
 alpha(g,a,()=>{
   glow(g,[798+206*cos(.42*t),475],1110,820,'#4E2DAA',.45)
   for(let j=0;j<136;j++){
     const [u,v,q,h]=stars[j]
     const p=[u*1720-60+56*q*sin(t*.42),v*960-30+30*q*cos(t*.5)]
     if(j%23===0)spark(g,p,4+sin(t*2+q*T)*2,L)
     else dot(g,p,.58+1.1*h,j%8?'#DACDFF73':'#FFFFFFDF')
   }
 })
}
let prior
function origin(g,t){
 if(!prior){
   prior=createCanvas(1920,1080)
   const ctx=prior.getContext('2d')
   ctx.setTransform(1.2,0,0,1.2,0,0)
   require('./loop10.cjs')(ctx,885)
   clock(2657)
 }
 const pull=E(.05,1.88,t),w=pow(5.8,pull),a=.123*pull
 const x=mix(927,800,pull),y=mix(316,680,pull)
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,w)
 g.drawImage(prior,-927,-316,1600,900);g.restore()
 alpha(g,S(.64,1.83,t),()=>fill(g,K))
 alpha(g,S(.19,.99,t)*(1-S(1.46,1.82,t)),()=>signal(g,[x,y],13+pull*21))
}
// The leaf veins are sampled on the same doubly curved blade as the rim.
// Its four radial shoots grow into the first vibrating membranes.
function germ(g,t){
 const a=S(1.61,2.12,t),lift=E(1.75,5,t),look=E(4.83,8.77,t)
 const under=E(7.23,10.05,t),glide=S(1.82,9.7,t)
 const focus=E(7,9.26,t)
 const az=-.45+.61*glide+.75*E(3,4.84,t)-1.76*E(5.53,8.95,t)
 const cam=lens(800-116*lift+116*look,680+110*lift-340*focus,1.42-.37*lift-.17*look+.35*under,az,.065+.18*look+1.05*under,-.136*lift+.21*look)
 const stem=u=>[u*73+36*sin(5*u)*u,-540*u,90*sin(PI*u)]
 const s=u=>cam(...stem(u))
 const root=s(0),bud=s(1)
 const life=S(1.97,7.04,t)
 const ring=(r,h,phase=0)=>seq(120,u=>cam(r*cos(u+phase),h,r*sin(u+phase)),0,T)
 alpha(g,a,()=>{
    sky(g,t)
    glow(g,root,738,220,L,.27)
    alpha(g,1-S(8.45,10.44,t),()=>{
    for(let i=0;i<14;i++){
       const w=fract((i+.4*t)/14)
       alpha(g,sin(PI*w)*.83,()=>path(g,ring(67+640*w,4+66*w),i%3?V:L,i%4?1.4:3.7))
    }
    for(let j=0;j<11;j++){
       const v=T*j/11+.03*t
       path(g,seq(34,u=>{
          const b=v+.065*sin(13*u+j)*u,r=u*637
          return cam(r*cos(b),-3-35*sin(u*PI)+51*u*u,r*sin(b))
       }),j%3?'#B7A0FF66':W,j%3?1.5:2.2)
    }
    })
 })
 const foliage=[]
 for(let j=0;j<9;j++){
    const n=j/9,y=.10+n*.73
    const k=S(2.16+j*.435,3.7+j*.45,t)
    if(k<.004)continue
    const base=stem(y),dir=.49+j*2.39996+.13*sin(.97*t+j)
    const length=(372-118*n+63*sin(.9*j))*k
    function q(u,v){
       const W=95*(1-.4*n)*k*pow(max(0,sin(u*PI)),.78)*v
       const reach=length*u+W*.17*sin(dir)
       const depth=reach*sin(dir)+W*cos(dir),r=reach*cos(dir)-W*sin(dir)
       return cam(base[0]+r,base[1]-u*length*(.19+.56*n)+42*k*sin(T*u-.2*j)*u+W*(.51+v*.28)-35*k*sin(PI*u),base[2]+depth)
    }
    foliage.push({j,q,k,z:q(.63,0)[3]})
 }
 const illuminated=1-S(8.34,10.44,t)
 function blade({j,q,k}){
   const A=seq(29,u=>q(u,1)),B=seq(29,u=>q(u,-1)),M=seq(29,u=>q(u,0))
   const ink=grad(g,M[0],M[29],'#170F32','#5F39C6','#B39BFF')
   path(g,A.concat(M.slice().reverse()),ink)
   path(g,B.concat(M.slice().reverse()),grad(g,B[1],A[15],'#22154A','#493391','#8272C6'))
   for(let m=1;m<=10;m++){
      const from=.067*m+.013
      for(let side of [-1,1]){
         path(g,seq(10,u=>q(from+u*.24*(1.52-from),side*pow(u,1.35))),m%3?'#E5D9FF7C':'#FFFFFFB2',1.25)
      }
   }
   path(g,A,L,1.8);path(g,B,'#AF84FF',1.56);path(g,M,W,2.15)
   const growth=C((t-2.56-j*.467)/1.4)
   if(growth>.001){
      const point=q(growth,0)
      path(g,seq(21,u=>q(growth*u,0)),grad(g,M[0],point,'#BE85F100','#FCA06C',W),3.4)
      glow(g,point,45,45,R,.92);spark(g,point,(7+6*pulse(t))*k,W)
   }
 }
 alpha(g,illuminated,()=>{
    foliage.sort((a,b)=>a.z-b.z)
    for(const leaf of foliage)if(leaf.z<0)blade(leaf)
    if(life>.003){
       const p=seq(80,u=>s(life*u))
       path(g,p,'#311D74',13);path(g,p,V,8);path(g,p,W,2.8)
       path(g,seq(134,u=>{
          const l=u*life,r=26*sin(l*PI),[x,y,z]=stem(l)
          return cam(x+r*cos(35*l+t),y,z+r*sin(35*l+t))
       }),L,1.84)
    }
    for(const leaf of foliage)if(leaf.z>=0)blade(leaf)
    alpha(g,S(1.61,1.82,t),()=>signal(g,s(life),mix(34,24,life),true))
    const q=s(S(2.54,7.88,t))
    if(t>2.6)signal(g,q,17*S(2.6,3.23,t),false)
 })
 // Root stock opens into a sixfold blossom before the lens crests it.
 const open=S(5.96,8.42,t),pivot=S(7.54,10.45,t)
 const center=[mix(bud[0],800,pivot),mix(bud[1],450,pivot)]
 if(open>.001){
    const rad=(69+302*pivot)*open
    corolla(g,center,rad,t,1-pivot)
 }
}
function corolla(g,p,r,t,lean){
 const flower=S(6,9,t),ring=S(10.46,13.51,t),hit=pulse(t)
 const counter=E(11.61,14.14,t),pitch=E(13.02,16.13,t)
 const c=lens(mix(p[0],813,pitch),mix(p[1],469,pitch),r/360*(1-.22*counter+.19*pitch),.12*t,1.56-lean*1.09-.86*counter+.73*pitch,.32-.147*t+1.6*pitch)
 const shapes=[]
 for(let j=0;j<18;j++){
    const h=j%3,angle=T*floor(j/3)/6+h*.34
    const emergence=1-h*.15,twist=1.22-.3*h-.73*ring
    const wave=.054*sin(6*angle+3*t)+.09*hit
    const dist=(u,v)=>{
       const b=angle+.36*u+v*(.15+.225*flower)*sin(u*PI)+.25*ring*u
       const radius=u*(318*emergence+16*hit)*(1+.097*sin(3*angle+u*5+t*.7))
       const y=(-137*pow(u,2)*(1-flower*.37)+56*sin(PI*u)+abs(v)*18*sin(PI*u))*twist+40*wave*u
       return c(radius*cos(b),y,radius*sin(b))
    }
    shapes.push({dist,j,z:dist(.66,0)[3],h})
 }
 shapes.sort((a,b)=>a.z-b.z)
 alpha(g,1-S(10.56,13,t),()=>{
    for(const {dist,j,h} of shapes){
      const rim=seq(27,u=>dist(u,1)),base=seq(27,u=>dist(u,-1))
      path(g,rim.concat(base.reverse()),grad(g,rim[0],rim[27],'#F4EFFF87',h===0?'#8663EE9F':'#3F207FE8',h===2?'#FFAF85CC':'#A780FFE0'))
      path(g,rim,W,1.96);path(g,base,L,1.61)
      for(let k=-2;k<=2;k++)path(g,seq(21,u=>dist(u,k*.31)),k?'#F5EAFF6A':L,k?1:1.6)
      const sparkAt=dist(S(7+.064*j,9+.057*j,t),0)
      spark(g,sparkAt,6+6*sin(t*2+.65*j),W)
    }
 })
 // A vibration travels out through the veins; the air records the contour.
 const pluck=S(8.45,11.27,t)
 alpha(g,pluck,()=>{
    for(let j=0;j<34;j++){
      const f=j/33,ca=1-.56*f
      const turn=t*.4+f*1.7,a=3.9*t-3*f
      const k=(1-S(14,15.86,t))
      const curve=u=>{
        const x=u*T+.052*j
        const mod=sin(6*x+a)+.42*sin(18*x-a*1.54)+.16*cos(24*x+turn)
        const radius=84+413*f+(25+22*hit+15*sin(PI*f))*mod*k
        return c(radius*cos(x),k*42*cos(6*x+turn)-sin(4*x+turn)*9,radius*sin(x))
      }
      const arc=seq(167,curve)
      path(g,arc,j%7===0?W:j%3===0?'#CAB5FFC9':'#AB7FFF79',j%7===0?2.17:1.12)
      for(let k=0;k<6;k++)if(j%2===0){
        const pos=curve(fract(k/6+.048*t))
        dot(g,pos,j%6===0?4:2.55,j%6===0?W:L)
      }
    }
 })
 if(t>9){
    const v=E(9,11.7,t),a=t*.52
    signal(g,c(278*v*cos(a),0,278*v*sin(a)),22,false)
 }
 signal(g,p,22+7*hit)
}

// In the bloom the observer finds a second pulse. The two crests are
// compared at the same ordinate and the delay is halved after each pluck.
const beats=[17,19,21,23,25,27,29]
function ecg(u){
 const v=u-520*floor((u+240)/520)
 return -16*exp(-((v+137)**2)/415)+27*exp(-((v+34)**2)/189)-141*exp(-(v*v)/126)+59*exp(-((v-32)**2)/174)-43*exp(-((v-123)**2)/1177)
}
function compare(g,t){
 const fadeIn=S(14.8,16.92,t),aim=E(16,18.72,t),merge=E(23.85,26,t),tight=E(26,28.8,t)
 const q=E(27.65,31.29,t)
 const phase=min(3.36,t-16.31)
 const trigger=E(18.3,19.3,t),release=E(19.3,20.31,t)
 const fold=E(20.48,25.75,t)*(1-S(25.98,29.78,t))
 const opts={phase,attempt:2,tense:trigger,release,fold,time:t*.473,heart:1-E(17.7,18.5,t),returning:true}
 const {hand}=solo.anchor(opts)
 const sc=1.08+.16*aim+.2*merge
 const ear=[1271-44*aim+1035*(1-E(14.95,17.26,t))+948*E(25.71,29.22,t),381-7*aim+49*fold]
 const tip=[ear[0]+sc*hand[0],ear[1]+sc*hand[1]]
 const pulse1=beats.reduce((s,b)=>s+ping(t,b,.73),0)
 const x=337+101*merge+362*q,y=419+23*aim+8*q
 const mag=1+.16*merge+.83*tight
 let d=314
 for(let j=0;j<6;j++)d*=1-.5*E(18.62+2*j,19.31+2*j,t)
 d*=1-E(28.8,30.6,t)
 const c=cos(-.09*(1-aim)+.056*merge-.056*q),s=sin(-.09*(1-aim)+.056*merge-.056*q)
 const at=(X,Y)=>[x+mag*(c*X-s*Y),y+mag*(s*X+c*Y)]
 const last=1-S(29.9,31.95,t)
 const blink=1+.21*pulse1
 const h=mix(113,0,merge)
 const wave=(u,j)=>at(u,(1-S(28.21,31.77,t))*ecg(u-j*d)*blink+(2*j-1)*h)
 const p=wave(0,0),m=wave(d,1)
 alpha(g,fadeIn,()=>{
   const r=mix(347,499,merge)
   glow(g,ear,785,655,'#8766EF',.65*last)
   for(let j=0;j<12;j++){
     const a=t*.075+j*.013
     path(g,seq(97,u=>[ear[0]+(r+9*j)*cos(u+a),ear[1]+(r+9*j)*sin(u+a)],.74,5.86),j%4?'#CAAFFF48':L,j%4?1.24:2.3)
   }
   // The ornament emerging through the first refractive surface.
   const lm=1-S(26.20,29.21,t)
   if(lm>.001){
      g.save();g.globalAlpha=1;g.translate(ear[0],ear[1]);g.scale(sc,sc)
      solo(g,opts);g.restore()
      
   }
   alpha(g,(1-S(25,28.6,t))*.79,()=>{
     const s=E(16.82,18.71,t),e=E(18.13,19.12,t)
     const anchor=lerp(ear,tip,s),off=lerp(tip,p,e)
     const path0=seq(93,u=>{
       const [x,y]=lerp(off,anchor,u)
       return [x,y-135*sin(PI*u)*(1-.82*s)+23*sin(PI*u)*sin(15*u-6*t)]
     })
     path(g,path0,L,1.9)
     signal(g,anchor,13+3*pulse1)
   })
   alpha(g,S(16,17.81,t)*last,()=>{
      // Parallel, floating oscilloscope grids. Each discrepancy is drawn
      // between two actual peaks. The old spacings stay as sliding marks.
      for(let j=0;j<2;j++){
        const y0=(2*j-1)*h,bias=j*d
        const left=-630,right=565-128*merge+830*E(26.1,29.32,t),mid=X=>at(X,y0)
        const stop=at(right,y0),ink=grad(g,at(left,y0),stop,'#DCCAFF00','#C5BAFF99','#DCCAFF0C')
        for(let k=-3;k<4;k++)path(g,[at(left,k*33+y0),at(right,k*33+y0)],ink,k===0?2.8:.64)
        for(let k=-10;k<=11;k++){
           const X=k*52+bias
           if(X>right)break
           path(g,[at(X,y0-86),at(X,y0+86)],'#DDCBFF37',.87)
           path(g,[at(X,y0-6),mid(X)],'#EADEFFBD',1.62)
        }
        const arc=seq(625,u=>wave(u,j),left,right)
        const col=j?'#9981FA':R
        const tonal=grad(g,at(left,y0),stop,col+'01',col+'FF',j?'#E7DEFF':'#FFAC72',col+'00')
        path(g,arc,j?'#5532DF2F':'#EF434423',16)
        path(g,arc,tonal,5)
        path(g,arc,grad(g,mid(-200),stop,'#FFFFF9C3','#FCF7FF00'),1.55)
        const traverse=fract((t-15.75)*.5)
        const zap=wave(mix(545,-453,traverse)+bias,j)
        signal(g,zap,(12+5*(1-j))*min(1,S(0,.12,traverse),1-S(.89,1,traverse)),j===0)
      }
      const axis=-301
      const D=at(d,axis),A=at(0,axis)
      const opacity=S(17.76,18.62,t)*(1-S(25.72,26.50,t))
      alpha(g,opacity,()=>{
          for(const [l,r] of [[p,A],[m,D]])path(g,[l,r],L,1.44)
          path(g,[A,D],W,2.3)
          for(let j=0;j<6;j++){
            const r=314*pow(.5,j)
            alpha(g,S(j*2+17.48,j*2+18.48,t),()=>{
              path(g,[at(r,axis-7),at(r,axis+7)],L,2)
            })
          }
          const v=at(d*.5,axis-13)
          for(let k=0;k<=8;k++){
             const u=d*k/8
             path(g,[at(u,axis),at(u,axis-((k===0||k===8)?15:k%2===0?9:5))],W,1.7)
          }
          if(t<24.9){
            const j=min(5,max(0,floor(.5*(t-16.85))))
            alpha(g,1-S(24,24.9,t),()=>{
              g.save();g.translate(...v);g.rotate(Math.atan2(s,c))
              g.fillStyle=W;g.textAlign='center';g.font='italic 25px Georgia'
              g.fillText(j?'Δt / '+(1<<j):'Δt',0,-14);g.restore()
            })
          }
      })
      signal(g,m,25*blink,false);signal(g,p,21*blink)
   })
 })
}
// Two apparently identical waveforms acquire opposite depths on the same
// lifted coordinate. Rotating around X uncovers a phase difference of pi.
function helix(g,t){
 const open=E(30.6,33.9,t),uncoil=E(35.55,38.48,t)
 const through=E(38.37,42.86,t),restore=E(42.43,46.53,t),flatten=E(46.32,49,t)
 const light=E(30.41,32.8,t)*(1-E(43.28,46.73,t))
 const jump=S(31.83,32.44,t)+S(33.79,34.47,t)+S(35.68,36.24,t)
 const angle=.49*jump+.49*PI*uncoil+.264*t
 const z=1+.14*uncoil+.11*through-.39*restore
 const yaw=-.13*open+.48*uncoil+1.15*through-1.57*restore
 const cam=lens(800+109*sin(PI*through),450-104*sin(PI*uncoil),z,yaw,.071*open+.04*through,-.17*open+.39*uncoil-1.18*through+.96*restore,1540)
 alpha(g,light,()=>fill(g,grad(g,[0,0],[1600,900],'#FBF9F2','#F0EBFF')))
 alpha(g,S(42.78,45.14,t)*(1-S(47,49.7,t))*.48,()=>glow(g,[1127,537],1155,770,V,.63))
 const vis=S(30.33,31.96,t)*(1-S(47.54,49.9,t))
 const radius=(open*157+62*through+3*pulse(t))*(1-.93*flatten)
 const spin=angle+5.9*through
 const theta=(x,i)=>x*.005+spin+i*PI
 const point=(x,i,r=1)=>{
   const a=theta(x,i),k=radius*r*(1+.054*sin(2*a+.46*t))
   return cam(x,k*sin(a),k*cos(a))
 }
 alpha(g,vis,()=>{
    if(t>32&&t<40.94){
      alpha(g,S(32,33.83,t)*(1-S(38,40,t)),()=>{
         const col=grad(g,[0,441],[1600,441],V+'00',V+'CC',V+'00')
         path(g,[cam(-2015,0,0),cam(2015,0,0)],col,1.48)
         for(let j=0;j<13;j++){
            const X=-1140+j*190,r=223
            path(g,seq(76,u=>cam(X,r*sin(u),r*cos(u)),0,T),'#6342BC4D',1.2)
         }
      })
    }
    const pieces=[]
    const n=156
    const span=1580-418*through+364*restore
    for(let i=0;i<2;i++){
       for(let j=0;j<n;j++){
          const x=mix(-span,span,j/n),y=mix(-span,span,(j+1)/n)
          pieces.push({i,j,x,y,z:point(x,i)[3]})
       }
    }
    const dark=S(44.5,45.8,t)
    const palettes=dark>.5?[[R,'#FF9677','#FFCAA9',W],[V,'#9281EB','#E4DAFF',W]]:[[R,'#FF8B6B','#FFEBC2','#66354D'],['#5432AE','#8665EB','#D7C3FF','#49378E']]
    for(let j=0;j<53;j++){
       const x=(j-26)*50,q=point(x,0),w=point(x,1),k=j%4===2
       path(g,[q,w],k?'#9A7BCD9A':'#AF8EEE66',k?1.7:1.1)
       if(k)for(let d=1;d<7;d++)dot(g,lerp(q,w,d/7),1.96,j%8===2?R:V)
    }
    pieces.sort((a,b)=>a.z-b.z)
    const shift=310*sin(PI*through)
    for(const {i,j,x,y} of pieces){
       const q=point(x,i),p=point(y,i)
       if((q[0]<-165&&p[0]<-165)||(q[0]>1765&&p[0]>1765)||(q[1]<-185&&p[1]<-185)||(q[1]>1085&&p[1]>1085))continue
       const cl=palettes[i]
       const rail=(x,r)=>point(x,i,r)
       const width=.14+.06*cos(2.69*theta(x,i))
       const to=.14+.06*cos(2.69*theta(y,i))
       const a=rail(x,1+width),b=rail(y,1+to),c=rail(y,1-to),d=rail(x,1-width)
       path(g,[a,b,c,d],cl[1]+'CF')
       path(g,[q,p,c,d],cl[0]+'AE')
       path(g,[a,b],cl[3],max(1,1.13*q[2]))
       path(g,[d,c],cl[0],max(1,1.92*q[2]))
       path(g,[q,p],cl[2],2.19*q[2])
       path(g,[rail(x,1-width*.42),rail(y,1-to*.42)],W+'AF',1.3*q[2])
       path(g,[rail(x,1+width*.76),rail(y,1+to*.76)],cl[3]+'7A',1.38*q[2])
       const thread=sin(x*.029+t*2.43)
       const tracking=(v,r)=>rail(v,1.34+.033*r)
       path(g,[tracking(x,thread),tracking(y,sin(y*.029+t*2.43))],cl[0]+'A9',1.22)
       if(!(j%4))dot(g,tracking(x,thread),2.81*q[2],cl[0])
       if(j%2===0)path(g,[a,d],cl[3]+'A7',1.36)
       if(j%5===0)spark(g,p,4*p[2],dark>.5?W:cl[0])
    }
    const h=E(31.4,34.6,t)-E(34.55,38,t)
    const f=E(39.3,43.16,t)-E(43.26,47.72,t)
    for(let i=1;i>=0;i--){
       const x=(1-2*i)*(h*521+f*789)-shift
       const p=point(x,i)
       signal(g,p,min(38,p[2]*22+3)*(1-S(46.54,48.13,t)),!i)
    }
 })
}

// A vibrating glass lamina. The visible ridges are the zero contours of a
// superposed pair of normal modes, extracted by marching each cell edge.
const N=74
const cosines=Array.from({length:11},(_,k)=>seq(N,u=>cos(PI*k*u)))
function resonator(g,t){
 const lift=E(46.23,49.82,t),bank=E(49.77,53.69,t),flip=E(53.41,56.42,t)
 const focus=E(56.67,59.39,t),collapse=E(59.78,63.38,t)
 const life=S(46.14,47.75,t)*(1-S(62.22,63.60,t))
 const tilt=1.04*lift-.83*bank+.42*flip-.62*focus
 const roll=.052*lift-.46*bank+1.17*flip-.68*focus+.81*collapse
 const cam=lens(800-82*sin(PI*bank)+148*sin(PI*flip),450-30*sin(PI*bank),(.98+.32*lift-.32*bank+.23*flip-.21*focus)*(1-.966*collapse),.41*lift-.53*bank+.38*flip-.26*focus,tilt,roll,2100)
 const k0=E(49.26,50.45,t),k1=E(51.48,52.74,t),k2=E(53.47,54.62,t),k3=E(56.57,58.24,t)
 const mixK=[1-k0,k0-k1,k1-k2,k2-k3,k3]
 const keys=[[1,2],[2,3],[1,5],[3,5],[4,6]]
 const throb=pulse(t)
 const extent=384+114*(1-lift)
 const bend=E(58.66,61.36,t)
 const active=S(47.04,48.66,t)
 const p=(X,Y,Z=0)=>{
    const r=hypot(X,Y),a=atan2(Y,X)+bend*1.86*r
    const rad=extent*r*(1-bend*.4*(r-.56))
    return cam(rad*cos(a),rad*sin(a)*(lift*.82+.018+.162*bank),Z+sin(r*6-6*t)*4*bend)
 }
 const anchor=p(0,0)
 const shell=(r,h)=>[[r,r],[-r,r],[-r,-r],[r,-r]].flatMap(([x,y],idx,pts)=>{
    const last=pts[(idx+1)%4];return seq(33,u=>p(mix(x,last[0],u),mix(y,last[1],u),h))
 })
 alpha(g,life,()=>{
    sky(g,t,lift)
    glow(g,anchor,860,698,'#8162DE',.4)
    for(let j=5;j>=1;j--){
      const q=shell(1,-j*24*lift)
      path(g,q,'#4A27A526');path(g,[...q,q[0]],j===5?'#D6C4FF9B':'#B69AFF65',j===5?2.7:1.34)
    }
    const plane=shell(1,0)
    path(g,plane,grad(g,p(.87,-1),p(-.87,1),'#B689FF5D','#160F30D9','#5339A488'))
    path(g,[...plane,plane[0]],W,2.86)
    for(let i=0;i<4;i++){
       const a=i*PI/2
       for(let j=-32;j<=32;j++){
          const x=j/34,k=j%4===0?.92:.97
          path(g,[p(cos(a)*x+sin(a),sin(a)*x-cos(a)),p(cos(a)*x+sin(a)*k,sin(a)*x-cos(a)*k)],j%4?L:W,j%4?1.1:1.97)
       }
    }
    for(let j=-3;j<=3;j++){
       path(g,seq(38,u=>p(u,j*.239),-.92,.92),'#AB93EF34',1.16)
       path(g,seq(38,u=>p(j*.239,u),-.92,.92),'#AB93EF34',1.16)
    }
    if(active>.002){
       // A narrow rail of light follows each antinode. Sand near the nodes
       // is represented by a small fixed set of opaque crystalline flecks.
       const pts=[],z=[]
       const drive=43*active*(.58+.33*cos(PI*t)+.45*throb)
       for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
          let a=0
          for(let k=0;k<keys.length;k++)if(mixK[k]>0){
             const m=cosines[keys[k][0]],n=cosines[keys[k][1]]
             a+=mixK[k]*(m[i]*n[j]-m[j]*n[i])
          }
          const scale=1-.22*collapse
          const q=p((2*j/N-1)*.901*scale,(i*2/N-1)*.901*scale,a*drive)
          pts.push(q);z.push(a)
       }
       const rim=[],dust=[]
       for(let i=0;i<N;i++){
          const row=[]
          for(let j=0;j<N;j++){
             const id=i*(N+1)+j
             if(i%2===0)row.push(pts[id])
             if(abs(z[id])<.135&&((j+7*i)%3===0))dust.push(pts[id])
             const ids=[id,id+1,id+N+2,id+N+1]
             let from
             for(let k=0;k<4;k++){
                const h=ids[k],s=ids[(k+1)%4]
                const a=z[h],b=z[s]
                if((a<0)===(b<0))continue
                const cross=lerp(pts[h],pts[s],a/(a-b))
                if(from){rim.push([from,cross]);from=null}else from=cross
             }
          }
          if(row.length)path(g,row,'#AB8CFF68',1.22)
       }
       g.beginPath()
       for(const [a,b] of rim){g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}
       for(const [c,w] of [['#6544C873',12],['#9F74F5AF',7],[W,2.42]]){
          g.lineWidth=w;g.strokeStyle=c;g.stroke()
       }
       for(const q of dust)dot(g,q,1.54*q[2],W)
    }
    const measure=E(46.52,49.19,t)-E(56.24,60.74,t)
    const other=p(-measure*.67,-measure*.51)
    const rev=fract(t*.5)
    const hold=S(46.86,48.38,t)*(1-S(57.77,60.67,t))
    alpha(g,active*hold,()=>{
       for(let j=0;j<2;j++)for(let n=0;n<3;n++){
           const r=fract(rev+n/3)
           alpha(g,(1-r)*.8,()=>{
              const s=j===1?-1:1
              path(g,seq(54,a=>p(s*measure*.67+.29*r*cos(a),s*measure*.51+.29*r*sin(a),3),0,T),j?L:'#FF9A6E',2)
           })
       }
    })
    signal(g,other,26*hold,false)
 })
 const m=E(46.52,49.19,t)-E(56.24,60.74,t)
 signal(g,p(m*.67,m*.51),24*S(46.4,47.92,t)+7*life*throb)
}
module.exports=function orchard(g,f,N=1773){
 const t=f*13/360
 g.save();g.lineCap='round';g.lineJoin='round'
 fill(g,K)
 if(t<1.84)origin(g,t)
 if(t>=1.61&&t<10.46)germ(g,t)
 if(t>=10.46&&t<16.93){
    sky(g,t)
    alpha(g,1-E(14.93,16.91,t),()=>corolla(g,[800,450],371,t,0))
 }
 if(t>=14.8&&t<32.82){
    if(t>=16.93)sky(g,t,1-S(28,31,t))
    compare(g,t)
 }
 if(t>=29.74&&t<49.9)helix(g,t)
 if(t>=63.6)nova(g,800,450,24,true)
 else if(t>=46.14)resonator(g,t)
 g.restore()
}
