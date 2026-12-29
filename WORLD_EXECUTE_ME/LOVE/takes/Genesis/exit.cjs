'use strict'
// Start inside Rush's corridor. A retreat through the front wall exposes
// its finite sides. The red signal leaves the right portrait's pendant,
// flares at the seam, then lands outside on the next scene's axis.
const {createCanvas}=require('@napi-rs/canvas')
const hall=require('../Rush/gallery.cjs')
const {clock,S,mix,clamp,fade,grad,path,line,dot,glow,star}=require('../Refract/paint.cjs')
const {PI,sin,cos,max,min,ceil,floor}=Math
const unit=1.2,width=1920,height=1080
const world=createCanvas(width,height),room=world.getContext('2d')
const film=createCanvas(width,height),ctx=film.getContext('2d')
const image=ctx.createImageData(width,height),out=new Uint32Array(image.data.buffer)
const levels=[world,createCanvas(960,540),createCanvas(480,270),createCanvas(240,135)]
const point=(a,b,t)=>a.map((p,i)=>mix(p,b[i],t))
const curve=(a,b,c,d,t)=>a.map((p,i)=>p*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+d[i]*t**3)
const loop=p=>p.concat([p[0]])
const sample=(n,p)=>Array.from({length:n+1},(_,i)=>p(i/n))
const quad=(p,l=0,t=0,r=1,b=1)=>[p(l,t),p(r,t),p(r,b),p(l,b)]
const outline=(g,p,c,w)=>path(g,loop(p),c,w)

function lens(f){
 const open=S(1,25,f),retire=S(27,58,f),glide=S(25,57,f)
 const yaw=-.65*open-.38*retire,pitch=.45*open-.1*retire
 const x=800-69*open-664*glide-251*retire
 const y=450-26*open-147*retire-79*glide
 const r=(800-414*S(0,22,f)-55*S(14,36,f))*(1-.83*retire)
 const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch)
 const D=2800
 function project(X,Y,Z){
    const depth=X*s+Z*c
    const k=D/(D/r+.68+Y*b+depth*a)
    return [x+(X*c-Z*s)*k,y+(Y*a-depth*b)*k]
 }
 const front=(u,v)=>project(u*2-1,v*1.125-.5625,-.68)
 const side=(u,v)=>project(1,v*1.125-.5625,(u-.5)*1.36)
 const top=(u,v)=>project(u*2-1,-.5625,(v-.5)*1.36)
 return {project,front,side,top,x,y,r}
}

// Stop the *inside* dolly at the mirrored pair. Keep the outside camera
// moving. The deceleration preserves the entrance speed at frame zero.
let recorded=-1,mips,portrait
function corridor(f){
 const time=886+(f>=6?3:f-f*f/12)
 if(recorded===time)return mips
 room.setTransform(unit,0,0,unit,0,0)
 room.save()
 hall(room,time)
 room.restore()
 recorded=time
 mips=levels.map((l,j)=>{
   if(j)l.getContext('2d').drawImage(levels[j-1],0,0,l.width,l.height)
   const b=l.data()
   return {src:new Uint32Array(b.buffer,b.byteOffset,b.byteLength/4),w:l.width,h:l.height}
 })
 if(time===889){
   // A direct reflection of the same live right-hand portrait.
   const thumb=createCanvas(184,200),c=thumb.getContext('2d')
   c.drawImage(world,1468,342,258,265,0,0,184,200)
   const data=thumb.data()
   portrait={w:thumb.width,h:thumb.height,src:new Uint32Array(data.buffer,data.byteOffset,data.byteLength/4)}
 }
 return mips
}

