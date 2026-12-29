'use strict'
// A family of curves on an open scroll. The selected line is in front of
// the lens. Every other occurrence of "you" runs through the sky behind it.
const {painter,seq,E,S,mix,clamp,W,L,H,T,between}=require('./draw.cjs')
const {width}=require('../Rush/type.cjs')
const {PI,sin,cos,hypot,atan2,exp,max,min,abs,floor}=Math
const rows=require('../Learn/trace.json').corpus.slice(1)
 .filter(s=>s.endsWith(' you')).map(s=>s.split(' '))
const names=[['love','see','find'],['miss','hear','help']]
const calls=names.map((verbs,k)=>verbs.flatMap((v,n)=>{
  const matches=rows.filter(r=>r[2]===v)
  const lead=k?'We':'I'
  if(n===1)matches.sort((a,b)=>Number(b[0]===lead&&b[1]==='can')-Number(a[0]===lead&&a[1]==='can'))
  if(n===1)matches.splice(1,0,matches.shift())
  return matches.map(([who,how,fn,arg])=>({
    label:who+'.'+how+'.'+fn+'('+arg+');',verb:fn,group:n,
    hero:n===1&&who===lead&&how==='can'
  }))
}))
if(calls.some(a=>a.length!==6))throw Error('Unexpected number of completions')
const hash=n=>{const s=sin(n*13.13+99)*35731;return s-floor(s)}
const pulse=(u,d)=>exp(-((u/d)**2))
function orient(at,u){
 const [x,y]=at(u-.002),[X,Y]=at(u+.002)
 return atan2((Y-y)*Math.sign(X-x),abs(X-x))
}
function ocean(g,f,camera,w,cut){
 const {project,focus:[cx,cy],yaw}=camera
 const {glow,mark,ball,shape,grad,alpha}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const lift=e(914,968)
 const elev=84*(1-s(930,1006))
 const h=cut.height
 const phase=(f-920)*.018
 const bloom=e(911,941)*(1-e(1050,1087))
 const center=cut.heart
 // This corona is part of the same light that shines through the lines of
 // type. In silhouette.cjs the shadow exposes the *unlit* reference frame.
 alpha(bloom,()=>{
   g.save();g.translate(...center);g.scale((1+lift*.45)*(.52+.48*cos(yaw)),.4+.60*h/550)
   glow([0,0],572,'#6957DC',.74)
   glow([0,0],413,'#AE91FC',.88)
   glow([-63,0],317,'#FFDECA',.76)
   glow([81,-29],303,'#E4DEFF',.68)
   g.restore()
 })
 const stars=[]
 for(let side=0;side<2;side++){
   const sign=side?1:-1
   const hot=side?'#AB9CFF':'#FF9669', body=side?'#B8ACFF':'#FEAD8B'
   const lead=side?2:3
   
   const bands=calls[side].map(({label,group,verb,hero},j)=>{
     const id=side*6+j
     const onset=907+[9,3,5,0,6,14][side?5-j:j]+side*2.5
     const lift=e(onset+7,onset+59)
     const open=.47*s(onset,onset+36)+.53*e(onset+19,onset+72)
     const stale=e(1044+2*group,1086+2*group)
     const row=j-2.5
     const a=(j+3*side)*1.37
     const throb=pulse(f-(onset+40),15)
     const shift=17*throb+4*sin(phase+a)
     const amp=19*w((id+3)%8,(id*5+1)%8)
     // All lines start in a common inclined annulus. Depth is not a
     // sorting hint. It moves the near strand sideways against its echo.
     function at(u,d=0,dz=0){
       const U=u*1.08,arc=sin(PI*U)
       const band=(.88+.12*s(923,994))*(1-(side?.03:.153)*s(939,961)*(1-s(965,1011)))
       const x=sign*U*825
       const wind=sin(5.4*U-phase+.6*side)
       const root=67*row-236+elev
       const yBend=sign*38*sin(U*4.4-phase*.73)
                  +(22+amp)*sin(U*5.6+phase*.79+j*.44)
                  +sign*15*U-31*arc
       const base=root+row*(77*U+12*arc)+yBend+shift*arc+max(0,-row-1)*18+24*arc
       const y=base+[side?6:84,side?1:59,side?10:17,0,-1,side?-25:0][j]
       const z=hero?36-168*cos(PI*U):(-109+118*sin(U*3.9-.34*j+sign*1.4))
       const sweep=.21*(1-lift)
       const xx=x*band+sign*52*(1-lift)*wind
       const yy=mix(-5-215*U+row*35*arc,y,lift)+d
       const zz=(z+dz)*(.36+.43*lift)-288*lift-98*(1-lift)
       const X=xx*cos(sweep)-zz*sin(sweep)
       const Z=xx*sin(sweep)+zz*cos(sweep)
       const p=project(1.15*X,camera.y+1.135*yy,Z)
       if(stale<=0)return p
       // The two lit channels stay tangent to the emerging lunar rings.
       // At u=.686 the warm light must reach (448,321) on a radius of 375.
       const b=sign*(PI/2-.35+(u-.686)*1.84)
       const rad=375+(j-lead)*11
       const dest=[800+rad*sin(b),450-rad*cos(b),1,z]
       return between(p,dest,stale)
     }
     return {at,hero,group,verb,j,id,onset,lift,open,throb,label,hot,body,a,sign}
   })
   const major=bands[lead],pen=.698*major.open+.06*s(922,945)*(1-s(952,979))-.012*e(1005,1044)
   // The red and blue cursors separate in a spiral and find opposite
   // coasts of the same program. A residual wave follows their wakes.
   const t=s(904,934),spin=PI*(.73-t*.82)
   const reach=73*t
   const seed=[cx+sign*reach*cos(spin),cy+sign*reach*sin(spin)*1.14-55*t]
   // The near strand is steeply foreshortened. Hold the warm pulse on
   // its first bend while the lens passes, then accelerate it into the
   // original run. Stay on the 3D curve even at the widest azimuth.
   const n=camera.n
   const cursor=side||n<=921||n>=981 ? pen : mix(pen,require('./follow.cjs').curve(n,[
      [921,.089,.010],[933,.160,.0034],[942,.192,.0048],
      [950,.263,.0118],[960,.385,.0115],[971,.523,.012],[981,.63,.007]
   ]),S(921,927,n)*(1-S(971,981,n)))
   const point=between(seed,major.at(cursor),e(913+2*side,938+side*2))
   stars.push({point,power:side?s(905,918):1})
   if(f<911||f>1089)continue
   for(const b of bands){
     const {id,at,j,onset,hero,throb,open,label,group}=b
     const end=min(1.18,1.27*open)
     if(end<.004)continue
     const start=0
     const clear=s(onset+5,onset+28)*(1-e(1057+group,1089))
     alpha(clear,()=>{
       const energy=hero?1:.58+.18*throb
       const plot=(lo,hi,d=0,z=0)=>seq(50,u=>at(mix(lo,hi,u),d,z))
       const c=plot(start,end),p=c[0],q=c[50]
       const hue=hero?body:L
       const flare=grad(p[0],p[1],q[0],q[1],W+'42','#F3DAFF',hue,hot+'00')
       shape(c,flare,38,energy*.058)
       shape(c,flare,12,energy*.11)
       shape(c,flare,hero?2.5:1.52,energy)
       // Subpixel-thin optical filaments trace real words. No solid facets.
       for(let n=0;n<5;n++){
         const partial=end*(.61+.38*hash(7*id+n))
         const pts=seq(39,u=>{
           const t=u*partial
           const fy=((n-2)*4.9+10*sin(t*6+n*.7-phase*1.1+j*.6))
           return at(t,fy*(.76+.53*cos(t*4+n*.49-phase*.45)),(n-2)*7)
         })
         shape(pts,flare,n===0?1.5:.95,energy*(.48+.26*throb))
       }
       for(let n=0;n<36;n++){
         const u=(hash(id*59+n)+(f-onset)*.002)%1
         const lum=S(.005,.2,u)*(1-S(end-.155,end,u))
         if(lum<.01)continue
         const v=at(u,47*(hash(n*21.72+id)-.5))
         const r=hash(n*277+id)
         ball(v,.73+1.44*r**5,r>.9?W:hue,lum*energy*(.56+.36*r))
       }
       const tip=at(end)
       glow(tip,50,hot,throb*.8)
       ball(tip,2.6,W,throb)
       // The smaller characters travel like foam along the crest of the
       // previous line, remaining attached to its coordinates as it banks.
       for(let n=0;n<35;n++){
         const u=((n+.42)/35+.0018*(f-onset)+.032*id)%1
         const vis=(1-S(end-.14,end,u))*(1-S(.73,1,u))
         if(vis<.01)continue
         const d=18+7*sin(8*u-phase+j)
         const val=label[(side?n:35-n)%label.length]
         mark(val,at(u,d,-18),11+3*hero, n%6?L:W,vis*energy*.48,orient(at,u))
       }
     })
   }
   for(const b of bands){
     const {j,hero,onset,at,open,label,group}=b
     const delay=onset+16
     // The first three rows run across the empty sky before the currents
     // split. They are the same letters that will be read at the sides.
     const cross=hero?(side?1:0):(!side&&j===4?2:-1)
     const began=918+4*cross
     const unspool=cross<0?1:.19*s(began,began+46)+.81*e(began+19,began+43)
     const appear=(cross<0?s(delay+13,delay+34):s(began+3,began+15))*(1-e(1047+2*group,1069+2*group))
     if(appear<.001)continue
     const u0=hero?.485:[.456,.572,.485,.509,.572,.535][j]
     const move=.23*s(delay-11,delay+67)+.77*e(delay-10,delay+42)
     const font=(hero?31:20.5+(j%2)*2)*(1+.10*(1-move))
     const pitch=width('0',font)*1.035
     const pos=u0*move+.018*sin(phase*.8+j)-.009*side+sign*(yaw+.04)*.012-(side?0:.032)*s(939,958)*(1-s(967,990))
     const travel=pos+(.07+.013*j)*e(1044,1076)
     const head=at(travel,-24)
     if(hero)glow(head,148,'#160F39',appear*.67*unspool)
     const p0=label.indexOf('(')
     const chars=[],y=-.87*font,line=t=>at(t,y)
     const advance=u=>{
       const a=line(u),b=line(u+.006)
       const z=min(1.43,max(.74,a[2]*1.14))
       return pitch*z*(.6+.4*s(delay,delay+29))/max(580,hypot(a[0]-b[0],a[1]-b[1])/.006)
     }
     const mid=(label.length-1)/2
     for(const dir of [-1,1]){
        let u=travel
        for(let j=mid%1;j<=mid;j++){
           const size=advance(u)*(j===.5?.5:j===0?0:1)
           u+=size*sign*dir
           chars[mid+j*dir]=u
        }
     }
     for(let i=0;i<label.length;i++){
       const m=side?i:label.length-1-i
       const u=chars[i]
       const edge=S(.003,.14,u)*S(.99,.87,u)*(1-S(open-.05,open+.05,u))
       const fade=appear*mix(.78,edge,unspool)*(.16+.84*s(926,937))
       if(fade<.002)continue
       let [x,y,mag]=line(u)
       let a=orient(line,u)
       if(unspool<1){
          const span=(i-mid)*pitch
          const move=s(began,began+23)
          const dx=span+sign*104*(move*2-1)
          const slope=-.226+.414*s(913,956)
          const ox=275*(1-s(914,953))+cut.x+dx
          const oy=cy-193+cross*47+dx*slope+.00055*dx*dx
          x=mix(ox,x,unspool)
          y=mix(oy,y,unspool)
          a=mix(atan2(slope+.0011*dx,1),a,unspool)
          mag=mix(.90,mag,unspool)
       }
       const part=i>p0&&i<p0+4
       const style=part?(side?'#BDAEFF':'#FFB183'):i>p0||'.('.includes(label[i])?L:W
       const focus=pulse(f-(delay+16+m*.89),5)
       if(focus>.04)glow([x,y],font,'#E3D1FF',focus*fade*.49)
       mark(label[i],[x+1,y+2.3],font*min(1.43,max(.74,mag*1.14)),'#241B46',fade*.74,a)
       mark(label[i],[x,y],font*min(1.43,max(.74,mag*1.14)),style,fade*(hero?1:.74+.23*focus),a)
     }
   }
 }
 return stars
}
module.exports=ocean
