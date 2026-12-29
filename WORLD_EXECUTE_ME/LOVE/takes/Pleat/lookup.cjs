'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {W,E,S,clamp,mix,seq}=require('../Legato/draw.cjs')
const {selected,signal,lettering,field}=require('../Legato/prompt.cjs').layers
const {tokens,steps}=require('../Learn/trace.json')

const {abs,max,min,sin,cos,PI,hypot,round,floor,atan2}=Math
const tr=steps[0],ems=[101,146,146,146],inks=['#6341C2','#221643','#221643','#221643']
const pos=['#402388','#AF83FF','#D2BEFF','#FFF8FF']
const neg=['#B63025','#FF805D','#FFAD77','#FFF2D8']
const row=i=>260+360*i
const value=(v)=> (v<0?'-':'+')+abs(v).toFixed(4)
const data=tr.embedding.map(r=>r.map(value))
const tiles=new Map()
function type(g,ch,x,y,em,c,op=1,theta=0,sx=1){
 if(op<.015||em<2||x< -em||x>1600+em||y< -em||y>900+em||ch===' ')return
 const key=ch+c
 if(!tiles.has(key)){
   const b=createCanvas(46,72),d=b.getContext('2d')
   d.font='bold 60px "Consolas"';d.textAlign='center';d.textBaseline='middle';d.fillStyle=c
   d.fillText(ch,23,36)
   tiles.set(key,b)
 }
 const k=em/60
 g.save()
 g.globalAlpha*=clamp(op)
 g.translate(x,y);g.rotate(theta);g.scale(k*sx,k)
 g.drawImage(tiles.get(key),-23,-36)
 g.restore()
}
// Lay out a real coarse type screen inside the printed word. At the
// transition it is the same population of glyphs that becomes the vector.
function wordCells(i){
 const w=400,h=196,ink=createCanvas(w,h),a=ink.getContext('2d')
 a.textAlign='center';a.textBaseline='middle'
 a.font='bold '+ems[i]+'px "Bodoni MT"'
 a.fillText(tokens[i],w/2,h/2)
 const mask=a.getImageData(0,0,w,h).data
 const points=[],dx=i===1?4:6,dy=i===1?6:9
 for(let y=dy;y<h-dy;y+=dy)for(let x=dx;x<w-dx;x+=dx){
   let v=0
   for(let py=-2;py<=2;py++)for(let px=-2;px<=2;px++)v+=mask[((y+py)*w+x+px)*4+3]
   if(v>350)points.push([x-w/2,y-h/2,Math.min(1,.78+v/6000)])
 }
 const primary=new Set(Array.from({length:56},(_,j)=>floor((j+.5)*points.length/56)))
 return points.map(([x,y,op],id)=>{
   const b=55-floor(id*56/points.length)
   const j=(b/7)|0,k=6-b%7
   return {x,y,op,em:i===1?8.4:12.7,j,k,keeper:primary.has(id)}
 })
}
const screens=tokens.map((s,i)=>wordCells(i))
const rank=(i,j)=>i===2&&(j===4||j===5)
const emOf=(i,j)=>rank(i,j)?50:43
const column=(i,j,k)=>[row(i)+(k-3)*emOf(i,j)*.559,236+66*j]
const fold=(n,i,j)=>S(517+i*.56+j*.11,534+i*.4+j*.17,n)
function raster(g,n,d){
 const tips=selected(min(489,n))
 for(let i=0;i<4;i++){
   const p=tips[i],shade=inks[i]
   const t=S(477+i*.45,488+i*.4,n)
   d.mark(tokens[i],[p.x,p.y],p.em,shade,(1-t)*p.opacity,p.tilt,'Bodoni MT','bold')
   if(t<=0)continue
   for(const {x,y,op,j,k,em,keeper} of screens[i]){
     const pos0=p.x+x*(p.em/ems[i]),pos1=p.y+y*(p.em/ems[i])
     const a=E(486.5+.57*j+.51*i+.12*k,503+.62*j+.33*i,n)
     const text=data[i][j][k]
     const [dx,dy]=column(i,j,k)
     const tint=tr.embedding[i][j]<0?neg:pos
     const bend=sin(PI*a)
     const x1=mix(pos0,dx,a)+bend*(13*sin(.31*x)+9*(i-1.5))
     const y1=mix(pos1,dy,a)+bend*(32+11*cos(.2*y))
     const size=mix(em,emOf(i,j),a**1.83)
     const alpha=mix(op*t,1,a)*(keeper?1:1-S(.16,.79,a))
     const aim=tint[0]
     const al=alpha
     const col=S(0,.41,a)
     type(g,text,x1,y1,size,shade,al*(1-col))
     type(g,text,x1,y1,size,aim,al*col)
   }
 }
}
function headings(g,n,d){
 const r=S(489,506,n),lift=S(515,537,n)
 for(let i=0;i<4;i++){
   const p=row(i)
   const y=mix(176,119,r)-170*lift
   const c=i===2?'#A3462F':'#352060'
   const life=r*(1-S(516,532,n))
   const ty=236,bt=698
   const a=S(492+2*i,506+i,n)
   for(const h of [-1,1]){
     const x=p+h*128
     const lo=mix(ty,bt,a)+23
     const v=life*.86
     d.shape([[x-h*19,ty-23],[x,ty-23],[x,lo],[x-h*19,lo]],c,3.3,v)
     for(let j=0;j<8;j++){
       const b=tr.embedding[i][j]
       const z=ty+66*j
       if(h===1)d.shape([[x+12,z],[x+12+abs(b)*31,z]],b<0?neg[0]:pos[0],rank(i,j)?4:2.4,life*S(z-58,z+18,lo))
     }
   }
   d.mark(tokens[i],[p,y],i===0?54:68,c,life,0,'Consolas')
   d.shape([[p-116,y+52],[p+116,y+52]],c,2.4,life*.44)
 }
}
function opening(g,n,d){
 d.bg(W)
 const p=selected(n)
 field(g,d,n)
 d.alpha(1-S(485,497,n),()=>lettering(g,d,n,p,true))
 raster(g,n,d)
 headings(g,n,d)
 d.star(signal(n,p),18,true)
}

