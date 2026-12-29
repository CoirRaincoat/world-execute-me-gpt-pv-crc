'use strict'
const {painter,seq,between,E,S,mix,clamp,W,L,H,T}=require('./draw.cjs')
const {sin,cos,PI,abs,atan2,hypot,min,max,exp,floor}=Math
const {corpus}=require('../Learn/trace.json')
const words=corpus.slice(1).filter(line=>line.endsWith(' you'))
const type='Bodoni MT'
// The six pairs do not grow radially. A shared trace branches into different contexts.
// From the side the unopened leaves form a spiral above the instruction ring.
const pattern=[
// origin X,Y  tip X,Y    depth   width  bend   germinate, catch
 [142,-341, 366,-595,   -86, 55,-51, 951,1002],
 [145,-276, 569,-503,   -64, 68,-67, 943, 997],
 [169,-223, 751,-355,   -22, 71,-47, 934, 986],
 [175,-155, 784,-138,    22, 71,-61, 925, 975],
 [168, -88, 714,  44,    -8, 65,-30, 941, 993],
 [134, -35, 553, 182,   -28, 50,-15, 952,1006]]
const blade=words.map((line,i)=>{
 const j=i%6,hot=i<6,side=hot?-1:1
 const [x,y,X,Y,z,width,bend,launch,peak]=pattern[j]
 const lag=hot?0:(j===3?4.5:2.8)
 return {i,j,line,hot,side,x,y,X:X*(hot?.944:.937),Y,z,width,bend,begin:launch+lag,hit:peak+lag,delay:j*1.35,warm:j===3}
})
const flare=(a,r)=>exp(-((a/r)**2))
const scope=(pt,n,dx,dy)=>[pt[0]+cos(n)*dx-sin(n)*dy,pt[1]+sin(n)*dx+cos(n)*dy]
function sparkle(g,x,y,R,c,a,dir){
 const {alpha,shape,glow,ball}=painter(g)
 alpha(a,()=>{
   glow([x,y],R*2,c,.74)
   for(const phi of [dir,dir+PI*.5]){
     const r=phi===dir?R:R*.49
     shape([[-r,0],[0,-1.9],[r,0],[0,1.9]].map(([a,b])=>scope([x,y],phi,a,b)),W,0,.96)
   }
   ball([x,y],2.8,W)
 })
}
module.exports=function leaves(g,f,camera,w){
 const paint=painter(g),{star,glow,mark,alpha,shape,grad,ball}=paint
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f),bell=(p,r)=>flare(f-p,r)
 const {project,focus:[cx,cy]}=camera
 const draw=[]
 const open=e(936,1010)
 const halo=e(940,1006)
 // Local arclength and the time since the growing tip passed determine
 // which part has opened. Width develops behind the tip. No scaled sprites.
 for(const item of blade){
   const {i,j,hot,side,delay,hit,begin,warm}=item
   const p=clamp((f-begin)/(hit-begin))
   const front=.29*S(0,.66,p)+.71*E(.18,.94,p)
   const unfold=E(.2,1,p)
   const flip=e(1052+delay*.43,1097)
   const settle=bell(hit,7.3)
   const visible=s(begin,begin+7)*(1-e(1065,1087))
   if(visible<=.001)continue
   const row=Array.from({length:8},(_,k)=>w((i+1)%8,k))
   const phase=side*PI*.27+j*.48
   const {x:rx,y:ry,X,Y,z,width,bend}=item
   const len=hypot(X-rx,Y-ry),nx=-(Y-ry)/len,ny=(X-rx)/len
   const rootRise=E(begin-7,begin+29,f)
   const swing=sin(PI*front)
   function at(u,v=0){
     const l=u*front
     const uu=max(0,sin(PI*u)),m=min(6,floor(l*7))
     const value=mix(row[m],row[m+1],S(m,m+1,l*7))
     const age=E(.21+.43*l,.55+.45*l,p)
     const tip=u*u*(1-age)
     const angle=phase+2.4*l+PI*front
     const span=width*uu**.82*front*(.043+.957*age)
     const float=sin(f*.057+phase+u*2)
     const wave=bend*sin(l*PI)+9*sin(2*PI*l)+float*4+value*11
     // An unfurling end bends back on itself; the root is already fixed.
     const curve=wave+span*v+tip*swing*(12+43*cos(angle))
     const x0=mix(93,rx,rootRise),y0=mix(-35,ry,rootRise)
     const lift=58*swing*sin(phase-1.25+l*2.45)
     let x=side*(mix(x0,X,l)+curve*nx+7*l*settle-37*tip*swing+.035*halo*l*X)
     let y=mix(y0,Y,l)+curve*ny+6*settle*nx+12*(1-open)*side
     let Z=mix(-127,z,l)+uu*(52*age*(1-abs(v))+v*42+value*20)+lift+72*swing*tip*sin(angle)
     if(flip>0){
        const a=flip*(.19+.53*l)
        const dy=y+160
        y=dy*cos(a)+x*sin(a)-160
        x=x*cos(a)-dy*sin(a)
        Z+=260*flip+108*v*uu*sin(PI*flip)
     }
     // Each root winds behind the new moon. At the rim the visible part
     // of a leaf is tangent to the orbit, so no row of cut ends is exposed.
     // A lingering wide shot needs the tips to keep growing after the
     // letters have settled. Use the projected scale to retain safe edges.
     const magnification=camera.focus[2]
     const xp=.92+.023*e(951,1009)+.026*e(1009,1050)
     const yp=.817+.073*e(954,1006)+.055*e(1006,1053)
     const opening=E(924,973,f)
     const horizontal=mix(.77,xp/magnification,opening)
     const vertical=mix(.71,yp/magnification,opening)
     const pt=project(x*horizontal,y*vertical,Z)
     if(f<=1053)return pt
     const fold=e(1053+delay*.47,1075+delay*.27)
     const nest=fold*(1-S(0,.84,u))
     const ex=mix(cx,800,e(1052,1086)),ey=mix(cy,450,e(1052,1086))
     const a0=(hot?PI:0)+side*(j-2.5)*PI/6+flip*.54
     const r0=20+sin(PI*fold)*52
     const inner=[ex+r0*cos(a0),ey+r0*sin(a0),pt[2],pt[3]]
     return between(pt,inner,nest)
   }
   const mid=seq(40,u=>at(u)),top=seq(40,u=>at(u,-1)),bottom=seq(40,u=>at(u,1))
   const pearl=warm?'#FFF2DB':i%3?'#F0EAFF':'#FFF9FF'
   const color=warm?(hot?'#FF956B':'#99B2FF'):(j%2?'#9F91FF':'#C0B2FF')
   const ink=warm?(hot?'#A73245':'#3C46B1'):(j%2?'#342680':'#6445B8')
   draw.push({...item,visible,mid,top,bottom,at,unfold,front,settle,pearl,color,ink,depth:mid[21][3]})
 }
 draw.sort((a,b)=>a.depth-b.depth)
 // Branches remain connected to the source while the surface is still
 // too thin to carry a sentence. The visible groove becomes the fold.
 for(const item of draw){
   const {side,j,mid,color,visible,unfold,front}=item
   const start=project(side*76,-37,-91)
   const end=mid[0]
   const center=project(side*(96+7*j),-115-32*(3-j),-117)
   const light=visible*(1-e(986,1012))*(.87-.41*unfold)
   for(let i=-1;i<=1;i++){
      const path=seq(18,u=>[0,1].map(k=>mix(mix(start[k],center[k],u),mix(center[k],end[k],u),u)+(k?.35:1)*i*6*sin(PI*u)))
      shape(path,i?color:W,i?1.15:1.45,light*(i?.5:.88))
   }
   glow(end,38,color,.38*light)
 }
 for(const item of draw){
   const {i,j,visible,mid,top,bottom,at,front,unfold,settle,pearl,color,ink,begin,hit,hot}=item
   const tip=mid[40],root=mid[0],closed=1-unfold
   const spec=bell(hit-8,7)+.42*bell(hit+39,13)
   alpha(visible,()=>{
     const sil=top.concat(bottom.slice().reverse())
     const glass=grad(root[0],root[1],tip[0],tip[1],'#21103D',ink,'#24174F',ink,color)
     shape(sil,'#130E2A',0,.76*unfold)
     shape(sil,glass,0,.3+.23*unfold)
     shape(top.concat(mid.slice().reverse()),color,0,.09+.13*spec)
     shape(bottom.concat(mid.slice().reverse()),'#171136',0,.27)
     // Eight notches encode projected values. A narrow travelling reflection
     // runs ahead of the coloured edge and turns back once, after settling.
     for(let k=0;k<8;k++){
       const idx=k*5,near=k%2?top:bottom,far=k%2?bottom:top
       const flash=flare(f-hit+18-k*2.28,4.4)+.49*flare(f-hit-23+k*2.15,5.2)
       const h=abs(w(i%8,k))
       shape([near[idx],near[idx+5],mid[idx+5]],pearl,0,(.013+.042*h+.15*flash)*unfold)
       shape([far[idx],far[idx+5],mid[idx]],color,0,(.014+.085*h+.11*flash)*unfold)
       const u=(k+.5)/8
       shape([at(u,-.98),at(u,-.89+h*.23)],pearl,1.48,.7*unfold)
     }
     for(const [path,weight] of [[top,1],[bottom,.75]]){
       shape(path,color,14+6*spec,(.1+.13*spec)*weight)
       shape(path,color,5,(.32+.25*spec)*weight)
       shape(path,pearl,1.9+1.1*settle,.99*weight)
     }
     shape(mid,color,4.1,.27)
     shape(mid,pearl,1.05,.24+.5*closed)
     for(let h=0;h<3;h++){
       const w=1.01+.066*h+.082*closed
       const line=seq(24,u=>at(u,-w))
       shape(line,pearl,h===0?1.75:.94,h===0?.83:.34)
     }
     for(let b=0;b<2;b++){
       const u=clamp((f-begin-12-4*b)/(hit-begin-10))
       const head=at(u,-1),flash=sin(PI*u)
       shape(seq(14,v=>at(max(0,u-v*.32),-1)),pearl,3.8,flash)
       glow(head,67,color,.89*flash)
       ball(head,3.2,W,flash)
     }
     const shooting=sin(PI*front)
     if(shooting>0){
       glow(tip,74,color,.92*shooting)
       shape(mid.slice(32),W,2.5,shooting*.84)
     }
     ball(tip,2.2+settle*2+shooting*2.6,pearl)
     glow(tip,53+46*settle,color,.47+.43*settle)
     sparkle(g,...tip.slice(0,2),62,pearl,settle,atan2(tip[1]-cy,tip[0]-cx)+PI/2)
   })
 }
 for(const item of draw)inscribe(g,f,item,paint)
 return draw
}
function inscribe(g,f,item,paint){
 const {alpha,mark,shape,glow}=paint
 const {line,hot,hit,at,delay}=item
 const show=E(hit-20,hit-6,f)*(1-E(1051+delay*.19,1067+delay*.21,f))
 if(show<.002)return
 const words=line.split(' '),poses=seq(40,u=>at(mix(item.j===0?.307:.165,.914,hot?1-u:u)))
 const length=[0]
 for(let i=1;i<poses.length;i++)length.push(length[i-1]+hypot(poses[i][0]-poses[i-1][0],poses[i][1]-poses[i-1][1]))
 const atDistance=l=>{
   const i=max(0,min(39,length.findIndex(n=>n>=l)-1))
   return between(poses[i],poses[i+1],(l-length[i])/max(.001,length[i+1]-length[i]))
 }
 alpha(show,()=>{
  g.save()
  g.font='italic bold 100px "'+type+'"'
  const sizes=words.map((word,i)=>g.measureText(word).width*.01*(i===3?1.06:1))
  const unit=sizes.reduce((n,m)=>n+m,0)+.69
  const em=min(item.warm?43:36,length[40]*.91/unit),done=S(hit-6,hit+1,f)
  let offset=(length[40]-unit*em)*.5
  for(let k=0;k<4;k++){
     const entrance=E(hit-19+k*4.8,hit-12+k*4.8,f)
     const end=offset+sizes[k]*em
     const p=atDistance(offset),q=atDistance(end),m=atDistance((offset+end)/2)
     const angle=atan2(q[1]-p[1],q[0]-p[0])
     g.save();g.translate(m[0],m[1]);g.rotate(angle);g.globalAlpha*=entrance
     const c=hot?'#FFB49D':'#C7DFFF'
     if(k===3){
       glow([0,0],em*1.78,c,.58*flare(f-hit,4))
       shape([[-sizes[k]*em/2,em*.38],[sizes[k]*em/2,em*.38]],c,1.6,1-done)
     }
     g.shadowColor='rgba(14,9,39,'+(.94*show)+')';g.shadowBlur=7
     mark(words[k],[0,0],k===3?em*1.06:em,k===3?c:'#F3EFFF',k===3?done:.8,0,type,'italic bold')
     g.restore()
     offset=end+.23*em
  }
  g.restore()
 })
}
