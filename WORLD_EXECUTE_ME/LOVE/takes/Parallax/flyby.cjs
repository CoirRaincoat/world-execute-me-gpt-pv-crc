'use strict'
// Three samples from the training run cross near the lens. The centre of
// each arc has a fixed azimuth, so the camera passes its edge obliquely.
const {corpus}=require('../Learn/trace.json')
const {painter,S,E,W,L,H}=require('./draw.cjs')
const {family,width}=require('../Rush/type.cjs')
const follow=require('./follow.cjs')
const {sin,cos,abs,hypot}=Math

const passes=[
 {row:1, from:915,mid:932,to:951,front:.60,r:.34,em:100,tilt:-.008,bend:.39,
  speed:.011,accel:.000133,base:91,rise:-2,opacity:.90,soft:0},
 {row:14,from:946,mid:965,to:978,front:.72,r:.32,em:155,tilt:.83,bend:-.27,
  speed:-.051,accel:-.000029,base:1290,rise:1.4,opacity:.63,soft:1.14},
 {row:5, from:974,mid:992,to:1008,front:.61,r:.30,em:122,tilt:.50,bend:-.23,
  speed:.014,accel:.000049,base:-155,rise:-9,opacity:.54,soft:.93}
].map(pass=>{
 const {yaw,D,focus:[,,k]}=follow(pass.mid)
 const [a,b,c,d]=corpus[pass.row].split(' ')
 const text=a+'.'+b+'.'+c+'('+d+');'
 const em=pass.em*(1-pass.front)/k
 const r=pass.r*D,offset=D*pass.front-r
 return {...pass,text,em,r,offset,axis:yaw,step:width('M',em)*1.09/r,
         verb:a.length+b.length+2,arg:text.indexOf('(')+1}
})

module.exports=function flyby(g,f,camera){
 if(f<=918||f>=1008)return
 const {project,y,focus:[,cy,k],pitch,roll,D,yaw}=camera
 const {shape,grad,glow,alpha}=painter(g)
 for(const q of passes){
   if(f<=q.from||f>=q.to)continue
   const {r,em,text,axis,offset,step,tilt,bend}=q
   const t=f-q.mid
   const power=q.opacity*S(q.from,q.from+6,f)*(1-S(q.to-7,q.to,f))
   const center=-t*(q.speed+q.accel*t*t)
   const phase=i=>center+(i-(text.length-1)*.5)*step
   // Pin the crest of each tilted ring to its margin as the lens pulls
   // back. Its shoulders and the changing apparent size are perspective.
   const shift=axis-yaw
   const a0=-Math.asin(offset*sin(shift)/r)-shift
   const height=a=>r*(tilt*sin(a)+bend*(1-cos(a)))
   const dy=q.base+q.rise*t-cy,z=offset*cos(shift)+r*cos(shift+a0)
   const lens=k*D*cos(roll)
   const h=(dy*(D-z*cos(pitch))+lens*z*sin(pitch))/(lens*cos(pitch)+dy*sin(pitch))-height(a0)
   function at(a,v=0){
     const b=axis+a
     return project(offset*sin(axis)+r*sin(b),y+h+height(a)+v,
                    offset*cos(axis)+r*cos(b))
   }
   alpha(power,()=>{
     // A few sharp filaments lag the moving letter strokes.
     for(const [i,height,span,color] of [[q.arg+1,-.56,2.4,H],[q.verb,.53,3.2,L],[1,.42,1.6,L]]){
       const a=phase(i)
       if(abs(a)>.8)continue
       const trail=Array.from({length:9},(_,j)=>at(a+Math.sign(q.speed)*step*span*j/8,em*height))
       const p=trail[0],b=trail[8]
       const stroke=grad(p[0],p[1],b[0],b[1],color,color+'00')
       shape(trail,stroke,3.2,.75*(1-S(.48,.8,abs(a))))
     }
     g.textAlign='center';g.textBaseline='middle'
     g.font='600 100px "'+family+'"'
     for(let i=0;i<text.length;i++){
       const a=phase(i),p=at(a),[x,b,m]=p
       if(x < -150||x > 1750||b < -160||b > 1060)continue
       const u=at(a+1/r),v=at(a,1)
       const dx=u[0]-x,dy=u[1]-b,vx=v[0]-x,vy=v[1]-b
       const facing=(dx*vy-dy*vx)/(m*m)
       const show=S(.08,.55,facing)*(1-S(.62,1.07,abs(a)))
       if(show<.005)continue
       const hot=i>=q.arg&&i<q.arg+3
       const ink=hot?'#FF976A':i>=q.verb&&i<q.arg-1?W:i<q.verb?'#DACFFF':L
       if(q.row===1)glow(p,em*m*.86,'#130C26',.6*show)
       if(i===q.arg+1)glow(p,em*m*1.47,'#FF734B',.28*show)
       const softness=q.soft+3.8*E(.3,.95,abs(a))+2.3*S(6,16,abs(t))
       const skew=tilt*cos(a)+bend*sin(a),scale=em/100
       g.save();g.globalAlpha*=show
       g.transform(dx*scale,dy*scale,(vx-skew*(dx-skew*vx))*scale/hypot(1,skew),
                   (vy-skew*(dy-skew*vy))*scale/hypot(1,skew),x,b)
       if(softness>.24)g.filter='blur('+softness+'px)'
       g.fillStyle=hot?'#9F3D43':'#4A338A';g.fillText(text[i],-.7,2.7)
       g.fillStyle=ink;g.fillText(text[i],0,0)
       g.restore()
     }
   })
 }
}
