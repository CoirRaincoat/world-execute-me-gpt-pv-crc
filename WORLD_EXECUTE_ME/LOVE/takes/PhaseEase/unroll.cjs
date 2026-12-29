'use strict'
// The orange contact is first a member of a set, then its travelling seam,
// then the foot of a tangent, then the input to the next measurement.
const {glyph}=require('../Runtime/glyph.cjs')
const warm='#FF9568',cold='#B5A0FF'
const mod=(x,n)=>x-n*Math.floor(x/n)
const {nova}=require('../../src/nebula10.cjs')
const {sin:S,cos:C,abs,PI:P}=Math,T=P*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clip=x=>Math.min(1,Math.max(0,x)),mix=(x,y,q)=>x+(y-x)*q
function ease(a,b,f){const t=clip((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
function quick(a,b,f){const t=clip((f-a)/(b-a));return 1-(1-t)**4}
const unit=([x,y,z])=>{const m=Math.hypot(x,y,z)||1;return [x/m,y/m,z/m]}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const along=(a,b,d)=>[a[0]+b[0]*d,a[1]+b[1]*d,a[2]+b[2]*d]
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
function camera(yaw,pitch,roll,zoom,ox=800,oy=450,F=1780){
 const s=S(yaw),c=C(yaw),s1=S(pitch),c1=C(pitch),s2=S(roll),c2=C(roll)
 return ([x,y,z])=>{
   const a=x*c-z*s,d=x*s+z*c,Y=y*c1-d*s1,Z=y*s1+d*c1
   const k=zoom*F/Math.max(370,F-Z)
   return [ox+k*(a*c2-Y*s2),oy+k*(Y*c2+a*s2),Z,k]
 }
}
// Low-resolution Gaussian kernels are shared across frames. They tint only
// the local medium; clear pixels stay the same ink as the adjoining reel.
const {createCanvas}=require('@napi-rs/canvas')
function makeBloom(rgb){
 const s=createCanvas(96,96),ctx=s.getContext('2d')
 const gr=ctx.createRadialGradient(48,48,0,48,48,48)
 for(let j=0;j<=10;j++)gr.addColorStop(j/10,rgb+Math.round(255*(1-j/10)**2.4).toString(16).padStart(2,'0'))
 ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
 return s
}
const haze=makeBloom(V),aura=makeBloom(L),ember=makeBloom(R)
module.exports=function loomRuntime(g,f){
 const e=(a,b)=>ease(a,b,f),q=(a,b)=>quick(a,b,f)
 function glow(s,p,r,a){
   if(r<1||a<.002)return
   const save=g.globalAlpha
   g.globalAlpha=save*a
   g.drawImage(s,p[0]-r,p[1]-r,2*r,2*r)
   g.globalAlpha=save
 }
 function disc(p,r,c){
   if(r<.03)return
   if(c===R && r>4)return nova(g,p[0],p[1],r,true)
   g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,T);g.fill()
 }
 function line(a,b,c,w){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()
 }
 function ring(p,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(p[0],p[1],r,0,T);g.stroke()}
 function fill(c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
 function thread(n,fn,col,w){
   g.beginPath()
   for(let j=0;j<=n;j++){const p=fn(j/n);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 g.save();g.lineCap='butt';g.lineJoin='round'
 function wash(a,fn){if(a<.001)return;g.save();g.globalAlpha*=clip(a);fn();g.restore()}
 function skin(p,c,a){
    wash(a,()=>{g.beginPath();for(const v of p)g.lineTo(v[0],v[1]);g.closePath();g.fillStyle=c;g.fill()})
 }
 function target(p,k){
   const r=17*p[3]*k
   if(r<.2)return
   nova(g,p[0],p[1],r,false)
 }
 // Store a centre and its two neighbouring projections. Letter pitch, tangent
 // and visibility come from that strip, even at the edge-on part of a turn.
 function address(p,a,b,ch,cap,col,opacity,tilt=1){
   if(opacity<.012||ch===' '||!ch||p[0]<-100||p[0]>1700||p[1]<-100||p[1]>1000)return
   const dx=b[0]-a[0],dy=b[1]-a[1],pitch=Math.hypot(dx,dy)*.5
   const size=Math.min(cap*p[3],pitch*1.67)*tilt
   if(size<3)return
   glyph(g,ch,p[0],p[1],size,col,opacity,Math.atan2(dy,dx))
 }
 function environment(center,amount){
   glow(haze,center,821,.235*amount)
   glow(aura,[center[0]+104,center[1]-43],469,.079*amount)
 }
 function drawStrip(curve,section,cam,point=null,shift=0){
   const n=192,step=12,M=24
   const rows=[],pieces=[]
   for(let i=0;i<=n;i++){
     const t=i/n,o=curve(t),d=unit(delta(curve(t+.00004),curve(t-.00004)))
     const {a,h,thick}=section(t,d),b=unit(cross(d,a))
     const p=cam(o),projected=cam(along(o,d,1))
     const dx=projected[0]-p[0],dy=projected[1]-p[1],len=Math.hypot(dx,dy)||1
     const nx=-dy/len,ny=dx/len,u=t+shift
     const bulk=clip(thick/11)
     const wave=T*(u*3-f*.0025)
     const turn=.36*S(wave)+.32*C(T*u*2+.007*f)+.007*f
     const warp=1+.072*S(T*u*4-.03*f)
     const A=along([0,0,0],a,(h-2.15)*1.18*warp)
     const B=along([0,0,0],b,thick*(4.4+.79*C(wave)))
     const pa=cam(along(o,A,1)),pb=cam(along(o,B,1))
     const na=(pa[0]-p[0])*nx+(pa[1]-p[1])*ny,nb=(pb[0]-p[0])*nx+(pb[1]-p[1])*ny
     const span=Math.hypot(na,nb)
     const zlen=Math.hypot(pa[2]-p[2],pb[2]-p[2])||1
     const lamp=point===null?0:Math.exp(-Math.pow(Math.sin(P*(t-point))/.36,2))
     const list=[]
     if(bulk>.001){
       for(let j=0;j<M;j++){
         const layer=j<18?0:1
         const phi=(layer?(j-18)/6:j/18)*T
         const theta=phi+turn*(layer?-1.3:1)+.11*S(wave+2*phi)
         const radius=(layer?.63:1)+.095*S(wave+3*phi)+.028*C(wave*2-phi)
         const ca=C(theta)*radius,cb=S(theta)*radius
         // Two of the original yarns run on the outside of the braid.
         // They split away in depth as the closing call casts off.
         const lead=e(302,357)*(1-e(404,443))
         const skin=along(along(o,A,ca),B,cb)
         const sign=j===3?1:j===12?-1:0
         let v
         if(sign){
           const pitch=sign*(1.54+.23*lead)*h
           const front=along(o,a,pitch)
           front[2]+=sign*(46+91*lead)*bulk
           v=cam(lerp(skin,front,bulk))
         }else v=cam(skin)
         const local=(v[2]-p[2])/zlen
         const side=((v[0]-p[0])*nx+(v[1]-p[1])*ny)/Math.max(1,span)
         const glint=.5+.5*C(T*u*4-2*phi-f*.03)
         const bright=clip(.43+.33*local-.20*side+v[2]/1340+.17*glint+.24*lamp)
         v.push(bright,local,bulk)
         list.push(v)
       }
     }
     rows.push({p,nx,ny,span,bulk,list})
   }
   for(let i=0;i<n;i+=3){
     const {p,span,bulk}=rows[i]
     const ahead=rows[i+3].p
     const dist=Math.hypot(ahead[0]-p[0],ahead[1]-p[1])
     const r=1.22*span+6
     glow(haze,p,r,Math.min(.22,.36*dist/r)*bulk)
   }
   // A depth-ordered gauze softly veils the rear arc at self crossings.
   // The optical density drops off radially so the silhouette remains open.
   for(let i=0;i<n;i+=step){
     const m=rows[i+step/2]
     pieces.push([m.p[2],i])
   }
   if(point!==null)pieces.push([cam(curve(point))[2]+82,-1])
   pieces.sort((a,b)=>a[0]-b[0])
   const inked=[],origin=point===null?null:cam(curve(point))
   const tokens=['castRay(i);                     ','i < 96      i++;                ',
                  'wave(t);        dt              ','sin(t) * r      cos(t) * r      ']
   const moteBatches=Array.from({length:8},()=>[])
   for(const [,lo] of pieces){
     if(lo===-1){
       const p=cam(curve(point))
       nova(g,p[0],p[1],18*p[3],true)
       continue
     }
     const hi=lo+step,m=rows[lo+step/2],s=m.span
     if(s>5){
       // A feathered ink mask darkens the deeper fibres at crossings.
       // Same hue as the backdrop, so uncrossed edges never leave halos.
       for(const taper of [1.04,.87,.64]){
         g.beginPath()
         for(let j=lo;j<=hi;j++){
           const v=rows[j],x=v.p[0]-taper*v.nx*v.span,y=v.p[1]-taper*v.ny*v.span
           j===lo?g.moveTo(x,y):g.lineTo(x,y)
         }
         for(let j=hi;j>=lo;j--){
           const v=rows[j];g.lineTo(v.p[0]+taper*v.nx*v.span,v.p[1]+taper*v.ny*v.span)
         }
         g.closePath();g.fillStyle=K;g.globalAlpha=.45*m.bulk;g.fill()
       }
       g.globalAlpha=1
     }
     for(const arr of moteBatches)arr.length=0
     const strands=Array.from({length:M},(_,j)=>j).sort((j,k)=>(m.list[j]||m.p)[2]-(m.list[k]||m.p)[2])
     for(const j of strands){
       const a=m.list[j]||rows[lo].list[j]||rows[hi].list[j]
       if(!a)continue
       const strong=j%3===0,power=a[4],opacity=a[6]
       const w=a[3]*(strong?1.85:1.07)*(.72+.44*power)
       const col=power>.84?W:power>.59?'#D9D2FF':power>.33?'#A18AFF':'#7954DC'
       g.beginPath()
       for(let i=lo;i<=hi;i++){
         const row=rows[i],p=row.list[j]||row.p
         i===lo?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1])
       }
       const alpha=opacity*(.16+.48*power+(strong?.18:0))
       const code=j===3||j===12,minor=j===0||j===9||j===15
       if(strong && !code && power>.29){
         g.globalAlpha=.24*alpha;g.lineWidth=4.2*w;g.strokeStyle=L;g.stroke()
       }
       g.lineWidth=w;g.globalAlpha=alpha*(code?.12:minor?.55:1);g.strokeStyle=col;g.stroke()
       // A bead never changes its strand. Fractional station indexing keeps
       // the pearl moving continuously, even under strong foreshortening.
       const period=code?3:strong?2:4
       const off=((j*.618034+f*(.027+.002*(j%6)))%1)*period
       for(let k=lo;k<hi;k+=period){
         const i=k+Math.floor(off),t=off%1,a=rows[i].list[j],b=rows[i+1].list[j]
         if(!a||!b)continue
         const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[4],b[4],t)
         const id=k-Math.floor(j*.618034+f*(.027+.002*(j%6)))*period
         const charge=.5+.5*C(id*T*29/(n/2)+j*2.947)
         const r=a[3]*mix(a[6],b[6],t)*(.96+1.23*z+1.78*charge**4)*(strong?1.29:.98)
         if(r<.26||(!strong&&j%2))continue
         if(code||minor){
           const place=Math.floor(id/period)
           const onset=341+32*mod(place,32)/32
           const trans=e(onset,onset+13)
           const label=tokens[(trans>.5?2:0)+(j===3||j===0?0:1)]
           const idx=mod(place,label.length),ch=label[idx]
           if(!code||mod(place,64)>=32)continue
           const prev=rows[Math.max(0,i-1)].list[j]||a,next=rows[Math.min(n,i+2)].list[j]||b
           const factor=(code?1.7:1.25)*period/3
           const size=Math.min(code?49:25,(code?38:21)*a[3],Math.hypot(next[0]-prev[0],next[1]-prev[1])*factor)
           const bright=clip(.68+z*.46)*abs(2*trans-1)*(1-e(396,423))
           const tone=j===3?(idx===(trans>.5?5:8)?warm:W):j===12?L:col
           if(ch!==' '&&size>3){
             const theta=Math.atan2(next[1]-prev[1],next[0]-prev[0])
             inked.push([mix(a[2],b[2],t),ch,x,y,size,tone,opacity*(code?j===3?.98:.73:.76)*bright,theta])
           }
           continue
         }
         if(r>3.45&&z>.56)glow(aura,[x,y],r*4.7,.54*clip(r-3.45))
         const bkt=Math.min(7,Math.floor(7.9*clip(z*.87+charge*.25)))
         moteBatches[bkt].push(x,y,r)
       }
     }
     g.globalAlpha=1
     for(let i=0;i<8;i++){
       const arr=moteBatches[i]
       if(!arr.length)continue
       g.beginPath()
       for(let j=0;j<arr.length;j+=3){
         g.moveTo(arr[j]+arr[j+2],arr[j+1]);g.arc(arr[j],arr[j+1],arr[j+2],0,T)
       }
       g.fillStyle=['#603ABB80','#8057E499','#8F67FFB8','#9C80FFD6','#B39BFFEA','#D4C7FF','#E7E0FF',W][i]
       g.fill()
     }
     if(m.bulk<1){
       g.globalAlpha=1-m.bulk
       thread(step,t=>rows[lo+Math.round(t*step)].p,W,5)
       g.globalAlpha=1
     }
   }
   inked.sort((x,y)=>x[0]-y[0])
   for(const [depth,ch,x,y,size,tone,alpha,theta] of inked){
     const clear=origin?ease(27,92,Math.hypot(origin[0]-x,origin[1]-y)):1
     const v=clear*(depth<0?.61:1)
     glyph(g,ch,x,y,size,tone,v*alpha,theta)
   }
 }
 if(f<443){
   fill(K)
   const wind=e(222,318),thicken=e(222,283),swing=e(238,316)
   // Pulse 96 returns on frame 318. The signal takes eight frames to
   // reach the cut on the opposite side. Release follows that event.
   const count=Math.min(96,Math.floor(96*wind))
   const fired=count===96?f-318:0
   const cut=ease(8,117,fired),squash=e(356,443),unwind=1-cut
   const advance=e(264,321)*(1-e(331,406)),surge=e(318,359)*(1-e(363,443))
   const a=-.52*swing+.52*cut
   const rawCam=camera(.44*swing-.44*cut,.53*swing-.53*cut,a,
       1+.205*e(228,289)-.205*e(308,359)+.103*advance+.19*surge,
       800+71*swing-71*cut+109*advance+64*surge,450+59*advance-124*surge,1780-392*advance-434*surge+70*e(390,443)+1260*e(379,414)*(1-e(415,443)))
   const point=.5-.268*e(357,443)
   const cam=p=>{
      const h=rawCam(p)
      // Track the optical axis to the same principal point used by sin.
      h[0]+=(1-h[3])*T*292*(point-.5)*e(385,440)
      return h
   }
   const baseAt=t=>{
     const r=292,x=T*(t-.5),v=unwind*x
     return [unwind<.00005?r*x:r*S(v)/unwind,
       (unwind<.00005?0:r*(1-C(v))/unwind)-r*unwind,
       376*(t-.5)*S(P*cut)]
   }
   const bend=require('./wind.cjs')(g,{f,e,cam,point,baseAt,glow,haze,wash,skin,thread,line,disc})
   const center=t=>bend(t,baseAt(t))
   const section=(t,d)=>{
     const u=mix(ease(t-.025,t+.05,wind),1,e(291,318))
     const angle=.14+u*(1-squash)*(.7+.51*C(3*T*t+.75*wind))
     const merge=1-e(384,443)
     const h=2.15+thicken*(u*76+1.6)*merge
     return {a:[-d[1]*C(angle),d[0]*C(angle),S(angle)],h,thick:11*thicken*u*merge}
   }
   drawStrip(center,(t,d)=>section(t+.5*(1-cut),d),cam,point,.5*(1-cut))
   if(count===96&&f<411){
      const hit=quick(0,8,fired),a=1-e(370,411)
      for(const sign of [-1,1]){
         const t=.5+.5*sign*hit,end=cam(center(t)),d=unit(delta(center(t+.001),center(t-.001)))
         const b=cam(along(center(t),d,10))
         const rot=Math.atan2(b[1]-end[1],b[0]-end[0])
         const k=e(318,326)*a
         glow(ember,end,146,k)
         glyph(g,sign<0?'{':'}',end[0]+sign*36*C(rot),end[1]+sign*36*S(rot),74*end[3],warm,k,rot)
         for(let j=0;j<14;j++){
           const p=cam(center(t-sign*.006*j))
           wash(a*(1-j/14),()=>disc(p,4.7*p[3],j<3?W:warm))
         }
      }
   }
   g.restore();return
 }

}
