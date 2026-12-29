'use strict'
// Four octets are punched into brass. Their raised pins become the field
// on the globe. The mark on each key lives in that key's tangent plane.
const {sin,cos,hypot,PI,abs,min,max,exp,floor}=Math, T=2*PI
const {nova}=require('../../src/nebula10.cjs')
const run=require('../Rush/motion.cjs')
const [K,W,L,V,R,P,D]=['#13121E','#FAF7EF','#C4B5FF','#8663EE','#FF5429','#544097','#30244F']
const slot=T/12
const word=[...'LOVE'].map((c,i)=>({c,ang:(i-1)*slot,hit:[461,489,517,544][i],bits:[...c.charCodeAt().toString(2).padStart(8,'0')].map(Number)}))
const clamp=u=>max(0,min(1,u))
const E=(a,b,f)=>{let t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const mix=(a,b,t)=>a+t*(b-a)
const rgb=(a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t))).join(',')+')'
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const marks=word.flatMap((el,k)=>el.bits.map((on,j)=>({on,k,j,n:k*8+j,angle:(k-1)*slot+(j-3.5)*.047})))
module.exports=function orrery(g,f){
 const e=(a,b)=>E(a,b,f),move=(a,b,c)=>run(a,b,c,f)
 const landing=e(215,243),raise=move(219,266,356),look=move(308,365,418)
 const feed=move(391,435,469),release=move(539,580,642)
 const macro=feed-release,arm=move(332,373,439),spin=move(545,613,685)
 const open=move(665,695,752),pierce=move(766,830,901),exit=e(860,904)
 const tilt=.26+.91*raise-.54*look+.17*feed-.27*release+.53*open-1.06*move(712,774,846)
 const center=move(626,661,741)
 const roll=(.15-raise*.4+look*.18+macro*.13-.155*spin+.3*center-.23*pierce)*(1-exit)
 const zoom=1.05-.22*raise+.10*look+1.15*macro-.13*spin+.12*open+.51*pierce
 const heading=slot*(1-move(462,475,487)-move(490,501,515)-move(518,530,542)+1.5*release)
             -2.25*(1-raise)+1.29*sin(PI*arm)+.072*sin(PI*release)+.67*move(650,680,705)+3.24*open+1.2*pierce
 const ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
 const yoff=384*ct*zoom*1600/(1600-384*st)
 let cx=800+(162*sin(raise*PI)-143*sin(look*PI)+78*sin(release*PI)+133*sin(center*PI)-85*sin(pierce*PI))*(1-exit)
 let cy=450+62*(raise-look)+12*look-40*spin+32*open-25*sin(PI*open)
 cy-=yoff*macro+60*e(556,611)*(1-e(666,741));cx+=sr*yoff*macro
 cy=mix(cy,450,exit)
 function point(a,r,h=0){
   const x=r*sin(a),y=r*cos(a),yy=y*ct-st*h,z=y*st+ct*h
   const s=zoom*1600/max(460,1600-z)
   return [cx+s*(x*cr-yy*sr),cy+s*(x*sr+yy*cr),s,z]
 }
 const arc=(a,b,r,z=0,n=20)=>seq(n,u=>point(mix(a,b,u),r,z))
 function line(ps,c,w=1,alpha=1,fill=false){
   if(alpha<.004)return
   const ga=g.globalAlpha;g.globalAlpha*=clamp(alpha)
   g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(let j=1;j<ps.length;j++)g.lineTo(ps[j][0],ps[j][1])
   if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   g.globalAlpha=ga
 }
 function dot(q,r,c,alpha=1){
   if(r<.05||alpha<=.003)return
   const ga=g.globalAlpha;g.globalAlpha*=clamp(alpha)
   g.beginPath();g.arc(q[0],q[1],r,0,T);g.fillStyle=c;g.fill();g.globalAlpha=ga
 }
 function wash(q,r,col,alpha=1){
   if(r<1||alpha<.004)return
   const grad=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r)
   for(const [at,c] of col)grad.addColorStop(at,c)
   dot(q,r,grad,alpha)
 }
 const ring=(r,z,c,w=1,a=1)=>line(arc(0,T,r,z,128),c,w,a)
 function text(str,q,c,r,h,s,font='Consolas',weight='bold'){
   const p=point(q,r,h),u=point(q+1/r,r,h),v=point(q,r+1,h)
   g.save()
   g.transform(u[0]-p[0],u[1]-p[1],v[0]-p[0],v[1]-p[1],p[0],p[1])
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+s+'px '+font;g.fillText(str,0,0)
   g.restore()
 }
 const p0=[cx,cy]
 g.save()
 g.fillStyle=W;g.fillRect(0,0,1600,900);g.lineJoin='round';g.lineCap='butt'
 const support=landing*(1-e(758,846))
 if(support>.001){
   g.save();g.globalAlpha=support
   wash(p0,825*zoom,[[0,'#B8A6FF77'],[.6,'#CABFFA4C'],[1,'#CABFFA00']])
   for(let j=0;j<4;j++){
     ring(330+53*j,-280,K,1,.13)
     ring(550+118*j,-280,P,1.25,.18)
     for(let i=0;i<6;i++){
       let a=slot*2*i+.28-.0015*f
       line([point(a,315,-280),point(a,870,-280)],P,.8,.09)
       dot(point(a,550+118*j,-280),j===1?3:2,P,.42)
     }
   }
   for(let j=1;j<=7;j++)ring(360,-154,D,j*22*zoom,.024)
   for(let i=0;i<120;i++){
     const a=i*T/120-.0015*f
     line([point(a,553,-280),point(a,i%5===0?577:562,-280)],P,1.2,.39)
   }
   g.restore()
 }
 const body=landing*(1-e(728,835)),axis=move(216,240,260)
 if(body>.001){
   g.save();g.globalAlpha=body
   for(const r of [185,243,277,301,457,477,493]){
      ring(r*axis,-18,K,r===277?5:1.5,r===277?.76:.55)
   }
   for(let i=0;i<12;i++){
     const a=heading+i*slot
     line([point(a,201,-18),point(a,486,-18)],V,2,.51)
     dot(point(a,243,-18),5,P)
     line(arc(a+.05,a+slot-.05,471,-18),i%3?L:P,5,.8)
   }
   g.restore()
 }
 const keys=[]
 for(let j=0;j<12;j++){
   const beat=240+27.69*(j%6)
   const done=move(beat-27,beat-10,beat),vis=e(beat-27,beat-17)*(1-e(717+j%6*6,792+j%6*6))
   if(vis<.004)continue
   const swing=move(651+(j%6)*9,685+(j%6)*9,766+(j%6)*9)
   const d=max(0,f-beat)
   const a=j*slot+heading+.46*(1-done)+swing*.32
   const h=360*(1-done)+13*sin(d*.275)*exp(-d*.086)+swing*124*(j%2?1:-1)
   const shift=442*(1-done)+865*swing*swing
   const q=point(a,374+shift,h)
   keys.push({a,h,shift,vis,q,j,beat})
 }
 keys.sort((p,q)=>p.q[3]-q.q[3])
 function key({a,h,shift,vis,q,j,beat}){
   const r=372+shift,m=j===11?0:j+1,el=word[m]
   const active=el?e(el.hit-11,el.hit):0
   const force=el?active*(1-e(el.hit+2,el.hit+15)):0
   h+=8*force
   const u=a-slot*.482,v=a+slot*.482,b=r+64,t=r-64
   const A=(r,h)=>arc(u,v,r,h,12)
   g.save();g.globalAlpha=vis
   const corner=(a,col)=>line([point(a,t,h),point(a,b,h),point(a,b,h-41),point(a,t,h-41)],col,1,1,true)
   const wall=(r,col)=>line(A(r,h).concat(A(r,h-41).reverse()),col,1,1,true)
   const outer=point(a,b,h)[3]>=point(a,t,h)[3]
   wall(outer?t:b,K)
   corner(u,D);corner(v,P);wall(outer?b:t,outer?P:K)
   line(A(outer?b:t,h-34),V,3.7*zoom)
   line(A(outer?b:t,h-40),K,3*zoom)
   let p=point(u,t,h),s=point(v,b,h)
   let grad=g.createLinearGradient(p[0],p[1],s[0],s[1])
   const white=!!el||j%2===0
   const cols=white?[W,'#FFFDF4','#DED7F4']:['#423174','#20183A',K]
   cols.forEach((c,n)=>grad.addColorStop(n/2,active>.01?rgb(c,['#A88DFF','#8060DC','#593D9A'][n],active):c))
   let deck=A(b,h).concat(A(t,h).reverse())
   line(deck,grad,1,1,true);line(deck.concat([deck[0]]),K,1.55*zoom)
   const ink=white&&active<.5?K:W
   line(A(t+9,h),force>.2?R:ink,1.15*zoom,.63)
   line(A(b-9,h),ink,1.2*zoom,.5)
   if(el){
     const chosen=active>.48?W:K
     for(let i=0;i<8;i++){
       const dir=a+(i-3.5)*.047
       const at=e(el.hit-15+i*1.2,el.hit-9+i*1.2)
       const bit=el.bits[i]
       const hole=point(dir,r+35,h)
       dot(hole,4.9*hole[2],K,.15+.85*at)
       if(at>.01&&bit)dot(hole,3.73*hole[2],R,at)
       if(at>.01)text(bit,dir,chosen,r+18,h,11,'Consolas')
     }
     if(active<.5)text('0'+(m+1),a,P,r-18,h,32)
     else text(el.c,a,W,r-18,h,48+4*force,'Georgia')
   }else{
     text(['','', '', '','{','x','y','z','w',';','}'][j],a,ink,r-11,h,49)
     for(let i=-6;i<=6;i++){
       const d=a+.029*i
       line([point(d,r+42,h),point(d,r+(i%3?35:27),h)],ink,(i%3?1:2)*q[2],.86)
     }
   }
   for(const w of [u+.041,v-.041])dot(point(w,r-38,h),2.6*q[2],ink,.76)
   const flash=e(beat-3,beat)*(1-e(beat,beat+15))
   if(flash>.001)line(A(t+4,h),R,8*zoom,flash)
   g.restore()
 }
 for(const k of keys)key(k)
 const tracker=e(368,417)*(1-e(558,594))
 if(tracker>.002){
   g.save();g.globalAlpha=tracker
   const on=word.reduce((v,w)=>v+e(w.hit-15,w.hit)*(1-e(w.hit,w.hit+15)),0)
   for(const s of [-1,1]){
     const radius=s<0?287:458
     line(arc(-.257,.257,radius,14),K,13*zoom)
     line(arc(-.25,.25,radius,14),R,6*zoom)
     line([point(0,radius+17*s,14),point(.038,radius+35*s,14),point(-.038,radius+35*s,14)],R,1,1,true)
   }
   const scan=word.reduce((v,w)=>v+E(w.hit-17,w.hit,f)*(1-e(w.hit+5,w.hit+13)),0)
   if(scan>.001){
     const a=-.201+.404*scan
     line([point(a,293,16),point(a,453,16)],R,3.1*zoom,on)
     wash(point(a,374,16),95*zoom,[[0,'#FF623079'],[1,'#FF562000']],on)
   }
   g.restore()
 }
 const loaded=[572,600,627,655].map(t=>move(t-24,t-9,t+4))
 const charge=loaded.reduce((s,v)=>s+v,0)*.25
 const world=.62*move(537,631,686)+.38*charge
 const radius=(42+181*world+66*open+830*pierce*pierce)*zoom
 const development=e(430,592),hole=move(783,860,904)
 const pAxis=tilt+.22*world+spin*.18+.13*loaded[0]-.27*loaded[1]+.19*loaded[2]-.35*loaded[3]
 const ca=cos(pAxis),sa=sin(pAxis),rot=heading+.35*spin+T*pierce*.45
 function globe(a,b){
   const x=sin(a)*cos(b),y=cos(a)*cos(b),z=sin(b)
   const t=y*ca-z*sa
   return [cx+radius*(cr*x-sr*t),cy+radius*(sr*x+cr*t),sa*y+ca*z]
 }
 const core=39-8*raise-4*look+24*open-9*pierce
 if(development>.001){
   const shade=rgb('#302052',K,hole)
   wash(p0,radius,[[0,shade],[.69,rgb('#35215F',K,hole)],[.94,rgb('#6540C9',K,hole)],[.985,rgb('#987CFF',K,hole)],[1,rgb(L,K,hole)]],development*world)
   if(hole<.999){
     g.save();g.globalAlpha=development*(1-hole)
     g.save()
     g.beginPath();g.arc(cx,cy,radius,0,T);g.clip()
     wash([cx-.63*radius,cy-.65*radius],radius*1.41,[[0,'#DDD9FFED'],[.35,'#9477FFC0'],[1,'#6141FB00']],world)
     wash([cx+.69*radius,cy+.52*radius],radius*1.13,[[0,'#0B071FF8'],[.56,'#140D36AD'],[1,'#27115300']],world)
     g.restore()
     for(let j=0;j<11;j++){
       let a=j*T/22+rot
       const path=seq(96,t=>globe(a,t*T))
       line(path,L,1.15,.28)
     }
     for(let j=-5;j<=5;j++){
       const b=j*.245
       line(seq(96,t=>globe(T*t,b)),j?W:L,j?1:2,j?.24:.5)
     }
     // The eight channels of each key bend a parallel by a different
     // harmonic. All stripes are sampled on the same rotating sphere.
     const samples=seq(112,t=>{
       const a=T*t
       let b=0
       for(let i=0;i<4;i++)b+=.13*loaded[i]*sin((i+2)*a+word[i].c.charCodeAt(0)+.018*(f-570))
       return [a,b]
     })
     for(let j=-10;j<=10;j++){
       const path=samples.map(([a,b])=>globe(a+rot,b*(1+.046*j)+j*.025))
       const c=j===0?W:j<0?'#C3ADFF':'#B6DBFF'
       line(path,c,j===0?2.4:1.04,world*(j===0?.94:.29))
       if(j%2===0){
         const a=(j+10)*5
         dot(path[a],j===0?6.4:2.6,W,world)
       }
     }
     if(world>.1){
       for(let j=0;j<120;j++){
         const a=T*j/120
         const p=globe(a+rot,Math.asin(.98*sin(47*a))+.061*sin(j))
         if(p[2]>0)dot(p,(j%7?1.15:2.56)*(1+.95*pierce),W,world*p[2])
       }
     }
     for(const {on,k,j,n,angle} of marks){
       if(!on)continue
       const birth=545+k*27+j*.6
       const flight=move(birth,birth+16,birth+36)
       if(!flight)continue
       const orbit=globe(n*2.4+rot,Math.asin((n-15.5)/16))
       const emitter=point(angle+heading,405,6)
       const ray=t=>{
         const r=clamp(t*flight)
         return [mix(emitter[0],orbit[0],r)+46*sin(PI*r),mix(emitter[1],orbit[1],r)-48*sin(r*PI)]
       }
       line(seq(24,ray),V,2.6*zoom,(1-flight)*.92)
       dot(ray(1),flight<.95?6*zoom:3.5*zoom,flight<.95?R:W)
       if(flight<.95)wash(ray(1),27,[[0,'#FF4522CF'],[1,'#FF512900']])
     }
     g.restore()
   }
 }
 g.save();g.globalAlpha=1-hole
 for(let i=0;i<3;i++){
   const launch=e(215+i*27,240+i*27)
   if(!launch)continue
   const rad=(105+i*26)*zoom*(1-world)+radius*world*(1.12+i*.12)
   const theta=heading+i*T/3
   const inclined=.64+.29*sin(.75*i+f*.021)
   const curve=(a)=>{const u=rad*sin(a),v=rad*cos(a)*inclined,k=theta*.65+i
     return [cx+u*cos(k)-v*sin(k),cy+u*sin(k)+v*cos(k)]}
   const band=seq(112,t=>curve(t*launch*T))
   line(band,i===0?K:V,i===0?1.9:1.2,.67)
   if(world>.2){
     const w=world*(1-pierce)
     line(band.slice(0,55),W,2.2,.66*w)
     line(band.slice(4,27),i===0?R:V,5.3,.92*w)
     for(let j=1;j<32;j++){
       const pt=curve(j*T/32)
       dot(pt,j%4===0?3.2:1.6,i===0?P:V,.75*w)
     }
   }
   dot(curve(T*launch),5+3*i,i===0?R:V,launch)
 }
 const phrase='world.init(LOVE);'
 const letters=e(616,627)*(1-e(677,703))
 if(letters>.001){
   const step=clamp((f-616)/30)
   const rr=533+116*open
   for(let i=0;i<phrase.length;i++){
     g.globalAlpha=letters*clamp(step*phrase.length-i)
     text(phrase[i],(i-8)*.055+.069*(spin-1),i>=11&&i<=14?P:K,rr,0,42)
   }
 }
 g.restore()
 nova(g,cx,cy,core,true)
 g.restore()
}