// Each component stands up from the baseline. The only opaque matter in
// these signed columns is the type itself, including the bevel and the tip.
const vectors3=tr.embedding.flatMap((r,i)=>r.map((v,j)=>{
 const hero=rank(i,j), dir=v>0?-1:1, length=abs(v)
 const tint=dir<0?pos:neg
 const at=8*i+j
 let x=[-940,-460,-74,850][i]+(j-3.5)*70
 let z=[218,278,345,360][i]+[0,108,34,115,5,118,24,126][j]
 let y=[-6,4,21,-15][i]
 if(i===2&&j>=6){x=810+(j-6)*128;z=738}
 if(hero){x=j===4?165:550;z=j===4?765:875;y=j===4?176:-434}
 return {hero,v,dir,tint,i,j,length,at,x,y,z}
})).sort((a,b)=>b.z-a.z)
function vectors(g,n,d,cam){
 const flight=S(523,550,n),dark=S(532,536,n)
 const life=1-S(567,571.8,n)
 for(const item of vectors3){
   const {hero,v,dir,tint,i,j,length,at}=item
   const t=fold(n,i,j)
   const start=[-490,-188,128,520][i]+(j-3.5)*37
   const peel=hero?S(521,529,n)*(1-S(529,543,n)):0
   const x=mix(start,item.x,flight)+dir*92*peel
   const y=item.y*flight
   const z=mix(72*sin(at*.74),item.z,flight)
   const depth=cam.eye([x,y,z])[2]
   if(depth<10)continue
   const s=hero?mix(11.4,47,flight):mix(10.5,17,flight)
   const h=48+length*(hero?mix(344,1064,flight):mix(360,891,flight))
   const face=hero?(j===4?-.23:.06):.29*sin(2*i+.62*j)
   const X=cos(face),Z=sin(face)
   const text=data[i][j],count=hero?30:round(8+length*31)
   const lift=S(.49,.96,t)
   const intensity=life*(1-(hero?0:.32)*S(538,553,n))*(hero?1:1-.37*S(523,528,n)*(1-S(538,546,n)))
   if(hero&&t>.35){
     const p=cam.map([x,y+h*dir*.53,z])
     if(p[3]>20)d.glow(p,min(478,p[2]*s*5),dir<0?'#9272FF':'#FF815C',.28*lift)
   }
   const rows=count
   const carry=hero?S(518,526,n)*(1-S(533,544,n)):0
   for(let l=0;l<rows;l++){
     const a=l/count
     const u=l===0?0:lift*a
     const tip=l>count-6
     const shift=(floor(l/4)+j)%2===0
     const ribbon=(l===0||l===count-8||l===floor(count*.47))
     const key=ribbon||tip
     const y0=y+dir*h*u
     const last=tip?count-l-1:key?3:hero?2:1
     for(let k=-last;k<=last;k++){
       const bevel=hero&&!key&&abs(k)===2?s*.63:0
       const atX=x+s*.57*k*X,atZ=z+s*.57*k*Z+bevel
       const p=cam.map([atX,y0,atZ])
       if(p[3]<38)continue
       const side=cam.map([atX+12*X,y0,atZ+12*Z])
       const theta=atan2(side[1]-p[1],side[0]-p[0])
       const fac=clamp(hypot(side[1]-p[1],side[0]-p[0])/12/p[2])
       const sz=min(246,p[2]*s)
       const seed=l===0
       const [dx,dy]=column(i,j,k+3)
       let px=mix(dx,p[0],t),py=mix(dy,p[1],t*t)
       let size=mix(emOf(i,j),sz,1-(1-t)**1.62)
       if(seed&&carry){
         const extra=carry*max(0,40-size)
         px+=extra*k*.555+dir*25*S(521,527,n)*(1-S(527,533,n))
         py=mix(column(i,j,k+3)[1],py-dir*carry*16,S(526,533,n))
         size+=extra
       }
       let a1=seed?1:S(.57+.25*a,.73+.25*a,t)
       a1*=S(60,198,p[3])*intensity
       if(hero&&!seed)a1*=S(529,535,n)
       if(a1<.012)continue
       const ch=ribbon?text[k+3]:tip?dir<0?'^':'v':abs(k)===(hero?2:1)?(dir<0?'+':'-'):text[3+(l+1+k)%4]
       const b=ribbon?3:tip?2:abs(k)===(hero?2:1)?1:shift?2:1
       if(!key)a1*=.89+.11*sin(.73*l-.22*n)
       const opacity=(seed?1:hero?.95:.86)*a1
       const pose=theta*t,ratio=mix(1,max(.35,fac),t)
       if(seed&&hero&&carry>.01){
         type(g,ch,px,py,size*1.105,'#331565',opacity*.86*carry,pose,ratio)
       }
       const light=seed&&hero?S(530.85,532,n):dark
       if(light<1)type(g,ch,px,py,size,tint[0],opacity*(1-light),pose,ratio)
       if(light>0)type(g,ch,px,py,size,tint[b],opacity*light,pose,ratio)
     }
   }
 }
}
function lift(g,n,d,cam,point2){
 if(n<498)d.alpha(1-S(485,497,n),()=>lettering(g,d,n,selected(n),true))
 if(n<515)raster(g,n,d)
 else vectors(g,n,d,cam)
 if(n<533)headings(g,n,d)
 if(n<549){
   const f=require('../Legato/cadence.cjs').time(n)
   const hit=E(492,512,n),sway=E(515,542,n)
   const x=mix(mix(1489,1157,hit),point2[0],sway)+54*S(518,527,n)*(1-S(527,537,n))-47*S(529,536,n)*(1-S(536,544,n))
   const y=mix(550+218*sin(PI*hit)-42*hit,point2[1],sway)+172*S(520,530,n)*(1-S(530,541,n))
   const op=E(533,549,n)*E(499,556,f)
   if(op>0){
     const line=seq(32,u=>cam.map(require('./path.cjs')(n-10+10*u)))
     d.shape(line,'#EC4C2B',3,op);d.shape(line,'#FFC28C',1.5,op)
   }
   d.star([x,y],18+2*hit+23*E(512,583,f),true)
 }
}
module.exports={opening,lift}
