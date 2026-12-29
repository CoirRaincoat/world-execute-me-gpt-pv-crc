'use strict'
// V is a pair of folded spars. Each wing has a shoulder, a carpal joint
// and five radiating digits. Every membrane shares its two boundary curves
// with its neighbours. The near edge of the last downstroke wipes the lens.
const W='#F8F7F2',D='#100F19',L='#C3B5FF',A='#8563FA',O='#FF572B'
const sin=Math.sin,cos=Math.cos,pi=Math.PI
function ease(a,b,t){t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+t*(b-a)
const vec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const add=(p,a,b,c)=>[p[0]+a,p[1]+b,p[2]+c]
const arc=(a,b,c,t)=>vec(vec(a,b,t),vec(b,c,t),t)

module.exports=function wings(g,b,hit=0){
 const unfold=ease(.48,2.21,b), film=ease(1.37,2.28,b)
 const bank=ease(3.20,5.48,b),sweep=ease(5.53,7.86,b)
 const yaw=.19*sin(b*2.54)*film-.53*bank+.66*sweep
 const roll=-.13*sin((b-1.97)*1.75)*film-.16*bank+.64*sweep
 const pitch=.07*film+.055*sin(b*2.8)*film+.15*bank
 const push=1+film*.036*hit+bank*.15+5.13*sweep**2
 const ox=800+62*bank-1600*sweep**2,oy=669-178*unfold-48*film+32*sin(b*3.2)*film+510*sweep**2
 function project([x,y,z]){
   const X=x*cos(yaw)-z*sin(yaw),Z=x*sin(yaw)+z*cos(yaw)
   const Y=y*cos(pitch)-Z*sin(pitch),d=y*sin(pitch)+Z*cos(pitch)
   const k=push*1700/(1700-d)
   return [ox+k*(X*cos(roll)-Y*sin(roll)),oy+k*(X*sin(roll)+Y*cos(roll))]
 }
 function path(pts,fill,line,w=1){
   g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
 }
 const face=(pts,col,lc,sw)=>path(pts.map(project),col,lc,sw)
 const line=(a,c,col,w)=>path([a,c],null,col,w)
 function disc([x,y],r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
 function ring([x,y],r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,pi*2);g.stroke()}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function cross(x,y,r,c){line([x-r,y],[x+r,y],c,1.9);line([x,y-r],[x,y+r],c,1.9)}
 g.save()
 g.lineJoin='round';g.lineCap='butt'
 rect(0,0,1600,900,W)
 if(b<=.17){
   path([[582,231],[721,231],[800,493],[879,231],[1018,231],[870,669],[730,669]],D)
   g.restore();return
 }
 const aperture=ease(1.02,2.33,b)
 if(aperture>0){
   const r=1320*aperture+3000*sweep
   path([[ox,oy-r*.81],[ox+1.4*r,oy],[ox,oy+r*.81],[ox-1.4*r,oy]],A)
 }
 // Registration marks become a compass that measures the angle of attack.
 const paper=aperture<.5,ink=paper?D:W
 const axes=ease(.17,.8,b)*(1-ease(5.8,6.97,b))
 g.save();g.globalAlpha=axes
 for(const x of [49,1551])for(const y of [49,851])cross(x,y,14,ink)
 g.translate(ox,oy);g.rotate(roll)
 const R=450-109*unfold
 g.globalAlpha=axes*(paper?.5:.85)
 for(const s of [-1,1]){
   const a=mathAngle(s)
   for(let i=0;i<=48;i++){
     const t=i*pi/96,x=s*sin(t),y=-cos(t),l=i%8===0?22:i%4===0?11:4
     line([x*R,y*R],[x*(R+l),y*(R+l)],ink,i%8?1.2:2)
   }
   const x=s*sin(a),y=-cos(a)
   disc([x*(R+18),y*(R+18)],7,O)
   line([x*R,y*R],[x*(R+31),y*(R+31)],O,2)
 }
 if(unfold>.15){
   g.globalAlpha=axes*.59*unfold
   ring([0,0],R-6,ink,1.2)
   for(let k=0;k<14;k++){
     const r=R+30+k*k*.67,t=pi*(.21+.015*k)
     g.beginPath();g.arc(0,0,r,pi/2-t,pi/2+t);g.strokeStyle=ink;g.lineWidth=1.05;g.stroke()
   }
   line([0,-532],[0,487],ink,.95)
 }
 g.restore()
 function mathAngle(s){return .32+.68*unfold+.097*film*sin(b*3.22+s*.25)}
 function wing(s){
   const f=b+(s<0?0:.042)*film
   const beat=pi*(f-2.44)
   const tension=ease(1.35,2.46,f)
   const rise=cos(beat)*tension,flap=.36*rise+.17*sin(beat)*film+.62*sweep
   const loft=52*rise+17*film
   const elbow=vec([113,-229,0],[124,12-loft*.54,-32],unfold)
   const wrist=vec([148.5,-438,0],[350,-210-loft,25+35*rise],unfold)
   const local=([x,y,z])=>[s*(x*cos(flap)-z*sin(flap)),y,x*sin(flap)+z*cos(flap)]
   const plane=(ps,c,stroke,w)=>face(ps.map(local),c,stroke,w)
   const root=[-.2,0,0]
   // Angular fan in the wrist frame. Downstroke lags progressively from
   // thumb to last digit; convex leading edge, scalloped trailing membrane.
   const radii=[365,328,298,348,568]
   const directions=[2.28,1.933,1.496,1.059,.819]
   const bends=[-12,2,10,24,106]
   function finger(i,t){
     const open=ease(.91+i*.071,2.10+i*.09,f)
     const a=mix(2.66,directions[i],open)+open*(.082*sin(beat-.47*i)-.087*rise)
     const r=radii[i]*t*(.34+.66*open)
     const bow=bends[i]*4*t*(1-t)*open
     const x=r*cos(a)+bow*sin(a),y=r*sin(a)-bow*cos(a)
     const camber=open*(.54*sin(beat*.84-.52*i)*t-.23*sin(beat))*t
     const x1=x*cos(camber),z=x*sin(camber)+open*(i-2)*8*t
     return add(wrist,x1,y,z)
   }
   function patch(i,u,v){
     const pos=vec(finger(i,u),finger(i+1,u),v),m=4*v*(1-v)
     const open=ease(1.01+i*.071,2.20+i*.09,f)
     const scoop=[62,81,98,158][i]*m*open*u*u
     return add(pos,.21*scoop,-scoop, m*(18+33*sin(beat-.53*i))*u*(2-u)*open)
   }
   function panel(i,start,stop,color,edge=null){
     const startEdge=seq(13,q=>patch(i,q,start))
     const bottom=seq(14,q=>patch(i,1,mix(start,stop,q)))
     const endEdge=seq(13,q=>patch(i,1-q,stop))
     plane([...startEdge,...bottom,...endEdge],color,edge,edge?2*push:1)
   }
   if(f>1.045){
     const panels=flap>0?[0,1,2,3]:[3,2,1,0]
     for(const i of panels){
       if(ease(1.01+i*.071,2.2+i*.09,f)<.008)continue
       const base=i===0?L:W, pleat=i===0?W:L
       panel(i,0,1,base,D)
       panel(i,.05,.18+.05*cos(beat-.5*i),pleat)
       panel(i,.79,.97,pleat)
       const keel=seq(12,t=>patch(i,t,.38))
       const edge=seq(12,t=>patch(i,1-t,.38+.09*sin(t*pi)))
       plane([...keel,...edge],L)
       const crease=seq(15,t=>finger(i+1,t))
       const stripe=seq(15,t=>add(finger(i+1,1-t),-(3+i*3)*t,3*t,0))
       plane([...crease,...stripe],i===3?W:A,D,1.35*push)
     }
     // A short recurved claw grows from the top of the carpal joint.
     const h=ease(1.56,2.18,b)
     const claw=(x,y)=>add(wrist,x*h,y*h,0)
     plane([claw(22,14),claw(22,-16),claw(5,-36),claw(-17,-49),claw(-53,-55),claw(-26,-35),claw(-15,-10),claw(-16,17)],W,D,2*push)
     plane([claw(-53,-55),claw(-12,-36),claw(6,-12),claw(-4,-3),claw(-29,-40)],L)
   }
   const lower=vec([70,0,0],[7,18,0],unfold)
   const upper=vec([0,-176,0],[6,-16,0],unfold)
   const p=vec([79,-438,0],add(wrist,-12,-12,0),unfold)
   const q=vec([218,-438,0],add(wrist,14,16,0),unfold)
   const r=vec([79*122/262,-298,0],add(elbow,-6,-18,0),unfold)
   const v=vec([70+148*225/438,-225,0],add(elbow,12,21,0),unfold)
   const blade=[root,upper,r,p,q,v,lower]
   plane(blade,D)
   if(unfold>.015){
     const k=ease(.86,1.99,f)
     const outer=vec(r,v,.52-.37*k),inner=vec(r,v,.52+.43*k)
     plane([vec(upper,lower,.5),outer,vec(p,q,.5-.4*k),vec(p,q,.5+.4*k),inner],aperture>.16?W:L)
     plane([outer,wrist,inner],aperture>.16?L:A)
     if(k>.37){
       for(const [joint,size] of [[elbow,12],[wrist,15]]){
         const xy=project(local(joint)),j=push*size*k
         disc(xy,j,D);disc(xy,j*.77,W);disc(xy,j*.28,A)
       }
     }
   }
 }
 const order=yaw>0?[-1,1]:[1,-1]
 order.forEach(wing)
 if(unfold>.001){
   const r=unfold*31*push
   path([[ox,oy-r*1.43],[ox+r,oy],[ox,oy+r*1.43],[ox-r,oy]],D)
   path([[ox,oy-r],[ox+r*.68,oy],[ox,oy+r],[ox-r*.68,oy]],W)
   disc([ox,oy],r*.29,O)
 }
 if(b>6.69){
   const t=ease(6.69,7.86,b),y=1520*(1-t)-415*t
   path([[0,1350],[0,y],[468,y+96],[895,y-218],[1600,y+120],[1600,1350]],D)
 }
 g.restore()
}
