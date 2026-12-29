'use strict'
const {PI,sin,cos,exp,abs,hypot,min,max,sqrt}=Math,T=2*PI
const {E,S,clamp,mix,family}=require('../Rush/type.cjs')
const {glyph}=require('../Rush/glyph.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const points=require('../Rush/points.cjs')
const {members,outer,rig}=points.model
const dust=require('../Rush/dust.cjs')
const W='#FAF7EF',L='#CEC3FF',V='#8B78FF',O='#FF7B55',K='#13121E'
const rnd=i=>{const t=sin(i*11.149+38.93)*4491;return t-Math.floor(t)}
function sprite(col){
 const b=createCanvas(144,144),g=b.getContext('2d'),q=g.createRadialGradient(72,72,0,72,72,72)
 for(const n of [0,.045,.12,.26,.53,.78,1])q.addColorStop(n,col+Math.floor(255*(1-n)**3.18).toString(16).padStart(2,'0'))
 g.fillStyle=q;g.fillRect(0,0,144,144);return b
}
const blue=sprite('#856CFF'),ice=sprite('#BDDAFF'),orange=sprite('#FF7246')
function stroke(g,list,c,w,a,close=false){
 if(a<.002)return
 g.globalAlpha=clamp(a);g.beginPath()
 for(let i=0;i<list.length;i++){
   const [x,y]=list[i];i?g.lineTo(x,y):g.moveTo(x,y)
 }
 if(close)g.closePath()
 if(w>0){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const lerp=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t))
const mag=p=>hypot(...p)
const add=(a,b)=>a.map((x,i)=>x+b[i])
const sMul=(v,k)=>v.map(x=>x*k)
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const phi=(1+sqrt(5))/2,corners=[]
for(let j=0;j<3;j++)for(let a of [1,-1])for(let b of [1,-1]){
   let v=[0,a,b*phi];v=[...v.slice(j),...v.slice(0,j)]
   corners.push(sMul(v,1/mag(v)))
}
const edges=[],faces=[]
const near=(a,b)=>mag(sub(corners[a],corners[b]))<1.1
for(let j=0;j<12;j++)for(let k=0;k<j;k++)if(near(k,j)){
 edges.push([k,j])
 for(let m=0;m<k;m++)if(near(k,m)&&near(j,m))faces.push([k,j,m])
}
const reference=createCanvas(1920,1080),rG=reference.getContext('2d')
rG.scale(1.2,1.2)
const cat=members.concat(outer).map((a,i)=>{
 const [x,y,z,k]=rig(0).cam(a.at)
 return {x,y,z,k,i}
}).filter(p=>p.x>-90&&p.y>-90&&p.x<1690&&p.y<990&&p.i!==0)
function rotate(v,j){
 let [x,y,z]=v,c=cos(j),s=sin(j)
 return [x*c-y*s,x*s+y*c,z]
}
module.exports=(g,f)=>{
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 // Each candidate in the optical return resolves into twelve more.
 const show=e(1571,1604),test=e(1598,1626),split=e(1620,1668)
 const split2=e(1651,1709),blast=e(1695,1774),join=e(1726,1788)
 const aim=e(1579,1610),close=e(1670,1778)
 const strike=e(1614,1624)*(1-e(1625,1653))
 const baseX=800+248*aim-248*e(1613,1676),baseY=450-71*aim+71*e(1613,1676)
 const yaw=.48+1.46*s(1565,1650)+1.81*e(1630,1716)+.78*close
 const pitch=.24+.34*s(1570,1648)-.9*e(1643,1734)
 const bank=-.32*e(1566,1613)+.54*e(1608,1685)-.37*close
 const focus=1+.11*show-.21*split+.36*e(1674,1733)+1.3*e(1702,1777)
 function cam([x,y,z]){
   let u=x*cos(yaw)-z*sin(yaw),d=x*sin(yaw)+z*cos(yaw)
   let v=y*cos(pitch)+d*sin(pitch),w=d*cos(pitch)-y*sin(pitch)
   const scale=focus*1290/max(165,1290-w)
   return [baseX+(u*cos(bank)-v*sin(bank))*scale,baseY+(v*cos(bank)+u*sin(bank))*scale,w,scale]
 }
 const disk=([x,y],r,c,a)=>{
   if(r<.01||a<.005)return
   g.globalAlpha=clamp(a);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()
 }
 const haze=([x,y],r,tex,a)=>{
   if(a<.004||r<1)return
   g.globalAlpha=clamp(a);g.drawImage(tex,x-r,y-r,2*r,2*r)
 }
 const line=(l,c,w,a)=>stroke(g,l,c,w,a)
 if(f>=1788){points(g,0);return}
 g.save()
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(show>.005){
   g.save();g.translate(800,450);g.scale(1.15-.15*close,1.15-.15*close);g.rotate(.17*(close-1));g.translate(-800,-450)
   dust(g,141+68*(1-show));g.restore()
 }
 const radius=(85*show+243*split+44*split2)*(1+.056*strike+.23*blast)
 const raw=corners.map(p=>sMul(p,radius)),P=raw.map(cam)
 const origin=[baseX,baseY,0,1]
 const redAt=t=>{
    const peel=E(1579,1603,t),chase=E(1602,1624,t),twist=E(1626,1714,t)
    const dx=-348*peel*(1-chase),dy=130*peel*(1-chase)
    const v=sin(PI*twist),a=-1.64+twist*4.43
    const miss=chase*(1-E(1633,1687,t))
    return [800+dx+248*chase*(1-E(1613,1676,t))+v*144*cos(a)-103*miss,450+dy-71*chase*(1-E(1613,1676,t))+v*123*sin(a)+38*miss]
 }
 const red=redAt(f)
 // The crystal flares on contact, its edges survive as search branches.
 haze(origin,483+140*strike,blue,.82*show*(1-.71*split))
 if(show>.003){
   const sorted=faces.map(ids=>ids.map(j=>P[j])).sort((a,b)=>a.reduce((s,p,i)=>s+p[2]-b[i][2],0))
   for(const [i,ps] of sorted.entries()){
     const [a,b,c]=ps
     let h=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/max(1,radius*radius)
     const tone= g.createLinearGradient(a[0],a[1],c[0]+1,c[1]+1)
     tone.addColorStop(0,'#D8E8FF');tone.addColorStop(.53,V);tone.addColorStop(1,'#715DFF33')
     stroke(g,ps,tone,0,show*(1-e(1625,1680))*(.12+.23*clamp(h)+strike*.26),true)
   }
   for(let [i,j] of edges){
     const [a,b]=[P[i],P[j]]
     line([a,b],L,1.4+1.9*(1-split),show*(1-e(1640,1727))*(.53+.13*sin(i*j+f*.06))*(1-.75*e(1616,1624)*(1-e(1644,1657))))
   }
   if(f<1660){
     for(let j=0;j<2;j++){
        const w=j===0?1:-1
        let a=(f-1570)*.045*w
        line(seq(74,t=>cam(rotate([(radius+41)*sin(T*t+a),.14*radius*cos(T*t+a),(radius+41)*cos(T*t+a)],w*.76))),W,1.55,show*(1-e(1620,1659))*.72)
     }
     g.globalAlpha=e(1590,1601)*(1-e(1622,1639))
     g.font='bold 46px "'+family+'"';g.textAlign='center';g.fillStyle=L
     g.fillText('you?',baseX,baseY-radius-86)
   }
 }
 for(let i=0;i<12;i++){
   const c=P[i],u=E(1648+9*rnd(i),1701+10*rnd(i),f)
   const w=E(1622,1637+i*.56,f)*(1-e(1717,1759))
   if(w<.001)continue
   const verts=corners.map((a,m)=>cam(add(raw[i],sMul(rotate(a,i*.91+.012*f),(91+41*rnd(i))*u))))
   for(let [h,j] of edges)line([verts[h],verts[j]],L,1.2,w*u*.42*(1-e(1692,1735)))
   for(const [j,q] of verts.entries()){
     const life=E(1644+6*rnd(61*j+i),1668+17*rnd(61*j+i),f)*(1-e(1709,1750))
     const rr=(3+4*rnd(i*19+j))*q[3]
     line([c,q],L,1,w*life*.34)
     haze(q,rr*6,blue,life*.71);disk(q,rr*.68,W,life)
   }
   const expand=e(1622,1647)
   const star=lerp(origin,c,expand)
   if((i===1||i===5||i===8)&&f<1655){
     g.save()
     g.globalAlpha=e(1633,1644)*(1-e(1647,1655))
     g.font='bold 39px "'+family+'"';g.textAlign='center';g.fillStyle='#F5EDFF'
     g.fillText('?',star[0]+45,star[1]-33)
     g.restore()
   }
   line([lerp(origin,c,e(1628,1656)),star],L,1.7,.88*w)
   novaMark(star,25*(1-.6*split2),w)
   if(f<1682){
      const rr=32*expand
      line(seq(42,t=>[star[0]+rr*cos(t*T),star[1]+rr*sin(t*T)]),L,1.45,w*(1-e(1651,1682))*.83)
   }
 }
 function novaMark(p,r,a){
   haze(p,6*r,blue,a);haze(p,2*r,ice,a)
   disk(p,.35*r,W,a)
   for(let i=0;i<2;i++)line([[p[0]-r*(1-i),p[1]-r*i],[p[0]+r*(1-i),p[1]+r*i]],W,1.6,a)
 }
 // Project onto the exact catalogue visible at the first frame of the approved Demo.
 for(const {x,y,k,i} of cat){
   let t=E(1681+32*rnd(i+1),1756+27*rnd(i),f)
   if(t<.001)continue
   const v=P[i%12],sx=mix(v[0],x,t),sy=mix(v[1],y,t)
   const a=t*min(1,3/k)*(.47+.49*rnd(i+143))
   const c=[sx,sy],rr=min(12,3.1*k**.58)
   line([lerp(v,c,.92+.08*t),c],L,1.4,.65*a)
   haze(c,5*rr,blue,.77*a)
   if(i%10===1)glyph(g,'{}()[]<>;=+*xy01'[(i*3)%16],sx,sy,max(15,rr*3.3),L,.92,-.09)
   else disk(c,rr*.7,L,a)
 }
 g.globalAlpha=show*(1-e(1631,1646))
 nova(g,...origin.slice(0,2),38*(1-e(1629,1647)),false)
 g.globalAlpha=1
 const light=e(1600,1613)*(1-e(1697,1743))
 for(let i=-2;i<=2;i++){
  const path=seq(30,u=>{
    const [x,y]=redAt(max(1600,f-26+u*26))
    return [x,y+7*i*(1-u)*sin(u*PI)]
  })
  line(path,i?O:'#FFAE77',i?1.4:4,light*(i?.52:.88))
 }
 haze(red,309+43*strike,orange,.28+.18*strike)
 g.globalAlpha=1
 nova(g,red[0],red[1],42-8*show+8*close+10*strike,true)
 if(join>.00001){
   rG.save();points(rG,0);rG.restore()
   g.globalAlpha=join;g.drawImage(reference,0,0,1600,900)
 }
 // The last drum fill lights the catalogue in eight depth groups. Only
 // the upcoming search can change a hollow point into an orange member.
 if(f>=1731){
   for(const {x,y,i,k} of cat){
     const beat=[1735,1742,1749,1755,1763,1769,1777,1783][Math.min(7,Math.floor(k*1.32))]
     const energy=e(beat-4,beat)*(1-e(beat,beat+9))
     if(energy===0||i%4!==0)continue
     const r=Math.min(14,3*k**.68),c=[x,y]
     haze(c,Math.max(38,6*r),ice,.67*energy)
     disk(c,.45*r,W,energy)
   }
 }
 g.restore()
}
