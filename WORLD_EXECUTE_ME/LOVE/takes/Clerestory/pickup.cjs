'use strict'
// Four taps, one per colour family. Each tap supplies four adjacent lanes
// of the projector, indexed by the same shutter order as the glass.
const {S,E,gate,mix,clamp,fade,glow,line,path,dot,grad,star}=require('../Refract/paint.cjs')
const {sin,cos,PI,max,min,hypot,exp}=Math
const filters=[
 {j:9,time:210,color:'#ffcb63'},
 {j:7,time:243,color:'#51f6fb'},
 {j:5,time:277,color:'#ff62c3'},
 {j:2,time:310,color:'#b292ff'}
]
// Drop a single pane into the beam. Its setting stays behind in the wall.
function keyglass(g,P,p,f){
 const filter=filters.find(q=>q.j===p.j)
 if(!filter)return
 const {color,time}=filter,d=f-time,vis=gate(-21,-5,34,54,d)
 if(!vis)return
 const [x,y,k,depth]=P(-984,-226,p.z)
 if(depth<130||x<-310*k||x>1600+310*k)return
 const petal=(u,v)=>P(-984,-226+v,p.z+u)
 const shape=[petal(0,-114),petal(61,-15),petal(45,45),petal(0,111),petal(-45,45),petal(-61,-15),petal(0,-114)]
 const ignite=gate(-2,5,6,17,d)
 const drain=S(5,16,d)
 const back=drain>.5?'#bcb8e0':'#fff2c0'
 fade(g,vis,()=>{
   glow(g,x,y,225*k,269*k,'#110d2b',.88)
   glow(g,x,y,220*k,305*k,color,ignite*.97)
   path(g,shape,'#171432e3',11*k)
   path(g,shape,'#8885a55b')
   fade(g,.72*(1-drain),()=>{
      path(g,shape,grad(g,x,y-115*k,x,y+102*k,color+'6a',color,color+'6a'))
   })
   for(let i=0;i<6;i++){
      path(g,[shape[i],shape[i+1],petal(-16,-4)],i%2?'#fff4d433':'#310d4139')
      line(g,shape[i],petal(-16,-4),'#fff3df6f',1.46*k)
   }
   path(g,shape,'#d7d6ec8a',2*k)
   fade(g,ignite,()=>path(g,shape,back,4*k))
   glow(g,x,y,73*k,109*k,color,.77*ignite)
 })
}
function collect(g,f,view,route,projected){
 const P=view.P
 const [x,y]=projected(f)
 g.save()
 g.lineJoin='round';g.lineCap='round'
 for(let i=0;i<4;i++){
   const {j,time,color}=filters[i],dt=f-time
   if(dt<0)continue
   const approach=S(5,22,dt),land=E(19,28,dt)
   const [ax,ay,ak,ad]=P(-984,-226,820-840*j)
   const arcX=[74,-135,37,-38][i],arcY=[-132,-33,142,-137][i]
   function strand(t,c=0){
     const k=sin(t*PI)
     return [mix(ax,x,t)+arcX*k+c*4*k,mix(ay,y,t)+arcY*k+c*10*k]
   }
   // A quick probe travels out. The illuminated cut follows the same
   // path in reverse. The carrier alone has a white core and lens flare.
   if(dt<28&&ad>130){
     const probe=gate(0,3,6,14,dt)
     fade(g,probe,()=>{
       const leading=1-S(0,6,dt)
       const points=Array.from({length:24},(_,n)=>strand(1-(1-leading)*n/23))
       path(g,points,'#ff9d6148',10)
       path(g,points,'#ffe5bdda',2.8)
     })
     fade(g,gate(3,8,20,27,dt),()=>{
       const pt=strand(approach)
       const start=max(0,approach-.6*S(6,22,dt)),tail=strand(start)
       for(let l=-1;l<=1;l++){
         const pts=Array.from({length:32},(_,n)=>strand(mix(start,approach,n/31),l))
         path(g,pts,grad(g,...tail,...pt,color+'00',color+'66',color),l===0?10:2)
       }
       const w=1-S(11,22,dt)
       const r=16+22*w
       const [X,Y]=pt
       glow(g,X,Y,r*2.9,r*3.6,color,.98)
       const rhomb=[[X,Y-r],[X+r*.45,Y],[X,Y+r],[X-r*.45,Y],[X,Y-r]]
       path(g,rhomb,color)
       path(g,rhomb,'#fff9d7b2',2.4)
       path(g,[rhomb[0],rhomb[1],rhomb[2]],'#fffbf778')
     })
   }
   if(!land)continue
   // The red emitter pulls the captured colours into four separate traces.
   const exit=S(345,390,f)
   const width=(i-1.5)*23.4
   const active=land*(1-S(392,415,f))
   const points=[]
   for(let n=0;n<=57;n++){
      const a=n/57,t=min(f,390)-a*(28+exit*18)
      const [rx,ry,k,d]=projected(t)
      if(d<340)break
      const grow=1-(1-min(a*4,1))**2
      const offset=width*min(2,k)*grow
      const cx=rx+sin((f-202)*.037)*offset*.67
      const cy=ry+offset+.16*offset*sin(a*7+.09*f)
      points.push([cx,cy])
   }
   if(points.length>=2&&active>.006){
     const a=points[0],b=points.at(-1)
     fade(g,active,()=>{
       const q=grad(g,...a,...b,color+'39',color,color+'cb',color+'00')
       path(g,points,'#18113172',10)
       path(g,points,q,6)
       fade(g,.36,()=>path(g,points,q,11))
       const head=S(19,36,dt)*(1-S(371+i*3,394+i*3,f))
       const sample=t=>{
          const v=max(0,min(points.length-1,t)),l=Math.floor(v),r=min(points.length-1,l+1)
          return points[l].map((x,i)=>mix(x,points[r][i],v-l))
       }
       const h=head*14.5
       const [x0,y0]=sample(h)
       glow(g,x0,y0,51,31,color,.7)
       const [left,top]=sample(h-5), [right,bottom]=sample(h+5)
       g.translate(x0,y0);g.rotate(Math.atan2(bottom-top,right-left))
       path(g,[[-28,0],[0,-8],[24,0],[0,8],[-28,0]],color)
       path(g,[[-28,0],[0,-8],[24,0]],'#fff8e1b3')
     })
   }
 }
 g.restore()
}
module.exports={filters,collect,keyglass}
