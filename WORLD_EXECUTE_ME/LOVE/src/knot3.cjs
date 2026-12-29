// Six continuous strands. Split at the tangencies of the helix so the
// returning parts can pass underneath without tessellation cracks.
const dragon=require('./dragon.cjs')
const P=Math.PI,T=P*2,S=Math.sin,C=Math.cos
const W='#F8F7F2',A='#8563FA',L='#C3B5FF',K='#100F19',O='#FF572B'
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t
function sm(a,b,t){const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
const pulse=(b,x,fall=.32)=>b<x?0:Math.exp((x-b)/fall)
const pin=t=>{
  let u=t*(69.28+40*P)
  if(u<34.64)return [-15,8.66-u]
  if(u<34.64+40*P){let a=P+(u-34.64)/30;return [15+30*C(a),-25.98+30*S(a)]}
  const f=(u-34.64-40*P)/34.64
  return [30*(1-f),17.32*f]
}
const N=144
const start=Array.from({length:N+1},(_,i)=>pin(i/N))
function V(g,slide){
  g.beginPath();g.moveTo(-218-slide,-219);g.lineTo(-79-slide,-219)
  g.lineTo(0,43);g.lineTo(79+slide,-219);g.lineTo(218+slide,-219)
  g.lineTo(70,219);g.lineTo(-70,219);g.closePath();g.fillStyle=K;g.fill()
}
module.exports=function knot3(g,b,hit=0,fx={}){
  const a=fx.air||0,k=fx.kick||0,h=fx.tick||0,snap=fx.snap||0
  const open=sm(.18,1.2,b)
  const stamp=pulse(b,3,.24), pump=pulse(b,5,.37), rebound=pulse(b,5.32,.19)
  const enter=1-sm(0,.37,b), lean=sm(.7,1.45,b)*(1-sm(2.45,3.45,b))
  const clear=sm(6.14,7.08,b)
  const burst=.55*hit+.23*k+.22*snap
  const angle=-.21*lean+.34*sm(1.86,2.37,b)*(1-sm(2.52,3.21,b))+.24*stamp
  const roll=.55+sm(0,1.38,b)*1.59
  const base=5.6+.3*open+.39*burst
  const amp=185+41*burst+65*sm(1.24,2.46,b)-103*stamp
  const pitch=1.54+.58*sm(1.6,2.48,b)-.82*sm(2.46,3.08,b)
  const phase=b*2.06+sm(.82,1.27,b)*.69+sm(1.86,2.22,b)*1.3+.45*sm(2.6,3.01,b)
  const expand=1+.075*burst+.106*pump-.052*rebound
  const bg=b<5.32?K:W,ink=b<5.32?W:K
  function disk(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
  function ring(x,y,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,T);g.stroke()}
  function trace(points,width,col,from=0,end=points.length-1){
    g.beginPath();g.moveTo(...points[from])
    for(let j=from+1;j<=end;j++)g.lineTo(...points[j])
    g.lineWidth=width;g.strokeStyle=col;g.stroke()
  }
  function beatRing(at){
    const t=sat((b-at)/1.16)
    if(!t||t>=1)return
    g.save();g.globalAlpha=(1-t)**1.7
    for(let j=0;j<3;j++)ring(0,0,340+t*580+j*(8+5*h),j===1?A:L,2+j*2)
    g.restore()
  }
  // An incoming wave runs down each margin and excites the three heart
  // loops. It remains a line, leaving the central negative space clear.
  function ECG(){
    g.save();g.globalAlpha=sm(2.97,3.69,b)*(1-sm(5.9,6.78,b))
    for(let sign of [-1,1]){
      const pts=[],t=(b+.09)%1
      let ox=900-550*t
      const tent=(d,w)=>Math.max(0,1-Math.abs(d)/w)
      for(let x=310;x<=840;x+=3){
        const m=x-ox
        const y=(18*tent(m+51,14)-97*tent(m+16,20)+53*tent(m-6,15)-17*tent(m-55,28))*(1+.21*k)
        pts.push([x*sign,y])
      }
      trace(pts,2.5,ink)
      disk(sign*ox,0,6+5*h,O)
    }
    g.restore()
  }
  g.save();g.fillStyle=bg;g.fillRect(0,0,1600,900)
  g.translate(800,450)
  g.lineJoin='round';g.lineCap='round'
  if(b<7.12){
    for(const at of [.32,1,2,3,3.32,4,5,5.32])beatRing(at)
    ECG()
    g.save();g.rotate(angle)
    const groups=[]
    for(let j=0;j<6;j++){
      const j0=j>>1, sign=(j%2)*2-1
      const unfold=sm(.2+.065*j0,1.09+.08*j0,b)
      const toHeart=sm(2.57+.095*j0,3.65+.11*j0,b)
      const toV=sm(5.43+.1*j0,6.7+.1*j0,b)
      const rot=j*T/6+roll, p0=j*T/6+phase
      const points=[], cuts=[0], depths=[]
      const target=expand*(23.9-3.85*j0)*(1-.072*sm(4.43,5,b))*(1-.086*sm(5.47,6,b))
      const wide=1082+45*burst-610*sm(2.75,3.31,b)
      let sum=0,prior=0
      for(let i=0;i<=N;i++){
        const f=i/N,[px,py]=start[i]
        const x0=(px*C(rot)-py*S(rot))*base, y0=(px*S(rot)+py*C(rot))*base
        const a1=(f-.5)*T*pitch+p0
        const x1=(f*2-1)*wide
        const y1=S(a1)*amp+44*S(f*T+.82*b)
        const z1=C(a1), z0=S(f*2.85*P-.44)
        const z=mix(z0,z1,unfold)*(1-toHeart)
        const th=P*f
        const x2=sign*16*S(th)**3*target
        const y2=-(13*C(th)-5*C(2*th)-2*C(3*th)-C(4*th)+2.3)*target
        const x3=sign*mix(195-48*j0,59-24*j0,f)
        const y3=-219+438*f
        const x=mix(mix(mix(x0,x1,unfold),x2,toHeart),x3,toV)
        const y=mix(mix(mix(y0,y1,unfold),y2,toHeart),y3,toV)
        if(i>1&&z*prior<0&&i<N-1){cuts.push(i);depths.push(sum/(i-cuts[cuts.length-2]));sum=0}
        sum+=z;prior=z;points.push([x,y])
      }
      depths.push(sum/(N+1-cuts.at(-1)));cuts.push(N)
      for(let q=0;q<depths.length;q++){
        const d=depths[q],start=cuts[q],end=cuts[q+1]
        const width=mix(mix(55,36+10*burst,unfold),mix(29,52,toV),toHeart)
        const col=[ink,L,A][j0]
        groups.push({d,start,end,col,width,points,j,j0})
      }
    }
    groups.sort((a,b)=>a.d-b.d)
    g.save();g.globalAlpha=1-clear
    for(const z of groups){
      const {start:u,end:v,points:p,col,width:w,j,j0}=z
      const color=(b<.52?W:col)
      const head=u?u-1:u, tail=v!==N?v+1:v
      g.lineCap=b>3.56&&b<6.35?'round':'butt'
      trace(p,w+9,bg,u,v)
      trace(p,w,color,head,tail)
      const rail=sm(.4,.85,b)*(1-sm(5.8,6.8,b))
      if(rail>.01){
        trace(p,w*.46*rail,bg,head,tail)
        trace(p,(1.86+.8*a)*rail,color,head,tail)
      }
    }
    g.restore()
    // A pair of triangular darts meets on the low vertex, driven by the
    // half-pulse. Only the contour facing the viewer carries the signal.
    g.globalAlpha=sm(.3,.73,b)*(1-sm(5.51,6.44,b))
    const painted=new Set()
    for(const e of groups){
      if(painted.has(e.j))continue
      painted.add(e.j)
      let f=(b*1.05+e.j0*.12)%1
      const path=e.points,index=Math.floor(f*N)
      const [x,y]=path[index]
      g.save();g.translate(x,y)
      const next=path[index+1];g.rotate(Math.atan2(next[1]-y,next[0]-x))
      g.beginPath();g.moveTo(14,0);g.lineTo(-9,-7);g.lineTo(-9,7);g.closePath()
      g.strokeStyle=bg;g.lineWidth=4;g.stroke();g.fillStyle=O;g.fill()
      g.restore()
    }
    g.restore()
    if(enter>.006){
      g.save();g.globalAlpha=enter
      g.fillStyle=K;g.fillRect(-800,-450,1600,900)
      g.beginPath();g.arc(0,0,333,0,T);g.clip()
      g.rotate(.72);g.scale(5.75,5.75);g.translate(-920,-355);dragon(g,8)
      g.restore()
    }
  }
  if(b>6.27){
    g.save();g.globalAlpha=sm(6.27,7,b)
    V(g,91*(1-sm(6.27,7,b)))
    g.restore()
  }
  // A last dry offbeat passes through the ink without a field inversion.
  if(b>=7.48&&b<7.89){
    const t=sat((b-7.48)/.41)
    g.save();g.globalAlpha=1-t
    for(const s of [-1,1]){
      const x=s*(220+t*205),y=-219-t*61
      trace([[x,y],[x-s*(80*t),y+28*t]],6,O)
      disk(x,y,6,A)
    }
    g.restore()
  }
  g.restore()
}
