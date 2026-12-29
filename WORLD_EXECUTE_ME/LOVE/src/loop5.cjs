// LOVE · chorus / 32 beats at 130. All coordinates are in the 1600 x 900 space.
const dragon=require('./dragon.cjs')
const {Path2D}=require('@napi-rs/canvas')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const D='#382A70',M='#6246C7'
const {cos,sin,PI,abs,pow}=Math,T=2*PI
const sat=x=>Math.min(1,Math.max(0,x))
function e(a,b,f){const u=sat((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
const fast=(a,b,f)=>1-(1-sat((f-a)/(b-a)))**3
const pulse=(t,d=.52)=>t<0?0:1-fast(0,d,t)
const lerp=(a,b,t)=>a+(b-a)*t
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i/n,i))
const jewel=new Path2D('M0 -101 C117 -310 350 -152 225 38 C164 132 55 179 0 240 C-55 179 -164 132 -225 38 C-350 -152 -117 -310 0 -101 Z')
function heart(g,x,y,s,c=R,rim=0,a=0){
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
 if(rim){g.lineWidth=rim;g.strokeStyle=K;g.stroke(jewel)}
 g.fillStyle=c;g.fill(jewel);g.restore()
}
function pendant(g){
 rect(g,919,523,4,21,K)
 heart(g,921,552,1/9.1,R,30)
}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function dot(g,x,y,r,c){
 if(r<=0)return
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()
}
function path(g,P,c,w=0,fill=null){
 if(P.length<2)return
 g.beginPath();g.moveTo(P[0][0],P[0][1])
 for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])
 if(!w||fill){g.closePath();g.fillStyle=fill||c;g.fill()}
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
}
function star(g,x,y,s,c,angle=0){
 path(g,list(8,(t,i)=>[x+cos(angle+t*T)*s*(i%2?.18:1),y+sin(angle+t*T)*s*(i%2?.18:1)]),c)
}
function blast(g,t,n,r0,r1,c,spin=0){
 if(t<0||t>=1)return
 for(let i=0;i<n;i++){
   const a=i*T/n+spin,s=1-.26*sin(7*i)**2,h=r0+(r1*s-r0)*fast(0,1,t)
   const k=lerp(r0,h,1-(1-t)**2),w=(i%3?5:12)*(1-t)
   const p=(r,d)=>[r*cos(a)-d*sin(a),r*sin(a)+d*cos(a)]
   path(g,[p(k,0),p(h,-w),p(h+w,0),p(h,w)],c)
   if(!(i%3))star(g,...p(h+25,0),12*(1-t),c,a)
 }
}

// Positive Z points towards the lens. Orbit and clamp use the same turntable.
function camera(d,yaw,pitch,roll,s){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),h=sin(pitch),m=cos(roll),n=sin(roll)
 return (x,y,z=0)=>{
   const u=a*x+b*z,v=h*b*x+c*y-h*a*z,w=-b*c*x+h*y+c*a*z,k=s*d/(d-w)
   return [(m*u-n*v)*k,(n*u+m*v)*k,w,k]
 }
}
function swing(g,t){
 const beat=8+(128+t*360/13)/86
 const a=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const x=1148+1.36*(-1+cos(a)-154*sin(a)),y=620+1.36*(-154+sin(a)+154*cos(a))
 const pan=e(0,1.01,t),cut=e(.41,1.17,t),size=1+1.8*pan
 rect(g,0,0,1600,900,K)
 g.save();g.translate(lerp(x,800,pan),lerp(y,450,pan));g.scale(size,size)
 g.save();g.translate(-x,-y);g.translate(1148,620);g.scale(1.36,1.36);g.translate(-921,-552)
 dragon(g,beat,[W,L,V,K],pendant);g.restore()
 dot(g,0,0,520*cut,V);dot(g,0,0,475*cut,L);dot(g,0,0,444*cut,K)
 heart(g,0,0,1.36/9.1*(1+.53*sin(PI*pan)),R,30,a)
 g.restore()
}