// Inverse homography in device pixels. A single division recovers both
// projective texture coordinates for the image behind the glass.
function projectFilm(g,corners,texture){
 const [A,B,C,D]=corners.map(p=>p.map(q=>q*unit))
 const [x1,y1]=B.map((v,j)=>v-C[j]),[x2,y2]=D.map((v,j)=>v-C[j])
 const [x3,y3]=A.map((v,j)=>v-B[j]+C[j]-D[j])
 const den=x1*y2-y1*x2
 const u=(x3*y2-y3*x2)/den,v=(x1*y3-y1*x3)/den
 const [a,d]=B.map((q,i)=>q*(1+u)-A[i]),[b,e]=D.map((q,i)=>q*(1+v)-A[i])
 const [c,h]=A
 const ax=e-h*v,ay=c*v-b,az=b*h-e*c
 const bx=h*u-d,by=a-c*u,bz=c*d-a*h
 const zx=d*v-e*u,zy=b*u-a*v,zz=a*e-b*d
 const left=max(0,floor(min(A[0],B[0],C[0],D[0]))),top=max(0,floor(min(A[1],B[1],C[1],D[1])))
 const right=min(width,ceil(max(A[0],B[0],C[0],D[0]))),bottom=min(height,ceil(max(A[1],B[1],C[1],D[1])))
 if(left>=right||top>=bottom)return
 const {src,w,h:rows}=texture
 for(let y=top;y<bottom;y++){
    let i=y*width+left
    let U=ax*(left+.5)+ay*(y+.5)+az,V=bx*(left+.5)+by*(y+.5)+bz,Z=zx*(left+.5)+zy*(y+.5)+zz
    for(let x=left;x<right;x++,i++,U+=ax,V+=bx,Z+=zx){
       if(U<0||V<0||U>Z||V>Z){out[i]=0;continue}
       const iz=1/Z
       const p=U*iz*(w-1.001),q=V*iz*(rows-1.001)
       const m=p|0,n=q|0,k=m+w*n,wx=256*(p-m)|0,wy=256*(q-n)|0
       const aa=src[k],ab=src[k+1],ba=src[k+w],bb=src[k+w+1]
       const rb1=((((aa&0xff00ff)*(256-wx)+(ab&0xff00ff)*wx)>>>8)&0xff00ff)
       const rb2=((((ba&0xff00ff)*(256-wx)+(bb&0xff00ff)*wx)>>>8)&0xff00ff)
       const rb=((rb1*(256-wy)+rb2*wy)>>>8)&0xff00ff
       const green=(((aa&0xff00)*(256-wx)+(ab&0xff00)*wx)*(256-wy)+((ba&0xff00)*(256-wx)+(bb&0xff00)*wx)*wy)>>>16
       out[i]=0xff000000|rb|(green&0xff00)
    }
 }
 ctx.putImageData(image,0,0,left,top,right-left,bottom-top)
 g.drawImage(film,left,top,right-left,bottom-top,left/unit,top/unit,(right-left)/unit,(bottom-top)/unit)
}
function glass(g,cam,f){
 const {front:p,top:t,side:s,project:q,r,x,y}=cam
 const stack=corridor(f)
 const k=r/360
 const rim=(p,weight)=>{
    const poly=quad(p)
    outline(g,poly,'#241853',11*k)
    outline(g,poly,'#8977d6',8*k)
    outline(g,poly,'#ebe7ff',weight*k)
    outline(g,quad(p,.016,.022,.984,.978),'#d6c6ffb3',1.45*k)
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]])dot(g,...p(u,v),4*k,4*k,'#fff9eb')
 }
 // The floor is seen from above through the roof and right wall.
 // Its lines converge to the same vanishing points as the case.
 const floor=(u,v)=>q(2*u-1,.5625,(v-.5)*1.36)
 const rear=(u,v)=>q(2*u-1,v*1.125-.5625,.68)
 const left=(u,v)=>q(-1,v*1.125-.5625,(u-.5)*1.36)
 fade(g,S(3,15,f),()=>{
   glow(g,x,y+1.02*r,1.4*r,.125*r,'#644794',.16)
   glow(g,x,y+1.015*r,.8*r,.057*r,'#513677',.18)
 })
 path(g,quad(left),grad(g,...left(0,0),...left(1,1),'#6853b8','#bfbaef','#b19fdd'))
 path(g,quad(rear),grad(g,...rear(0,0),...rear(0,1),'#4e4493','#d7bcff','#2f235e'))
 path(g,quad(floor),grad(g,...floor(0,0),...floor(1,1),'#251c51','#493695','#251650'))
 for(let i=0;i<=16;i++){
    line(g,floor(i/16,0),floor(i/16,1),'#d5ceffaf',k)
    if(i<=11)line(g,floor(0,i/11),floor(1,i/11),'#c5b9ffbb',1.2*k)
 }
 // A procession of mirrored panes seen edge-on through the side. Their
 // bases rest on the same grid; keep the vertical return face visible.
 for(let j=0;j<6;j++){
    const z=.92-.16*j
    const pane=(u,v)=>q(.59+.36*u,-.27+.62*v,(z-.5)*1.36)
    path(g,quad(pane),grad(g,...pane(0,0),...pane(.2,1),'#22184abf','#8e81d2af','#4a33a8ce','#392776c8'))
    fade(g,.82*S(8,15,f),()=>projectFilm(g,quad(pane),portrait))
    outline(g,quad(pane),'#eee6ffcd',1.46*k)
    line(g,pane(.96,.02),pane(.96,.98),'#fff8f3bb',1.6*k)
    line(g,pane(.6,.98),pane(1,.98),'#ffba96b6',1.55*k)
 }
 for(const j of [1,0])line(g,t(j,1),floor(j,1),'#584491',3*k)
 line(g,t(0,1),floor(0,1),'#faedff',1.8*k)
 line(g,floor(0,1),floor(1,1),'#e4d5ff',2*k)
 // The roof is lit by the outside paper. Corner glints and angled bands
 // continue from one face to the next and terminate at the bevel.
 path(g,quad(t),grad(g,...t(0,0),...t(1,1),'#fef4ffa8','#ae98ff77','#eddefa82'))
 for(let i=1;i<12;i++){
    line(g,t(i/12,0),t(i/12,1),'#fff8ff8a',1.2*k)
    if(i<8)line(g,t(0,i/8),t(1,i/8),'#fffaff6a',1*k)
 }
 path(g,quad(s),grad(g,...s(0,.1),...s(1,.85),'#a082ff76','#5d3d9e42','#48398c59'))
 const shear=.17*S(8,45,f)
 for(const [a,b,color] of [[.13,.16,'#fffaff54'],[.171,.34,'#fffaff30'],[.4,.411,'#fffaff35'],[.7,.76,'#fffaff27']]){
    for(const face of [t,s])path(g,[face(a,0),face(b,0),face(b+shear,1),face(a+shear,1)],color)
 }
 for(let j=1;j<8;j++)line(g,s(j/8,0),s(j/8,1),'#ece5ff68',k)
 for(let j=1;j<=5;j++)line(g,s(0,j/6),s(1,j/6),'#e2dcff61',k)
 rim(t,3.7);rim(s,2.4)
 projectFilm(g,quad(p),stack[r>510?0:r>249?1:r>120?2:3])
 fade(g,S(0,7,f),()=>{
   const sheen=grad(g,...p(.2,.2),...p(1,.95),'#fff0ff09','#f5efff00','#977aff22')
   path(g,quad(p),sheen)
   rim(p,3)
   line(g,p(0,0),p(1,0),'#fff9f1',3.6*k)
   line(g,p(1,0),p(1,1),'#fff7ed',3.4*k)
   const flash=S(8,12,f)
   fade(g,flash,()=>line(g,t(0,1),p(0,0),'#fff5ef',3.4*k))
   // Sweep of the paper caught in the front glass during the turn.
   g.save()
   g.beginPath()
   for(const [i,pt] of quad(p).entries())i?g.lineTo(...pt):g.moveTo(...pt)
   g.closePath();g.clip()
   const offset=1.26-1.94*S(8,30,f)
   for(const [u,w,c] of [[offset,.12,'#faf6ff14'],[offset+.145,.025,'#fff7ff20'],[offset-.16,.017,'#fff7ff10']]){
     path(g,[p(u,0),p(u+w,0),p(u+w+.44,1),p(u+.44,1)],c)
   }
   g.restore()
   // A small refracted grid on the hallway floor ends at the front lip.
   for(let j=-10;j<=10;j++){
      line(g,p(.5+j*.05,.975),p(.5+j*.011,.691),'#e1d3ff65',1.12*k)
      if(j>=0){
         const v=.68+.292*((j/10)**1.72)
         line(g,p(.016,v),p(.984,v),'#ccc6ff39',1.3*k)
      }
   }
   for(const end of [p(0,0),s(0,1),...(f>=10?[s(1,0),t(0,1)]:[])]){
      glow(g,...end,39*k,13*k,'#fff4ff',.54)
      dot(g,...end,4.1*k,4.1*k,'#fffcf6')
   }
 })
}

