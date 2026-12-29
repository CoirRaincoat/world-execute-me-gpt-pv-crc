'use strict'
// The orange contact is first a member of a set, then its travelling seam,
// then the foot of a tangent, then the input to the next measurement.
const {glyph}=require('./glyph.cjs')
const warm='#FF9568',cold='#B5A0FF'
const mod=(x,n)=>x-n*Math.floor(x/n)
const {nova}=require('../../src/nebula10.cjs')
const {sin:S,cos:C,abs,PI:P}=Math,T=P*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clip=x=>Math.min(1,Math.max(0,x)),mix=(x,y,q)=>x+(y-x)*q
function ease(a,b,f){const t=clip((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
function quick(a,b,f){const t=clip((f-a)/(b-a));return 1-(1-t)**4}
const unit=([x,y,z])=>{const m=Math.hypot(x,y,z)||1;return [x/m,y/m,z/m]}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const along=(a,b,d)=>[a[0]+b[0]*d,a[1]+b[1]*d,a[2]+b[2]*d]
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
function camera(yaw,pitch,roll,zoom,ox=800,oy=450,F=1780){
 const s=S(yaw),c=C(yaw),s1=S(pitch),c1=C(pitch),s2=S(roll),c2=C(roll)
 return ([x,y,z])=>{
   const a=x*c-z*s,d=x*s+z*c,Y=y*c1-d*s1,Z=y*s1+d*c1
   const k=zoom*F/Math.max(370,F-Z)
   return [ox+k*(a*c2-Y*s2),oy+k*(Y*c2+a*s2),Z,k]
 }
}
// Low-resolution Gaussian kernels are shared across frames. They tint only
// the local medium; clear pixels stay the same ink as the adjoining reel.
const {createCanvas}=require('@napi-rs/canvas')
function makeBloom(rgb){
 const s=createCanvas(96,96),ctx=s.getContext('2d')
 const gr=ctx.createRadialGradient(48,48,0,48,48,48)
 for(let j=0;j<=10;j++)gr.addColorStop(j/10,rgb+Math.round(255*(1-j/10)**2.4).toString(16).padStart(2,'0'))
 ctx.fillStyle=gr;ctx.fillRect(0,0,96,96)
 return s
}
const haze=makeBloom(V),aura=makeBloom(L),ember=makeBloom(R)
module.exports=function loomRuntime(g,f){
 const e=(a,b)=>ease(a,b,f),q=(a,b)=>quick(a,b,f)
 function glow(s,p,r,a){
   if(r<1||a<.002)return
   const save=g.globalAlpha
   g.globalAlpha=save*a
   g.drawImage(s,p[0]-r,p[1]-r,2*r,2*r)
   g.globalAlpha=save
 }
 function disc(p,r,c){
   if(r<.03)return
   if(c===R && r>4)return nova(g,p[0],p[1],r,true)
   g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,T);g.fill()
 }
 function line(a,b,c,w){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()
 }
 function ring(p,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(p[0],p[1],r,0,T);g.stroke()}
 function fill(c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
 function thread(n,fn,col,w){
   g.beginPath()
   for(let j=0;j<=n;j++){const p=fn(j/n);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 g.save();g.lineCap='butt';g.lineJoin='round'
 function wash(a,fn){if(a<.001)return;g.save();g.globalAlpha*=clip(a);fn();g.restore()}
 function skin(p,c,a){
    wash(a,()=>{g.beginPath();for(const v of p)g.lineTo(v[0],v[1]);g.closePath();g.fillStyle=c;g.fill()})
 }
 function target(p,k){
   const r=17*p[3]*k
   if(r<.2)return
   nova(g,p[0],p[1],r,false)
 }
 // Store a centre and its two neighbouring projections. Letter pitch, tangent
 // and visibility come from that strip, even at the edge-on part of a turn.
 function address(p,a,b,ch,cap,col,opacity,tilt=1){
   if(opacity<.012||ch===' '||!ch||p[0]<-100||p[0]>1700||p[1]<-100||p[1]>1000)return
   const dx=b[0]-a[0],dy=b[1]-a[1],pitch=Math.hypot(dx,dy)*.5
   const size=Math.min(cap*p[3],pitch*1.67)*tilt
   if(size<3)return
   glyph(g,ch,p[0],p[1],size,col,opacity,Math.atan2(dy,dx))
 }
 function environment(center,amount){
   glow(haze,center,821,.235*amount)
   glow(aura,[center[0]+104,center[1]-43],469,.079*amount)
 }
 // A pencil of oblique rays written by the traveller on the circumference.
 // Their points of closest approach form an empty optical stop, echoed later
 // by the opening between the exponential curve and its horizontal limit.
 function iris(cam,locate,progress,k,ax){
   if(k<=0)return
   const at=u=>locate(u)
   const q=cam(ax),port=cam([ax[0],ax[1],ax[2]-46*k])
   environment(q,k)
   const ray=(u,t)=>{
     const a=at(u), b=at(u+.383+.024*C(3*T*u)*k)
     const mid=lerp(a,b,t)
     mid[2]-=49*k*S(P*t)
     return cam(mid)
   }
   const rim=(u,r,z)=>cam([ax[0]+r*S(u*T),ax[1]-r*C(u*T),ax[2]+z])
   for(let j=0;j<3;j++){
     const r=[86,143,356][j],z=[-48,-80,-96][j]
     const m=f*.0013*(j%2?1:-1),k0=(j===2?1-e(326,387):1)*k
     wash(.42*k0,()=>thread(146,u=>rim(u,r,z),L,1.03))
     for(let i=0;i<6;i++){
       const b=i/6+m
       wash(k0*(.22+.47*clip(6*progress-i)),()=>thread(19,u=>rim(b+u*.101,r+6,z),i%2?V:L,i%3?2.5:1.5))
       const p=rim(b,r,z)
       wash(k0,()=>disc(p,(i%3?2.3:4.1)*p[3],i%2?L:W))
     }
   }
   // Opposite ends sit on the same moving hoop. No texture slides during
   // the unroll. The highlighted ray always starts on the orange emitter.
   const N=96
   for(let i=0;i<N;i++){
      const u=i/N,age=progress-u
      if(age<0)break
      const growth=ease(0,.065,age)
      const p=ray(u,0),v=ray(u,growth)
      const z=clip(.6+p[2]/490)
      const a=k*(.13+.24*z+.19*(i%4===0))
      if(i%4===0){
        skin([p,v,ray(u+.008,growth),ray(u+.008,0)],i%8?L:V,.138*k)
      }
      wash(a,()=>thread(12,t=>ray(u,t*growth),i%4?L:W,i%4?1.13:1.84))
      if(i%6===0&&age<.153){
        const h=1-ease(.072,.153,age)
        glow(ember,v,60,k*h*.89)
        wash(h*k,()=>disc(v,5*v[3],W))
      }
   }
   // The running pointer lights one of the same 96 stations. Ring marks
   // on the preceding quadrant have already cooled. Numbers sit in front
   // of the cable, so the plane visibly moves against the far aperture.
   const edge=progress*N,marks=e(222,243)*(1-e(322,365))
   for(let i=0;i<N&&marks>0;i++){
      const t=i/N,heat=clip(1-(edge-i)/22)*ease(-.4,.2,edge-i)
      const r=410+(i%8===0?27:i%4===0?14:6)+10*heat,z=127
      const v=rim(t,410,z)
      wash(marks*(.32+.65*heat),()=>line(v,rim(t,r,z),heat>.67?warm:L,1.4+heat*2))
      if(i%8===0){
        const label=String(i===0&&progress===1?96:i).padStart(2,'0')
        const p=rim(t,458,z)
        for(let j=0;j<2;j++)glyph(g,label[j],p[0]+(j-.5)*14*p[3],p[1],24*p[3],heat>.46?warm:L,marks*(.56+.44*heat))
      }
   }
   if(marks>0){
     const t=progress,p=rim(t,397,127),u=rim(t,425,127)
     glow(ember,p,56,marks*.83)
     skin([p,rim(t-.004,425,127),rim(t+.004,425,127)],warm,marks)
     wash(marks*.8,()=>line(ray(progress,0),u,warm,2.3))
   }
   const emitter=ray(progress,0)
   glow(ember,emitter,136,.65*k)
   wash(k*.83,()=>thread(19,t=>ray(progress,t*(.48-.14*C(progress*12*P))),R,3))
   target(port,k)
 }
 // This floating loop is on the forward rim. On return, braces at its
 // two ends become the two end caps of the unwound strip.
 function orbit(cam,alpha){
    const token='me.orbit(you);',rot=.19*e(157,234)
    const pos=i=>{const t=-1.26+rot+.072*i;return cam([377*S(t),-377*C(t),62])}
    for(let i=0;i<token.length;i++){
      const a=alpha*e(156+i*2.4,166+i*2.4)*(1-e(228+i*.78,243+i*.78))
      address(pos(i),pos(i-1),pos(i+1),token[i],45,i<2?warm:i>=9&&i<12?cold:W,a)
    }
 }
 const offset=e(201,222)
 if(f<222){
   fill(K)
   // The contact unfolds into one row, a lifted plane, then a torus of beads.
   const row=q(4,43),open=e(25,102),fold=e(80,159),burst=e(131,172)
   const flat=e(163,214),Z=1+.51*e(47,105)-.51*e(101,153)
   // The lens threads between the near and distant hems before the hoop closes.
   const dive=e(44,95)*(1-e(96,160))
   const cam=camera(.64*open-.88*e(103,171)+.24*flat,.73*open-.28*fold-.45*flat,
     -.24*e(26,73)+.56*e(74,158)-.32*flat,Z+.21*dive,800-95*open+95*fold+138*dive,450+42*dive,1780-550*dive)
   let pile=[],marker
   const grid=e(9,63)*(1-e(158,212))
   environment(cam([0,0,-150]),.69*grid)
   // Light propagates on the actual material coordinates. Each crest
   // excites the row, crosses the folded surface and fades into the seam.
   function pulse(u,v){
     const delay=Math.hypot(u,v*.75)*41
     let t=0
     for(const a of [8,55,110,138])t+=Math.exp(-(((f-delay-a)/5.9)**2))
     return clip(t)*grid
   }
   const silk=e(25,67)*(1-e(170,209))
   // The zero-th row is the instruction. Its neighbouring rows are coordinate
   // samples. Every third row trades its beads for its own expression.
   const phrase='me.find(you);',scan=e(21,85)
   const records=['u = i / 32;   ','v = j / 10;   ','sin(u) * r    ','cos(v) * r    ','r * cos(u)    ','r * sin(v)    ']
   const tail=Array.from({length:21},()=>[])
   for(let j=-10;j<=10;j++)for(let i=-32;i<32;i++){
     const u=i/32,v=j/10
     const enter=abs(i)*.64+abs(j)*2.26+(j?26:0)
     const appear=quick(enter,enter+20,f)
     if(!appear&&(i||j))continue
     const spread=quick(25+abs(j)*2.5,90+abs(j)*1.2,f)
     const p0=[u*658*row,v*355*spread,(148*S(u*4.5-2.9*open)+68*C(v*3.2))*open]
     const angle=P*u+.7*S(v*P)*burst*(1-flat)
     const w=(v*P+2.12*burst),t=144*(1-flat)
     const arm=292+t*C(w)
     const p1=[arm*S(angle),-arm*C(angle),t*S(w)]
     const drift=.17*S(T*u*2+v*4.1-f*.043)*silk
     const axis=lerp([0,0,1],[C(w)*S(angle),-C(w)*C(angle),S(w)],fold)
     const heat=pulse(u,v)
     const p=cam(along(lerp(p0,p1,fold),axis,drift*51+heat*32))
     if(heat>.4&&!(i%3||j%2))glow(ember,p,48*p[3],.64*heat*appear)
     const slot=tail[j+10].length;tail[j+10].push(p)
     if(i%4===0&&j%4===0)glow(haze,p,71*p[3],silk*appear*.16)
     if(j%5===0)glow(aura,p,24*p[3],silk*appear*.36)
     if(!j&&!i){marker=p;continue}
     const tier=j===0?1:j%5===0?.79:.52
     const tone=clip(.46+p[2]/480)
     const col=heat>.82?(j%3===0?'#FF9568':'#FFE5D6'):j===0?W:j%5===0?(tone>.65?W:L):tone>.77?L:tone>.37?'#A387FF':tone>.19?V:'#6050AF'
     let r=appear*(6.2*tier+3*tone)*p[3]*(j===0?1:.9-.9*flat)
     r*=1-silk*(.21+drift)
     r*=1+.49*heat
     if(!j)r=mix(r,5,flat)
     if(r<.09)continue
     const key=i+15,main=!j&&key>=0&&key<phrase.length
     const code=j!==0&&(abs(j)%3===0||abs(j)===10)
     const data=records[mod(j,records.length)],idx=mod(i+32+3*j,data.length)
     const ch=main?phrase[key]:code?data[idx]:null
     const strength=main?e(7+key*1.6,15+key*1.6)*(1-e(102+key,120+key)):
       code?appear*ease(abs(u)*.54+.023*abs(j),abs(u)*.54+.023*abs(j)+.22,scan)*(1-e(139,190)):0
     const pigment=main?(key<2?warm:key>=8&&key<=10?cold:W):
        heat>.77?warm:tone>.7?W:tone>.26?L:V
     pile.push([p,r,col,j,slot,ch,strength,main,pigment])
   }
   // Rows initially read as isolated samples. The connecting filaments
   // become visible only as the plane turns and folds into the torus.
   if(silk>.005)for(let j=0;j<=20;j++){
     const a=tail[j],strong=j%5===0
     if(a.length<2)continue
     g.globalAlpha=silk*(strong?.43:.28)
     thread(a.length-1,t=>a[Math.round((a.length-1)*t)],strong?L:V,strong?1.5:1.07)
     if(fold>.985&&a.length===64){
       g.globalAlpha*=ease(.985,1,fold)
       line(a[0],a[a.length-1],strong?L:V,strong?1.5:1.07)
     }
     g.globalAlpha=1
   }
   // Connect homologous stations across the moving laminae.
   if(grid>.001){
     for(let j=0;j<20;j++){
       const a=tail[j],b=tail[j+1]
       if(a.length!==64||b.length!==64)continue
       skin(a.concat(b.slice().reverse()),j%5?V:L,(j%5?.042:.077)*grid*e(52,90))
       for(let i=0;i<64;i+=4)wash(.23*grid,()=>line(a[i],b[i],L,1.10))
     }
   }
   const appear=e(151,213)
   iris(cam,u=>[292*S(T*u),-292*C(T*u),0],0,appear,[0,0,0])
   pile.sort((a,b)=>a[0][2]-b[0][2])
   for(const [p,r,col,j,slot,ch,strength,main,pigment] of pile){
     const row=tail[j+10]
     if(strength<.99)disc(p,r*(1-strength)*(j?.82:.94),col)
     if(strength<.001)continue
     const u=row[slot-1]||p,v=row[slot+1]||p
     address(p,u,v,ch,main?43:abs(j)===10?37:28,pigment,strength*(main?1:.89))
   }
   if(f>=189)ring([800,450],292,W,.02+4.98*offset)
   if(f>157)orbit(cam,e(157,192))
   const r=18+12*(1-q(0,14))+7*(1-e(192,209))*q(192,198)
   const k=clip([4,28,55,82,110,138,165,193].reduce((v,n)=>v+e(n,n+3)*(1-e(n+3,n+19)),0))
   if(k>0){
     const out=clip((f-(f>=28?Math.round((f-9)/27.69)*27.69:4))/24)
     glow(ember,marker,119,k*.67)
     wash(.64*k,()=>ring(marker,(r+53*out)*marker[3],'#FF936A',2.5))
   }
   nova(g,marker[0],marker[1],r,true)
   g.restore();return
 }
 // Orthogonal sections of one moving cable. Each silk has a permanent
 // azimuth, slow longitudinal drift, and its own radial travelling wave.
 // The half-cycle symmetry of the sample grid lets the hoop open opposite
 // its seam without switching a single fibre or bead on the cut frame.
 function drawStrip(curve,section,cam,point=null,shift=0){
   const n=192,step=12,M=24
   const rows=[],pieces=[]
   for(let i=0;i<=n;i++){
     const t=i/n,o=curve(t),d=unit(delta(curve(t+.00004),curve(t-.00004)))
     const {a,h,thick}=section(t,d),b=unit(cross(d,a))
     const p=cam(o),projected=cam(along(o,d,1))
     const dx=projected[0]-p[0],dy=projected[1]-p[1],len=Math.hypot(dx,dy)||1
     const nx=-dy/len,ny=dx/len,u=t+shift
     const bulk=clip(thick/11)
     const wave=T*(u*3-f*.0025)
     const turn=.36*S(wave)+.32*C(T*u*2+.007*f)+.007*f
     const warp=1+.072*S(T*u*4-.03*f)
     const A=along([0,0,0],a,(h-2.15)*1.18*warp)
     const B=along([0,0,0],b,thick*(4.4+.79*C(wave)))
     const pa=cam(along(o,A,1)),pb=cam(along(o,B,1))
     const na=(pa[0]-p[0])*nx+(pa[1]-p[1])*ny,nb=(pb[0]-p[0])*nx+(pb[1]-p[1])*ny
     const span=Math.hypot(na,nb)
     const zlen=Math.hypot(pa[2]-p[2],pb[2]-p[2])||1
     const lamp=point===null?0:Math.exp(-Math.pow(Math.sin(P*(t-point))/.36,2))
     const list=[]
     if(bulk>.001){
       for(let j=0;j<M;j++){
         const layer=j<18?0:1
         const phi=(layer?(j-18)/6:j/18)*T
         const theta=phi+turn*(layer?-1.3:1)+.11*S(wave+2*phi)
         const radius=(layer?.63:1)+.095*S(wave+3*phi)+.028*C(wave*2-phi)
         const ca=C(theta)*radius,cb=S(theta)*radius
         // Two of the original yarns run on the outside of the braid.
         // They split away in depth as the closing call casts off.
         const lead=e(302,357)*(1-e(404,443))
         const skin=along(along(o,A,ca),B,cb)
         const sign=j===3?1:j===12?-1:0
         let v
         if(sign){
           const pitch=sign*(1.54+.23*lead)*h
           const front=along(o,a,pitch)
           front[2]+=sign*(46+91*lead)*bulk
           v=cam(lerp(skin,front,bulk))
         }else v=cam(skin)
         const local=(v[2]-p[2])/zlen
         const side=((v[0]-p[0])*nx+(v[1]-p[1])*ny)/Math.max(1,span)
         const glint=.5+.5*C(T*u*4-2*phi-f*.03)
         const bright=clip(.43+.33*local-.20*side+v[2]/1340+.17*glint+.24*lamp)
         v.push(bright,local,bulk)
         list.push(v)
       }
     }
     rows.push({p,nx,ny,span,bulk,list})
   }
   for(let i=0;i<n;i+=3){
     const {p,span,bulk}=rows[i]
     const ahead=rows[i+3].p
     const dist=Math.hypot(ahead[0]-p[0],ahead[1]-p[1])
     const r=1.22*span+6
     glow(haze,p,r,Math.min(.22,.36*dist/r)*bulk)
   }
   // A depth-ordered gauze softly veils the rear arc at self crossings.
   // The optical density drops off radially so the silhouette remains open.
   for(let i=0;i<n;i+=step){
     const m=rows[i+step/2]
     pieces.push([m.p[2],i])
   }
   if(point!==null)pieces.push([cam(curve(point))[2]+82,-1])
   pieces.sort((a,b)=>a[0]-b[0])
   const inked=[],origin=point===null?null:cam(curve(point))
   const tokens=['castRay(i);                     ','i < 96      i++;                ',
                  'wave(t);        dt              ','sin(t) * r      cos(t) * r      ']
   const moteBatches=Array.from({length:8},()=>[])
   for(const [,lo] of pieces){
     if(lo===-1){
       const p=cam(curve(point))
       nova(g,p[0],p[1],18*p[3],true)
       continue
     }
     const hi=lo+step,m=rows[lo+step/2],s=m.span
     if(s>5){
       // A feathered ink mask darkens the deeper fibres at crossings.
       // Same hue as the backdrop, so uncrossed edges never leave halos.
       for(const taper of [1.04,.87,.64]){
         g.beginPath()
         for(let j=lo;j<=hi;j++){
           const v=rows[j],x=v.p[0]-taper*v.nx*v.span,y=v.p[1]-taper*v.ny*v.span
           j===lo?g.moveTo(x,y):g.lineTo(x,y)
         }
         for(let j=hi;j>=lo;j--){
           const v=rows[j];g.lineTo(v.p[0]+taper*v.nx*v.span,v.p[1]+taper*v.ny*v.span)
         }
         g.closePath();g.fillStyle=K;g.globalAlpha=.45*m.bulk;g.fill()
       }
       g.globalAlpha=1
     }
     for(const arr of moteBatches)arr.length=0
     const strands=Array.from({length:M},(_,j)=>j).sort((j,k)=>(m.list[j]||m.p)[2]-(m.list[k]||m.p)[2])
     for(const j of strands){
       const a=m.list[j]||rows[lo].list[j]||rows[hi].list[j]
       if(!a)continue
       const strong=j%3===0,power=a[4],opacity=a[6]
       const w=a[3]*(strong?1.85:1.07)*(.72+.44*power)
       const col=power>.84?W:power>.59?'#D9D2FF':power>.33?'#A18AFF':'#7954DC'
       g.beginPath()
       for(let i=lo;i<=hi;i++){
         const row=rows[i],p=row.list[j]||row.p
         i===lo?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1])
       }
       const alpha=opacity*(.16+.48*power+(strong?.18:0))
       const code=j===3||j===12,minor=j===0||j===9||j===15
       if(strong && !code && power>.29){
         g.globalAlpha=.24*alpha;g.lineWidth=4.2*w;g.strokeStyle=L;g.stroke()
       }
       g.lineWidth=w;g.globalAlpha=alpha*(code?.12:minor?.55:1);g.strokeStyle=col;g.stroke()
       // A bead never changes its strand. Fractional station indexing keeps
       // the pearl moving continuously, even under strong foreshortening.
       const period=code?3:strong?2:4
       const off=((j*.618034+f*(.027+.002*(j%6)))%1)*period
       for(let k=lo;k<hi;k+=period){
         const i=k+Math.floor(off),t=off%1,a=rows[i].list[j],b=rows[i+1].list[j]
         if(!a||!b)continue
         const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[4],b[4],t)
         const id=k-Math.floor(j*.618034+f*(.027+.002*(j%6)))*period
         const charge=.5+.5*C(id*T*29/(n/2)+j*2.947)
         const r=a[3]*mix(a[6],b[6],t)*(.96+1.23*z+1.78*charge**4)*(strong?1.29:.98)
         if(r<.26||(!strong&&j%2))continue
         if(code||minor){
           const place=Math.floor(id/period)
           const onset=341+32*mod(place,32)/32
           const trans=e(onset,onset+13)
           const label=tokens[(trans>.5?2:0)+(j===3||j===0?0:1)]
           const idx=mod(place,label.length),ch=label[idx]
           if(!code||mod(place,64)>=32)continue
           const prev=rows[Math.max(0,i-1)].list[j]||a,next=rows[Math.min(n,i+2)].list[j]||b
           const factor=(code?1.7:1.25)*period/3
           const size=Math.min(code?49:25,(code?38:21)*a[3],Math.hypot(next[0]-prev[0],next[1]-prev[1])*factor)
           const bright=clip(.68+z*.46)*abs(2*trans-1)*(1-e(396,423))
           const tone=j===3?(idx===(trans>.5?5:8)?warm:W):j===12?L:col
           if(ch!==' '&&size>3){
             const theta=Math.atan2(next[1]-prev[1],next[0]-prev[0])
             inked.push([mix(a[2],b[2],t),ch,x,y,size,tone,opacity*(code?j===3?.98:.73:.76)*bright,theta])
           }
           continue
         }
         if(r>3.45&&z>.56)glow(aura,[x,y],r*4.7,.54*clip(r-3.45))
         const bkt=Math.min(7,Math.floor(7.9*clip(z*.87+charge*.25)))
         moteBatches[bkt].push(x,y,r)
       }
     }
     g.globalAlpha=1
     for(let i=0;i<8;i++){
       const arr=moteBatches[i]
       if(!arr.length)continue
       g.beginPath()
       for(let j=0;j<arr.length;j+=3){
         g.moveTo(arr[j]+arr[j+2],arr[j+1]);g.arc(arr[j],arr[j+1],arr[j+2],0,T)
       }
       g.fillStyle=['#603ABB80','#8057E499','#8F67FFB8','#9C80FFD6','#B39BFFEA','#D4C7FF','#E7E0FF',W][i]
       g.fill()
     }
     if(m.bulk<1){
       g.globalAlpha=1-m.bulk
       thread(step,t=>rows[lo+Math.round(t*step)].p,W,5)
       g.globalAlpha=1
     }
   }
   inked.sort((x,y)=>x[0]-y[0])
   for(const [depth,ch,x,y,size,tone,alpha,theta] of inked){
     const clear=origin?ease(27,92,Math.hypot(origin[0]-x,origin[1]-y)):1
     const v=clear*(depth<0?.61:1)
     glyph(g,ch,x,y,size,tone,v*alpha,theta)
   }
 }
 if(f<443){
   fill(K)
   const wind=e(222,318),thicken=e(222,283),swing=e(238,316)
   // Pulse 96 returns on frame 318. The signal takes eight frames to
   // reach the cut on the opposite side. Release follows that event.
   const count=Math.min(96,Math.floor(96*wind))
   const fired=count===96?f-318:0
   const cut=ease(8,117,fired),squash=e(356,443),unwind=1-cut
   const advance=e(264,321)*(1-e(331,406)),surge=e(318,359)*(1-e(363,443))
   const a=-.52*swing+.52*cut
   const cam=camera(.44*swing-.44*cut,.53*swing-.53*cut,a,
       1+.205*e(228,289)-.205*e(308,359)+.103*advance+.19*surge,
       800+71*swing-71*cut+109*advance+64*surge,450+59*advance-124*surge,1780-392*advance-434*surge)
   const center=t=>{
     const r=292,x=T*(t-.5),v=unwind*x
     return [unwind<.00005?r*x:r*S(v)/unwind,
       (unwind<.00005?0:r*(1-C(v))/unwind)-r*unwind,
       376*(t-.5)*S(P*cut)]
   }
   const section=(t,d)=>{
     const u=mix(ease(t-.025,t+.05,wind),1,e(291,318))
     const angle=.14+u*(1-squash)*(.7+.51*C(3*T*t+.75*wind))
     const merge=1-e(384,443)
     const h=2.15+thicken*(u*76+1.6)*merge
     return {a:[-d[1]*C(angle),d[0]*C(angle),S(angle)],h,thick:11*thicken*u*merge}
   }
   function curve(t){return center(t+.5*(1-cut))}
   const depart=1-e(330,367)
   const irisOrigin=[0,mix(0,363,cut),0]
   iris(cam,u=>center((u+.5)%1),wind,depart,irisOrigin)
   if(f<257)orbit(cam,1)
   if(f<321){
     drawStrip(curve,section,cam,wind)
     for(let i=0;i<64;i++)if(i/64>wind+.015){const p=cam(curve(i/64));disc(p,5*p[3],W)}
   }else{
     drawStrip(center,(t,d)=>section(t+.5*(1-cut),d),cam,.5-.268*e(357,443),.5*(1-cut))
   }
   if(count===96&&f<411){
      const hit=quick(0,8,fired),a=1-e(370,411)
      for(const sign of [-1,1]){
         const t=.5+.5*sign*hit,end=cam(center(t)),d=unit(delta(center(t+.001),center(t-.001)))
         const b=cam(along(center(t),d,10))
         const rot=Math.atan2(b[1]-end[1],b[0]-end[0])
         const k=e(318,326)*a
         glow(ember,end,146,k)
         glyph(g,sign<0?'{':'}',end[0]+sign*36*C(rot),end[1]+sign*36*S(rot),74*end[3],warm,k,rot)
         for(let j=0;j<14;j++){
           const p=cam(center(t-sign*.006*j))
           wash(a*(1-j/14),()=>disc(p,4.7*p[3],j<3?W:warm))
         }
      }
   }
   g.restore();return
 }
 if(f<665){
   fill(K)
   // On release all the fibres share one ordinate. Only that limiting
   // centreline survives, and its derivative becomes the predictor.
   const rise=e(443,467),release=e(622,655)
   const a=rise*(1-release)
   // One complete wavelength between successive measurements. The carriage
   // crosses a crest at each downbeat, then dives after the corrected dot.
   // The camera follows the carriage; no phase offset cancels its progress.
   const span=1/1.49,first=.232
   const samples=module.exports.samples
   const stride=u=>span*(u-.91*S(T*u)/T)
   const run=frame=>{
      const u=clip((frame-443)/220)*4
      let t=first+stride(u)
      // Place each crossing on an actual exposure, including the widest
      // step. The small timing adjustment dies out before the next crest.
      for(const [hit,dt,catchUp] of samples){
         const age=frame-hit
         t+=(dt-stride(catchUp/55))*ease(0,catchUp,age)*(1-ease(catchUp,45,age))
      }
      return t
   }
   const point=run(f)
   const yaw=-.61*e(443,474)+.73*e(468,503)+.57*e(503,531)-.42*e(531,561)-.80*e(554,583)+.34*e(584,608)+.19*release
   const roll=-.115*e(443,479)+.245*e(467,497)-.305*e(500,525)+.025*e(525,558)-.114*e(555,582)+.334*e(582,608)-.07*release
   const pitch=.224*rise-.57*e(477,527)+.72*e(520,581)-.24*e(580,611)-.134*release
   const track=e(468,602)*(1-e(615,654))
   const kick=[443,498,553,608].reduce((sum,t)=>sum+e(t+5,t+36)-e(t+32,t+54),0)*(1-release)
   const ox=800-T*292*.268*(1-e(443,616))+155*kick
   const oy=450+11*a-36*kick+49*(e(507,524)-e(531,545))
   const cam=camera(yaw,pitch,roll,1+.292*track+.081*kick,ox,oy,1850-220*track)
   const curve=t=>[T*292*(t-point),183*a*S((t-first)*T/span-1.32),0]
   const real=t=>cam(curve(t))
   const p=real(point)
   const active=e(447,470)*(1-e(622,649))
   environment(cam([0,0,-340]),active)
   require('./sin-phase.cjs')(g,{cam,curve,a,point,first,span,active,kick,glow,haze,ember,wash,skin,thread,line,disc,ring,e})
   // Receding horizontal reference and its projection onto the sample.
   // The same short graduations become the next shot's x ruler.
   const axis=t=>cam([T*292*(t-point),248*active,0])
   const station=Math.floor(point*20)
   wash(.48*active,()=>{
     const A=axis(point),U=axis(point+.12)
     const d=unit([U[0]-A[0],U[1]-A[1],0])
     line(along(A,d,-2400),along(A,d,2400),V,1.72)
     for(let i=station-30;i<=station+30;i++){
       const h=i%4?4:9
       const x=T*292*(i/20-point)
       line(cam([x,248*active+h,0]),cam([x,248*active-h,0]),L,i%4?1.2:2.4)
     }
   })
   const exact=t=>real(point+(t-.5)*(1+3.4*a)+.268*(1-e(443,616)))
   wash(.19*a,()=>thread(720,exact,V,21))
   thread(720,exact,W,4.95)
   // The wake is drawn on the same material samples as the white wire.
   // An exposure of four frames shortens naturally at the measuring point.
   const wake=run(f)-run(f-4),tail=real(point-wake)
   const heat=clip(wake/.062)*active
   if(heat>.001){
      const trace=t=>real(point-wake*(1-t))
      const tint=g.createLinearGradient(tail[0],tail[1],p[0],p[1])
      tint.addColorStop(0,'#FF552900');tint.addColorStop(.56,'#FF6739CB');tint.addColorStop(1,'#FFDEAB')
      wash(heat*.30,()=>thread(42,trace,tint,21))
      wash(heat,()=>thread(42,trace,tint,7.5))
   }
   // Samples left behind are indexed by t, and stay on the actual wave.
   for(let i=station-30;i<=station+30;i++){
     const t=i/20,s=real(t),past=t<point
     const d=clip(abs(t-point)*30)
     wash(active*(past?.78:.58)*d,()=>{
       disc(s,i%2?4.2:6.6,K)
       ring(s,i%2?4.2:6.6,past?L:V,i%2?1.7:2.34)
     })
   }
   // Previously measured points, still attached to material addresses.
   for(const [hit,dt,catchUp] of samples){
      // The tick at the predicted time is engraved on the ruler only
      // when the carriage reaches the measured ordinate.
      const at=hit+catchUp
      const response=e(at-4,at)*(1-e(at,at+14))*active
      if(response>.001){
         const arrival=run(hit)+dt,contact=real(arrival),base=axis(arrival)
         const size=9+37*e(at-1,at+13)
         wash(response,()=>{
            glow(ember,contact,163,.75)
            ring(contact,size,'#FFC294',2.7)
            const x=T*292*(arrival-point)
            const tick=h=>cam([x,248*active+h,0])
            line(tick(-14),tick(14),warm,4.2)
            glow(ember,base,63,.72)
         })
      }
      const t=run(hit)
      const a=e(hit+12,hit+24)*(1-e(hit+38,hit+50))*active
      if(a<.005)continue
      const s=real(t)
      wash(a,()=>{disc(s,10,K);ring(s,10,warm,2.6);disc(s,3.2,W)})
   }
   // The carriage first extrapolates, observes the real position half a
   // beat later, then closes the residual. Its next dt is reduced.
   const trial=f<523?0:f<578?1:2
   const [hit,dt]=samples[trial]
   const travel=e(hit-16,hit-4),observe=e(hit-6,hit),correct=e(hit+3,hit+14)
   const show=e(hit-17,hit-10)*(1-e(hit+18,hit+25))*active
   if(show>.001){
      // Hold the observation fixed once made. The orange emitter then
      // sweeps through its actual sample while the old tangent recedes.
      const origin=Math.min(point,run(hit)),o=curve(origin),base=cam(o)
      const slope=delta(curve(origin+.0001),curve(origin-.0001))
      const predict=along(o,slope,dt/.0002)
      const sample=curve(origin+dt),s=cam(sample),tip=cam(predict)
      const moving=cam(lerp(o,predict,travel))
      const runner=cam(lerp(predict,sample,correct))
      const tangent=unit(slope),start=cam(along(o,tangent,-124)),far=cam(along(predict,tangent,65))
      wash(show,()=>{
         // The swept area between tangent and true ordinate vanishes
         // along with the measured error. Each subsequent step is smaller.
         const sampleAt=u=>curve(origin+u*dt)
         const residual=u=>cam(lerp(lerp(o,predict,u),sampleAt(u),correct))
         const wedge=[base]
         for(let j=1;j<=32;j++)wedge.push(residual(travel*j/32))
         for(let j=32;j>=1;j--)wedge.push(cam(sampleAt(travel*j/32)))
         skin(wedge,warm,.29*(1-correct))
         wash(.67*(1-correct),()=>{
            for(let j=1;j<12;j++){
              const u=j/12
              if(u>travel)break
              line(residual(u),cam(sampleAt(u)),warm,1.52)
            }
            thread(32,u=>residual(u*travel),'#FFEDCB',2.4)
         })
         line(start,far,L,1.95)
         line(base,moving,K,9.4);line(base,moving,warm,4.4)
         const anchor=axis(origin),end=axis(origin+dt)
         const mid=axis(origin+dt*.5)
         wash(.77*travel,()=>{
            g.setLineDash([5,9]);line(base,anchor,L,1.5);line(s,end,L,1.5);g.setLineDash([])
            line(anchor,end,warm,3.8)
            const theta=Math.atan2(end[1]-anchor[1],end[0]-anchor[0])
            for(const sign of [-1,1])glyph(g,sign<0?'d':'t',mid[0]+sign*11*C(theta),mid[1]+35+sign*11*S(theta),37,W,1,theta)
            for(const h of [anchor,end])line([h[0],h[1]-8],[h[0],h[1]+8],W,2.9)
         })
         wash(observe,()=>{
           const dx=tip[0]-s[0],dy=tip[1]-s[1],len=Math.hypot(dx,dy)||1
           const n=[-dy/len,dx/len,0]
           line(tip,s,K,9.5);line(tip,s,L,2.2)
           line(runner,s,warm,5.1)
           const divisions=8>>trial
           for(let i=0;i<=divisions;i++){
             const tick=cam(lerp(predict,sample,i/divisions))
             const h=i%(divisions/2)===0?12:6
             line(along(tick,n,-h),along(tick,n,h),i>=correct*divisions?W:V,2.5)
           }
           glow(aura,s,110,.56)
           target(s,.97*observe)
           if(f<hit+12)ring(s,17+26*e(hit,hit+9),L,2.1*(1-e(hit+4,hit+12)))
         })
         const head=f<hit?moving:runner
         wash(1-.7*correct,()=>disc(head,15,K))
         ring(head,16,warm,4.3)
         wash(.79*correct,()=>ring(tip,13,L,2.2))
      })
   }
   glow(ember,p,128,active*.72)
   nova(g,p[0],p[1],18*p[3],true)
   disc(p,7.3*active,'#FFD5AC')
   g.restore();return
 }
}
// Frame of observation, linear extrapolation step, frames until intercept.
module.exports.samples=[[498,.181,21],[553,.132,18],[608,.092,15]]
