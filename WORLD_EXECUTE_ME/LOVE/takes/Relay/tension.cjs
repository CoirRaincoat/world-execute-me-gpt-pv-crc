'use strict'
// Two punched tapes pivot upright to become the bridges of an instrument.
// The moment of control is defined by which object moves first.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const D=require('../Runtime/type.cjs')
const {sin,cos,abs,exp,max,min,atan2,hypot}=Math
const hot='#ff6d3b',ice='#aa96ff'
function v(f){
  const flip=E(554,609,f)
  const open=gate(447,513,645,717,f)
  const tension=E(508,561,f)
  const tilt=-.15+.30*flip
  const depth=.32*sin(flip*PI)
  const squeeze=gate(509,563,584,606,f)
  const rise=E(579,606,f)
  const span=538-55*squeeze+67*gate(573,586,589,618,f)
  return {open,tilt,depth,squeeze,span,flip,tension,rise}
}
function bridge(f,d,u,b){
  const {tilt,depth,span,flip}=v(f)
  const y=u*630
  const x=d*(span+u*u*112+b*(.85+.19*d*cos(flip*PI)))-56*sin(2*u)
  const z=-d*depth*680+u*88+cos(3*u)*21
  const p=1520/(1520-z)
  return [800+p*(x*cos(tilt)-y*sin(tilt)),420+p*(y*cos(tilt)+x*sin(tilt)),p]
}
function geometry(f){
  const {squeeze,flip,tension,rise}=v(f)
  const ends=[bridge(f,-1,0,0),bridge(f,1,0,0)]
  const cx=760+108*E(498,561,f)-145*sin(flip*PI)+62*E(602,658,f)
  const cy=420+.17*(cx-800)*(2*flip-1)
  const wobble=58*gate(604,620,628,665,f)*sin((f-608)*.171)
  const cord=cy+268*tension-51*E(576,588,f)-392*E(584,605,f)+175*E(605,639,f)+wobble
  // The contact retains momentum after the lanyard reverses.
  const pulse=cy+268*tension-51*E(579,591,f)-392*E(587,608,f)-48*E(597,611,f)+223*E(612,642,f)+.78*wobble
  const x=mix(315,cx,E(451,515,f))
  const y=mix(152,pulse,E(477,510,f))-52*sin(E(454,508,f)*PI)
  const d=E(625,707,f)
  const red=[x,y]
  return {ends,cx,cy,cord,red,squeeze,flip,d}
}
function pick(g,d,x,y,p,hit){
 const shade=d<0?A:L
 g.save();g.translate(x,y);g.scale(p,p);g.rotate(d*.14)
 glow(g,0,0,116,139,d<0?hot:ice,.26+.37*hit)
 const poly=[[-23,-56],[27,-56],[39,-46],[39,44],[25,56],[-25,56],[-39,44],[-39,-44],[-23,-56]]
 path(g,poly,'#211238');path(g,poly,shade,2.8)
 for(const b of [-1,1]){
   line(g,[-21,45*b],[21,45*b],shade,1.5)
   dot(g,0,b*30,6,4,shade)
 }
 dot(g,0,0,24+6*hit,24+6*hit,shade,1.4)
 dot(g,0,0,14,14,'#090718')
 if(hit>.01)dot(g,0,0,12*hit,12*hit,'#fffbd9')
 g.restore()
}
function stroke(g,f,pin,anchor){
 const {ends,cx,cy,cord,red,squeeze,flip,d}=geometry(f)
 ends[0]=anchor(-1);ends[1]=anchor(1)
 const live=gate(477,501,644,693,f)
 const drive=gate(506,550,559,583,f)
 const recoil=gate(565,588,609,647,f)
 const snap=gate(574,586,591,613,f)

 const send=E(535,571,f),back=E(568,592,f)
 const exitHot=pin(-1),exitIce=pin(1)
 const x=mix(red[0],exitHot[0],d),y=mix(red[1],exitHot[1],d)+63*sin(d*PI)

 // A chord remains at rest until struck. Its return wave travels in from
 // both ends, overtakes the star and pushes it past the neutral position.
 function chord(j,t){
   const a=t<.5?0:1,u=t<.5?2*t:2*(1-t),side=ends[a]
   const w=1-abs(1-u)**1.14,split=sin(PI*t)
   const u0=mix(side[0],cx,w),v0=mix(side[1],cord,w)
   const band=sin(PI*u)*sin(PI*2*u+f*.071+j*.4)*(18-15*squeeze)
   const press=1-abs(j)/5
   const wave=sin(u*PI)*sin(PI*3*u-.17*f)*recoil*34
   const xx=u0+band*.5+flip*16*sin(PI*u)
   const yy=v0+band+j*(6+7*(1-squeeze)+5*recoil)*split+wave*press
   return [xx,yy]
 }

 fade(g,live,()=>{
   for(let i=0;i<2;i++){
     const [ax,ay,p]=ends[i]
     pick(g,i?1:-1,ax,ay,p,gate(555,570,581,596,f))
   }
   // Zero-load position, etched in the same frame as both anchor holes.
   g.save();g.setLineDash([4,13]);path(g,ends.map(o=>o.slice(0,2)),'#ffedc77d',1.35);g.restore()
   for(let j=-3;j<=3;j++){
     const pts=seq(97,k=>chord(j,k/96))
     path(g,pts,j?'#9177ff3d':'#a996ff42',j?4.6:19)
     const linecolor=grad(g,...pts[0],...pts[96],'#9984fe','#ecdfff',drive>.33?'#ffe8b1':'#e6e6ff','#9984fe')
     fade(g,j?.61:.98,()=>path(g,pts,linecolor,j?1.5:3.6))
     if(j%3===0)for(let k=3;k<95;k+=3){
        const [xx,yy]=pts[k]
        if(abs(k-48)<4)continue
        const [a,b]=pts[k+1]
        g.save();g.translate(xx,yy);g.rotate(atan2(b-yy,a-xx))
        text(g,(k/3+j+8)%2?'1':'0',0,j>=0?12:-11,15,'#d4cdffad')
        g.restore()
     }
   }
   // A broad copper ferrule is driven down with the moving point.
   // The blue retaining loop closes under it; tension then leads motion.
   const grip=gate(505,526,603,629,f)
   fade(g,grip,()=>{
     const slack=max(0,y-cord)
     for(const b of [-1,1]){
       const start=chord(-2,.5+.121*b),end=chord(2,.5+.121*b)
       const rail=seq(34,i=>{
         const t=i/33
         return [mix(start[0],x+31*b,t),mix(start[1],y-13,t)-sin(PI*t)*19]
       })
       const brace=seq(34,i=>{
         const t=i/33
         return [mix(end[0],x+27*b,t),mix(end[1],y+31,t)+sin(PI*t)*15]
       })
       path(g,rail,'#ffc07b',3.1)
       path(g,brace,'#c4bbff',3.6)
       dot(g,...start,4,4,W)
       dot(g,...end,4,4,'#d5cfff')
     }
     dot(g,x,y,44,44,'#ffcc85',4,PI*1.06,PI*1.94)
     dot(g,x,y,43,43,'#b4aaff',5.5,PI*.08,PI*.92)
     if(slack>1){
       glow(g,x,cord,79,21,'#bdafff',.61)
       glow(g,x,y+34,87,23,'#847dfd',.96)
     }
   })
   // A warm deflection runs outwards. The returning blue fronts launch
   // the striker. Blank space either side of the string shows the travel.
   for(const dir of [-1,1]){
     for(const [t,a,c] of [[send,gate(531,543,567,576,f),'#ff9d55'],[1-back,gate(565,573,593,600,f),'#8e81ff']]){
       if(a<.005)continue
       const p=chord(0,.5+dir*t*.5)
       const q=chord(0,.5+dir*clamp(t+(c==='#8e81ff'?.14:-.14))*.5)
       glow(g,...p,91,68,c,a*.94)
       line(g,p,q,grad(g,...p,...q,'#fffddf',c+'00'),6*a)
       dot(g,...p,7*a,7*a,'#fffdf0')
     }
   }
   if(snap>.01){
     glow(g,cx,cord,164,91,'#8d8bff',snap)
     glow(g,cx,cord,305,8,'#b9baff',snap)
   }
 })
 const lead=gate(449,477,688,707,f)
 fade(g,lead,()=>{
    const tail=seq(22,i=>{
       const h=geometry(f-i*.54).red
       return [mix(h[0],x,d),mix(h[1],y,d)]
    })
    for(let k=1;k<tail.length;k++){
       line(g,tail[k],tail[k-1],grad(g,...tail[0],...tail.at(-1),'#fff8db','#ff592c00'),8*(1-k/tail.length))
    }
    glow(g,x,y,155,155,'#ff4020',.38)
    star(g,x,y,33+8*drive+9*snap,true)
    // The small syntax tag is attached to the same character at both beats.
    const tagX=x+102,tagY=y+95-167*E(582,595,f)
    fade(g,gate(501,521,628,656,f),()=>{
      const role=f<583?'S':'M',on=1-gate(576,583,595,605,f)
      glow(g,tagX+117,tagY-8,247,76,'#180f2e',1)
      path(g,[[x+32,y-15],[x+83,tagY-18],[tagX-9,tagY-18]],'#ffd09ece',1.6)
      D.code(g,"me.role = '"+role+"';",tagX,tagY,{size:31,alpha:on})
    })
 })
 const second=E(595,667,f)
 const b=chord(0,1-.475*E(560,606,f))
 const blue=[mix(b[0],exitIce[0],second),mix(b[1],exitIce[1],second)-61*sin(second*PI)]
 fade(g,gate(570,584,692,705,f),()=>star(g,...blue,22,false))
}
module.exports={bridge,stroke}