function pulse(g,cam,f){
 if(f<11||f>=67)return
 const {front:p,side:s}=cam
 const launch=p(.8571,.4541),joint=s(0,.59),edge=s(1,.43)
 const landing=[783,435]
 // The attachment point on a receding wall continues to move even after
 // the head breaks out. Only the part of the trail inside the wall moves
 // with the chamber. Once outside, the signal follows the new scene.
 const head=t=>{
    if(t<=29)return curve(launch,p(.644,.565),p(.82,.744),joint,clamp((t-17)/12))
    if(t<=34)return curve(joint,s(.17,.626),s(.465,.477),edge,(t-29)/5)
    if(t<42)return curve(edge,point(edge,[1234,198],.675),[1314,248],[1122,177],(t-34)/8)
    const a=clamp((t-42)/12)
    return curve([1122,177],[929,107],[783,314],landing,a*(1+a*(1-a)))
 }
 // Until the signal has detached, keep the pulse travelling on the same
 // optically projected plane as the earring, with light cast on the edge.
 const enter=S(11,19,f),absorb=1-S(54,66,f)
 const hit=S(26,29,f)*(1-S(30,36,f)),breakout=S(30,34,f)*(1-S(34,39,f))
 const charging=S(45,54,f)
 const [x,y]=head(f)
 fade(g,enter*absorb,()=>{
    for(const [surface,u,v,lit] of [[p,1,.59,hit],[s,1,.43,breakout]]){
       if(!lit)continue
       const xy=surface(u,v)
       fade(g,lit,()=>{
          line(g,surface(u,0),surface(u,1),'#ff8e51',8)
          line(g,surface(u,0),surface(u,1),'#fff5b8',3)
          glow(g,...xy,136,127,'#ff6840',.77)
          glow(g,...xy,183,6,'#ffce97',.9)
       })
    }
    const tail=max(17,f-13+7*S(41,55,f))
    if(f>17){
       const trace=sample(66,t=>head(mix(tail,f,t)))
       for(const [c,w,a] of [['#ff7143',22,.21],['#ec4422',12,.99],['#ffbd6f',7,.98],['#fff7cf',3.6,.99]]){
          fade(g,a,()=>{
            for(let i=0;i<11;i++){
              const thickness=w*(.16+.84*S(0,9,i))
              path(g,trace.slice(6*i,6*i+7),c,thickness)
            }
          })
       }
    }
    const r=17+7*hit+8*breakout+13*charging+7*sin(PI*charging)
    glow(g,x,y,r*4,r*4,'#ff5c2c',.65)
    glow(g,x,y,r*1.8,r*1.9,'#ff4c1b',.86)
    glow(g,x,y,r*4.7,r*.15,'#ffc482',.95)
    star(g,x,y,r,true)
 })
}
module.exports=function exit(g,f,e){
 if(f<0||f>=67)return
 g.save()
 if(f===0){hall(g,886);g.restore();return}
 g.lineCap='round';g.lineJoin='round'
 const cam=lens(f)
 if(f<53)glass(g,cam,f)
 clock(2658+f)
 pulse(g,cam,f)
 g.restore()
}

