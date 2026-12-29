'use strict'
// The same call leaves three traces at the same screen coordinates.
// Turning the camera exposes their local z values. At the boundary the
// last 48 units cannot be traversed, so the next call is inside a loop.
const {S,cue,mix,clamp}=require('../../src/space5.cjs')
const eye=require('./skies.cjs').rig
const {sin,cos,PI,min,max,hypot,atan2,exp}=Math
const E=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const ease=(a,b,x)=>cue(a,b,x,.38,.48)
const span=(a,b,c,d,x)=>S(a,b,x)*(1-S(c,d,x))
const W='#FFF6E9',P='#C9BCFF',O='#FF9972',K='#201438'
const levels=[-1940,-970,0],methods=['arc','beat','view']
const stop=474,port=522

const time=f=>require('./chorus.cjs').story(f*13/360)
function thread(g,a,b,c,w=1.6){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function layer(g,a,fn){
 if(a<.002)return
 g.save();g.globalAlpha*=clamp(a);fn();g.restore()
}
function panes(g,D,t,q){
 const {turn,edge,p}=q
 const front=span(10.95,11.10,11.53,11.79,t)
 const [x,y]=p(q.shift,0)
 if(front)D.code(g,'me.xy == you.xy',x,y-115,{size:36,align:'center',light:true,alpha:front})
 // Attach to the tilted top edge in world space, just behind the glass.
 const pivot=.89*turn+.24*edge,scale=1-.59*E(.16,1,turn)
 for(let i=0;i<3;i++){
    const alpha=span(12.77+.12*(2-i),13.62+.06*(2-i),14.62+.08*i,15.03+.09*i,t)
    if(!alpha)continue
    const point=u=>p((i===2?q.shift:0)+u*scale*cos(pivot),-493*scale,levels[i]-u*scale*sin(pivot))
    const a=point(i===2?-1230:-594),b=point(i===2?594:1230)
    const w=hypot(a[0]-b[0],a[1]-b[1])
    layer(g,alpha,()=>{
      g.translate(a[0],a[1]);g.rotate(atan2(b[1]-a[1],b[0]-a[0]))
      const size=min(35,w*.076)
      D.code(g,methods[i]+'.z = '+levels[i],size*2.1,-size*.65,{line:20+i,size})
      thread(g,[4,-3],[4,-size*1.5],O,2.6)
    })
 }
 const a=span(13.31,13.86,14.96,15.39,t)
 if(a)D.code(g,'me.z != you.z',x-52,y-245,{size:44,line:23,angle:q.roll,alpha:a,reveal:S(13.31,13.92,t)})
}
// Three closing brackets leave the plates at their signal's launch time.
// Their spacing vanishes as all three hit the same limit, even though
// the other bracket remains across the glass at z = 522.
function strike(g,D,t,q){
 const [x,y]=q.p(0,0,port)
 const a=span(15.15,15.42,16.06,16.41,t)
 layer(g,a,()=>{
    D.text(g,'[',x-54,y+17,{size:52,color:P,align:'center'})
    for(let i=0;i<3;i++){
      const s=ease([14.57,14.79,15.01][i],[16.19,16.07,16.01][i],t)
      const wave=sin(s*PI),z=mix(levels[i],stop,s)
      const amp=wave*([ -196,211,0 ][i]+26*sin(3*PI*s+i*1.33+t*4.7))
      const [u,v]=q.p((.62*amp+54*wave)*sin(s*PI*.93)+(i===2?q.shift*(1-s):0),amp+sin(s*2*PI)*(.5*amp+33)*wave,z)
      const k=i===2?1:1-S(.88,1,s)
      D.text(g,']',u+49,v+17,{size:52,color:O,align:'center',alpha:k*S(0,.08,s)})
    }
    D.code(g,'me.z += dz;',x+145,y-240,{line:24,size:38,reveal:S(15.15,15.56,t)})
 })
}
function gap(g,D,t,q){
 const [x,y]=q.p(0,0,port)
 const recoil=16*sin(PI*clamp((t-16.03)/.62))**2
 const z=stop-recoil,[u,v]=q.p(0,0,z)
 const a=span(16.20,16.82,18.22,18.61,t)
 // Read depth off the two moving points. A transverse hairline on a
 // parallel baseline allows the narrow gap itself to remain empty.
 layer(g,a,()=>{
    const len=hypot(x-u,y-v),h=(v-y)/len,k=(x-u)/len
    const d=92+52*q.macro
    const left=[x+h*d,y+k*d],right=[u+h*d,v+k*d]
    const sl=.97*S(16.53,17.18,t)
    layer(g,sl,()=>{
       thread(g,left,right,P,2.3)
       thread(g,[x+h*(d-50),y+k*(d-50)],left,'#CCBFFF97',1.4)
       thread(g,[u+h*(d-50),v+k*(d-50)],right,'#FFA982AF',1.4)
       for(const [a,b] of [left,right])thread(g,[a-h*9,b-k*9],[a+h*9,b+k*9],W,2.4)
       D.code(g,'gap = '+Math.round(port-z),max(left[0],right[0])+29,right[1]+9,{size:43})
    })
    D.code(g,'you.z = '+port,x-43,y-78,{size:35,align:'right'})
    D.code(g,'me.z = '+Math.round(z),u-54,v+94,{size:35,align:'right'})
 })
}
module.exports=function depth(g,f,D){
 if(f<300)return

 if(f>=706)return
 const t=time(f),q=eye(t)
 if(t>=10.95&&t<15.39)panes(g,D,t,q)
 // A staggered ignition runs along the three active channels. Its centre
 // accent is the last beat before the red lights start their chase.
 if(f>=430&&f<463){
    const {glow}=require('../../src/light6.cjs')
    for(let j=0;j<3;j++){
       const peak=438+j*5
       const a=E(peak-8,peak,f)*(1-S(peak,peak+13,f))
       const [x,y]=q.p(j===2?q.shift:0,0,levels[j])
       layer(g,a,()=>{
          const r=10+41*S(peak-3,peak+13,f)
          glow(g,x,y,97,'#FF532D',.77)
          g.beginPath();g.arc(x,y,r,0,2*PI);g.strokeStyle='#FFBB8C';g.lineWidth=2.6;g.stroke()
       })
    }
 }
 if(t>=14.83&&t<16.41)strike(g,D,t,q)
 if(t>=16.20&&t<18.61)gap(g,D,t,q)
 
}
