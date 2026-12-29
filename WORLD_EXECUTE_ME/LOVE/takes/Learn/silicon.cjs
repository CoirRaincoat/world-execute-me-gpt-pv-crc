'use strict'
const {painter,rig,between,path,seq,circ,rect,E,S,mix,clamp,W,L,V,B,A,H,K,D,T}=require('./draw.cjs')
const {PI,sin,cos,abs,max,min}=Math
module.exports=(g,f)=>{
 const {alpha,shape,grad,ball,bg,mark,plate,print,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 // Optical pulse approaches a reverse-biased junction. The contact transports
 // charge to a logic gate. The camera tilts into its conducting channel.
 const move=e(119,148),go=e(143,168),wake=e(121,129),switching=e(131,144)
 bg(grad(0,0,1600,940,K,'#251C43',K))
 const p=rig(1194-1238*move-1060*go,450-271*move,1.02+.23*move+.44*go,.035+.24*move,-.14-.24*move,.02-.012*move-.12*sin(PI*move),2350)
 const flat=(pts,z=0)=>pts.map(([x,y])=>p(x,y,z))
 const stroke=(pts,z,c,w=1,a=1)=>shape(flat(pts,z),c,w,a)
 if(go<1){
  alpha(e(108,122)*(1-e(151,164)),()=>{
   for(let j=-3;j<=3;j++){
     stroke([[-1000,242+42*j],[50,242+42*j],[260,436+42*j],[1190,436+42*j],[1445,194+42*j],[2260,194+42*j]],-136,L,j?1:2,.17)
     stroke([[-1150,-263+31*j],[80,-263+31*j],[303,-431+31*j],[1843,-431+31*j]],-143,V,1.3,.47)
   }
   for(let i=0;i<32;i++){
     const q=p(i*51-248,-345,-143)
     ball(q,i%4?2:4,L,.43)
   }
  })
  // Opposite carriers peel away from the illuminated interface.
  alpha(e(109,117),()=>{
   for(let j=0;j<2;j++){
    let x=-126+j*132
    plate(p,rect(x,-188,124,376,12),40,60,j?'#6249B9':'#AD4038',D,j?L:H,2)
    print(p,x+62,-140,42,j?'n':'p',42,W)
    for(let i=0;i<5;i++)for(let k=0;k<2;k++){
      let tx=x+35+k*54+(j?1:-1)*10*wake
      let y=-70+i*54
      ball(p(tx,y,42),14,j?L:H,.86)
      print(p,tx,y,43,j?'–':'+',21,K)
    }
   }
   stroke([[0,-218],[0,218]],53,W,2)
   glow(p(0,0,62),310,A,wake*.84)
   for(let i=0;i<9;i++){
     const t=e(116+i,131+i)
     if(t<.006)continue
     const y=(i-4)*44
     ball(p(-114*t,y*t,61),6.7,H,1-t*.6)
     ball(p(114*t,y*t,61),6.7,W,1-t*.6)
   }
   print(p,1,-259,10,'p–n',32,L,.87)
  })
  const wire=[[128,0],[334,0],[424,-88],[686,-88],[686,79]]
  stroke(wire,10,K,46);stroke(wire,10,L,31,.56);stroke(wire,10,K,24)
  const trace=seq(84,t=>{
    const x=t*4,ix=min(3,Math.floor(x))
    return between(wire[ix],wire[ix+1],x-ix)
  })
  const a=s(120,138)
  if(a>0){
    stroke(trace.slice(0,1+Math.floor(a*84)),11,'#FF7239',9)
    stroke(trace.slice(0,1+Math.floor(a*84)),12,W,3)
  }
  const x=Math.min(1194,800+44*(f-110))
  const y=450
  const end=f<119?p(x-1194,0):p(0,0,59)
  const tip=f<119?[x,y]:end
  if(f<131){
    let ray=[[-90,450],tip]
    if(f>=119)ray=[p(-1340,0,52),tip]
    for(const [col,w,b] of [[A,54,.16],[A,21,.57],[H,9,1],[W,4,1]])shape(ray,col,w,b*(1-e(119,131)))
    star(tip,40+16*wake,true,1-e(120,133))
  }
  // MOS gate, dielectric, source, drain and channel. A train of charge
  // packets travelling away from the drain is the camera's new guide.
  plate(p,rect(376,162,619,228,23),26,94,'#463676','#281C4E',L,2)
  for(let i=0;i<2;i++){
    let x=389+440*i
    plate(p,rect(x,146,155,122,12),37,23,'#A797F2',B,W,1.8)
    print(p,x+77,204,40,i?'D':'S',40,K)
    stroke([[x+77,144],[x+77,91],[x+(i?117:37),51],[x+(i?428:-46),51]],29,L,12)
    for(let r of [17,9]) ball(p(x+77,143,45),r,r===17?D:W)
  }
  plate(p,rect(537,128,300,29,4),44,40,W,B,L)
  plate(p,rect(561,40,252,79,7),56,60,switching>.48?'#FF714B':'#8662EC',B,W)
  print(p,686,78,57,'G',37,W)
  for(let j=0;j<5;j++)for(let k=0;k<32;k++){
    const rx=k*18+403,ry=j*19+278
    if((rx>550&&rx<840)||rx>970)continue
    ball(p(rx,ry,42),2.6,L,.71)
  }
  for(let k=0;k<34;k++){
   const rx=390+k*17.6
   stroke([[rx,379],[rx,k%4===0?362:370]],31,L,1.25,.85)
  }
  for(let i=0;i<10;i++){
    const u=564+27*i
    stroke([[u,126],[u,169+51*switching]],48,H,1.56,.87*switching)
    ball(p(u,182,53),4,W,switching)
  }
  stroke([[543,198],[831,198]],52,'#D8ACFF',30,switching*.45)
  for(let i=0;i<17;i++){
     const u=551+268*(1-(.059*i+(f-126)*.047)%1)
     ball(p(u,196,55),4.9,W,switching)
  }
  if(a>0&&a<1)star(p(...trace[Math.round(a*84)],59),38,true)
  glow(p(686,109,62),232,A,.6*switching)
  if(switching>.1)print(p,686,322,40,'Vgs > Vth',33,W,switching)
  const exit=[[908,139],[908,91],[948,51],[1171,51],[1288,160],[2320,160]]
  stroke(exit,29,L,7)
  const out=s(140,165),u=4.999*out,i=Math.floor(u)
  const cur=between(exit[i],exit[i+1],u-i)
  if(out>.001){stroke([...exit.slice(0,i+1),cur],31,A,10);star(p(...cur,34),45,true)}
 }
 // Machine instruction (compiled from read.c) and the separate data bus.
 const plane=e(145,167)
 if(plane>0)alpha(plane,()=>{
  const rot=e(158,187),shift=e(170,197),explode=e(191,211)
  const r=rig(800+780*(1-plane)-830*explode,450, .94+.05*rot+.96*explode,.66*(1-rot),-.36*(1-rot),-.19*(1-rot))
  bg(grad(100,0,800,916,'#101022','#2D2154',K))
  for(let k=-4;k<5;k++){
    const y=k*113-34
    for(let j=0;j<3;j++){
      let x=(j-1)*(460+260*explode)-208
      const top=k===0
      const bits=['00001111','10110110','00000001'][j]
      const pull=top?80*s(155+j*3,166+j*3):0
      plate(r,rect(x,y-41,416,82,8),pull,21,top?W:'#211739',top?'#7457CF':K,top?W:'#4B397D')
      for(let i=0;i<8;i++){
        const bit=top?bits[i]:((i*3+j+k*3+i*j+k*i)%5>0?'0':'1')
        print(r,x+45+46*i,y,pull+1,bit,top?49:31,top?(bit==='1'?B:K):V,top?1:.55)
      }
      if(top)print(r,x+208,y-118,pull+2,['0F','B6','01'][j],64,H,1-shift)
    }
  }
  print(r,0,96,100,'movzx  eax, byte ptr [rcx]',44,W,(1-shift)*e(151,164))
  const reveal=e(171,184)
  if(reveal>0)alpha(reveal,()=>{
   const zn=157*reveal
    plate(r,rect(-567,-202,1134,412,19),zn+85,45,K,B,L)
    print(r,-253,-59,zn+89,'return *p;',77,W)
    print(r,-249,57,zn+89,'unsigned char',31,L)
    for(let k=0;k<8;k++){
      const bit='01001001'[k]
      const xx=63+k*59
      print(r,xx,0,zn+88,bit,66,bit==='1'?H:W)
      ball(r(xx,67,zn+88),bit==='1'?7:4,bit==='1'?A:V)
    }
    print(r,270,-114,zn+89,'0x49',32,L)
  })
  const u=e(189,201),v=e(200,210)
  if(u>.001){
   const t=between(r(277,0,250),[800,450],u)
   ball(t,(191+868*v)*u,W)
   mark('I',t,195*u,K,u*(1-v),0,'Bodoni MT','bold')
   star(t,39*v,true,v)
  }
 })
}
