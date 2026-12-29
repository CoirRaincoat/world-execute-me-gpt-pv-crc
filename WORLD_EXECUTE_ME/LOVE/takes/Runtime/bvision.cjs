'use strict'
const {glyph}=require('./glyph.cjs')
// Three nested optical axes. Every filament has fixed phase coordinates.
// Segments crossing the z=0 plane split at the actual crossing, so light
// passes in front of and behind the silhouette without opacity jumps.
const dragon=require('../../src/dragon.cjs')
const {nova}=require('../../src/nebula10.cjs')
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const lilac='#E5DEFB',iris='#5D43B1'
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

function fog(g,x,y,r,colour,alpha){
 if(alpha<=.001)return
 const c=g.createRadialGradient(x,y,0,x,y,r)
 c.addColorStop(0,colour+'e2');c.addColorStop(.26,colour+'85')
 c.addColorStop(.55,colour+'37');c.addColorStop(1,colour+'00')
 g.save();g.globalAlpha*=alpha;disk(g,x,y,r,c);g.restore()
}
const N=200
function wave(g,m,f,outer,open,landing){
 const [u,v,n]=m
 const radius=outer?349:291
 const count=outer?21:15
 const time=(f-228)*.026
 const winding=outer?1:-1
 const drift=winding*time
 const swell=1+.32*(C((f-332)*P/55)**6)
 const spread=(outer?22.5:17.5)*swell*(1-.29*landing)
 const beat=outer?2:3
 const purple=grad(g,-radius,-radius*.46,radius,radius*.47,
   outer?['#41267E',V,'#AC91FF','#46239B',V,'#7152D2','#3E2679']:[V,'#381C8A',V,'#9174E4','#6543BD'])
 const silver=grad(g,-radius,radius*.18,radius,-radius*.23,
   outer?['#C9BEFF','#B294FF','#FDFBFF',L,'#F1EAFE']:['#EDDEFF',W,L,W,'#B8A9F9'])
 const ribbons=[],flakes=[]
 for(let j=0;j<count;j++){
   const p=j/(count-1)-.5,phase=p*P
   const a0=drift*(1+.18*p)+.36*p
   const path=new Float32Array((N+1)*3)
   for(let i=0;i<=N;i++){
     const a=(i%N)*T/N+a0,co=C(a),si=S(a)
     const twist=beat*a-drift+.42*S(a+drift)
     const bend=spread*(S(twist)*S(phase)+.43*C(twist+phase))
     const flow=4.3*C(3*a+phase*1.7+drift)+3.6*S(5*a-3*phase+drift)
     const r=radius+bend+flow
     const z=spread*(1.05*C(twist)*S(phase)+.62*S(phase+twist))+.4*flow
     const x=co*r,y=si*r
     const X=path[3*i]=u[0]*x+v[0]*y+n[0]*z
     const Y=path[3*i+1]=u[1]*x+v[1]*y+n[1]*z
     const Z=path[3*i+2]=u[2]*x+v[2]*y+n[2]*z
     // The strand's comb of dots advances with the wave, never resampled.
     if(i<N&&i%8===j%8){
       const luminous=.5+.5*C(4*a-2.3*drift+phase)
       const shell=j%6===0
       const r0=.65+luminous*(shell?1.58:.49)
       flakes.push([X,Y,Z,r0,shell])
     }
   }
   ribbons.push(path)
 }
 // Collected point species fill the outer toroidal caustic, following
 // the same rotation and a helix rather than screen-space white noise.
 for(let j=0;j<301;j++){
   let a=T*j/301+drift*.58,phase=j*2.39996322973+drift
   const tight=.5+.5*C(4*a-drift)
   const d=spread*(.72+.46*S(j*1.051))*(.54+.58*tight)
   const r=radius+d*C(phase)+4*S(5*a-drift)
   const x=C(a)*r,y=S(a)*r,z=d*S(phase)
   flakes.push([u[0]*x+v[0]*y+n[0]*z,u[1]*x+v[1]*y+n[1]*z,u[2]*x+v[2]*y+n[2]*z,
     .45+1.1*tight*(.5+.5*S(j*3.23)),j%7===0])
 }
 return front=>{
   g.save()
   g.lineJoin='round';g.lineCap='round'
   // Split by geometric depth, retaining continuity at fractional vertices.
   for(let j=0;j<count;j++){
     const points=ribbons[j]
     g.beginPath()
     let inside=(points[2]>=0)===front
     if(inside)g.moveTo(points[0],points[1])
     for(let i=3;i<=N*3;i+=3){
       const x=points[i],y=points[i+1],z=points[i+2],next=(z>=0)===front
       if(inside!==next){
         const t=z/(z-points[i-1])
         const X=x+t*(points[i-3]-x),Y=y+t*(points[i-2]-y)
         if(next)g.moveTo(X,Y);else g.lineTo(X,Y)
       }
       if(next)g.lineTo(x,y)
       inside=next
     }
     const edge=j===0||j===count-1
     const light=j%4===2
     if(edge||j===(count>>1)){
       g.globalAlpha=.065*open;g.lineWidth=10;g.strokeStyle=V;g.stroke()
     }
     g.globalAlpha=open*(front?.91:.72)*(edge?.98:light?.88:.69)
     g.strokeStyle=light?silver:purple
     g.lineWidth=edge?1.95:light?1.8:1.05
     g.stroke()
   }
   for(let layer=0;layer<3;layer++){
     g.beginPath()
     for(const [x,y,z,r,lit] of flakes){
       if((z>=0)!==front)continue
       if(layer===0?(!lit||r<=1.52):lit!==(layer===2))continue
       const size=layer===0?r*2.8:r
       g.moveTo(x+size,y);g.arc(x,y,size,0,T)
     }
     g.globalAlpha=open*(layer===0?.13:front?.85:.68)
     g.fillStyle=layer===0?L:layer===2?W:front?iris:V
     g.fill()
   }
   g.globalAlpha=1
   // The received symbols rotate with the gimbal in front of and behind
   // the portrait. Each ring has its own 3-D plane and angular speed.
   const Lr=outer?367:266,str=outer?'turn(me);+-':'(){}[]'
   const n=outer?72:48
   for(let i=0;i<n;i++){
      const a=T*i/n+drift*.8
      const b=pt(m,Lr*C(a),Lr*S(a))
      if((b[2]>=0)!==front)continue
      const dx=v[0]*C(a)-u[0]*S(a),dy=v[1]*C(a)-u[1]*S(a)
      const w=Math.hypot(dx,dy)
      glyph(g,str[i%str.length],b[0],b[1],outer?21:18,outer?'#392864':'#6043BC',open*(front?.88:.56)*w,Math.atan2(dy,dx),w)
   }
   g.restore()
 }
}
function cameo(g,m,f,open){
 const r=243,d=7,n=m[2][2],h=Math.atan2(-m[0][2],m[1][2])
 const face=g.createRadialGradient(-84,-125,7,-37,-23,r+49)
 face.addColorStop(0,n>0?'#4A317E':'#8261DA')
 face.addColorStop(.56,n>0?'#211D38':'#563CA2')
 face.addColorStop(1,n>0?K:'#29214A')
 if(abs(n)>.001){
   g.save();plane(g,m,n>=0?d:-d)
   if(n<0)g.scale(-1,1)
   disk(g,0,0,r,face)
   g.save();g.beginPath();g.arc(0,0,r-1.2,0,T);g.clip()
   g.scale(.577,.577);g.translate(-890,-417)
   dragon(g,1.8+(f-228)/47,n>=0?[W,L,V,K]:[W,lilac,L,K],ctx=>{
     seg(ctx,[921,523],[921,538],K,4)
     nova(ctx,921,552,21,false)
   })
   g.restore()
   arc(g,r-1,0,T,lilac,2)
   g.globalAlpha=.82*open;arc(g,r+5.8,0,T,V,1.1)
   g.globalAlpha=.54*open;arc(g,r+8,0,T,L,.92)
   g.restore()
 }
 const rim=grad(g,-248,-76,259,52,[iris,V,L,W,L,V,iris,L,W])
 g.beginPath()
 const [u,v,normal]=m
 for(let j=0;j<2;j++){
   const z=j?d:-d
   for(let i=0;i<=98;i++){
     const a=h+(j?98-i:i)*P/98
     const x=r*C(a),y=r*S(a)
     g.lineTo(x*u[0]+y*v[0]+z*normal[0],x*u[1]+y*v[1]+z*normal[1])
   }
 }
 g.closePath();g.fillStyle=rim;g.fill()
 g.lineWidth=.84;g.strokeStyle=iris;g.stroke()
}

