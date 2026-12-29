'use strict'
// Local profile pass for the foreground wipe. Retain the armillary from
// Counterpoint, but apply the same world-space bend on both sides of the hair.
const {PI,T,S,E,gate,mix,seq,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {lens,paper,portrait,crown,initial,orbit,hot}=require('../ParallaxHand/base.cjs')
const {glint}=require('../Genesis/atlas.cjs')
const {jewel}=require('../Counterpoint/seam.cjs')
const D=require('../Runtime/type.cjs')
const {sin,cos,floor}=Math
function offset(f){
  const lift=E(487,502,f)*(1-E(501,514,f))
  const sweep=E(491,504,f)*(1-E(505,527,f))
  return [20*sweep,151*lift]
}
function profile(g,f,hx,hy,k){
  const P=lens(f,hx,hy,k)
  paper(g,f,P)
  halo(g,f,P)
}
module.exports={offset,profile}
function cage(g,f,front){
  const pulse=hot(f,664,17)+hot(f,757,14)
  const grow=E(478,570,f)
  const pressure=E(610,777,f)
  for(let n=0;n<3;n++){
    const turn=[-.29,.88,-.97][n]+(f-499)*[.0011,.004,-.003][n]+pressure*[.11,.44,-.67][n]
    const width=[214,169,242][n]*(.64+.36*grow)+n*8*pulse
    const yaw=[.36,.73,.14][n]+.10*sin(f*.022+n)
    const P=(a,dr=0)=>{
      const r=width+dr
      const x=r*cos(a),y=r*sin(a)*yaw,z=r*sin(a)*Math.sqrt(1-yaw*yaw)
      const k=840/(840-z)
      return [k*(x*cos(turn)-y*sin(turn)),k*(y*cos(turn)+x*sin(turn))]
    }
    const start=front?0:PI,end=start+PI*grow
    if(end-start<.01)continue
    const c=n===0?grad(g,-110,-119,121,152,'#3d1f74','#a84c4a','#d45527'):'#854172b8'
    const stripe=d=>seq(60,j=>P(mix(start,end,j/59),d))
    if(!n){
      path(g,stripe(8).concat(stripe(-8).reverse()),grad(g,-166,0,175,0,'#5c287c66','#d5594366','#f7995478'))
      path(g,stripe(-3),'#fff9c5',2.48)
    }
    for(let d of n===0?[-8,0,8]:[0,5]){
      path(g,stripe(d),c,n===0&&d===0?2.56:1.37)
    }
    if(n!==0)continue
    for(let j=0;j<48;j++){
      const a=start+(j+.5)/48*PI
      if(a>end)break
      line(g,P(a,6),P(a,j%4===0?22:10),c,1.21)
      if(j%6===0){
        const [x,y]=P(a,32)
        text(g,String(j===42&&front?1:0),x,y,16,'#592d73')
      }
    }
    const hit=T*(f-510)/182+pressure*1.4
    const norm=hit-floor(hit/T)*T
    if((norm<PI)===front&&norm<end){
      const p=P(norm)
      fade(g,gate(525,539,623,643,f),()=>{
        dot(g,...p,6,6,'#fb6636')
        glint(g,...p,9,'#f8c784')
        star(g,...p,15+11*pulse,true)
      })
    }
  }
}
function halo(g,f,P){
  const {x,y,z,u,v,roll}=P
  orbit(g,x,y,z,roll,()=>{
    orbit(g,-34*P.arc,11*P.arc,1,0,()=>crown(g,f))
    if(f<857){
      const face=portrait()
      g.imageSmoothingQuality='high'
      // The cel remains intact. Never expose the rectangular hem at the
      // bottom: place it slightly below the camera's viewing frustum.
      g.drawImage(face,-1046,-436)
      const flash=hot(f,492,17)+hot(f,669,12)+hot(f,767,21)
      glow(g,0,0,184,163,'#fc502c',.36*flash)
      glow(g,0,0,75,4,'#ffffca',.86*flash)
      fade(g,1-S(423,493,f),()=>jewel(g,0,0,35.6))
    }
    const push=f<609?E(460,541,f):1-E(634,710,f)
    const tail=f<609?gate(455,478,517,540,f):gate(625,648,693,725,f)
    fade(g,tail,()=>{
      const [dx,dy]=offset(f)
      const ox=(dx*cos(roll)+dy*sin(roll))/z,oy=(dy*cos(roll)-dx*sin(roll))/z
      const p=t=>{
        const w=push>0?S(0,push,t):0
        return [u*t*t*(3-2*t)-ox*w,v*t*t+167*sin(PI*t)*(1-.72*t)-oy*w]
      }
      const a=f<609?1:-1
      for(let j=0;j<26;j++){
        const t=mix(push,Math.max(0,Math.min(1,push-.37*a)),j/26)
        const b=Math.max(0,Math.min(1,t-.37*a/26))
        line(g,p(t),p(b),grad(g,0,0,u,v,'#ff9962','#ffa559','#ad4247'),3*(1-j/26))
      }
      star(g,...p(push),18,true)
    })
    orbit(g,u,v,1,0,()=>{
      const t=gate(464,525,775,833,f)
      glow(g,0,0,263,202,'#fff8dc',.69*t)
      fade(g,t,()=>cage(g,f,false))
      if(f<710)initial(g,f,false)
      fade(g,t,()=>cage(g,f,true))
    })
  })
  // The two statements take turns on the same optical line, held just
  // between the orbit and the palm throughout the descending arc.
  // At f723 the leading star reaches the cap of I. Let its light lift
  // the ink during approach and clear the line before the stroke crosses.
  const declare=f<641,alpha=declare?gate(525,559,621,640,f):gate(642,662,719,723,f)
  fade(g,alpha,()=>{
    const px=P.a,py=P.b+193*z
    glow(g,px,py-15*z,215*z,63*z,'#fff3df',.97)
    glow(g,px,py-15*z,204*z,57*z,'#fff9ec',.93)
    D.code(g,declare?'const I = 1;':'I = 0;',px,py,{align:'center',light:true,size:Math.min(69,(declare?39:46)*z),reveal:declare?E(529,559,f):E(642,670,f),cursor:declare?false:1})
  })
}
