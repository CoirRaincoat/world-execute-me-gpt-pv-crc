// Two orthogonal trunnions. Split each annular shell at z=0 to paint
// the back bearing first, the smaller nested instrument, then the front.
const dragon=require('./dragon.cjs')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const ink='#312C48',lilac='#E5DEFB',iris='#5D43B1',metal='#847DA1'
const {PI:P,sin:S,cos:C,abs}=Math,T=2*P
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=(a,b,f)=>{const u=clamp((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
function stop(f,a,b){
  const q=clamp((f-a)/(b-a))
  return q*q*(3-2*q)+.055*S(P*q)*S(P*q)*S((q-.36)*T)
}
const rebound=(f,at)=>{let d=f-at;return d<0?0:S(d*.24)*Math.exp(-.108*d)*(1-smooth(15,30,d))}
const id=[[1,0,0],[0,1,0],[0,0,1]]
function turn(M,axis,a){
 const c=C(a),s=S(a),i=(axis+1)%3,j=(i+1)%3,m=M.slice()
 m[i]=M[i].map((v,k)=>c*v+s*M[j][k])
 m[j]=M[j].map((v,k)=>c*v-s*M[i][k])
 return m
}
const pt=(m,x,y,z=0)=>[0,1,2].map(i=>m[0][i]*x+m[1][i]*y+m[2][i]*z)
function grad(g,x,y,X,Y,colors){
 const c=g.createLinearGradient(x,y,X,Y)
 colors.forEach((a,i)=>c.addColorStop(i/(colors.length-1),a));return c
}
function seg(g,a,b,c,w){
 g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function disk(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()
}
function plane(g,m,z){
 const [u,v,n]=m
 g.transform(u[0],u[1],v[0],v[1],z*n[0],z*n[1])
}
function arc(g,r,a,b,c,w){
 g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(0,0,r,a,b);g.stroke()
}
function bevel(g,m,r,a,z0,z1,c){
 // Extruded half cylinder. The front half is the exterior, the rear is
 // the inner wall of the opening. Wall thickness persists when edge-on.
 g.beginPath()
 const [u,v,n]=m
 for(let side=0;side<2;side++){
   let z=side?z1:z0
   for(let i=0;i<=96;i++){
     let q=a+(side?96-i:i)*P/96,x=r*C(q),y=r*S(q)
     g.lineTo(x*u[0]+y*v[0]+z*n[0],x*u[1]+y*v[1]+z*n[1])
   }
 }
 g.closePath();g.fillStyle=c;g.fill()
 g.lineWidth=1.3;g.strokeStyle=K;g.stroke()
}
const zero=m=>Math.atan2(-m[0][2],m[1][2])
function bearing(g,m,r,a,start,end,w,stops){
 const u=C(a),v=S(a)
 const x=pt(m,start*u,start*v),y=pt(m,end*u,end*v)
 const dx=x[0]-y[0],dy=x[1]-y[1],d=Math.hypot(dx,dy)||1
 const sx=dy/d*w*.5,sy=-dx/d*w*.5
 const c=grad(g,x[0]-sx,x[1]-sy,x[0]+sx,x[1]+sy,stops)
 seg(g,x,y,K,w+2.6);seg(g,x,y,c,w)
}
function shell(g,m,r,width,d,style,front,spin){
 const rr=r-width,a=zero(m)+(front?0:P),s=m[2][2]<0?-d:d
 const silver=[K,metal,W,metal,ink,K,L,ink,K]
 const sheen=grad(g,-r,-r*.26,r,r*.29,silver)
 const purple=grad(g,-r,-r*.6,r,r*.6,[K,iris,V,L,lilac,V,iris,K])
 const face=grad(g,-r,-r,r*.9,r*.9,[ink,K,ink,K,'#393451',K,ink])
 if(!front)bevel(g,m,rr,a,-d,d,sheen)
 if(abs(m[2][2])>.001){
   g.save();plane(g,m,s)
   arc(g,r-width*.5,a,a+P,style===1?purple:face,width+.5)
   arc(g,r,a,a+P,K,1.8);arc(g,rr,a,a+P,K,1.8)
   arc(g,r-2.3,a,a+P,style===1?W:L,1.55)
   arc(g,rr+2,a,a+P,style===0?V:W,1.4)
   if(style===0){
     // Perforated vernier. Its cardinal lozenges rotate inside the cage.
     g.lineCap='butt'
     for(let j=0;j<3;j++){
       g.beginPath()
       for(let i=0;i<180;i++){
         if((i%15===0?2:i%5===0?1:0)!==j)continue
         const t=i*T/180+spin
         if(S(t-a)<0)continue
         const x=C(t),y=S(t)
         const R0=r-5,R1=R0-[4,9,15][j]
         g.moveTo(x*R0,y*R0);g.lineTo(x*R1,y*R1)
       }
       g.strokeStyle=j===2?W:L;g.lineWidth=[1.4,2.4,3.8][j];g.stroke()
     }
     arc(g,rr+6,a,a+P,metal,.95)
   }else if(style===1){
     for(let i=0;i<32;i++){
       const t=T*i/32+spin*.4
       if(S(t-a)<0)continue
       const x=(r-width*.5)*C(t),y=(r-width*.5)*S(t)
       disk(g,x,y,i%4?1.7:4,K)
       if(!(i%4))disk(g,x,y,1.75,W)
     }
   }
   g.restore()
 }
 if(front)bevel(g,m,r,a,-d,d,sheen)
}
function jewel(g,m,a,start,end,r,front){
 const p=pt(m,end*C(a),end*S(a))
 if((p[2]>=0)!==front)return
 const silver=[K,metal,W,metal,ink]
 bearing(g,m,r,a,start,end,15,silver)
 bearing(g,m,r,a,start+5,start+13,23,silver)
 const p0=pt(m,start*C(a),start*S(a))
 const [x,y]=p0
 disk(g,x,y,r,K);disk(g,x,y,r-2.5,grad(g,x-r,y-r,x+r,y+r,[ink,L,W,ink,K]))
 disk(g,x,y,r*.57,K);disk(g,x,y,r*.34,V);disk(g,x-r*.15,y-r*.15,2,W)
}
function cameo(g,m,f){
 const r=253,d=12,n=m[2][2]
 const h=zero(m)
 const rim=grad(g,-259,-91,254,88,[K,iris,L,V,ink,K,V,L,iris])
 // A black enamel medallion with the same motif on the two faces.
 // As the pendant turns over, the reverse is pressed in violet.
 if(abs(n)>.001){
   g.save();plane(g,m,n>=0?d:-d)
   if(n<0)g.scale(-1,1)
   disk(g,0,0,r,K)
   arc(g,r-4,0,T,n>0?L:W,2.7)
   arc(g,r-9,0,T,iris,3.4)
   arc(g,r-13,0,T,W,1.2)
   g.save()
   disk(g,0,0,r-17,n>=0?K:iris);g.clip()
   g.scale(.557,.557);g.translate(-890,-417)
   dragon(g,1.8+(f-228)/47,n>=0?[W,L,V,K]:[W,lilac,L,K])
   g.restore()
   g.restore()
 }
 bevel(g,m,r,h,-d,d,rim)
}
module.exports=function vision5(g,f){
 g.save()
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(f<=228){g.restore();return}
 const door=460*smooth(228,266,f)
 g.beginPath();g.rect(0,450-door,1600,2*door);g.clip()
 g.fillStyle=W;g.fillRect(0,0,1600,900)
 g.translate(800,450);g.lineCap='butt';g.lineJoin='round'
 const intro=1-smooth(234,305,f), align=1-smooth(392,428,f)
 const pulse1=rebound(f,345),pulse2=rebound(f,399)
 const a=stop(f,305,347),b=stop(f,319,355)
 const c=stop(f,373,410),d=stop(f,361,400)
 const dx=.76*intro+.32*align+.28*S(P*stop(f,261,311))+.18*pulse1-.26*pulse2
 const dy=-.65*intro-.21*align-.27*pulse1+.16*pulse2
 const ra=dx+P*(a-c), rb=dy+P*(b-d)
 const roll=.32*intro+.51*S(P*b)-.5*S(P*c)+.17*pulse1-.1*pulse2
 const zoom=1+.205*intro+.065*S(a*P)+.065*S(d*P)+.018*pulse1+.016*pulse2
 // The inner axle carries its own inertia. As the outside ring goes edge
 // on, the central portrait lags behind it instead of collapsing to a line.
 const lag=-.54*intro-.175*align-.99*S(a*P)+.84*S(c*P)
           +.46*S(b*P)-.42*S(d*P)+.32*pulse1-.25*pulse2
 const base=turn(id,0,ra),fork=turn(base,1,rb),plate=turn(turn(fork,0,lag),2,roll)
 const marker=-.75*intro+P*(stop(f,309,353)-stop(f,365,406))
 seg(g,[-802,0],[802,0],K,4)
 g.scale(zoom,zoom)
 // Deliberately uncluttered axis caps either side of the outer gimbal.
 for(const a of [0,P]){
   bearing(g,base,10,a,361,392,16,[ink,W,L,metal,K])
   bearing(g,base,10,a,373,381,23,[K,metal,W,ink,K])
 }
 const pin=pt(base,399*C(marker),399*S(marker))
 function markerAt(front){
   if((pin[2]>=0)!==front)return
   const [x,y]=pin
   const neck=pt(base,363*C(marker),363*S(marker))
   seg(g,neck,pin,K,5)
   disk(g,x,y,19,R)
 }
 const spin=.56*intro+.83*(a-c)+.52*(b-d)
 function layer(front){
   if(!front)markerAt(false)
   if(!front)shell(g,base,369,26,7,0,false,spin)
   if(!front)for(let a of [P/2,-P/2])jewel(g,base,a,301,351,15,false)
   if(!front)shell(g,fork,311,16,7,1,false,-spin)
   for(let a of [0,P])jewel(g,fork,a,252,303,14,front)
   if(front)shell(g,fork,311,16,7,1,true,-spin)
   if(front)for(let a of [P/2,-P/2])jewel(g,base,a,301,351,15,true)
   if(front)shell(g,base,369,26,7,0,true,spin)
   if(front)markerAt(true)
 }
 layer(false);cameo(g,plate,f);layer(true)
 g.restore()
}
