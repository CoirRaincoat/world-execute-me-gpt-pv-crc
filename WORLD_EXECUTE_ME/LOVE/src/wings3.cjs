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

module.exports=function wings3(g,b,hit=0,fx={}){
 const {kick=hit,snap=hit,tick=hit,bass=.5,air=.45,accent=hit}=fx
 const pro=(d,len)=>ease(d,d+len,b)
 const impact=Math.min(1,.42*hit+.28*kick+.16*snap+.24*accent)
 const after=b%1,punch=impact*.63+.37*Math.exp(-7*after)
 const detail=b>=4&&b<6
 const lens=b<5?1:-1
 const signal=(after*1.34)
 const reverse=b>=5&&b<6
 const pulse=d=>b<d?0:Math.exp(-7.6*(b-d))
 const trans=pulse(1.5)+pulse(1.83)+pulse(3.5)+pulse(6.30)
 const zoom=detail?(b<5?2.92-.68*after:1.87+.62*after):1
 const bloom=pro(6.62,1.04)
 const unfold=ease(.24,2.05,b), film=ease(1.37,2.28,b)
 const bank=ease(3.20,5.48,b),sweep=ease(6.15,7.67,b)
 const yaw=.13*sin(b*2.54)*film-(detail?.27:.22)*bank+.32*sweep
 const roll=-.13*sin((b-1.97)*1.75)*film-.16*bank+.64*sweep+(detail?lens*(.32-.45*after):0)
 const pitch=.07*film+.055*sin(b*2.8)*film+.15*bank
 const push=1+film*(.069*punch+.028*bass-.072)+bank*.06+3.67*sweep**2+.072*pulse(3)+.041*trans
 const ox=800+62*bank-62*sweep,oy=669-178*unfold-48*film+45*sin(b*3.2)*film+15*sweep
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
 if(b<=.015){
   path([[582,231],[721,231],[800,493],[879,231],[1018,231],[870,669],[730,669]],D)
   g.restore();return
 }
 // Impact opens the black V into displaced print plates.
 if(b<1.55){
   const pop=pro(.01,.26)*(1-pro(.83,.72))
   for(let j=0;j<4;j++)for(const side of [-1,1]){
     const dir=side*(j+1),dx=pop*dir*(31+6*kick),dy=pop*(j*11-29)
     const edge=[[800,493],[879,231],[1018,231],[870,669],[800,669]]
     path(edge.map(([x,y])=>[800+side*(x-800)+dx,y+dy]),null,j===1?D:A,j===3?1.3:2.2)
     disc([800+side*(218)+dx,231+dy],2+3*tick,j===1?O:D)
   }
 }
 const aperture=ease(.96,1.97,b)
 if(aperture>0){
   const r=1450*aperture+4200*sweep
   path([[ox,oy-r*.81],[ox+1.4*r,oy],[ox,oy+r*.81],[ox-1.4*r,oy]],reverse?D:A)
   if(reverse){
     // The back of the wing is seen against an eclipse. Consecutive
     // asynchronous facet splits trace the surface pressure change.
     const x=1040-176*after,y=285+132*after
     for(let j=0;j<5;j++){
       const radius=76+236*ease(0,.92,after-.055*j)
       ring([x,y],radius,j===0?W:A,j===1?5:1.4)
     }
   }
 }
 // Registration marks become a compass that measures the angle of attack.
 const paper=aperture<.5,ink=paper?D:W
 const axes=ease(.14,.68,b)*(1-ease(6.1,6.73,b))*(detail?.14:1)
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
 // A cut to the left and right hinge in succession. Keep the camera
 // locked to the projected pivot rather than a fixed view-space centre.
 function wing(s,inspect=false){
   const f=b+(s<0?0:.042)*film
   const beat=pi*(f-2.44)
   const tension=ease(1.35,2.46,f)
   const rise=cos(beat)*tension,flap=.36*rise+.17*sin(beat)*film+.62*sweep
   const loft=61*rise+(12+12*punch)*film+20*trans
   const elbow=vec([113,-229,0],[124,12-loft*.54,-32],unfold)
   const wrist=vec([148.5,-438,0],[350,-210-loft,25+35*rise],unfold)
   const local=([x,y,z])=>[s*(x*cos(flap)-z*sin(flap)),y,x*sin(flap)+z*cos(flap)]
   const plane=(ps,c,stroke,w)=>face(ps.map(local),c,stroke,w)
   const proj=v=>project(local(v))
   if(inspect)return proj(wrist)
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
   // A wire on each fold is drawn in surface coordinates. The camber
   // used here is the camber used for the white, so threads do not slide.
   function venation(i,arm){
     const n=detail?12:7,pushInk=detail?1.35:.97
     g.save()
     g.globalAlpha=arm*(.43+.25*air)
     g.beginPath()
     for(let m=1;m<=n;m++){
       const v=.19+.61*m/(n+1)
       for(let j=0;j<=9;j++){
         const u=.075+.925*j/9
         const [a,c]=proj(patch(i,u,v+.052*sin(u*pi+v*.54)))
         j?g.lineTo(a,c):g.moveTo(a,c)
       }
     }
     for(let m=1;m<=n;m++){
       const u=.28+.69*(1-(1-m/n)**1.48)
       for(let j=0;j<=12;j++){
         const v=j/12
         const [a,c]=proj(patch(i,u-.024*sin(v*pi),v))
         j?g.lineTo(a,c):g.moveTo(a,c)
       }
     }
     g.lineWidth=1.07*pushInk/Math.sqrt(zoom);g.strokeStyle=reverse?L:A;g.stroke()
     g.restore()
     // A travelling colour front echoes from the hinge through every fold.
     const q=signal-.087*i
     if(q>0&&q<1.09){
       const plume=seq(14,v=>proj(patch(i,Math.min(q,1),v)))
       const echo=seq(14,v=>proj(patch(i,Math.max(q-.068-.044*snap,0),1-v)))
       g.save();g.globalAlpha=arm*.78*(1-ease(.91,1.09,q))
       path([...plume,...echo],reverse?W:A)
       path(plume,null,reverse?L:D,1.1)
       disc(plume[14],(3.2+tick*2.3)*push,O);g.restore()
     }
     const cap=proj(finger(i+1,1))
     if(b>2.05){
       disc(cap,4*push,D);disc(cap,2.15*push,W)
       for(let m=1;m<5;m++){
         const p=(after+m*.25)%1
         const q=proj(add(finger(i+1,1),p*(16+i*10),p*(57+14*(i%2)),p*(-18+i*5)))
         const w=(1-p)*3.65*push
         g.save();g.translate(...q);g.rotate(pi*.25+pi*p*.5);rect(-w,-w,w*2,w*2,m===1?O:W);g.restore()
       }
     }
   }
   if(f>1.045){
     const panels=flap>0?[0,1,2,3]:[3,2,1,0]
     for(const i of panels){
       if(ease(1.01+i*.071,2.2+i*.09,f)<.008)continue
       const base=reverse?(i%2?A:D):i===0?L:W, pleat=reverse?(i%2?D:A):i===0?W:L
       panel(i,0,1,base,reverse?W:D)
       panel(i,.05,.18+.05*cos(beat-.5*i),pleat)
       panel(i,.79,.97,pleat)
       const keel=seq(12,t=>patch(i,t,.38))
       const edge=seq(12,t=>patch(i,1-t,.38+.09*sin(t*pi)))
       plane([...keel,...edge],L)
       venation(i,ease(1.48,2.10,f))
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
       for(const [joint,size] of [[elbow,14],[wrist,24]]){
         const xy=project(local(joint===elbow?vec(r,v,.5):vec(p,q,.5))),j=push*size*k
         if(trans>.03){
           g.save();g.globalAlpha=Math.sqrt(trans)
           ring(xy,j*(1+4*(1-trans)),W,2.6)
           ring(xy,j*(1.3+6*(1-trans)),D,1.3);g.restore()
         }
         disc(xy,j,D);disc(xy,j*.77,W);disc(xy,j*.28,A)
         if(size>15){
           g.save();g.translate(...xy)
           const r=j*(1+.26*punch+.34*pulse(5))
           g.rotate(s*(b*.98+sin(b*pi)*.4))
           const outer=detail?2.55:1.57
           for(let i=0;i<6;i++){
             g.rotate(pi/3)
             const a=r*(.42+.06*punch),c=r*outer
             path([[a,-a*.32],[c*.76,-a*.43],[c,0],[c*.76,a*.43],[a,a*.32]],i%2?L:W,reverse?A:D,.94*push)
           }
           ring([0,0],r*outer,reverse?W:D,.94*push)
           if(detail){
             for(let i=0;i<48;i++){
               g.rotate(pi/24)
               line([r*(outer+.14),0],[r*(outer+(i%4?.27:.5)),0],reverse?W:D,.98*push)
             }
           }
           disc([0,0],r*.59,D);disc([0,0],r*.41,L)
           path([[-r*.3,0],[0,-r*.41],[r*.3,0],[0,r*.41]],O)
           g.restore()
         }
       }
     }
   }
 }
 const order=yaw>0?[-1,1]:[1,-1]
 if(detail){
   const p=wing(lens,true)
   const x=b<5?596+250*after:1040-176*after
   const y=b<5?364-120*after:285+132*after
   g.translate(x,y);g.scale(zoom,zoom);g.translate(-p[0],-p[1])
 }
 order.forEach(s=>wing(s))
 if(unfold>.001){
   const r=unfold*(31+5.3*accent)*push
   path([[ox,oy-r*1.43],[ox+r,oy],[ox,oy+r*1.43],[ox-r,oy]],D)
   path([[ox,oy-r],[ox+r*.68,oy],[ox,oy+r],[ox-r*.68,oy]],W)
   disc([ox,oy],r*.29,O)
   if(b<1||b>5.98){
     const q=(after+.5)%1
     for(let j=0;j<3;j++){
       const d=r*(1+(j+1)*(.54+.65*q))
       path([[ox,oy-d*1.43],[ox+d,oy],[ox,oy+d*1.43],[ox-d,oy],[ox,oy-d*1.43]],null,j===2?O:D,1.48*push)
     }
   }
 }
 if(b>6.59){
   // The diamond escapement closes across the camera.
   for(const [rad,c] of [[1.7,W],[1.44,A],[1.18,L],[1,D]]){
     const r=1580*rad*bloom
     path([[ox,oy-r*1.43],[ox+r,oy],[ox,oy+r*1.43],[ox-r,oy]],c)
   }
 }
 g.restore()
}
