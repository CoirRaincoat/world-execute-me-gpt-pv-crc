'use strict'
// A stressed shutter: the focal word is fixed while its twelve contexts fan
// out in depth. A dolly through the counter of the o takes us into orbit.
const {painter,rig,seq,between,E,S,mix,clamp,W,L,H,T}=require('./draw.cjs')
const {sin,cos,PI,abs,atan2,hypot,min,max,exp,floor}=Math
const {corpus}=require('../Learn/trace.json')
const words=corpus.slice(1).filter(line=>line.endsWith(' you'))
if(words.length!==12)throw Error('Training contexts changed')
const type='Bodoni MT'
const blade=words.map((line,i)=>{
 const j=i%6,hot=i<6,side=hot?-1:1,polar=(j-2.5)*PI/6
 const a=hot?PI-polar:polar
 const order=[0,1,2,2,1,0][j]
 const delay=order*6.2+(j<3?0:2.5)+(hot?.5:0)
 const hit=981+delay*1.62
 return {i,j,line,a,hot,side,delay,hit}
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
module.exports=function tableau(g,f,t,w){
 const paint=painter(g),{star,glow,mark,alpha,shape,grad,ball}=paint
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f),bell=(p,r)=>flare(f-p,r)
 const land=e(904,922),stand=e(950,1018)
 const cx=800+17*(1-land)-12*sin(PI*stand),cy=450+15*(1-land)-14*sin(PI*stand)
 const pull=e(917,1056),z=.94-.24*pull,travel=1/(1-.94*e(1058,1111))
 const lens=rig(cx,cy,z*travel,-.081*(1-stand),.345*(1-stand),-.125*(1-stand)+.036*sin(PI*stand),1610/z)
 const field=e(903,914)*(1-e(1073,1097))
 const focus=[cx,cy]
 // Near and far are moving even when the main silhouette holds its width.
 alpha(field,()=>{
  glow(focus,845,'#503694',.39+.22*stand)
  g.save();g.translate(cx,cy);g.scale(1,.45)
  glow([0,0],920,'#6F4CE3',.38*e(934,993))
  g.restore()
  for(let k=0;k<3;k++){
    const rad=1000+k*487,depth=-415-378*k
    const phi=f*.002*(1+k*.37)-.38*pull
    const at=(a,v=0)=>lens((rad+v)*cos(a),(rad+v)*.61*sin(a),depth)
    const back=e(917+k*3,963+k*4)*(1-e(1052,1088))
    if(back<.003)continue
    for(let m=0;m<12;m++){
      const a=phi+T*m/12
      shape(seq(22,u=>at(a+.438*u)),L,1.15,back*(k===1?.2:.115))
      for(let h=0;h<7;h++){
        const p=a+h*.06
        shape([at(p),at(p,h?7:25)],h?L:H,1.25,back*(h?.23:.53))
      }
    }
  }
 })
 if(f<952){
   const light=1-e(905,924)
   glow([cx,cy],734,'#B264FF',.76*light)
   glow([cx-70,cy+31],503,'#FF6537',.81*light)
   g.save();g.translate(cx,cy+48*light);g.scale(1,.096)
   glow([0,0],1230,'#FFDABA',.82*light)
   glow([0,0],697,'#FFFBE5',.89*light)
   g.restore()
   shape([[cx-1100,cy+48*light],[cx+1100,cy+48*light]],W,3.3,.84*light)
   require('./impulse.cjs')(g,f,cx,cy)
 }
 // The first stroke is light only. The folded glass catches up two accents later.
 const draw=[]
 const split=(side,n)=>{
   const phase=S(907,933,n)
   const reach=448+152*S(930,976,n)+112*E(961,992,n)
   return [cx+19*(1-phase)+side*reach*phase,
           cy-15*(1-phase)+side*((-90+186*S(934,989,n))*phase-46*sin(PI*phase))]
 }
 for(const item of blade){
   const {i,j,a,hot,side,delay,hit}=item
   const eta=f-delay
   const bud=S(910,953,eta)
   const unfold=.25*S(935,972,eta)+.75*E(948,990,eta)
   const charge=sin(PI*unfold)
   const grow=E(911,952,eta)
   const flip=e(1057+delay*.3,1093)
   const settle=bell(hit,6)
   const warm=j===(hot?2:3)
   const visible=(warm?s(915,928):s(910+delay,922+delay))*(1-e(1071,1096))
   if(visible<=.001)continue
   const row=Array.from({length:8},(_,k)=>w((i+1)%8,k))
   // Close around the optical axis at first. A set of twelve tangent vectors
   // tilts up in depth, then spreads radially. Correct projected diameter at
   // full extension, letting only the weaker rear reflection slide inwards.
   function at(u,v=0){
     const uu=sin(PI*u)
     const m=min(6,floor(u*7)),value=mix(row[m],row[m+1],S(m,m+1,u*7))
     const stretch=S(935+u*4,984+u*5,eta)
     const b=.16*S(922,966,eta)+.84*E(946+u*2,989+u*2,eta)
     const cone=mix(.07,.46,bud)
     const width=uu**.715*(.202+.028*u)*(.09+.91*stretch)
     const origin=.302+.018*bell(967,29)+.009*sin(PI*e(987,1062))
     const len=.995+.032*cos(a*4-.37)+.008*settle
     const d=mix(origin,len,u)+.009*uu*v+.012*value*uu
     const r=mix(cone*d,d,b)
     const opening=a-.305*(1-stretch)+.204*(1-u)**2-.12*uu+.007*sin(f*.069+j)*uu+.017*v
     const phi=opening+width*v+flip*(.59+.93*u)
     const cr=cos(phi),sr=sin(phi)
     const sideY=j<3?-1:1
     const wind=sideY*uu*(31+21*u)*sin(.072*f+u*4+j*.5)
     const skirt=72*sideY*uu*(1-stretch)
     let x=758*cr*r+side*(1-b)*(53*uu+43*bud)
     let y=(297+98*stand)*sr*d*(.18+.82*grow)+skirt+sideY*44*charge*uu+wind*.063
     x*=mix(.36,1,grow)
     const Z=uu*(.88-abs(v))*113+value*uu*28+uu*v*63+charge*168*sin(a*2+u*2)
          +(1-b)*grow*d*(467*cos(a+.6)+127*cos(3*a))
          +d*22*cos(3*a)+sin(PI*flip)*260*v
     const k=mix(1,1/z,.35+.65*stretch)
     const q=lens(x*k,y*k,Z)
     if(!warm||f>=992)return q
     // These two rays are pulled directly from the o by the departing lights.
     const [ex,ey]=split(side,f)
     const load=s(915,936)
     const core=194*load
     const u2=u**.66
     const px=cx+side*core+u*(ex-cx-side*core)+side*28*v*uu
     const py=cy+u2*(ey-cy)+side*uu*(v*(11+37*s(927,965))+36+48*bell(933,13))*load
     return between([px,py,.9,81],q,e(966,992))
   }
   const mid=seq(40,u=>at(u)),top=seq(40,u=>at(u,-1)),bottom=seq(40,u=>at(u,1))
   const pearl=warm?'#FFF2DB':i%3?'#F0EAFF':'#FFF9FF'
   const color=warm?'#FF956B':(j%2?'#9F91FF':'#C0B2FF')
   const ink=warm?'#A73245':(j%2?'#342680':'#6445B8')
   draw.push({...item,visible,mid,top,bottom,at,bud,unfold,settle,pearl,color,ink,depth:mid[21][3],eta})
 }
 draw.sort((a,b)=>a.depth-b.depth)
 for(const item of draw){
   const {i,j,a,visible,mid,top,bottom,at,bud,unfold,settle,pearl,color,ink,eta,hit,hot}=item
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
       shape([near[idx],near[idx+5],mid[idx+5]],pearl,0,(.013+.068*h+.28*flash)*unfold)
       shape([far[idx],far[idx+5],mid[idx]],color,0,(.014+.12*h+.14*flash)*unfold)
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
       const u=clamp((eta-910-4*b)/29)
       const head=at(u,-1),flash=sin(PI*u)
       shape(seq(14,v=>at(max(0,u-v*.32),-1)),pearl,3.8,flash)
       glow(head,67,color,.89*flash)
       ball(head,3.2,W,flash)
     }
     ball(tip,2.2+settle*2,pearl)
     glow(tip,53+46*settle,color,.47+.43*settle)
     sparkle(g,...tip.slice(0,2),62,pearl,settle,atan2(tip[1]-cy,tip[0]-cx)+PI/2)
   })
 }
 // A field of perforations spans the spaces between adjacent tips. It is
 // left behind in the focal plane once the visible word has been printed.
 alpha(e(965,1006)*(1-e(1056,1088)),()=>{
   for(const p of draw){
     const q=draw.find(q=>q.i!==p.i&&cos(q.a-p.a)>.85&&sin(q.a-p.a)>0)
     if(!q)continue
     const a=p.mid[40],b=q.mid[40]
     const pt=u=>[mix(a[0],b[0],u)+.031*(a[0]+b[0]-2*cx)*sin(PI*u),
                  mix(a[1],b[1],u)+.031*(a[1]+b[1]-2*cy)*sin(PI*u)]
     for(let k=1;k<15;k++)ball(pt(k/15),k%5?1.2:2.35,k%5?L:W,.62)
   }
 })
 for(const item of draw)inscribe(g,f,item,paint)
 const anchor=1-s(1055,1075)
 const settle=e(904,920)
 const body=(154-15*s(920,1007)+19*bell(926,11))*(1+1.94*(1-settle))
 const ypos=cy-14-23*(1-settle)+33*e(929,954)
 if(f<1076){
  alpha(anchor,()=>{
    const home=s(921,961)
    const r=body*(.99-.04*home)
    g.save();g.translate(cx,ypos);g.scale(1,.62)
    glow([0,0],body*2.6,'#0B0821',.91*s(911,927))
    glow([0,0],body*2.3,'#18102D',.94*s(911,926))
    g.restore()
    glow([cx,ypos],212,'#724ADA',.46*home)
    const lift=e(933,963)
    g.save()
    g.shadowColor='#100B26';g.shadowBlur=8
    mark('I still miss',[cx,cy-55+12*(1-lift)],54,'#ECE3FF',lift,0,type,'bold')
    g.restore()
    g.save();g.translate(cx,ypos);g.rotate(-.024*(1-settle))
    g.shadowColor='rgba(188,149,255,'+(.61*anchor)+')';g.shadowBlur=26
    mark('you',[0,0],r,'#FFFFF9',1,0,type,'italic bold')
    g.restore()
    if(f<920){
      const l=s(904,915)
      glow([cx,cy+18],176,'#FFE1AF',1-l)

    }
  })
 }
 const target=e(1055,1094)
 if(f>=1040){
   const c=e(1055,1085)
   const r=mix(22,318,target)
   const x=cx,y=mix(cy+22,450,c)
   alpha(c,()=>{
     glow([x,y],r*2.61,'#AD9BFF',.43)
     ball([x,y],r,grad(x,y-r,x,y+r,W,'#FFF8E9',W))
     g.save();g.beginPath();g.arc(x,y,r,0,T);g.clip()
     ball([x-r*2.2*e(1064,1097),y-r*.23],r*.985,grad(x,y-r,x,y+r,'#13121E','#281D49','#442D76'))
     g.restore()
   })
   // The roots of the twelve clauses leave the first eight traces of
   // the lunar orbit. Preserve the actual lunar perspective at the cut.
   const roots=draw.slice().sort((a,b)=>a.a-b.a)
   const attach={
     opacity:(.54*e(1040,1060)+.46*e(1060,1086)),
     warp(p,angle,j){
       if(f>=1086)return p
       const k=((angle-roots[0].a)/T*12+24)%12
       const leg=floor(k),s=k-leg
       const a=roots[leg].at(.016+j*.006),b=roots[(leg+1)%12].at(.016+j*.006)
       const h=(1+.035*sin(PI*s))*(1-.005*j)
       const dx=(mix(a[0],b[0],s)-cx)*h
       const dy=(mix(a[1],b[1],s)-cy)*h
       const u=e(1054+j*.6,1080+j*.7)
       return [mix(cx+dx,p[0],u),mix(cy+dy,p[1],u),p[2]]
     }
   }
   require('./orbit.cjs')(g,{x,y,r,sea:1400,attach},mix(1042,t,e(1064,1095)))
 }
 // The two moving points stay on opposite sides while the camera passes
 // their plane. Transfer to the real lunar orbit at its first visible rim.
 for(let i=0;i<2;i++){
    const side=i?1:-1,tab=draw.find(q=>q.i===(i?9:2))
    if(!tab&&f>=962)continue
    const p=tab?tab.at(.986,0):split(side,f)
    const [x,y]=p
    if(f<938){
       const op=s(907,914)*(1-e(918,934))
       const path=seq(22,u=>split(side,f-7+u*7))
       const c=i?'#9394FF':'#FF7A42'
       shape(path,c,8,.53*op)
       shape(path,W,2.2,.94*op)
    }
    const a=e(1052,1092)
    const delta=PI+.262+a*.088
    const R=mix(727,375,a)
    const depart=[cx+R*cos(delta),cy+R*sin(delta)*mix(.53,1,a)]
    const v=i?(tab&&f>=1050?tab.at(.986*(1-e(1054,1080)),0):[x,y]):between([x,y],depart,s(1051,1068))
    star(v,32+14*bell(991,8)+19*(1-s(904,914)),!i,(i?s(906,912):1)*(1-s(i?1068:1082,i?1080:1093)))
 }
}
function inscribe(g,f,item,paint){
 const {alpha,mark,shape,glow}=paint
 const {line,hot,hit,at,delay}=item
 const show=E(hit-19,hit-3,f)*(1-E(1051+delay*.19,1067+delay*.21,f))
 if(show<.002)return
 const words=line.split(' '),poses=seq(40,u=>at(mix(.165,.914,hot?1-u:u)))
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
  const em=min(32,length[40]*.91/unit),done=S(hit-6,hit+1,f)
  let offset=(length[40]-unit*em)*.5
  for(let k=0;k<4;k++){
     const end=offset+sizes[k]*em
     const p=atDistance(offset),q=atDistance(end),m=atDistance((offset+end)/2)
     const angle=atan2(q[1]-p[1],q[0]-p[0])
     g.save();g.translate(m[0],m[1]);g.rotate(angle)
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
