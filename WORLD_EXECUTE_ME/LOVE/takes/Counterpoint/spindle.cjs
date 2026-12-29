'use strict'
// The identity from the three writes stays in a free spindle. A separate
// pair of hinged counterweights selects the front and back of the mirror.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {sin,cos,tan,abs,atan2,exp,min,max,sqrt,hypot,round,floor}=Math
const {Path2D}=require('@napi-rs/canvas')
const atlas=require('../Genesis/atlas.cjs')
const divinity=require('../Passdown/divinity.cjs')
const register=require('../Passdown/register.cjs')
const {voids}=require('./seam.cjs')
const wax='#fff8e8',ink='#281642',sky='#563779',wine='#9e4326',gold='#d68142'
function at(g,x,y,z,roll,fn){g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z);fn();g.restore()}
function bez(a,b,c,d,t){
  const k=1-t
  return k*k*k*a+3*t*k*k*b+3*t*t*k*c+t*t*t*d
}
function cross(g,x,y,r,c,w=1.35){
  line(g,[x-r,y],[x+r,y],c,w);line(g,[x,y-r],[x,y+r],c,w)
  dot(g,x,y,r*.52,r*.52,c,w)
}
function edgeType(g,s,r,mid,pitch,size,c,dir=1){
  g.save()
  g.font='600 '+size+'px Consolas';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c
  for(let i=0;i<s.length;i++){
    if(s[i]===' ')continue
    const a=mid+dir*(i-.5*(s.length-1))*pitch/r
    g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(a+dir*PI*.5);g.fillText(s[i],0,0);g.restore()
  }
  g.restore()
}
function spec(g,x,y,r){
  glow(g,x,y,4*r,4*r,'#ff742b',.7)
  glow(g,x,y,10*r,.21*r,'#ffd292',.94)
  glow(g,x,y,.32*r,3.8*r,'#fff6d7',.87)
  dot(g,x,y,r*.52,r*.52,'#fffce6')
}
// Matrices are evaluated on both faces. A real thickness is retained
// on edge, and the die on the back reads correctly as the axle rotates.
const letters={
 I:'M-65 -103H65V-90Q20 -90 20 -65V65Q20 90 65 90V103H-65V90Q-20 90 -20 65V-65Q-20 -90 -65 -90Z',
}
const plates=Object.fromEntries(Object.entries(letters).map(([k,s])=>[k,new Path2D(s)]))
const bit=b=>b.charCodeAt(0).toString(2).padStart(8,'0')
function slug(g,f,key,a){
 const on=S(12,56,f),k=1-.01*on
 g.save();g.scale(k,k)
 const p=plates[key],depth=round(on*(3+13*abs(sin(a))))
 for(let i=depth;i>0;i--){
   g.save();g.translate(-i*sin(a),.47*i);g.fillStyle=(i===depth||i===3)?'#ed9950':'#85483c';g.fill(p);g.restore()
 }
 g.fillStyle=grad(g,-84,-106,82,102,'#221236','#593984','#271238','#462663')
 g.fill(p)
 g.save();g.clip(p)
 const flash=exp(-(((f-127)/10)**2))+exp(-(((f-184)/9)**2))
 fade(g,on,()=>{
   g.fillStyle=grad(g,-98,-40,103,20,'#180e28','#432354','#25163e','#704184')
   g.fillRect(-128,-109,256,218)
   for(let j=-9;j<10;j++){
     const s=(bit(key)+' ').repeat(4)
     text(g,s,0,j*12,10,j%3?'#e9d7fd5c':'#ffbe7a9a')
   }
   const x=(f*4.6%510)-255
   g.fillStyle=grad(g,x-62,0,x+62,0,'#ff957100','#ffd9bd84','#ff957100')
   g.fillRect(x-62,-111,124,222)
   g.strokeStyle='#ffdd84';g.lineWidth=3;g.stroke(p)
   fade(g,.22*flash,()=>{g.fillStyle='#ffa45e';g.fillRect(-133,-111,266,225)})
 })
 g.restore();g.restore()
}
// The carriage eases across the axis between the two detents. The paper,
// reading tracks, die, and brass shoe are at different depths.
function carriage(f){
 const load=S(26,134,f),across=S(124,210,f),leave=S(210,276,f)
 const sweep=load-2*across+leave
 const yaw=.33*sweep
 return {dx:91*sweep,side:sin(yaw),face:cos(yaw)}
}
// One split brass crosspiece rides a continuous annular guide. Its two
// counterweights fold parallel with the shaft while changing address.
// They lock at the tip a second time at 45 degrees, exposing the arrow.
function mech(f){
 const seat=E(74,108,f),travel=E(151,185,f)
 const openA=gate(98,121,145,164,f),openB=E(164,184,f)
 const live=gate(57,95,232,278,f),park=E(214,261,f)
 const swivel=-.12*sin(PI*travel)
 const theta=PI/2-.75*PI*travel+swivel+.55*park
 const fold=sin(PI*travel)
 const cross=PI*.5*openA+PI*.25*openB
 const launch=E(83,117,f),reach=launch*(1-.37*fold)*(1-.83*park)
 const base=186,length=148+19*openB
 const end=base+reach*length
 const split=base+reach*(84+78*openB)
 const radius=reach*(78+39*openB)
 const depth=sin(PI*seat)*.06+.23*fold+.25*park
 const {side,face}=carriage(f)
 const sx=(1-depth)*face,sy=1-.06*fold-.23*park
 const shear=-.126*fold+.046*sin(PI*seat)+.098*side
 const ca=cos(theta),sa=sin(theta)
 const point=(r,d=0)=>{
    const x=r*ca-d*sa,y=r*sa+d*ca
    return [sx*x,sy*y+shear*x]
 }
 return {seat,travel,openA,openB,live,park,theta,fold,cross,reach,base,end,split,radius,sx,sy,shear,side,face,point}
}
function carve(g,f,m){
 const {live,travel,fold,theta,reach,openA,openB,radius,sx,sy,split,end,cross,shear,park}=m
 if(live<=.001)return
 fade(g,live,()=>{
   // Scribe the arc behind the sliding shoe. The shaft itself masks
   // the tick it is addressing, even in a grazing view.
   g.save();g.transform(sx,shear,0,sy,0,0)
   const glowArc=gate(78,116,206,250,f)
   for(const [r,clr] of [[232,'#956e954b'],[238,'#98526169'],[258,'#c5876148']]){
     dot(g,0,0,r,r,clr,1.2,-.95,1.79)
   }
   for(let i=0;i<=48;i++){
     const a=PI/2-i*PI*.75/48,co=cos(a),si=sin(a)
     const r=i%8?242:235
     const d=abs(a-theta),lit=exp(-88*d*d)
     line(g,[co*r,si*r],[co*253,si*253],i%8?'#98553897':'#6a3b5b',i%8?.92:1.64)
     if(lit>.02)fade(g,lit,()=>line(g,[co*239,si*239],[co*258,si*258],'#f06928',2.2))
   }
   fade(g,glowArc,()=>{
     dot(g,0,0,232,232,grad(g,0,229,163,-165,'#ff924900','#bb4a29','#ca693a'),2.9,theta,PI/2+.003)
     for(const a of [PI/2,-PI/4]){
       const x=238*cos(a),y=238*sin(a)
       dot(g,x,y,4.9,4.9,wax)
       dot(g,x,y,4.9,4.9,wine,1.7)
     }
   })
   g.restore()
   // A small separation in projection makes the bright back edge
   // visible during the turn but does not put a second arm on the disc.
   const endDepth=7+13*fold+12*park
   const pure=grad(g,0,-211,0,208,'#29174a','#48316d','#221334')
   const foot=grad(g,-158,-142,166,145,'#ce794a','#ffdc9a','#c26f46','#faae6f')
   const stem=183
   const beam=(x1,y1,x2,y2,w,c)=>{
     g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   // A straight bevel on the two counterweights is visible all the
   // way through the hinge. The interrupted filament remains inset.
   function parts(z,w,c,guide){
     g.save();g.translate(-z*(.24+fold*.45+2.68*m.side),z*.56)
     g.transform(sx,shear,0,sy,0,0)
     dot(g,0,0,188,188,c,w+2)
     if(reach>.001){
       g.rotate(theta)
       g.lineCap='butt'
       beam(stem-2,0,end,0,w,c)
       if(openB>.001)dot(g,end-3,0,(w*.45)*openB,(w*.45)*openB,c)
       if(radius>.1)for(const d of [-1,1]){
         const co=cos(cross),si=sin(cross)*d
         const x=split-radius*co,y=radius*si
         const a=split+2*co,b=-2*si
         beam(a,b,x,y,w*.94,c)
         if(guide){
           fade(g,openA+openB,()=>{
             beam(a-7*co,b+7*si,x+6*co,y-6*si,1.5,'#e28452')
             for(const dist of [10,16]){
               const xx=x+co*dist,yy=y-si*dist
               beam(xx-si*9,yy-co*9,xx+si*9,yy+co*9,1.3,'#d69a77')
             }
           })
         }
       }
       if(guide){
         const z=reach*18
         beam(188,0,end-z*.4,0,1.55,'#e28452')
         for(let i=0;i<2;i++){
           const t=i===0?split:188
           dot(g,t,0,11,11,'#301d42');dot(g,t,0,8.4,8.4,'#f3be7f',1.9)
           dot(g,t,0,4.1,4.1,i===0?R:'#ffdb9e')
         }
         const pulse=Math.max(gate(105,119,121,138,f),gate(169,183,185,199,f))
         if(pulse>.01)spec(g,split,0,10*pulse)
       }
     }
     g.restore()
   }
   parts(endDepth,30,'#653453',false)
   parts(.57*endDepth,30,foot,false)
   parts(0,31,'#774554',false)
   parts(0,28,foot,false)
   parts(0,24,pure,true)
   g.save();g.transform(sx,shear,0,sy,0,0)
   // The inset dots remain on the I byte even when the control track
   // becomes a different letter. This spindle is never written to.
   for(let i=0;i<96;i++){
     const a=i*T/96+.03
     if(abs(atan2(sin(theta-a),cos(theta-a)))<.11)continue
     const b=bit('I')[floor(i/12)]==='1'
     const r=i%12===0?177:184
     const c=i%12===0?'#ffdbab99':'#ffdca948'
     if(i%12===0)line(g,[r*cos(a),r*sin(a)],[199*cos(a),199*sin(a)],c,1.35)
     if(!b&&i%4!==0)continue
     if(i%12!==0)dot(g,188*cos(a),188*sin(a),b?1.6:1,b?1.6:1,c)
   }
   // A specular glint chases the moving arm along the rim.
   const a=theta-.09-.38*fold
   dot(g,0,0,193,193,'#ffc686ba',1.7,a-.43,a)
   spec(g,193*cos(a),193*sin(a),6+7*fold)
   // A reflection slides across the bevel as the camera passes normal.
   const shine=-1.72+1.82*m.side
   dot(g,0,0,201,201,'#fff6ccab',2.8,shine-.32,shine+.32)
   spec(g,201*cos(shine),201*sin(shine),4.8)
   g.restore()
 })
}
function die(g,f){
 const sweep=E(81,129,f),next=E(147,187,f)
 const theta=PI*(sweep+next)+.57*S(25,93,f)-.74*S(88,142,f)-.15*S(150,219,f)
 const key='I',m=mech(f)
 const on=S(17,66,f), release=E(200,276,f)
 const lean=.08*on+.26*release+.14*sin(f*.019)*on
 const drift=(-.24*E(19,106,f)+.37*E(117,195,f))*(1-.83*gate(81,116,198,257,f))
 const c=cos(theta),s=sin(theta)
 const tilt=.98-.32*release
 const a=abs(c),rx=139+42*on-13*m.live
 g.save();g.rotate(drift)
 // The fixed read yoke remains in place when the type goes edge-on.
 fade(g,on*(1-release)*(1-S(55,98,f)),()=>{
   for(let dir of [-1,1]){
     dot(g,0,0,212,212,'#7940828a',1.15,dir*.36 -.96+(dir<0?PI:0),dir*.36+.96+(dir<0?PI:0))
     for(let j=-18;j<19;j++){
       const t=(dir<0?PI:0)+j*.051
       const d=j%6?5:12
       line(g,[cos(t)*216,sin(t)*216],[cos(t)*(216+d),sin(t)*(216+d)],j%6?'#70385a91':gold,.84)
     }
     path(g,[[dir*203,-11],[dir*190,0],[dir*203,11]],wine)
     const y=dir*210
     line(g,[0,y],[0,dir*190],gold,3)
     dot(g,0,y,8,8,ink);dot(g,0,y,3.6,3.6,'#ffa451')
     for(let j=0;j<3;j++)dot(g,0,y,8+j*3,8+j*3,'#a5533890',.83)
   }
 })
 g.restore()
 carve(g,f,m)
 g.save();g.rotate(drift)
 g.transform(m.face,.098*m.side,0,1,-17*m.side,0)
 // Eight little reading windows around a fixed flange. Each is cut into
 // the same brass surface that carries its matching punch.
 for(let i=11;i>0&&on>.01&&f>=35;i--){
   g.save();g.translate(-on*i*s*1.8,on*i*.65)
   g.transform(a,lean*s*(c<0?-1:1),0,tilt,0,0)
   if(a>.003)dot(g,0,0,rx,rx,i===11||i===6?'#fcb86a':'#552846')
   g.restore()
 }
 if(a>.005){
   g.save();g.transform(a,lean*s*(c<0?-1:1),0,tilt,0,0)
   dot(g,0,0,rx,rx,grad(g,-182,-110,169,108,'#ebcdad','#fff9ed','#fffaea','#f0d7c6'))
   dot(g,0,0,rx,rx,'#98593e',1.08)
   dot(g,0,0,rx+6,rx+6,'#77517bac',1)
   fade(g,on,()=>{
     dot(g,0,0,rx-25,rx-25,'#75446c',.86)
     dot(g,0,0,rx-31,rx-31,'#b06f45',.77)
     for(let i=0;i<8;i++){
       const u=(i-3.5)*T/8-PI*.5,hot=bit(key)[i]==='1',r=rx-13
       dot(g,0,0,r,r,hot?ink:'#ddbb9d72',20,u-.366,u+.366)
       edgeType(g,bit(key)[i],r,u,10,16,hot?wax:sky)
       dot(g,(r-17)*cos(u),(r-17)*sin(u),2,2,hot?R:sky)
       for(let j=-5;j<=5;j++){
         const t=u+.063*j
         line(g,[cos(t)*(rx+1),sin(t)*(rx+1)],[cos(t)*(rx+5),sin(t)*(rx+5)],wine,.66)
       }
     }
     for(let i=0;i<4;i++)cross(g,104*cos(PI/4+i*PI/2),104*sin(PI/4+i*PI/2),5,'#96412b',.8)
   })
   fade(g,1-m.live,()=>slug(g,f,key,theta))
   g.restore()
 }
 glow(g,-s*34,-67,86,192,'#ff7124',.55*on*(1-a))
 spec(g,-s*23+rx*a,-3,3.4+7*(1-a))
 g.restore()
 // The freestanding I is proud of both faces. It stays upright during
 // the swap, while the back rim and its engraved track change sides.
 fade(g,m.live,()=>{
   g.transform(m.face,0,0,1,18*m.side,0)
   slug(g,f,key,theta)
 })
}
// A sheaf of little guide marks carries the eye from one punched
// byte into the next. Track the turning body rather than the screen.
function rails(g,f,x,y,z){
 const alpha=gate(94,111,189,219,f)
 const {dx,side}=carriage(f)
 fade(g,alpha,()=>{
   at(g,x-.46*dx,y+21*side,z*.966,-.08-.06*sin(.02*f)-.135*side,()=>{
     for(const d of [-1,1]){
       const side=d<0?'I':f<166?'F':'M'
       const active=d===1?S(92,109,f):0
       const base=d*272
       for(let j=-2;j<=2;j++){
         const h=j*39
         path(g,[[d*(235-abs(j)*5),h],[base,h],[base+d*22,h*1.27],[d*821,h*1.27]],'#86579d5c',.67)
         dot(g,base,h,2.3,2.3,wine,1)
       }
       for(let i=0;i<8;i++){
         const u=(i-3.5)*27, b=bit(side)[i],Y=135
         const h=base+d*115+u
         text(g,b,h,Y,20,b==='1'?wine:sky)
         line(g,[h,Y+17],[h,Y+20+(b==='1'?14:0)],b==='1'?wine:sky,1)
         if(b==='1')dot(g,h,Y-27,4,4,active?R:V)
       }
       const cx=base+d*115
       text(g,d<0?'const id = 0x49':'state.gender',cx,-123,18,sky)
       if(d>0)text(g,side+'  0x'+side.charCodeAt(0).toString(16).toUpperCase(),cx,-60,25,wine)
       const off=E(67,124,f)+E(149,184,f)
       const u=.13+.74*(off%1)
       if(u>.132&&u<.868)spec(g,base+u*202*d,0,4.2)
       for(let j=0;j<35;j++)line(g,[base+d*(18+j*9),-104],[base+d*(18+j*9),-102+(j%5?3:8)],gold,.7)
     }
   })
 })
}
module.exports=function spindle(g,f,ephemeris){
 const t=886+f,e=atlas.environment(t)
 const a=E(-2,95,f),p=E(192,303,f),settle=E(87,148,f)
 const {dx,side}=carriage(f)
 const near=gate(209,279,293,346,f),lift=gate(290,357,363,413,f),skim=gate(365,402,407,433,f)
 const x=208+470*a+128*settle-1125*p+dx
 const y=351+72*a+30*settle+60*p-96*gate(85,119,147,177,f)+20*gate(163,186,211,245,f)+41*gate(29,67,74,101,f)-27*side-12*gate(118,151,156,177,f)
 const z=1+1.41*a-1.035*E(56,118,f)+.048*E(145,198,f)-.41*p-.221*gate(27,68,75,112,f)+.074*gate(124,165,172,213,f)
 const night=S(338,399,f)
 if(f<399){
   const drift=.34*dx-47*near-72*lift
   at(g,800+drift,450+19*lift,1+.05*S(2,94,f)-.018*lift,.038*side-.018*near,()=>{
     g.translate(-800,-450)
     atlas.paper(g,t,e)
     atlas.rig(g,t,e)
   })
 }
 if(night>=1)voids(g,f-486)
 else if(night>0){
   // A moving terminator exposes the sky across the paper.
   const xx=1880-night*2300
   g.save()
   path(g,[[xx+290,-1],[2000,-1],[2000,910],[xx,910]],ink)
   g.clip();voids(g,f-486);g.restore()
   const pen=grad(g,xx-235,350,xx+370,535,'#a94f9300','#95559e36','#f87e5150','#bd5c5900')
   g.fillStyle=pen;g.fillRect(0,0,1600,900)
   line(g,[xx+290,-1],[xx,910],'#ffa24e',2.25)
   line(g,[xx+300,-1],[xx+10,910],'#ffecbc91',1.5)
 }
 const off=E(39,117,f)
 if(f<117){
   at(g,x,y,z,0,()=>{
     g.translate(-208,-351)
     g.save();g.translate(515*off,-6*off);divinity(g,t,e);g.restore()
     fade(g,1-S(22,55,f),()=>register(g,t,e))
   })
 }
 const orbit=E(188,306,f),pass=E(378,523,f)
 const q={
   x:2010-1117*orbit-1760*pass+98*near+56*lift,
   y:382+50*orbit-148*pass-14*near-38*lift+16*skim,
   r:302-63*orbit+18*S(309,398,f)+418*pass+34*near-16*lift+20*skim,
   near,lift,skim
 }
 if(f>=186)ephemeris(g,f,q)
 fade(g,gate(199,222,264,291,f),()=>{
    const m=mech(f),tip=m.point(m.end)
    const left=[x+tip[0]*z,y+tip[1]*z]
    // The camera is already panning left. Reach the limb before the
    // orbit sweeps past, then let the star turn into the upper meridian.
    const turn=PI+.84*E(240,296,f)
    const right=[q.x+q.r*cos(turn),q.y+q.r*sin(turn)]
    const run=.38*S(207,240,f)+.62*E(203,240,f)
    const extent=E(197,237,f)
    const para=(u,j)=>{
      const scale=sin(PI*u)*j
      return [bez(left[0],left[0]+218,right[0]-219,right[0],u)+13*scale,
              bez(left[1],left[1]-84*(1-m.park),right[1]-22,right[1],u)+35*scale]
    }
    for(let j=-1;j<=1;j++){
      const tail=E(238,284,f)*extent
      const last=seq(69,i=>para(mix(tail,extent,i/68),j))
      path(g,last,j?'#8f557487':wine,j?1.25:1.9)
      for(let i=0;i<8;i++){
        const u=E(207+j*2+i*2,238+j*2+i*2,f)
        if(u>.002&&u<.998)text(g,bit('M')[i],...para(u,j),19,j?sky:wine)
      }
    }
    const [xh,yh]=para(run,0)
    const flick=gate(194,211,214,235,f)
    if(flick>.002)spec(g,...left,18*flick)
    if(f>=240){
      const a=PI+.84*E(240,296,f-16)
      dot(g,q.x,q.y,q.r,q.r,'#ff7a3dda',4,a,turn)
      glow(g,xh,yh,75,70,'#ff7522',gate(240,248,273,285,f)*.6)
    }
    star(g,xh,yh,16,true)
 })
 if(f<304){
   rails(g,f,x,y,z)
   at(g,x,y,z,0,()=>{
     fade(g,S(17,35,f),()=>die(g,f))
   })
 }
}
