'use strict'
// Follow the hour scale up over the daylight side, then dive toward
// the near rim. Both the geography and the scale share the same crane.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {sin,cos,tan,abs,atan2,exp,min,max,sqrt,hypot,round,floor}=Math

const {voids,strings}=require('./seam.cjs')
const world=require('./world.cjs')
const wax='#fff8e8',ink='#281642',sky='#563779',wine='#9e4326',gold='#d68142'
function at(g,x,y,z,roll,fn){g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z);fn();g.restore()}
function cross(g,x,y,r,c,w=1.35){
  line(g,[x-r,y],[x+r,y],c,w);line(g,[x,y-r],[x,y+r],c,w)
  dot(g,x,y,r*.52,r*.52,c,w)
}
function spec(g,x,y,r){
  glow(g,x,y,4*r,4*r,'#ff742b',.7)
  glow(g,x,y,10*r,.21*r,'#ffd292',.94)
  glow(g,x,y,.32*r,3.8*r,'#fff6d7',.87)
  dot(g,x,y,r*.52,r*.52,'#fffce6')
}
// A projected horizon with a single moving observation meridian.
// Sort the perforated calendar by depth so it can pass behind the globe.
function ephemeris(g,f,q){
 const {x,y,r,near,lift,skim}=q
 const h=E(315,415,f),rise=E(222,305,f)
 const show=gate(194,270,448,518,f)
 const crane=-.15*near+.515*lift-.066*skim
 const pitch=.20+.26*rise-.20*h+.48*E(409,529,f)+crane
 const tilt=-.40+.53*h+.11*sin(.013*f)+.094*near+.053*lift
 const turn=.18+.0016*(f-337)+PI*E(342,397,f)
 const a0=1.78-.38*E(214,334,f)
 const pr=(a,k,z=0)=>{
   const t=a-turn
   const d=1/(1-.205*k*cos(t)*cos(pitch)-z*.018*sin(pitch))
   return [r*k*sin(t)*d,r*(k*cos(t)*sin(pitch)+z*cos(pitch))*d,d,cos(t)]
 }
 const loop=(a,b,k,z=0,n=48)=>seq(n,j=>pr(mix(a,b,j/(n-1)),k,z).slice(0,2))
 function ring(front){
   const m=(front?0:PI)+turn
   for(const [k,z,c] of [[a0-.29,.0,'#9d625c'],[a0+.15,.014,'#cb8153'],[a0+.31,.03,'#865699'],[a0+.5,0,'#9664776d']]){
     path(g,loop(m-PI*.5,m+PI*.5,k,z,99),c,1.55)
   }
   for(let j=-12;j<12;j++){
     const a=j*T/24,b=a-.119,d=a+.119
     const p=pr(a,a0)
     if((p[3]>0)!==front)continue
     const day=j>=-6&&j<=5,hot=exp(-20*(1-p[3]))
     const cell=z=>loop(b,d,a0-.11,z,8).concat(loop(d,b,a0+.11,z,8))
     const t=-.073*hot
     const shade=day?'#c16b37':'#6950a5',c=day?'#fff3d9':'#372058'
     path(g,loop(b,d,a0+.11,t,7).concat(loop(d,b,a0+.11,.03,7)),shade)
     path(g,cell(t),day?grad(g,p[0]-41,p[1],p[0]+41,p[1]+12,wax,'#ffcb87'):grad(g,p[0]-55,0,p[0]+66,0,'#6647a3','#1a1337'))
     path(g,cell(t),day?'#b37640':'#937ccc',1.28)
     const [xx,yy,z]=pr(a,a0,t),b1=pr(a+.003,a0,t),b2=pr(a,a0+.003,t)
     g.save()
     g.transform((b1[0]-xx)/(.003*a0*r),(b1[1]-yy)/(.003*a0*r),(b2[0]-xx)/(.003*r),(b2[1]-yy)/(.003*r),xx,yy)
     if(abs(p[3])>.24)text(g,String((j+30)%24).padStart(2,'0'),0,1,.112*r,day?ink:wax,'Georgia',600)
     g.restore()
     for(let j1=-2;j1<=2;j1++){
       const w=a+j1*.05
       line(g,pr(w,a0+.18).slice(0,2),pr(w,a0+(j1?.225:.278)).slice(0,2),front?'#d28451':'#9462798d',1.4)
     }
   }
 }
 at(g,x,y,1,tilt,()=>{
   fade(g,show,()=>ring(false))
   at(g,0,0,r/200,0,()=>world(g,f,crane))
   fade(g,show,()=>ring(true))
   fade(g,show,()=>{
     for(let j=0;j<3;j++)dot(g,0,0,r*(1.10+j*.034),r*(1.10+j*.034),j?'#ac685b8b':'#f4b54f',j?1:2.2,-2.67,-.48)
     for(let j=0;j<=48;j++){
       const a=-2.64+j*(2.14/48),m=r*1.17
       line(g,[m*cos(a),m*sin(a)],[(m+(j%6?7:16))*cos(a),(m+(j%6?7:16))*sin(a)],'#be7452',1.6)
     }
     // The star arriving from the arrow climbs off the sphere onto its
     // scale. Match its world-space bearing before the camera banks.
     const incoming=PI+.84*E(240,296,f)-T-tilt
     const a=mix(incoming,-.57,S(285,414,f)),m=r*(1+.17*E(274,305,f))
     fade(g,S(267,291,f),()=>{
       line(g,[r*cos(a),r*sin(a)],[m*cos(a),m*sin(a)],wax,2.4)
       spec(g,m*cos(a),m*sin(a),12)
     })
     const c=pr(turn,a0+.35)
     path(g,[[0,c[1]-10],[-12,c[1]+11],[12,c[1]+11]],'#dd572a')
     cross(g,0,-r*1.35,10,'#b65735')
   })
 })
 // The letters hang off the live terminator, rather than replacing it.
 fade(g,gate(270,320,403,431,f),()=>{
    const day=1-S(357,383,f),xx=235+27*sin(f*.025)+41*near-32*skim,yy=360+21*sin(.025*f)+38*near-55*lift-24*skim
    const target=[x-r*.92,y-r*.18]
    const seam=1880-2300*S(338,399,f)
    // Invert exactly at the moving day/night edge, even mid-letter.
    function inscription(paper){
    const clr=paper?wine:'#ede5ff'
    path(g,[[xx+60,yy+63],[xx+156,yy+63],target],paper?gold:L,1.7)
    dot(g,...target,5,5,clr)
    glow(g,xx,yy,235,178,paper?'#fff7e8':'#291947',.71)
    at(g,xx,yy,1,0,()=>{
      for(let j=0;j<2;j++){
        const a=(j?1-day:day)*PI
        if(cos(a)<.005)continue
        g.save();g.scale(1,cos(a));text(g,j?'AM':'PM',0,-13,117,clr,'Georgia',600);g.restore()
      }
      const phase=clamp((turn-.18)/PI)
      text(g,'hour = '+String(6+round(12*phase)).padStart(2,'0'),0,96,27,clr)
      for(let j=0;j<25;j++)line(g,[(j-12)*9,61],[(j-12)*9,61-(j%6?7:14)],clr,1.25)
    })
    }
    if(seam>=1600 || seam<=-290)inscription(seam>=1600)
    else for(const paper of [true,false]){
      const edge=paper?-1:1601
      g.save()
      g.beginPath()
      g.moveTo(edge,-1);g.lineTo(seam+290,-1)
      g.lineTo(seam,910);g.lineTo(edge,910)
      g.closePath();g.clip()
      inscription(paper)
      g.restore()
    }
 })
}

module.exports=ephemeris