// Three split flywheels. Each sector passes either behind or in front of
// the heart. Angular samples at the depth seam keep near/far arcs continuous.
function generator(g,t){
 rect(g,0,0,1600,900,K)
 const turn=e(2.5,4.68,t),exit=e(6.84,8.12,t)
 const beat=pulse(t-1)+pulse(t-2)+pulse(t-3)+pulse(t-4,.8)+pulse(t-5)+pulse(t-6)+pulse(t-7)
 const x=800-189*turn+189*e(5,7,t)
 g.save();g.translate(x,450);g.rotate(-.29*turn+.29*e(5,7,t))
 const size=.83+.12*beat+.43*turn-.55*e(4.1,6,t)+2.75*exit
 g.scale(size,size)
 const coils=[],open=fast(1,2.17,t)
 const core=.448+.08*beat+.05*sin(t*PI)
 for(let j=0;j<3;j++){
   const angle=j*PI/3+.34*t+.5*turn
   const tilt=1.14-.27*cos(t*1.43+j*2)-.87*exit
   const cam=camera(1270,tilt*open,0,angle,1)
   const r=lerp(154+j*18,269+j*65,open),w=[40,19,48][j]*open
   const phase=(t*(j===1?-.65:.49)+j)*PI
   const at=(a,b)=>cam(b*cos(a),b*sin(a))
   // Cut only where the wheel crosses the heart's plane. Each polished
   // surface is a single path, so close-ups do not expose polygon seams.
   function strip(a,b,inner,outer){
     const n=2+Math.ceil((b-a)*41)
     return [...list(n,(_,i)=>at(lerp(a,b,i/(n-1)),outer)),
             ...list(n,(_,i)=>at(lerp(b,a,i/(n-1)),inner))]
   }
   for(let i=0;i<3;i++){
     const begin=i*T/3-phase,end=begin+T*.291*open
     let a=begin
     while(a<end-.00001){
       const b=Math.min(end,PI/2+PI*(1+Math.floor((a-PI/2+.00001)/PI)))
       const p=at((a+b)/2,r)
       const cap=Math.max(a,end-.12),pinA=begin+.07
       const color=j===0?(p[2]<0?M:V):j===1?L:(p[2]<0?L:W)
       const face=strip(a,b,r-w*.5,r+w*.5)
       const rim=strip(a,b,r+w*.28,r+w*.41)
       const mark=cap<b?strip(cap,b,r-w*.5,r+w*.5):null
       const pin=pinA>a&&pinA<=b?at(pinA,r):null
       coils.push({z:p[2],face,rim,color,mark,pin,width:w})
       a=b
     }
   }
 }
 const arc=o=>{
   if(open<.1)return
   path(g,o.face,K,2.3,o.color)
   path(g,o.rim,o.color===W?L:D)
   if(o.mark)path(g,o.mark,R)
   if(o.pin){
     const [x,y,,s]=o.pin
     dot(g,x,y,o.width*.18*s,K)
     dot(g,x,y,o.width*.078*s,W)
   }
 }
 coils.sort((a,b)=>a.z-b.z)
 for(const o of coils)if(o.z<0)arc(o)
 for(let j=0;j<2;j++){
   const h=(t-j*.48)%1
   if(h<0)continue
   g.save();g.globalAlpha=.9*(1-h)
   g.scale(core+fast(0,1,h)*.38,core+fast(0,1,h)*.38)
   g.lineWidth=6;g.strokeStyle=j?V:R;g.stroke(jewel);g.restore()
 }
 // The orange current starts as one flat lead, then lifts at the pulse front.
 for(const side of [-1,1]){
   const dist=1860*fast(1.48,3.4,t)
   const points=[[0,0]]
   for(let i=0;i<2;i++){
     const u=1230*((t-1.95)%1+i)
     if(u<0||t<1.95)continue
     for(const [a,y] of [[-110,0],[-60,41],[0,-158],[53,73],[94,0]]){
       if(u+a>=0&&u+a<dist)points.push([(u+a)*side,y*e(1.95,2.1,t)])
     }
   }
   points.push([dist*side,0])
   if(dist>1)path(g,points,R,9)
 }
 heart(g,0,0,core,R,33)
 if(t>1.96)star(g,-core*132,-core*116,26+beat*33,W,.1*t)
 for(const o of coils)if(o.z>=0)arc(o)
 blast(g,(t-2)*.93,24,146,733,V,.16)
 blast(g,(t-4)*.96,18,217,850,W,.24)
 blast(g,(t-6)*.8,30,250,998,L,.12)
 g.restore()
}

