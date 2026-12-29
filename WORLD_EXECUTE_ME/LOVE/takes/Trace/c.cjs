'use strict'
// The same call leaves three traces at the same screen coordinates.
// Turning the camera exposes their local z values. At the boundary the
// last 48 units cannot be traversed, so the next call is inside a loop.
const {S,cue,mix,clamp}=require('../../src/space5.cjs')
const {crossing,velocity,peak}=require('../Coast/travel.cjs')
const {sin,cos,PI,min,max,hypot,atan2,exp}=Math
const E=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const ease=(a,b,x)=>cue(a,b,x,.38,.48)
const span=(a,b,c,d,x)=>S(a,b,x)*(1-S(c,d,x))
const W='#FFF6E9',P='#C9BCFF',O='#FF9972',K='#201438'
const levels=[-1940,-970,0],methods=['arc','swing','reflect']
const stop=474,port=522

// Local projection in C1-silhouette/skies.cjs. Preserve the actual time
// warp and rotation of the optical axis through the cut to the macro.
const cues=[[0,0,1],[10.95,10.95,1],[12.15,11.45,.47],[14.62,13.79,.82],[16,14.5,.45],[20,16.02,.59],[21.95,17.93,.8],[22.48,18.27,.86],[23.95,20.21,1.6],[25.04,22.65,1.75],[25.46,23.67,1.4]]
function time(f){
 const b=f*13/360,j=cues.findIndex(e=>e[0]>b)
 const [a,u,v]=cues[j-1],[c,y,z]=cues[j],r=(b-a)/(c-a)
 return mix(u,y,r*r*(3-2*r))+(c-a)*r*(1-r)*((1-r)*v-r*z)
}
function eye(t){
 const u=S(2.96,5.6,t),v=S(5.95,8.05,t),w=S(8.38,10.9,t)
 const turn=ease(11.45,13.79,t),edge=E(14.53,15.94,t)
 const push=ease(14.56,16.43,t),macro=E(16.41,17.93,t),pull=E(18.27,20.21,t)
 const az=-1.131*turn-(PI/2-1.131)*edge
 const roll=(-.078+.128*u-.128*v+.078*w)*E(1.42,3.07,t)+.112*turn-.22*edge+1.32*macro
 const zoom=(1.204-.119*u+.11*v-.113*w-.581*turn-.027*S(13.53,14.99,t)*(1-S(15.12,15.89,t))+1.12*push+3.68*macro)*(1-.904*pull)
 const aim=222*edge+276*push-393*pull
 const cx=800-319*E(1.42,3.07,t)-61*turn+380*push,cy=450-29*E(1.42,3.07,t)+36*turn-7*edge
 function p(x,y,z=0){
   const a=x*cos(az)+(z-aim)*sin(az),k=5920/max(360,5920/zoom+x*sin(az)-(z-aim)*cos(az))
   return [cx+(cos(roll)*a-sin(roll)*y)*k,cy+(sin(roll)*a+cos(roll)*y)*k,k]
 }
 return {p,roll,edge,turn,macro}
}
function thread(g,a,b,c,w=1.6){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function layer(g,a,fn){
 if(a<.002)return
 g.save();g.globalAlpha*=clamp(a);fn();g.restore()
}
// The closing bracket travels with the actual light. Its partner stays
// with the receiver. One pair is left around the superimposed cores.
function run(g,D,t,q,i,codeIn,finish){
 const light=i===1
 const [start,end]=[[3.05,5],[6.62,7.97],[8.97,11.02]][i]
 const z=clamp((t-start)/(end-start)),u=light?z+z*z*(1-z):ease(start,end,t)
 const [tx,ty]=q.p(0,0,port)
 const [x,y,s]=q.p(...[[-263,-269],[232,150],[76,322]][i])
 const size=(i===2?41:38)*s,who=methods[i],call='send(heart, '+who+');'
 const a=S(codeIn,codeIn+.32,t)*(1-S(finish-(i===2?.13:.27),finish,t))
 layer(g,a,()=>{
    g.translate(x,y);g.rotate(q.roll)
    const r=clamp((t-codeIn)/.58)
    if(i===2){
       // Knock a narrow path out of the specular streaks for the type.
       const w=D.width(call,size)
       const l=g.createRadialGradient(w*.25,-size*1.4,0,w*.25,-size*1.4,size*5)
       l.addColorStop(0,'#100E25BF');l.addColorStop(.55,'#100E25A0')
       l.addColorStop(.79,'#100E2560');l.addColorStop(1,'#100E2500')
       g.save();g.scale(1,.235);g.fillStyle=l
       g.fillRect(w*.25-size*5,-size*6.4,size*10,size*10);g.restore()
    }
    D.code(g,call,0,0,{line:20+i,size,light,reveal:r,cursor:r<1})
    const from=D.width('send(heart, ',size),to=from+D.width(who,size)
    const xt=mix(from,to,u),yy=size*.32
    layer(g,S(.77,1,r),()=>{
      thread(g,[from,yy],[to,yy],light?'#49307B95':'#EFE7FF88',2)
      thread(g,[from,yy],[xt,yy],light?'#BB3829':O,3.6)
      thread(g,[xt,yy-5],[xt,yy+5],light?K:W,3)
    })
 })
 if(t>finish||t<start)return
 const slide=S(-.63,2.24,t-start)
 const beat=.69*t+i,rot=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const dx=cos(rot)-1-154*sin(rot),dy=sin(rot)+154*cos(rot)-154
 const a0=i?.134-.008*sin(PI*slide):-.071+.093*slide
 const mag=i?1.29+.039*slide:1.298-.088*slide
 const x0=(i?833-67*slide:866-91*slide)+mag*(dx*cos(a0)-dy*sin(a0))
 const y0=(i?39+5*sin(.94*(t-start)):132+13*sin(PI*slide))+mag*(dx*sin(a0)+dy*cos(a0))
 const sea=105+12*sin(t*.54),k=u/.49,m=(u-.49)/.51
 const loc=i===0?[x0*(1-u),y0*(1-u)+141*sin(PI*u)+11*sin(2*PI*u)]:
   i===1?[675*(1-u),-14*(1-u)-216*sin(PI*u)**1.87*(1-.25*u)]:
   k<1?[mix(x0,321,k),mix(y0,sea,k)+25*sin(PI*k)]:[321*(1-m),sea*(1-m)-23*sin(PI*m)]
 const [bx,by]=q.p(...loc),alpha=S(.32,.53,u)*(1-S(finish-.27,finish,t))
 layer(g,alpha,()=>{
   const color=i===2?K:W
   D.text(g,'[',tx-61,ty+14,{size:45,color,align:'center',alpha:.85})
   D.text(g,']',bx+43+18*u,by+14,{size:45,color:i===1&&u<.67?K:color,align:'center',alpha:.9})
 })
}
function panes(g,D,t,q){
 const {turn,edge,p}=q
 const front=span(10.95,11.10,11.53,11.79,t)
 const [x,y]=p(0,0)
 if(front)D.code(g,'me.xy == you.xy',x,y-115,{size:36,align:'center',light:true,alpha:front})
 // Attach to the tilted top edge in world space, just behind the glass.
 const pivot=.89*turn+.24*edge,scale=1-.56*E(.16,1,turn)
 for(let i=0;i<3;i++){
    const alpha=span(12.77+.12*(2-i),13.62+.06*(2-i),14.62+.08*i,15.03+.09*i,t)
    if(!alpha)continue
    const point=u=>p(u*scale*cos(pivot),-493*scale,levels[i]-u*scale*sin(pivot))
    const a=point(-594),b=point(1230)
    const w=hypot(a[0]-b[0],a[1]-b[1])
    layer(g,alpha,()=>{
      g.translate(a[0],a[1]);g.rotate(atan2(b[1]-a[1],b[0]-a[0]))
      const size=min(35,w*.076)
      D.code(g,methods[i]+'.z = '+levels[i],size*2.1,-size*.65,{line:20+i,size})
      thread(g,[4,-3],[4,-size*1.5],O,2.6)
    })
 }
 const a=span(13.31,13.86,14.96,15.39,t)
 if(a)D.code(g,'me.z != you.z',x+18,y-245,{size:44,line:23,angle:q.roll,alpha:a,reveal:S(13.31,13.92,t)})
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
      const [u,v]=q.p((.62*amp+54*wave)*sin(s*PI*.93),amp+sin(s*2*PI)*(.5*amp+33)*wave,z)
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
    const sl=.75*S(16.65,17.52,t)
    layer(g,sl,()=>{
       thread(g,left,right,P,1.6)
       for(const [a,b] of [left,right])thread(g,[a-h*9,b-k*9],[a+h*9,b+k*9],W,2.4)
       D.code(g,'gap = '+Math.round(port-z),max(left[0],right[0])+29,right[1]+9,{size:43})
    })
    D.code(g,'you.z = '+port,x-43,y-78,{size:35,align:'right'})
    D.code(g,'me.z = '+Math.round(z),u-54,v+94,{size:35,align:'right'})
 })
}
function mirrors(g,D,f){
 const first=E(767.8,785,f),second=E(795,813,f),spread=E(821.5,839,f)
 const speed=clamp(velocity(f)/peak),travel=crossing(f)
 const x=95-164*second+869*spread,y=424+60*first+103*second-39*spread
 const roll=-.046*first-.043*second+.089*spread+.063*speed*speed
 g.save();g.translate(x,y);g.rotate(roll)
 const a=span(770,780,826,836,f)
 layer(g,a,()=>{
    const dx=91-39*first+188*second,dy=-289-99*first-57*second
    D.code(g,'while (gap > 0) {',dx,dy,{line:26,size:42,reveal:S(771,788,f),cursor:f<788})
    if(f>794)D.code(g,'  simulate(me, you);',dx,dy+58,{line:27,size:42,reveal:S(794,808,f),cursor:f<808})
    if(f>805)D.code(g,'}',dx,dy+116,{line:28,size:42,alpha:S(805,809,f)})
 })
 // A return address on the water recedes towards the same vanishing
 // point as the mirror edges. Its projection follows the travel integral.
 const phase=travel*.167
 layer(g,spread,()=>{
    for(let j=-5;j<=1;j++){
       const h=388*exp(-.79*(j+phase))
       const alpha=S(63,137,h)*(1-S(224,302,h))*(1-.45*speed)
       if(!alpha)continue
       const size=.163*h+17
       layer(g,alpha,()=>{
          g.save();g.scale(1,.88)
          D.code(g,'simulate(me, you);',0,h/.88,{size,align:'center'})
          D.text(g,'{',-6.17*size,h/.88,{size:size*1.27,align:'center',color:P})
          D.text(g,'}',6.17*size,h/.88,{size:size*1.27,align:'center',color:O})
          g.restore()
       })
    }
 })
 g.restore()
}
module.exports=function traceC(g,f,D){
 if(f<66)return
 if(f>=765)return mirrors(g,D,f)
 if(f>=706)return
 const t=time(f),q=eye(t)
 if(t>=2.42&&t<5.40)run(g,D,t,q,0,2.42,5.4)
 if(t>=5.82&&t<8.41)run(g,D,t,q,1,5.82,8.41)
 if(t>=8.82&&t<11.41)run(g,D,t,q,2,8.82,11.41)
 if(t>=10.95&&t<15.39)panes(g,D,t,q)
 if(t>=14.83&&t<16.41)strike(g,D,t,q)
 if(t>=16.20&&t<18.61)gap(g,D,t,q)
 if(t>=19.74&&t<22.84)D.code(g,'return heart;',112+46*E(19.74,21.24,t),246+70*E(19.74,21.24,t),{size:38,line:25,alpha:span(19.74,20.43,21.95,22.84,t),reveal:S(19.74,20.91,t)})
}
