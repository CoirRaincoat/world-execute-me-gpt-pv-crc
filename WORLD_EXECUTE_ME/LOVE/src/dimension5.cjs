'use strict'
// The orange contact is first a member of a set, then its travelling seam,
// then the foot of a tangent, finally the only live point in a closed loop.
const {sin:S,cos:C,abs,PI:P}=Math,T=P*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clip=x=>Math.min(1,Math.max(0,x)),mix=(x,y,q)=>x+(y-x)*q
function ease(a,b,f){const t=clip((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
function quick(a,b,f){const t=clip((f-a)/(b-a));return 1-(1-t)**4}
function tint(c,d,f){
 f=clip(f)
 if(f<=0)return c
 if(f>=1)return d
 let n=0
 for(let j=1;j<7;j+=2)n=n*256+Math.round(mix(parseInt(c.slice(j,j+2),16),parseInt(d.slice(j,j+2),16),f))
 return '#'+n.toString(16).padStart(6,'0')
}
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
module.exports=function dimension5(g,f){
 const e=(a,b)=>ease(a,b,f),q=(a,b)=>quick(a,b,f)
 function disc(p,r,c){
   if(r<.03)return
   if(c===R && r>4){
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
     const p=cam(lerp(p0,p1,fold))
     if(!j&&!i){marker=p;continue}
     const tier=j===0?1:j%5===0?.79:.52
     const tone=clip(.46+p[2]/480)
     const col=j===0?W:j%5===0?L:tone>.71?L:tone>.26?V:'#524295'
     let r=appear*(6.2*tier+3*tone)*p[3]*(j===0?1:.9-.9*flat)
     if(!j)r=mix(r,5,flat)
     if(r>.09)pile.push([p,r,col])
   }
   pile.sort((a,b)=>a[0][2]-b[0][2])
   for(const [p,r,col] of pile)disc(p,r,col)
   if(f>=189)ring([800,450],292,W,.02+3.9*offset)
   const r=18+12*(1-q(0,14))+7*(1-e(192,209))*q(192,198)
   disc(marker,r,R)
   g.restore();return
 }
 // Each station on the ribbon is a 3D interval. Depth ordering individual
 // stations lets distant folds disappear behind their nearer counterparts.
 function drawStrip(n,curve,section,cam,options={}){
   const {point=null,edges=K,dark=false,grain=1,radius=18}=options
   let rows=[],pieces=[]
   for(let i=0;i<=n;i++){
     const t=i/n,o=curve(t),d=unit(delta(curve(t+.00001),curve(t-.00001)))
     const {a,h,thick}=section(t,d),N=unit(cross(d,a))
     const p=cam(o),low=along(o,N,-thick)
     const left=cam(along(o,a,-h)),right=cam(along(o,a,h))
     const back=cam(along(low,a,-h)),front=cam(along(low,a,h))
     const normal=unit(delta(cam(along(o,N,10)),p))
     rows.push({left,right,back,front,p,normal,lit:normal[2]*.68-normal[0]*.21-normal[1]*.36})
   }
   // Paint continuous spans instead of individual triangles. A thin overlap
   // at each shared edge prevents hairline cracks in the silk at 4K.
   for(let a=0;a<n;){
     let b=Math.min(n,a+(abs(rows[a].normal[2])<.26?4:14))
     for(let i=a+1;i<b;i++){
       if((rows[i].normal[2]>0)!==(rows[a].normal[2]>0)||
          (rows[i].left[2]>rows[i].right[2])!==(rows[a].left[2]>rows[a].right[2])){b=i;break}
     }
     pieces.push([(rows[a].p[2]+rows[b].p[2])*.5,a,b]);a=b
   }
   if(point!==null)pieces.push([cam(curve(point))[2]+80,-1])
   pieces.sort((a,b)=>a[0]-b[0])
   for(const [z,start,stop] of pieces){
     if(start===-1){
       const p=cam(curve(point))
       disc(p,radius*p[3]+3,dark?K:W);disc(p,radius*p[3],R)
       continue
     }
     const a=rows[start],b=rows[stop],m=rows[Math.floor((start+stop)/2)]
     const ss=rows.slice(start,stop+1)
     const f0=m.normal[2]>=0
     const pigment=r=>f0?tint(L,W,.22+r.lit*.89):tint(V,L,.8+r.lit*.8)
     const lit=tint(V,K,.41-.37*m.lit)
     const grad=g.createLinearGradient(a.p[0],a.p[1],b.p[0],b.p[1])
     grad.addColorStop(0,pigment(a));grad.addColorStop(.5,pigment(m));grad.addColorStop(1,pigment(b))
     const x=ss.map(s=>s.left),y=ss.map(s=>s.right),last=ss.length-1
     function seal(edge){
       if(stop<n)edge[last]=lerp(edge[last-1],edge[last],1.22)
       if(start>0)edge[0]=lerp(edge[1],edge[0],1.22)
       return edge
     }
     seal(x);seal(y)
     function band(l,r,c){
       g.beginPath();g.moveTo(l[0][0],l[0][1])
       for(let j=1;j<=last;j++)g.lineTo(l[j][0],l[j][1])
       for(let j=last;j>=0;j--)g.lineTo(r[j][0],r[j][1])
       g.closePath();g.fillStyle=c;g.fill()
     }
     const between=v=>x.map((s,i)=>lerp(s,y[i],v))
     const isLeft=m.left[2]>m.right[2]
     const side=()=>band(isLeft?x:y,seal(ss.map(r=>isLeft?r.back:r.front)),lit)
     if(!f0)side()
     band(x,y,grad)
     if(f0)side()
     const w=Math.min(2.7,m.p[3])
     if(grain>.004){
       g.globalAlpha=grain
       band(between(.168),between(.227),lit)
       g.globalAlpha=.49*grain
       for(const v of [.276,.31,.774,.814,.854,.894,.934])thread(last,t=>lerp(x[Math.round(t*last)],y[Math.round(t*last)],v),lit,.91*w)
       g.globalAlpha=grain
       for(let i=0;i<last;i++){
         if((i+start)%4!==0)continue
         const main=(i+start)%20===0
         line(x[i],lerp(x[i],y[i],main?.155:.074),lit,(main?2.37:1.18)*w)
         if(main)disc(lerp(x[i],y[i],.68),3.8*w,lit)
       }
       g.globalAlpha=1
     }
     thread(last,t=>x[Math.round(t*last)],edges,1.25*w)
     thread(last,t=>y[Math.round(t*last)],edges,1.25*w)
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
     drawStrip(320,curve,section,cam,{point:wind,edges:W,dark:true,grain:thicken})
     for(let i=0;i<64;i++)if(i/64>wind+.015){const p=cam(curve(i/64));disc(p,5*p[3],W)}
   }else{
     drawStrip(320,center,(t,d)=>section(t+.5*(1-cut),d),cam,{point:.5-.268*e(357,443),edges:W,dark:true})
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
   drawStrip(400,curve,section,cam,{edges:W,dark:true,grain:1-release})
   const extent=e(478,522)*(1-e(608,649))
   const o=curve(point),p=cam(o),dir=unit(delta(curve(point+.00015),curve(point-.00015)))
   const n=Math.min(638*extent,616)
   if(n>0){
     const lineA=cam(along(o,dir,-n)),lineB=cam(along(o,dir,n))
     line(lineA,lineB,K,9);line(lineA,lineB,R,4.6)
     for(let i=0;i<=16;i++){
       const d=mix(-n,n,i/16),center=along(o,dir,d),side=unit([-dir[1],dir[0],0])
       const r=i%4===0?11:5
       line(cam(along(center,side,-r)),cam(along(center,side,r)),R,2.4)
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
   drawStrip(420,curve,section,cam,{point,edges:W,dark:true,grain:.8*(1-stretch)})
 }else{
   const ys=450+236*e(810,853),goal=1180-849*e(825,871)
   const endpoint=1600-420*e(810,831)-849*e(825,871)
   line([0,ys],[endpoint,ys],W,5)
   const d=380*Math.pow(.5,Math.max(0,f-810)/8.7)
   const k=e(811,823)*(1-e(843,865))
   g.globalAlpha=k
   for(let i=0;i<6;i++){
     const s=380*Math.pow(.5,i)
     if(s<d*.74)continue
     const x=goal-s
     line([x,ys-s*.36],[x,ys+s*.36],L,2)
     ring([x,ys],s*.36,L,1.6)
   }
   g.globalAlpha=1
   const size=e(824,850)
   disc([goal,ys],19*size,W);disc([goal,ys],19*.63*size,K)
   disc([goal-d,ys],18*(1-e(848,871)),R)
 }
 g.restore()
}