// The six rails and all the stanchions are sampled in world space. The
// camera overtakes the stanchions while following the moving charges.
function circuit(g,t){
 rect(g,0,0,1600,900,W)
 const progress=.09*t+.17*e(1.2,3.6,t)+.23*e(3.7,6.12,t)
 const zcam=progress*3910-1500, end=3910
 const roll=.34*t+.65*e(.8,2,t)+.94*e(3.8,6,t)
 const xCam=255*sin(.95*t)*(1-e(3.95,5.82,t)),yCam=180*cos(1.35*t)*(1-e(4,5.8,t))
 const aim=lerp(2050,999,e(3,6.2,t)),zoom=1+1.74*e(6.72,8.18,t)
 g.save();g.translate(800,450);g.scale(zoom,zoom)
 function screen(a,r,z){
   const d=Math.max(35,z-zcam),k=920/d
   const x=cos(a+roll)*r*k+xCam*(920/aim-k),y=sin(a+roll)*r*k+yCam*(920/aim-k)
   return [x,y,k]
 }
 function ring(r,z,c,count=12,offset=.5){
   path(g,list(count,(_,i)=>screen(T*(i+offset)/count,r,z)),c)
 }
 function rail(i,z,w=0){
   const a=i*T/6+.00076*z+.16*sin(z/430),r=535*(1-e(end-1220,end,z))
   return screen(a+w/Math.max(r,53),r,z)
 }
 const merge=e(4.8,6.20,t),target=screen(0,0,end)
 const dock=e(5.29,5.98,t)
 ring(795,end,K);ring(709,end,V);ring(682,end,K);ring(568,end,L)
 ring(535,end,K);ring(402,end,D);ring(338,end,K)
 const zBall=lerp(zcam+1370+145*cos(PI*t),end,merge)
 // Sections are separated by a true hole through the front of each collar.
 for(let z=end;z>zcam+95;z-=370){
   const back=z,front=Math.max(zcam+95,z-370),u=(end-z)/370
   if(u>2&&u%2===1){
     const clip=(r)=>list(12,(_,i)=>screen(T*(i+.5)/12+.15*u,r,z))
     const shell=(r0,r1,color)=>{
       g.beginPath()
       for(const a of [clip(r0),clip(r1)]){
         g.moveTo(...a[0].slice(0,2));for(const p of a)g.lineTo(p[0],p[1]);g.closePath()
       }
       g.fillStyle=color;g.fill('evenodd')
     }
     shell(750,1120,L);shell(722,750,K);shell(791,806,W)
     shell(970,1040,V)
     // A six-point suspension keeps the cables seated in the bore.
     for(let i=0;i<6;i++){
        const a=i*T/6+.00076*z+.16*sin(z/430)
        path(g,[[a-.042,535],[a-.055,750],[a+.055,750],[a+.042,535]].map(p=>screen(...p,z)),K)
        const p=screen(a,726,z)
        dot(g,p[0],p[1],p[2]*30,K);dot(g,p[0],p[1],p[2]*17,W)
     }
   }
   for(let i=0;i<6;i++){
     const line=list(17,v=>rail(i,lerp(front,back,v*17/16)))
     const ribbon=w=>[...list(17,v=>rail(i,lerp(front,back,v*17/16),w)),
                       ...list(17,v=>rail(i,lerp(back,front,v*17/16),-w))]
     path(g,ribbon(37),K,1,K)
     path(g,ribbon(28),i%2?L:V,1,i%2?L:V)
     if(front<zBall){
       const strip=list(16,v=>rail(i,lerp(front,Math.min(zBall,back),v*16/15)))
       path(g,strip,R,12*line[8][2])
     }
     if(u>=3){
       const p=rail(i,z)
       dot(g,p[0],p[1],p[2]*42,K)
       dot(g,p[0],p[1],p[2]*27,zBall>=z?R:W)
     }
   }
 }
 if(t<5.84){
   for(let i=0;i<6;i++){
     let p=rail(i,zBall)
     const s=p[2]*(1-e(5.45,5.84,t))
     dot(g,p[0],p[1],78*s,K);dot(g,p[0],p[1],66*s,W)
     heart(g,p[0],p[1],s*.17)
     star(g,p[0]-36*s,p[1]-42*s,26*s,R)
   }
 }
 g.translate(target[0],target[1]);g.scale(target[2],target[2])
 dot(g,0,0,145+116*dock,K)
 if(dock>0){
   blast(g,(t-5.75)/1.1,30,180,940,R,.1)
   heart(g,0,0,.61*dock+.15*pulse(t-6)+.08*pulse(t-7))
   star(g,-85,-79,31*dock,W,.17)
 }
 g.restore()
}