// Match the two ecliptics of the receiver to those of the gyroscope.
// One turn carries twenty-four split indices, later hinged into day tiles.
function escapement(g,f,opacity,marker,spread){
 if(opacity<.001)return
 g.save()
 const alignment=smooth(378,427,f)
 const phase=.18*C(.035*(f-242))*(1-alignment)
 g.globalAlpha=.46*opacity
 arc(g,398,0,T,iris,1.9)
 arc(g,407,0,T,V,1.1)
 for(let j=0;j<24;j++){
   const a=j*T/24+phase,b=a+T/24,hot=.5+.5*C(a-marker)
   g.globalAlpha=opacity*(.39+.61*hot)
   arc(g,381,a+.009,b-.009,j%2?V:iris,2.2)
   for(let k=0;k<4;k++){
     const theta=a+k*T/96,h=k===0?18:k===2?10:5
     seg(g,[384*C(theta),384*S(theta)],[(384+h)*C(theta),(384+h)*S(theta)],k===0?iris:V,k===0?2.43:1.44)
   }
   if(j%6===0){
      g.globalAlpha=opacity*.84
      disk(g,398*C(a),398*S(a),5.4,K)
      disk(g,398*C(a),398*S(a),2.7,W)
   }
 }
 g.globalAlpha=opacity*.35
 arc(g,433,marker+.04,marker+T*.22,V,1.3)
 arc(g,433,marker+P+.04,marker+T*.72,V,1.3)
 g.restore()
}
module.exports=function vision10(g,f){
 g.save()
 const rollIn=smooth(190,223,f)
 const t=clamp((f-190)/32),travel=t*t*(3-2*t)
 const origin=800+527*1884/2305*(1-travel)
 const born=smooth(194,227,f)
 const open=smooth(193,222,f),landing=smooth(394,428,f)
 const axis=smooth(194,223,f),thickness=1.55+2.45*landing
 const spread=800*(1-(1-axis)**2)
 const slide=smooth(428,470,f),sink=smooth(438,464,f)
 const field=smooth(192,222,f)
 if(f<428){
   // One expanding field of light passes the lens through the receiver.
   if(field<1){
      const line=field*1620+1
      const gr=g.createRadialGradient(origin,450,0,origin,450,line)
      gr.addColorStop(0,W);gr.addColorStop(.76,W);gr.addColorStop(.90,'#DDD2FFDA');gr.addColorStop(1,'#CDC1FF00')
      g.fillStyle=gr;g.fillRect(0,0,1600,900)
   }else{g.fillStyle=W;g.fillRect(0,0,1600,900)}
 }
 g.translate(origin,450)
 g.rotate(.096*slide)
 g.scale(1,1-.609*slide)
 g.lineCap='butt';g.lineJoin='round'
 fog(g,48,160,610,V,.10*open*(1-sink))
 if(axis>0&&f<441){
   g.save();g.globalAlpha=1-smooth(411,441,f)
   seg(g,[-spread-2,0],[spread+2,0],K,thickness);g.restore()
 }
 const intro=1-smooth(234,305,f), align=1-smooth(392,428,f)
 const pulse1=rebound(f,345),pulse2=rebound(f,399)
 const a=stop(f,305,347),b=stop(f,319,355)
 const c=stop(f,373,410),d=stop(f,361,400)
 const wake=smooth(212,254,f)
 const dx=(.76*intro+.32*align+.28*S(P*stop(f,261,311))+.18*pulse1-.26*pulse2)*wake
 const dy=(-.65*intro-.21*align-.27*pulse1+.16*pulse2)*wake
 const ra=dx+P*(a-c), rb=dy+P*(b-d)
 const roll=(.32*intro+.51*S(P*b)-.5*S(P*c)+.17*pulse1-.1*pulse2)*wake
 const zoom=1+.205*intro+.065*S(a*P)+.065*S(d*P)+.018*pulse1+.016*pulse2
 const lag=(-.54*intro-.175*align-.99*S(a*P)+.84*S(c*P)
           +.46*S(b*P)-.42*S(d*P)+.32*pulse1-.25*pulse2)*wake
 const base=turn(id,0,ra),fork=turn(base,1,rb),plate=turn(turn(fork,0,lag),2,roll)
 const marker=-.75*intro*wake+P*(stop(f,309,353)-stop(f,365,406))
 const scale=.741+(zoom-.741)*rollIn
 g.scale(scale,scale)
 const energy=open*(1-sink)
 const reach=smooth(194,228,f)
 const pin=pt(base,399*C(marker)*reach,399*S(marker)*reach)
 const outer=wave(g,base,f,true,energy,landing)
 const inner=wave(g,fork,f,false,energy,landing)
 function markerAt(front){
   if(f>=428)return
   if(f>=234&&abs(marker)>.012){
      // Track the physical pin. Its projected arc reverses with the plate.
      g.save()
      g.globalAlpha=.88*smooth(234,255,f)
      const step=a=>pt(base,399*C(a),399*S(a))
      const mid=step(marker*.5)
      if((mid[2]>=0)===front){
        g.beginPath()
        for(let j=0;j<=90;j++){
          const b=step(marker*j/90)
          g.lineTo(b[0],b[1])
        }
        g.strokeStyle='#D9532D';g.lineWidth=2.9;g.stroke()
        for(let j=1;j<=12;j++){
          const a=P*j/12*(marker<0?-1:1)
          if(abs(a)>abs(marker))break
          seg(g,step(a),pt(base,410*C(a),410*S(a)),'#D9532D',2.3)
        }
      }
      g.restore()
   }
   if((pin[2]>=0)!==front)return
   const [x,y]=pin
   nova(g,x,y,19*reach+22*(1-reach),true)
 }
 escapement(g,f,smooth(205,238,f)*(1-smooth(429,449,f)),marker,spread)
 markerAt(false)
 outer(false);inner(false)
 if(born>0&&sink<1){
    g.save()
    const lens=(1-sink)
    g.scale(lens,lens)
    if(born<1){
      g.beginPath();g.arc(0,0,254*born,0,T);g.clip()
    }
    cameo(g,plate,f,open)
    g.restore()
 }
 inner(true);outer(true)
 if(f<226&&born>0){
    g.globalAlpha=(1-born)*.77
    arc(g,254*born+2,0,T,iris,2.71)
    g.globalAlpha=1
 }
 markerAt(true)
 g.restore()
}


