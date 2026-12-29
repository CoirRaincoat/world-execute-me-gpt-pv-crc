'use strict'
// Twelve other training samples have the same last token. The two subject
// families open from a common word and form the blades of a single iris.
const {painter,rig,seq,between,E,S,mix,clamp,W,L,H,T}=require('./draw.cjs')
const {corpus}=require('../Learn/trace.json')
const sheen=require('./sheen.cjs')
const {cos,sin,PI,abs,exp,hypot,min,max,atan2,floor}=Math
const lines=corpus.slice(1).filter(s=>s.endsWith(' you'))
if(lines.length!==12) throw Error('Incorrect training slice')
const parts=lines.map((line,index)=>{
 const hot=line.startsWith('I '),j=index%6
 const side=hot?-1:1
 const theta=(j-2.5)*PI/6
 const a=hot?PI-theta:theta
 const group=abs(j-2.5)-.5
 const lag=group*2.35+(j<3?0:1.4)+(hot?.4:0)
 const hit=920.5+lag*1.36
 return {line,hot,j,index,side,a,lag,hit}
})
// Pigment, light passing through a fold, the reflected sky and a hot glint.
const palette=[
 ['#362065','#7444C9','#AD8CFF','#FFE8FF'],
 ['#261A53','#4B46AF','#94ABFF','#ECFAFF'],
 ['#422358','#A3437C','#FF9E8A','#FFF1CE'],
 ['#2E1F64','#6646C7','#B39CFF','#FBF3FF'],
 ['#222257','#4540AE','#8D8FFF','#DCEBFF'],
 ['#362164','#633CBB','#B393FF','#FFE7FF']
]
const bell=(x,w)=>exp(-((x/w)**2))
const face='Bodoni MT'
module.exports=function iris(g,t,cam,rMoon,weight,dots){
 const {cx,cy,pan,bank,pitch,z,d,frame:f}=cam
 const {alpha,shape,ball,grad,glow,mark,star}=painter(g)
 const project=rig(cx,cy,z,pan,pitch,bank,d)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f),spot=(x,r)=>bell(f-x,r)
 const release=s(994,1055),breathe=s(924,1004)
 const open=e(902,921)
 const spin=-.6*(1-open)+.086*(breathe-.46)+1.27*release
 const R=1290,A=727
 const disk=(a,r,h=0)=>project(R*r*cos(a),A*r*sin(a),h)
 const rim=(r,h=0,a=0,b=T,n=144)=>seq(n,u=>disk(mix(a,b,u),r,h))
 const lumin=spot(910,6)+.67*spot(931,6)+.37*spot(960,6)+.44*spot(990,6)+.48*spot(1017,7)
 const envelope=e(903,906)*(1-e(1041,1071))
 if(envelope<.001)return
 sheen.wave(g,f,cx,cy,disk)
 const hub=[cx,cy]
 // A second, more distant plane of the lens stops the eye at the radius
 // reached by each sentence. The front and back planes separate in parallax.
 const etch=e(914,931)*(1-e(1001,1036))
 alpha(etch,()=>{
   const out=1.041+.026*spot(924,6)
   const h=-123
   shape(rim(out,h),'#372666',0,.15)
   for(const [r,c,width,l] of [[out,L,1.4,.46],[out+.022,L,1,.52],[out+.055,W,1,.32],[.964,L,1,.41]]){
     shape(rim(r,h),c,width,l)
   }
   for(let j=0;j<12;j++){
     const a=spin+(j+.5)*T/12
     const angle=a-.257
     for(let b=0;b<14;b++){
       const x=angle+T/168*b
       const large=!(b%7)
       shape([disk(x,out+.024,h),disk(x,out+(large?.081:.047),h)],large?W:L,large?1.75:1,large?.7:.44)
     }
     shape(rim(out+.006,h,angle+.018,angle+.47,18),j%2?L:H,2,.37+.55*bell(f-942-j*2,7))
   }
 })
 const surfaces=[]
 for(const spec of parts){
   const {j,index,side,a,lag,hot,hit}=spec
   const launch=f-903-.88*lag
   const ext=E(-3,17,launch)
   const tension=bell(launch-17,3.35)
   const lift=sin(PI*ext)
   const visibility=S(-3,2,launch)
   if(visibility<.001)continue
   const curl=E(993+lag*.78,1050+lag*.68,f)
   const seal=E(1014+lag,1063+lag*.72,f)
   const material=palette[hot?j:5-j]
   const leading=.03+.25*ext
   const samples=Array.from({length:8},(_,k)=>weight((index+2)%8,k))
   // Each blade unfurls along a curved radial axis, with a slight spring
   // at the tip. The older centre precedes the trailing outer point.
   function at(u,v=0){
     const m=min(6,floor(u*7))
     const value=mix(samples[m],samples[m+1],S(m,m+1,u*7))
     const lagged=.18*S(-3,7,launch)+.82*E(-3+3*u,14+3*u,launch)
     const growth=.027+.973*lagged+.015*tension*u
     const width=powSin(u)*(.159+.07*(1-(1-u)**3))*(.45+.55*lagged)
     const bend=.27*(1-u)**2-.089*sin(PI*u)-.018+.48*(1-lagged)*u
     const facet=sin(PI*u)*v
     const radius=mix(leading,growth,u)+(.017*facet+.012*sin(PI*u)*value)*ext
     const angle=a+spin+bend+v*width+curl*(.48+.93*u)+.014*sin(PI*u)*sin(f*.07+j)
     const crease=sin(PI*u)*(1-abs(v))
     const Z=radius*(139*crease+48*value*crease+(104+55*v)*cos(a*3+.15)
               +55*facet-252*lift*cos(PI*v/2)+68*tension*u+78*release*sin(2*a))
     const rad=mix(radius,radius*(.945-.066*cos(a*4)),curl)
     const polar=angle+seal*(u*1.98+.095*v)
     const locked=(rMoon+39+10.1*index+u*19+10*v)
     const w=mix(R*rad,locked,seal),h=mix(A*rad,locked,seal)
     return project(w*cos(polar),h*sin(polar),Z*(1-seal))
   }
   function powSin(u){return max(0,sin(PI*(.953*u+.047*u*u)))**.64}
   const mid=seq(32,u=>at(u)), back=seq(32,u=>at(u,-1)),front=seq(32,u=>at(u,1))
   surfaces.push({...spec,at,mid,front,back,material,depth:mid[16][3],seal,ext,visibility,curl})
 }
 surfaces.sort((x,y)=>x.depth-y.depth)
 for(const q of surfaces){
   const {back,front,mid,at,visibility,seal,hot,material,hit,j,ext,curl,index}=q
   const [dark,base,tint,lit]=material,tip=mid[32],root=mid[0]
   const silhouette=back.concat(front.slice().reverse())
   const tinting=grad(root[0],root[1],tip[0],tip[1],dark,base,dark,base,tint)
   const highlight=bell(f-hit,4)
   const edge=1-seal
   alpha(visibility*envelope,()=>{
      const shine=.5+.5*cos(index*2.2+.56*breathe+curl*3.6)
      shape(silhouette,'#130F29',0,.93*edge)
      shape(silhouette,tinting,0,(.52+.25*shine)*edge)
      shape(back.concat(mid.slice().reverse()),tint,0,(.08+.18*shine+.36*highlight)*edge)
      shape(front.concat(mid.slice().reverse()),'#26174A',0,.53*edge)
      for(let k=0;k<8;k++){
        const i=k*4,row=k%2?front:back,opp=k%2?back:front
        const w=abs(weight(index%8,k))
        const sweep=bell(f-hit+12-1.64*k,2.5)+.42*bell(f-943-2.22*k-j*2.1,4)
        shape([row[i],row[i+4],mid[i+4]],lit,0,(.024+.12*w+.43*sweep)*edge)
        shape([opp[i],mid[i],mid[i+4]],tint,0,(.042+.12*w+.24*sweep)*edge)
        shape([row[i],mid[i+4]],lit,.83,(.21+.52*sweep)*edge)
        const p=at((k+.35)/8,-.84)
        const b=at((k+.35)/8,-.84+.14*w)
        shape([p,b],lit,1.25,.8*edge)
      }
      shape(back,tint,6,(.21+.22*highlight)*edge)
      shape(back,lit,1.65,.95*edge)
      shape(seq(32,u=>at(u,-.934)),tint,1.26,.64*edge)
      shape(front,tint,1.85,.87*edge)
      shape(seq(25,u=>at(u,.885)),lit,1,.5*edge)
      shape(mid,base,12,.24*edge)
      shape(mid,lit,1.53,.49*edge+.25)
      const u=s(hit-14,hit)
      const flare=sin(PI*u)
      if(flare>.01){
        const start=max(0,u-.37),track=seq(21,v=>at(mix(start,u,v),-.89))
        shape(track,lit,3.2,flare)
        glow(track[21],72,tint,.91*flare)
      }
      glow(tip,46+34*highlight,tint,(.4+.43*highlight)*edge)
      ball(tip,2.8,lit,.93*edge)
   })
 }
 // Write from each root towards the empty end of its training example.
 for(const q of surfaces){
   const {at,mid,line,hot,j,hit,index,lag}=q
   const tip=mid[32],keyColor=hot?'#FFAD86':'#B7CBFF'
   sheen.edge(g,f,index,tip,atan2(tip[1]-cy,tip[0]-cx),hit,hot)
   const write=e(hit-12,hit-2)*(1-e(993+lag,1011+lag))
   if(write<.001)continue
   alpha(write,()=>{
     const l=at(.171),r=at(.886),m=at(.54)
     const dist=hypot(r[0]-l[0],r[1]-l[1])
     const tangent=(a,b)=>atan2((b[1]-a[1])*(hot?-1:1),(b[0]-a[0])*(hot?-1:1))
     const rotation=tangent(l,r)
     const prefix=line.slice(0,-3),done=s(hit-1.6,hit+4.2)
     g.save();g.translate(m[0],m[1]);g.rotate(rotation)
     g.font='italic bold 100px "'+face+'"'
     const w1=g.measureText(prefix.trim()).width/100+.275,w2=g.measureText('you').width/100*1.09
     const em=min(m[2]*70,dist*.83/(w1+w2))
     const width=em*(w1+w2),start=-width/2,stop=start+em*w1
     g.save();g.scale(1,.295)
     glow([0,0],width*.87,'#0C0926',.92)
     glow([0,0],width*.68,'#110B2B',.9)
     g.restore()
     g.restore()
     // Typeset along projected arc length, leaving the vanishing point of
     // each panel clear. No upside-down type on the far half of the lens.
     const pts=seq(36,u=>at(mix(.17,.89,hot?1-u:u),0))
     const accum=[0]
     for(let m=1;m<pts.length;m++)accum.push(accum[m-1]+hypot(pts[m][0]-pts[m-1][0],pts[m][1]-pts[m-1][1]))
     function anchor(px){
       const pos=clamp(.5+px/accum.at(-1))*accum.at(-1)
       const i=max(0,min(35,accum.findIndex(n=>n>=pos)-1))
       return between(pts[i],pts[i+1],(pos-accum[i])/max(.001,accum[i+1]-accum[i]))
     }
     const names=prefix.trim().split(' ')
     const put=(str,x,w,color,op,size,answer)=>{
       const p=anchor(x+w*.5),l=anchor(x-2),r=anchor(x+w+2)
       const rot=atan2(r[1]-l[1],r[0]-l[0])
       g.save();g.translate(p[0],p[1]);g.rotate(rot)
       if(answer){
          shape([[-w/2,em*.35],[w/2,em*.35]],keyColor,1.8,1-done)
          glow([0,0],em*1.94,hot?'#FF714A':'#7660FA',.81*bell(f-hit-2,3.8))
       }
       g.shadowColor='rgba(15,8,32,'+(op*write)+')';g.shadowBlur=5
       mark(str,[0,0],size,color,op,0,face,'italic bold')
       g.restore()
     }
     g.font='italic bold 100px "'+face+'"'
     let x=start
     for(const str of names){
       const gap=g.measureText(str).width*.01*em
       put(str,x,gap,'#FFFAFE',.95,em,false)
       x+=gap+.25*em
     }
     put('you',stop,w2*em,keyColor,done,em*1.09,true)
   })
 }
 const center=s(907,922)*(1-s(999,1036)),focus=s(911,925)*(1-s(995,1014))
 const centerScale=.032+.235*center
 alpha(envelope,()=>{
   glow(hub,356,'#6A4EC2',.27+.2*lumin)
   const inner=rim(centerScale)
   shape(inner,grad(cx,cy-131,cx,cy+143,'#2F205B','#0F0D21','#312555'),0,.98*center)
   shape(inner,L,2.36,.92*center)
   shape(rim(centerScale*.92),W,1,.46*center)
   for(let i=0;i<12;i++){
     const a=(i+.5)*T/12+spin
     const h=disk(a,centerScale)
     shape(rim(centerScale+.018,0,a+.045,a+.49,12),i%3?L:H,2.5,.78*center)
     ball(h,3.2,W,center)
   }
   g.save();g.translate(cx,cy);g.rotate(bank*.75)
   const type=118*z
   mark('I still miss',[0,-.52*type],type*.77,W,focus,0,face,'bold')
   g.shadowColor='rgba(246,123,74,'+focus+')';g.shadowBlur=14
   mark('you',[0,.37*type],type*1.31,'#FFD2AD',focus,0,face,'italic bold')
   g.restore()
 })
 // The two traces carry the activation outwards. As the iris closes, they
 // wind back to the same two actual positions on the lunar probability ring.
 for(let i=0;i<2;i++){
   const tab=surfaces.find(q=>q.index===(i?8:2))
   if(!tab)continue
   const v=s(904+i,921+i*2)
   const p=tab.at(.992*v)
   const ignition=between(hub,p,s(904,915))
   const moon=[cx+z*(dots[i][0]-cam.X),cy+z*(dots[i][1]-cam.Y)]
   const pull=s(1001,1041)
   const shift=(a,near)=>a+T*Math.round((near-a)/T)
   const a0=shift(atan2(ignition[1]-cy,ignition[0]-cx),tab.a+spin+1.41*tab.curl+2.01*tab.seal)
   const a1=shift(atan2(moon[1]-cy,moon[0]-cx),i?5.5:7.55)
   const a=mix(a0,a1,pull)
   const size=mix(hypot(ignition[0]-cx,ignition[1]-cy),hypot(moon[0]-cx,moon[1]-cy),pull)
   const pt=[cx+size*cos(a),cy+size*sin(a)]
   const trace=sin(PI*pull)
   if(trace>.02){
     const arc=seq(19,u=>{
        const x=a-u*(.52+.49*trace),r=size+u*26*trace
        return [cx+r*cos(x),cy+r*sin(x)]
     })
     const color=i?'#AA9FFF':'#FF8961'
     shape(arc,color,7,.17*trace)
     shape(arc,color,1.65,.84*trace)
   }
   star(pt,31+14*lumin,i===0,s(906+i,912+i)*(1-E(991+i*6,1001+i*6,t)))
 }
 // Refracted edges of the first two open blades cross the near face of
 // the type. Draw in front of the existing lens flare, in screen space.
 if(f<=912)return ()=>{
   alpha(1-e(906,912),()=>{
     g.globalCompositeOperation='screen'
     for(const {hot,at,j} of surfaces){
       if(j!==2)continue
       const tint=hot?'#FF9253':'#AD99FF'
       const tip=at(1),k=s(904,910),root=[cx,cy+(1-k)*22]
       const branch=seq(24,u=>{
          const p=at(u)
          return between(root,p,S(0,.46,u))
       })
       shape(branch,tint,10,.26)
       shape(branch,hot?'#FFC697':'#C8C6FF',2.3,.98)
       const lip=seq(20,u=>at(.2+.8*u,-.92))
       shape(lip,tint,1.6,.95)
       glow(tip,42,tint,.68)
       ball(tip,3.6,W,.97)
     }
   })
 }
}