// Extruded locking pawls, built once in radial coordinates. The upper
// and lower edges are deliberately asymmetrical like a camera iris.
const key=[[139,-65],[203,-121],[420,-121],[484,-65],[484,75],[391,122],[220,122],[139,64]]
const stripe=[[192,-42],[238,-88],[382,-88],[442,-35],[442,46],[403,82],[238,82],[192,44]]
const slot=[[221,-30],[254,-60],[374,-60],[411,-25],[411,27],[376,59],[254,59],[221,32]]
function lock(g,t){
 const turn=fast(3.96,4.76,t)+fast(4.98,5.61,t)+e(5.81,6.25,t)
 const close=e(4.91,5.26,t)
 const pulseKey=pulse(t-5,.64)+pulse(t-6,.72)
 const cut=e(2.18,3.02,t),align=e(3.25,4.1,t)
 const yaw=.89-.55*e(0,2.26,t)-.86*cut+.52*align
 const pitch=-.29+.74*cut-.45*align
 const size=1.23-.34*e(.1,1.96,t)+.61*cut-.74*align+.16*pulseKey+.28*e(6,8,t)
 const cam=camera(1450,yaw,pitch,-.41+.41*align+turn*PI/3,size)
 const spin=.19*t-.59*e(0,3.7,t)
 rect(g,0,0,1600,900,K)
 g.save();g.translate(800+254*sin(1.83*t)*(1-align),450-96*cut*(1-align))
 const plate=(r,z,c,n=72,offset=0)=>path(g,list(n,(_,i)=>cam(r*cos(i*T/n+offset),r*sin(i*T/n+offset),z)),c)
 const at=(a,x,y,z)=>cam(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z)
 // A stepped bearing with inset teeth visible behind each travelling key.
 plate(910,-371,D);plate(850,-348,V,12,spin);plate(830,-330,K,12,spin)
 plate(641,-211,L);plate(614,-199,K);plate(575,-190,V);plate(526,-180,D)
 for(let i=0;i<48;i++){
    const a=i*T/48+spin
    path(g,[[525,-11],[i%4?578:611,-11],[i%4?578:611,11],[525,11]].map(p=>at(a,...p,-174)),K)
 }
 plate(499,-143,K);plate(455,-119,V);plate(442,-117,K)
 plate(252,-95,L);plate(231,-94,K)
 // The central bearing receives the six teeth. Orange pads stay visible
 // until the very last part of the stroke.
 for(let i=0;i<6;i++){
   const a=i*PI/3
   path(g,[[186,-12],[225,-16],[225,16],[186,12]].map(p=>at(a,...p,-91)),R)
   for(const offset of [-58,58]){
     path(g,[[246,offset-5],[451,offset-5],[451,offset+5],[246,offset+5]].map(p=>at(a,...p,-90)),D)
   }
 }
 const center=cam(0,0,-63)
 g.save();g.translate(...center.slice(0,2));g.scale(center[3]*cos(yaw),center[3]*cos(pitch))
 const amplitude=.45+.06*pulseKey
 heart(g,0,0,amplitude)
 if(close)star(g,-64,-54,26*close,W)
 g.restore()
 const jaws=list(6,(_,i)=>{
   const a=i*PI/3
   const start=[.05,1,1.98][i%3]
   const r=475*(1-fast(start,start+.85,t))+109*(1-e(2.92,3.36,t))+29*(1-close)
   return {a,r,i,z:at(a,r+280,0,0)[2]}
 }).sort((a,b)=>a.z-b.z)
 for(const {a,r,i} of jaws){
   const top=(p,h=22)=>at(a,p[0]+r,p[1],h)
   const high=key.map(p=>top(p)),low=key.map(p=>top(p,-140))
   const faces=[]
   for(let j=0;j<key.length;j++){
     const k=(j+1)%key.length
     faces.push({P:[high[j],high[k],low[k],low[j]],z:high[j][2]+high[k][2],j})
   }
   for(const f of faces.sort((a,b)=>a.z-b.z))path(g,f.P,K,3,f.j%2?D:M)
   path(g,high,K,4,W)
   path(g,stripe.map(p=>top(p)),K)
   path(g,slot.map(p=>top(p)),i%2?V:L)
   // The indicator windows flip from ink to orange when power reaches them.
   const lit=t>3+(i%3)*.25
   path(g,[[298,-26],[382,-26],[382,26],[298,26]].map(p=>top(p)),K)
   path(g,[[308,-16],[372,-16],[372,16],[308,16]].map(p=>top(p)),lit?R:D)
   for(const r0 of [257,464]){
      const p=top([r0,0])
      dot(g,p[0],p[1],16*p[3],K);dot(g,p[0],p[1],9*p[3],W)
   }
 }
 if(close>0){
    for(let i=0;i<6;i++){
      const a=(i+.5)*PI/3
      path(g,[[271,0],[334,-28],[520,-41],[565,0],[520,41],[334,28]].map(([x,y])=>at(a,x+450*(1-close),y*close,40)),K,3,R)
    }
 }
 blast(g,(t-3)/.94,18,155,835,L,.35)
 blast(g,(t-5)/.83,24,193,1010,R,.33)
 blast(g,(t-6)/.9,24,329,907,W,.25)
 g.restore()
}

