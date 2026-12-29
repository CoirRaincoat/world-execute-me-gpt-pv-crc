'use strict'
// The decimal ticks are stationary in the original graph. A tick at 0.99
// is projected at -0.01 M, one at 0.999 at -0.001 M, and so on.
const {S,E,mix,clamp,text}=require('./type.cjs')
const {glow}=require('../../src/light6.cjs')
const {exp,cos,sin,abs,min,max,floor,log10,PI,hypot}=Math
const ice='#C5BCFF',violet='#8065F3',paper='#F6F4FF',warm='#FF9561',hot='#FF5528'
const frac=x=>x-floor(x)
function run(g,{f,p,X,Y,aspect,curve,rem,M,remaining,Q,orange,roll,flight,track,sweep}){
 const fade=1-E(842,864,f)
 if(fade<.001)return
 const grid=E(762,785,f)*fade,r=rem*M
 const A=(u,h=0,z=0)=>p(-X*u,Y*u*u*aspect+h,z)
 const line=(pts,c,w,a)=>{
   if(a<=.002)return
   g.save();g.globalAlpha*=min(1,a)
   g.beginPath();for(const pt of pts)g.lineTo(pt[0],pt[1])
   if(w>0){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
   g.restore()
 }
 const ray=(a,b,c,w,k)=>line([a,b],c,w,k)
 const sample=(a,b,n,fn)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n),i/n))
 const grad=(a,b,stops)=>{
   const h=g.createLinearGradient(a[0],a[1],b[0],b[1])
   for(const [i,c] of stops)h.addColorStop(i,c)
   return h
 }
 const ground=(u,z=0)=>A(u,104,z)
 const clock=log10(M)
 g.save()
 g.lineJoin='round';g.lineCap='butt'
 glow(g,Q[0],Q[1],836,'#6043EC',.48*flight*fade)
 glow(g,Q[0],Q[1],325,'#5D86FE',.51*flight*fade)
 const platform=(u,h,z)=>A(u,h-Y*aspect*Math.min(0,u)**2,z)
 const side=(z,h=104)=>sample(-2.3,2.15,55,u=>platform(u,h,z))
 // Extend the old epsilon cut into a gauged strip. Its coloured sides
 // and their outside hairlines have the same vanishing point.
 const wash=grad(ground(-2),ground(1.6),[[0,'#6150C200'],[.4,'#9875F661'],[1,'#684AD91A']])
 line([...side(-410),...side(410).reverse()],wash,0,grid)
 for(const sign of [-1,1]){
    const z=sign*228
    line([...side(z),...side(z+sign*41).reverse()],violet,0,.18*grid)
    for(const d of [104,228,234,269,410,715]){
       line(side(d*sign),d===228?paper:ice,d===228?2.3:1.25,(d===228?.57:.21)*grid)
    }
    line(side(sign*410,-182),ice,1.4,.24*grid)
    line(side(sign*410,-193),ice,1.15,.32*grid)
 }
 // Nested graduations on the plane, at each actual tenfold division.
 // Both ordinary rulings and the labelled decades accelerate past the
 // lens, instead of looping a graphic in screen coordinates.
 for(let n=1;n<=9;n++){
    const unit=M*10**(-n)
    if(unit>2.3||unit<.002)continue
    for(let j=1;j<=9;j++){
       const u=unit*j
       if(u>=2.3||u<.02)continue
       const major=j===1,mid=j===5||j===2
       const m=grid*S(.015,major?.14:.24,u)*(1-S(1.61,2.27,u))
       if(m<.001)continue
       const color=u<r?ice:warm
       const hit=exp(-abs(u-r)*7)
       const k=m*(major?1:mid?.73:.43)
       const a=ground(u,-1020),b=ground(u,940)
       ray(a,b,color,major?3.1:mid?1.9:1.3,k*(.35+hit*.31))
       if(u>.32&&u<2){
          const pre=u*(remaining(f)/remaining(f-.56)),prev1=ground(pre,-1020),prev2=ground(pre,940)
          line([prev1,prev2,b,a],color,0,(major?.062:.016)*m)
       }
       for(const sign of [-1,1]){
          const z=sign*228
          ray(ground(u,z),ground(u,z+sign*(major?83:mid?47:22)),paper,major?4.3:2.7,k)
          if(major||mid){
            const base=ground(u,410*sign),top=A(u,major?-510:-182,410*sign)
            ray(base,top,color,major?2.5:1.4,k*.66)
            const edge=A(u,-182,410*sign)
            ray(edge,A(u,-182,sign*(major?203:340)),color,2.8,k*.7)
          }
       }
       const pos=A(u)
       ray(pos,A(u,0,major?24:12),color,major?3:2,k*.92)
       if(major||mid){
           const pos=ground(u,282)
           const size=min(51,25*pos[2]**.78)
           const digits=(1-j*10**(-n)).toFixed(n)
           text(g,digits,pos[0]+9,pos[1]+size*.97,{size,color:major?paper:ice,angle:roll,alpha:k*S(major?.065:.25,major?.225:.48,u)*(major?1:.81)})
       }
       if(!major)continue
       // A translucent plane and a single reflected edge for each decade.
       const a1=A(u,-650,-1470),b1=A(u,-650,1360)
       const a2=ground(u,-1470),b2=ground(u,1360)
       const span=grad(a2,b2,[[0,'#8263EE00'],[.35,'#A695FF1D'],[.74,'#8263EE0C'],[1,'#7046FC00']])
       line([a1,b1,b2,a2],span,0,k*.59)
       const echo=A(u,-47,0)
       line([a2,b2,A(u,-47,1360),A(u,-47,-1470)],grad(ground(u),echo,[[0,'#AB9DFF1C'],[1,'#7B55DD00']]),0,k*.38)
       ray(A(u,-680,0),pos,paper,1.63,.27*k)
       glow(g,pos[0],pos[1],55+114*hit,u<r?violet:hot,k*(.29+.46*hit))
    }
 }
 // Long exposure of the same ticks in the two offset panes. The small,
 // fast marks are always closer than the distant, less mobile ones.
 for(let i=0;i<219;i++){
    const a=frac(i*.64575131+.14),b=frac(.23177+i*.7320508)
    const z=(i%2?1:-1)*(64+575*a)
    const h=-485+865*b
    const u=10**(frac(clock/1.18+i*.381966011)*1.18-.89)
    const tail=u*10**(-.0042*(.38+1.36*a)*(10+f-767)*.25)
    const alpha=grid*S(.13,.47,u)*(1-S(1.32,1.92,u))*(.19+.61*b)
    const x0=A(tail,h,z),x1=A(u,h,z)
    if(x1[0]<-360||x1[0]>2010||x1[1]<-180||x1[1]>1080)continue
    const c=i%6?ice:paper
    ray(x0,x1,grad(x0,x1,[[0,c+'00'],[1,c]]),max(1.5,1.70*x1[2]),alpha)
 }
 // The parabola is the luminous wire. Its wake is an exposure of the
 // preceding positions, in today's coordinate unit, with red at the tip.
 const wake=track*fade
 for(const sign of [-1,1]){
   const offset=sign*228
   const travel=sample(1.57,r*.65,25,u=>ground(u,offset))
   line(travel,grad(travel[0],travel.at(-1),[[0,'#FFAC4200'],[.63,'#FF9552AA'],[1,'#FFD3A000']]),7.3,.75*wake)
 }
 const tail=min(2.56,M*remaining(f-11))
 const orangeLine=grad(A(tail),orange,[[0,'#FF380500'],[.4,'#FF461B93'],[.79,'#FF7C48'],[1,'#FFFFDB']])
 const body=sample(tail,r,54,u=>A(u))
 line(body,hot,51,.19*wake)
 line(body,orangeLine,19,.91*wake)
 line(body,paper,5,wake)
 for(let i=0;i<13;i++){
    const v=frac(i*.5673),h=(v-.5)*87,z=sin(i*2.65)*93
    const points=sample(tail,r,30,(u,t)=>A(u,(1-t)*(h+11*sin(5*t+i+clock*5)),z*(1-t)))
    line(points,i%3===0?'#FFDB9E':hot,i%4===0?3:1.55,(.35+.62*v)*wake)
 }
 const light=grad(orange,Q,[[0,'#FFE1BE'],[.42,'#B09AFF'],[1,'#CABFFF']])
 line(sample(r,.0,40,u=>A(u)),light,7.4,.91*grid)
 glow(g,orange[0],orange[1],163,hot,.51*wake)
 g.restore()
}
module.exports=run
