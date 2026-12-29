// V10. The knot opens into three strings. The return reveals the fourth pane.
// LOVE / induction. The same six strands are followed continuously from
// the pendant through the long spiral and the six-lobed tightening knot.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {nova,clock}=require('../C1-silhouette/light.cjs')
const dragon=require('../../src/dragon.cjs')
const art=require('../../src/blossom7.cjs')
const {hero}=require('../../src/filament7.cjs')
const {PI,cos,sin,sqrt,pow,min,max,hypot,exp,floor}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const fract=x=>x-floor(x)
function S(a,b,f){const u=clamp((f-a)/(b-a));return u*u*(3-2*u)}
function E(a,b,f){const u=clamp((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
function kick(t,n,d=.55){return S(-.13,.025,t-n)*(1-S(0,d,t-n))}
function draw(g,p,c,w=0){
 if(p.length<2)return
 g.beginPath();g.moveTo(p[0][0],p[0][1])
 for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.closePath();g.fillStyle=c;g.fill()}
}
function fade(g,a,fn){
 if(a<.001)return
 const opacity=g.globalAlpha
 g.globalAlpha=opacity*min(1,a);fn();g.globalAlpha=opacity
}
function sample(n,fn){const p=[];for(let i=0;i<=n;i++)p.push(fn(i/n,i));return p}
function disk(g,x,y,r,c){
 if(r<=0)return
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()
}
const jewel=new Path2D('M0 -101 C117 -310 350 -152 225 38 C164 132 55 179 0 240 C-55 179 -164 132 -225 38 C-350 -152 -117 -310 0 -101 Z')
function pendant(g,colour=R){
 g.fillStyle=K;g.fillRect(919,523,4,21)
 g.save();g.translate(921,552);g.scale(1/9.1,1/9.1)
 g.lineWidth=30;g.strokeStyle=K;g.stroke(jewel);g.fillStyle=colour;g.fill(jewel)
 g.restore()
}
function sprite(color){
 const c=createCanvas(256,256),g=c.getContext('2d')
 const l=g.createRadialGradient(128,128,0,128,128,128)
 for(const [k,a] of [[0,'ff'],[.1,'cb'],[.23,'83'],[.48,'3a'],[.74,'10'],[1,'00']])l.addColorStop(k,color+a)
 g.fillStyle=l;g.fillRect(0,0,256,256)
 return c
}
const lilac=sprite(V),flame=sprite(R)
function glow(g,c,x,y,w,h,a){
 if(a<=0||w<=0||h<=0)return
 fade(g,a,()=>g.drawImage(c,x-w,y-h,2*w,2*h))
}
// Low-discrepancy seeds are material coordinates. No frame ever reseeds.
const randoms=sample(950,(_,i)=>[
 fract(.618033989*i+.2),fract(.754877666*i+.31),fract(.569840291*i+.17),
 fract(.438447187*i+.4),fract(.141421356*i+.7)])
// Match the final portrait of the preceding shot. The spark rises along
// the chain, while the camera dollies into the stationary hair ornament.
const run=require('./motion.cjs')
function lift(g,t){
 const f=t*360/13
 const beat=8+(128+t*360/13)/86
 const a=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const base=1.36,X=1148+(art.X-921)*base,Y=620+(art.Y-552)*base
 const pan=run(-21,-1,20,f),push=base*pow(hero/(base*art.radius),pan)
 const cx=mix(X,800,pan),cy=mix(Y,450,pan),vanish=run(-12,3,21,f)
 g.save();g.translate(cx,cy);g.scale(push,push);g.translate(-art.X,-art.Y)
 if(vanish<1){
   dragon(g,beat,[W,L,V,K],pendant)
   fade(g,vanish,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,4800,3500)})
 }
 fade(g,1-E(1.29,1.67,t),()=>art.pin(g))
 const progress=run(-21,-8,0,f)
 const loc=u=>{
    const v=mix(154,-43,u)
    return [920+(cos(a)-v*sin(a))*(1-S(.63,1,u)),398+sin(a)+v*cos(a)]
 }
 const [x,y]=loc(progress)
 const amount=S(-22,-11,f)*(1-S(0,12,f))
 if(amount>0){
   const comet=sample(30,u=>loc(max(0,progress-.32*u*(1-E(-1,10,f)))))
   fade(g,amount,()=>{
     draw(g,comet,R,3.9);draw(g,comet.slice(0,10),'#FFF4D9',1.8)
     nova(g,x,y,6.7+4.7*E(-6,0,f)*(1-E(0,9,f)),true)
   })
 }
 g.restore()
 return [cx,cy]
}
const machine=require('./skies.cjs')

// Cubic retiming in beats preserves both velocity and registration at the
// joins. The flight occupies four beats, followed by a held macro shot.
const cues=[[0,0,1],[10.95,10.95,1],[12.15,11.45,.47],[14.62,13.79,.82],[16,14.5,.45],[20,16.02,.59],[21.95,17.93,.8],[22.48,18.27,.86],[23.95,20.21,1.6],[25.04,22.65,1.75],[25.46,23.67,1.4]]
function story(b){
 const real=b*360/13
 b+=4*13/360*E(308,329,real)*(1-E(341,379,real))
 const i=cues.findIndex(row=>row[0]>b)
 const [t0,y0,d0]=cues[i-1],[t1,y1,d1]=cues[i]
 const d=t1-t0,u=(b-t0)/d
 return mix(y0,y1,u*u*(3-2*u))+d*u*(1-u)*((1-u)*d0-u*d1)
}
function sequence(g,f){
 clock(1772+f)
 const b=f*13/360
 g.save();g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(b<25.46){
   const t=b<0?b:story(b)
   const [x,y]=t<1.9?lift(g,t):[800,450]
   g.translate(x,y)
   fade(g,S(1.12,1.44,t),()=>machine(g,t))
 }
 g.restore()
}
module.exports=function entry(g,f){dragon.withPin(g,art.pin,()=>sequence(g,f))}
module.exports.story=story