// Pull the camera out of its own image. Each panel is a wider reality
// containing the previous one. All borders, sockets and the glass occlude
// what is behind them. The zoom is pinned to the previous screen centre.
function frame(g,index,draw){
 const c=[V,L,W,V][index]
 rect(g,-64,21,1728,926,K)
 rect(g,-54,11,1708,925,M)
 rect(g,-51,-44,1702,988,K)
 rect(g,-42,-35,1684,970,c)
 rect(g,-36,-28,1672,956,K)
 for(const side of [-1,1]){
   g.save();g.translate(800+side*833,450);g.scale(side,1)
   path(g,[[-19,-243],[25,-216],[25,211],[-19,243]],K,6,c)
   rect(g,-8,-176,20,352,K)
   rect(g,-3,-162,10,100,R)
   for(const y of [-397,397]){
     dot(g,-12,y,11,K);dot(g,-12,y,6,W)
   }
   g.restore()
 }
 rect(g,0,0,1600,900,K)
 g.save();g.beginPath();g.rect(0,0,1600,900);g.clip();draw();g.restore()
}
const step=.391,ox=-402,oy=-6
function recursion(g,t){
 rect(g,0,0,1600,900,K)
 const a=e(0,1.9,t),b=e(2.03,3.72,t),c=e(3.87,5.48,t),d=e(5.86,7.44,t)
 const scale=pow(step,a+b+c-3)*(1-.245*d)
 const focus=u=>u/(1-step)
 const z=focus(1-pow(step,3-a-b-c))
 const roll=.25*sin(PI*a)-.37*sin(PI*b)+.24*sin(PI*c)-.075*sin(PI*d)
 const skew=.2*sin(PI*a)-.29*sin(PI*b)+.15*sin(PI*c)
 g.save();g.translate(800,450);g.rotate(roll)
 g.transform(scale,0,scale*skew,scale,0,0)
 g.translate(-800-ox*z,-450-oy*z)
 if(d>0){
   // The edge of one more device can still be seen beyond the last one.
   for(let k=3;k>=1;k--){
     const r=57*k+91
     rect(g,-r,-r,1600+2*r,900+2*r,k%2?D:V)
     rect(g,-r+7,-r+7,1586+2*r,886+2*r,K)
   }
 }
 function scene(n){
    frame(g,n,()=>{
      if(n===0){lock(g,8);return}
      const i=3-n
      if([c,b,a][i]>.001){
        const pal=[[W,L,V,K],[L,V,D,K],[W,L,V,K]][i]
        const tone=[D,K,D][i]
        rect(g,0,0,1600,900,tone)
        const sweep=e(.33+2*(n-1),1.85+2*(n-1),t)
        for(let j=0;j<3;j++){
           const y=366+j*72
           rect(g,0,y-7,875,14,V);rect(g,0,y-3,875*sweep,6,j===1?R:L)
        }
        g.save()
        g.translate(1181-50*sweep,452);g.scale(1.28,1.28);g.translate(-816,-420)
        dragon(g,9+.56*t+.53*i,pal,pendant)
        g.restore()
      }
      g.save();g.translate(800+ox,450+oy);g.scale(step,step);g.translate(-800,-450)
      scene(n-1)
      g.restore()
    })
 }
 scene(3);g.restore()
}
module.exports=function loop5(g,f){
 const t=f*13/360
 g.save();g.lineJoin='round';g.lineCap='round'
 if(t<1)swing(g,t)
 else if(t<8)generator(g,t)
 else if(t<16)circuit(g,t-8)
 else if(t<24)lock(g,t-16)
 else recursion(g,t-24)
 g.restore()
}

