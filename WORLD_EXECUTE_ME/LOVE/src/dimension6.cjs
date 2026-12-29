'use strict'
// The orange contact is first a member of a set, then its travelling seam,
// then the foot of a tangent, finally the only live point in a closed loop.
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
module.exports=function dimension6(g,f){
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
   if(c===R && r>4){
     glow(ember,p,r*3.6,.31)
     const x=p[0],y=p[1],gr=g.createRadialGradient(x-r*.34,y-r*.45,0,x,y,r)
     gr.addColorStop(0,'#FFB589');gr.addColorStop(.3,'#FF6838')
     gr.addColorStop(.75,R);gr.addColorStop(1,'#CD2819')
     disc(p,r,gr);disc([x-r*.31,y-r*.43],r*.135,W)
     return
   }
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
 const offset=e(201,222)
 if(f<222){
   fill(K)
   // The contact unfolds into one row, a lifted plane, then a torus of beads.
   const row=q(4,43),open=e(25,102),fold=e(80,159),burst=e(131,172)
   const flat=e(163,214),Z=1+.51*e(47,105)-.51*e(101,153)
   const cam=camera(.64*open-.88*e(103,171)+.24*flat,.73*open-.28*fold-.45*flat,
     -.24*e(26,73)+.56*e(74,158)-.32*flat,Z,800-95*open+95*fold,450)
   let pile=[],marker
   const silk=e(25,67)*(1-e(170,209))
   const tail=Array.from({length:21},()=>[])
   for(let j=-10;j<=10;j++)for(let i=-32;i<32;i++){
     const u=i/32,v=j/10
     const enter=abs(i)*.64+abs(j)*2.26+(j?26:0)
     const appear=quick(enter,enter+20,f)
     if(!appear&&(i||j))continue
     const spread=quick(25+abs(j)*2.5,90+abs(j)*1.2,f)
     const p0=[u*658*row,v*355*spread,(148*S(u*4.5-2.9*open)+68*C(v*3.2))*open]
     const angle=P*u+.7*S(v*P)*burst*(1-flat)
     const w=(v*P+2.12*burst),t=144*(1-flat)
     const arm=292+t*C(w)
     const p1=[arm*S(angle),-arm*C(angle),t*S(w)]
     const drift=.17*S(T*u*2+v*4.1-f*.043)*silk
     const axis=lerp([0,0,1],[C(w)*S(angle),-C(w)*C(angle),S(w)],fold)
     const p=cam(along(lerp(p0,p1,fold),axis,drift*51))
     tail[j+10].push(p)
     if(i%4===0&&j%4===0)glow(haze,p,71*p[3],silk*appear*.16)
     if(j%5===0)glow(aura,p,24*p[3],silk*appear*.36)
     if(!j&&!i){marker=p;continue}
     const tier=j===0?1:j%5===0?.79:.52
     const tone=clip(.46+p[2]/480)
     const col=j===0?W:j%5===0?(tone>.65?W:L):tone>.77?L:tone>.37?'#A387FF':tone>.19?V:'#6050AF'
     let r=appear*(6.2*tier+3*tone)*p[3]*(j===0?1:.9-.9*flat)
     r*=1-silk*(.21+drift)
     if(!j)r=mix(r,5,flat)
     if(r>.09)pile.push([p,r,col])
   }
   // Rows initially read as isolated samples. The connecting filaments
   // become visible only as the plane turns and folds into the torus.
   if(silk>.005)for(let j=0;j<=20;j++){
     const a=tail[j],strong=j%5===0
     if(a.length<2)continue
     g.globalAlpha=silk*(strong?.43:.28)
     thread(a.length-1,t=>a[Math.round((a.length-1)*t)],strong?L:V,strong?1.5:1.07)
     if(fold>.985&&a.length===64){
       g.globalAlpha*=ease(.985,1,fold)
       line(a[0],a[a.length-1],strong?L:V,strong?1.5:1.07)
     }
     g.globalAlpha=1
   }
   pile.sort((a,b)=>a[0][2]-b[0][2])
   for(const [p,r,col] of pile)disc(p,r,col)
   if(f>=189)ring([800,450],292,W,.02+4.98*offset)
   const r=18+12*(1-q(0,14))+7*(1-e(192,209))*q(192,198)
   disc(marker,r,R)
   g.restore();return
 }
 // Orthogonal sections of one moving cable. Each silk has a permanent
 // azimuth, slow longitudinal drift, and its own radial travelling wave.
 // The half-cycle symmetry of the sample grid lets the hoop open opposite
 // its seam without switching a single fibre or bead on the cut frame.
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
         const v=cam(along(along(o,A,ca),B,cb))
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
   const moteBatches=Array.from({length:8},()=>[])
   for(const [,lo] of pieces){
     if(lo===-1){
       const p=cam(curve(point))
       disc(p,21*p[3],K);disc(p,18*p[3],R)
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
       const alpha=opacity*(.19+.54*power+(strong?.20:0))
       if(strong && power>.29){
         g.globalAlpha=.24*alpha;g.lineWidth=4.2*w;g.strokeStyle=L;g.stroke()
       }
       g.lineWidth=w;g.globalAlpha=alpha;g.strokeStyle=col;g.stroke()
       // A bead never changes its strand. Fractional station indexing keeps
       // the pearl moving continuously, even under strong foreshortening.
       const period=strong?2:4
       const off=((j*.618034+f*(.027+.002*(j%6)))%1)*period
       for(let k=lo;k<hi;k+=period){
         const i=k+Math.floor(off),t=off%1,a=rows[i].list[j],b=rows[i+1].list[j]
         if(!a||!b)continue
         const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[4],b[4],t)
         const id=k-Math.floor(j*.618034+f*(.027+.002*(j%6)))*period
         const charge=.5+.5*C(id*T*29/(n/2)+j*2.947)
         const r=a[3]*mix(a[6],b[6],t)*(.96+1.23*z+1.78*charge**4)*(strong?1.29:.98)
         if(r<.26)continue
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
 }
 if(f<443){
   fill(K)
   const wind=e(222,318),thicken=e(222,283),swing=e(238,316)
   const cut=e(326,435),squash=e(356,443),unwind=1-cut
   const a=-.52*swing+.52*cut
   const cam=camera(.44*swing-.44*cut,.53*swing-.53*cut,a,
       1+.205*e(228,289)-.205*e(308,359),800+71*swing-71*cut,450)
   const center=t=>{
     const r=292,x=T*(t-.5),v=unwind*x
     return [unwind<.00005?r*x:r*S(v)/unwind,
       (unwind<.00005?0:r*(1-C(v))/unwind)-r*unwind,0]
   }
   const section=(t,d)=>{
     const u=mix(ease(t-.025,t+.05,wind),1,e(291,318))
     const angle=.14+u*(1-squash)*(.7+.51*C(3*T*t+.75*wind))
     const h=2.15+thicken*(u*76+1.6)
     return {a:[-d[1]*C(angle),d[0]*C(angle),S(angle)],h,thick:11*thicken*u}
   }
   function curve(t){return center(t+.5*(1-cut))}
   if(f<321){
     drawStrip(curve,section,cam,wind)
     for(let i=0;i<64;i++)if(i/64>wind+.015){const p=cam(curve(i/64));disc(p,5*p[3],W)}
   }else{
     drawStrip(center,(t,d)=>section(t+.5*(1-cut),d),cam,.5-.268*e(357,443),.5*(1-cut))
   }
   g.restore();return
 }
 if(f<665){
   fill(K)
   const rise=e(443,502),bend=e(465,550),release=e(590,658),slip=e(509,629)
   const a=rise*(1-release)
   const yaw=-.38*bend+.38*release,roll=.163*rise-.34*slip+.177*release
   const cam=camera(yaw,.34*rise-.34*release,roll,1+.107*bend-.107*release,800,450-30*a)
   const phase=T*slip*.45
   const curve=t=>[T*292*(t-.5),191*a*S((t-.5)*T*1.49-phase),92*a*C((t-.5)*T*1.49-phase)]
   const section=(t,d)=>{
     const ang=.14+a*(.29+.43*C(T*t*1.5-phase))
     const local=unit([-d[1],d[0],0]),crossed=cross(d,local)
     const v=local.map((x,j)=>x*C(ang)+crossed[j]*S(ang))
     return {a:v,h:79.75+8*bend-85.25*release,thick:11*(1-release)}
   }
   const point=.232+.427*e(473,590)-.159*e(608,663)
   drawStrip(curve,section,cam,null)
   const extent=e(478,522)*(1-e(608,649))
   const o=curve(point),p=cam(o),dir=unit(delta(curve(point+.00015),curve(point-.00015)))
   const n=Math.min(638*extent,616)
   if(n>0){
     const lineA=cam(along(o,dir,-n)),lineB=cam(along(o,dir,n))
     const tangent=g.createLinearGradient(lineA[0],lineA[1],lineB[0],lineB[1])
     tangent.addColorStop(0,V);tangent.addColorStop(.39,W);tangent.addColorStop(.61,W);tangent.addColorStop(1,L)
     line(lineA,lineB,K,8);line(lineA,lineB,tangent,3.7)
     for(let i=0;i<=16;i++){
       const d=mix(-n,n,i/16),center=along(o,dir,d),side=unit([-dir[1],dir[0],0])
       const r=i%4===0?11:5
       line(cam(along(center,side,-r)),cam(along(center,side,r)),L,2.4)
     }
     for(const tip of [lineA,lineB]){disc(tip,10*extent,W);disc(tip,6*extent,K)}
   }
   disc(p,21*p[3],K);disc(p,18*p[3],R)
   g.restore();return
 }
 fill(K)
 if(f<810){
   const build=e(665,725),curl=e(693,755),stretch=e(764,810)
   const cam=camera(-.28*build+.28*stretch,-.26*curl+.26*stretch,
      .24*build-.24*stretch,1-.11*build+.11*stretch,800,450)
   const curve=t=>{
     const v=T*(t-.5)
     const x=mix(292*v,593*S(v),build)
     return [mix(x,292*v,stretch),275*S(2*v)*build*(1-stretch),218*C(v)*build*(1-stretch)]
   }
   const section=(t,d)=>{
     const v=unit([-d[1],d[0],0]),w=cross(d,v)
     const rot=.14+.94*C(T*t+P*curl)*build*(1-stretch)
     return {a:v.map((x,j)=>x*C(rot)+w[j]*S(rot)),h:2.5+57*build*(1-stretch),thick:10*build*(1-stretch)}
   }
   const point=.5+.5*e(665,725)-e(725,790)+.5*e(790,810)
   drawStrip(curve,section,cam,point)
 }else{
   const ys=450+236*e(810,853),goal=1180-849*e(825,871)
   const endpoint=1600-420*e(810,831)-849*e(825,871)
   line([0,ys],[endpoint,ys],W,5)
   const d=380*Math.pow(.5,Math.max(0,f-810)/8.7)
   const k=e(811,823)*(1-e(843,865))
   g.globalAlpha=k
   for(let i=0;i<6;i++){
     const s=380*Math.pow(.5,i)
     const t=e(808+i*8.7,815+i*8.7)
     if(t<.01)continue
     const x=goal-s,rad=s*.36*t
     g.globalAlpha=k*t
     glow(haze,[x,ys],rad*1.18,.26)
     line([x,ys-rad],[x,ys+rad],L,1.45)
     ring([x,ys],rad,L,1.48)
     const N=Math.max(10,Math.floor(s*.17))
     for(let j=0;j<N;j++){
       const a=T*j/N-f*.009
       const r=rad*(1+.086*C(3*a+f*.059))
       disc([x+r*C(a),ys+r*S(a)],(1.9+.8*S(a))*t,W)
     }
   }
   g.globalAlpha=1
   const size=e(824,850)
   disc([goal,ys],19*size,W);disc([goal,ys],19*.63*size,K)
   disc([goal-d,ys],18*(1-e(848,871)),R)
 }
 g.restore()
}

