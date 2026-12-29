'use strict'
const {PI,sin,cos,hypot,min,max,abs,exp,pow}=Math,T=2*PI
const {E,S,mix,clamp,family}=require('../Rush/type.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {glyph}=require('../Rush/glyph.cjs')
const K='#13121E',W='#FAF7EF',V='#9877FF',L='#CEC3FF',A='#FF764A'
const noise=i=>{let t=sin(i*153.79)*1397.275;return t-Math.floor(t)}
const stars=Array.from({length:740},(_,i)=>[T*noise(i+30),noise(i+101),noise(i+188),noise(i+1530)])
const ink=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function disc(g,x,y,r,c,a=1){
 if(r<=0)return
 g.save();g.globalAlpha*=a;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill();g.restore()
}
function glow(g,x,y,r,c,a=1){
 const h=g.createRadialGradient(x,y,0,x,y,r)
 h.addColorStop(0,c);h.addColorStop(.32,c+'73');h.addColorStop(.71,c+'1e');h.addColorStop(1,c+'00')
 disc(g,x,y,r,h,a)
}
function draw(g,xy,c,w=1,a=1){
 if(a<.002)return
 const og=g.globalAlpha
 g.beginPath()
 for(let i=0;i<xy.length;i++){
   const [x,y]=xy[i]
   i?g.lineTo(x,y):g.moveTo(x,y)
 }
 g.globalAlpha*=clamp(a);g.lineWidth=w;g.strokeStyle=c;g.stroke();g.globalAlpha=og
}
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function type(g,f){
 const e=(a,b)=>E(a,b,f),vanish=e(1039,1088)
 if(f<904||vanish>.9999)return
 const words=[['world.', 'italic 176px "Bodoni MT"',W,906],
  ['execute','bold 162px "Bodoni MT"',W,921],
  ['(me)','italic 154px "Bodoni MT"','#FF9A70',936],
  [';', 'bold 148px "Bodoni MT"',A,954]]
 g.save()
 let width=0
 for(const w of words){
  const [s,font]=w;g.font=font
  w[4]=g.measureText(s).width;width+=w[4]+12
 }
 width-=12
 const lift=e(902,947)
 const sc=(1300/width)*(1.065-.065*lift+.009*e(958,1045))*(1+.38*vanish)
 g.translate(800,450+5*sin(.021*(f-985)));g.scale(sc,sc)
 g.rotate(-.105*(1-lift)-.19*vanish)
 g.translate(-width/2,0)
 let pos=0
 // A slit along the orbital plane exposes the letters a few at a time.
 for(const [s,font,color,when,len] of words){
   g.font=font;g.textBaseline='alphabetic';g.textAlign='left'
   for(let j=0;j<s.length;j++){
    let k=e(when+1.65*j-7,when+1.65*j+19)
    if(k<.001)continue
    const x=pos+g.measureText(s.substring(0,j)).width
    let exit=e(1041+23*x/width,1066+24*x/width)
    g.save();g.globalAlpha=k*(1-exit)
    g.translate(x,49+109*(1-k)-178*exit)
    g.transform(1,0,-.12*(1-k),.49+.51*k,0,0)
    g.shadowBlur=16;g.shadowColor='rgba(17,10,41,'+((1-exit)*.75)+')'
    g.fillStyle=color;g.fillText(s[j],0,0)
    g.restore()
   }
   pos+=len+12
 }
 const mid=width*.5,a=e(928,956)*(1-e(1038,1065))
 g.globalAlpha=a
 g.font='500 31px "Cascadia Mono"';g.textAlign='center'
 for(const [i,c] of [...'MILI'].entries()){
   g.fillStyle=W;g.fillText(c,mid+(i-1.5)*(36+24*(1-a)),162)
 }
 for(const sign of [-1,1]){
   draw(g,[[mid+sign*102,151],[mid+sign*244,151]],L,1.25)
   disc(g,mid+sign*102,151,3,W)
 }
 g.restore()
}
module.exports=(g,f)=>{
 const e=(a,b)=>E(a,b,f)
 const born=e(898,930),burst=e(900,915),grade=1-e(1052,1112)
 const boom=e(898,904)*(1-e(904,932)),wipe=e(1054,1102)
 const beat= [932,960,987,1015,1043,1070].reduce((a,m)=>a+e(m-4,m)*(1-e(m,m+22)),0)
 const r=(287+15*(1-e(924,1016))+16*boom+5*beat)*born+31*wipe
 const roll=-.46+.27*e(900,953)+.45*e(966,1065)-.26*wipe
 const cx=800+43*sin(.021*(f-921))*born*grade,cy=450-35*sin(.022*(f-937))*born*grade
 const sky=e(886,909)
 g.save();g.translate(cx,cy)
 glow(g,0,0,880,V,sky*(.51+.26*beat)*grade)
 g.rotate(roll)
 const burstScale=1+.56*e(900,924)+.32*e(931,1010)+.33*e(1042,1109)
 for(let i=0;i<stars.length;i++){
   let [a,b,z,j]=stars[i],rho=(162+862*b)*(.29+.40*burstScale+z*.44)
   const angle=a+.0005*(f-890)*(1.5*z+.5)
   let tail=1.1+zoomFlare(z)
   function zoomFlare(t){return (7+63*t**3)*(boom+.68*e(1040,1068)*(1-e(1069,1108)))}
   let x=cos(angle),y=sin(angle)
   draw(g,[[x*rho,y*rho],[x*(rho+tail),y*(rho+tail)]],j<.1?'#FF9672':j<.84?L:W,.65+2*z*z,sky*(.15+.77*j)*(.27+.73*grade))
 }
 if(r>4){
    const alpha=born*grade
    for(let j=0;j<3;j++){
      const c=g.createRadialGradient(0,0,r*.95,0,0,r*(2.62-j*.64))
      const hue=[V,'#FFA690','#FFFEF0'][j]
      c.addColorStop(0,hue);c.addColorStop(.18,hue+'70');c.addColorStop(.68,hue+'0e');c.addColorStop(1,hue+'00')
      disc(g,0,0,r*(2.62-j*.64),c,alpha*(j===1?.65:.93))
    }
    // Bright corona broken into short wires by four independent rotations.
    for(let i=0;i<204;i++){
       let a=i*T/204+f*.002,z=noise(i+982)
       let d=r*(1.02+.18*z),l=d+r*(.03+.21*z*z)*(1+boom*2+.5*beat)
       draw(g,[[cos(a)*r,sin(a)*r],[cos(a)*l,sin(a)*l]],W,i%8===0?1.9:.85,alpha*(.14+.50*z))
    }
    const lunar=g.createLinearGradient(0,-r,0,r)
    lunar.addColorStop(0,'#FFF8ED');lunar.addColorStop(1,'#FFE4D3')
    disc(g,0,0,r+1.5,lunar)
    // The moving occluder reveals the very same moon used in the next shot.
    g.save();g.beginPath();g.arc(0,0,r,0,T);g.clip()
    const grad=g.createLinearGradient(0,-r,0,r)
    grad.addColorStop(0,'#2B2156');grad.addColorStop(.42,K);grad.addColorStop(.8,'#191330');grad.addColorStop(1,'#45235B')
    disc(g,(-.015+2.09*wipe)*r,.025*r,r*.987,grad)
    g.restore()
    for(let j=0;j<4;j++){
      let a=j*.837+f*.006*(j%2?1:-1)
      const rad=r*(1.048+.116*j)
      for(let i=0;i<3;i++)draw(g,seq(54,t=>[cos(a+(t*.88+i)*T/3)*rad,sin(a+(t*.88+i)*T/3)*rad]),j===0?W:L,j===1?2:1.15,alpha*(.97-.13*j))
    }
 }
 g.restore()
 // Rings tilt through the picture plane. Their rear halves vanish behind the disc.
 for(let j=0;j<5;j++){
   const sweep=e(898+j*3,939+j*3),a=(roll+.095*j-.17)*(1-.47*e(935,1009))
   const R=(515+j*79)*sweep*(1+.26*wipe)
   if(R<3)continue
   const b=.46-.25*e(904,952)+.13*e(985,1047)+.36*wipe+.019*j
   function at(u){
     let x=R*cos(u),d=R*sin(u),y=d*b,scale=1470/(1470-d*.57)
     return [cx+(x*cos(a)-y*sin(a))*scale,cy+(x*sin(a)+y*cos(a))*scale]
   }
   const op=grade*sweep
   draw(g,seq(132,t=>at(t*PI)),j===2?'#FFA585':W,j===2?2.4:1.22,.54*op)
   for(let m=0;m<2;m++){
     const gap=Math.acos(min(1,(r+10)/R))
     draw(g,seq(56,t=>at((m?2*PI:PI)+(m?-1:1)*gap*t)),L,1.1,.59*op)
   }
   const p=1.3+j*.3+.016*(f-912)*(j%2?1.1:-.72)
   const txt=j%2?'01101101 01100101':'01111001 01101111 01110101'
   for(let i=0;i<txt.length;i++){
      const dir=sin(p+.27)>0?-1:1
      let q=p+(dir<0?txt.length-1-i:i)*.023,[x,y]=at(q),[u,v]=at(q+.004*dir)
      if(hypot(x-cx,y-cy)<r+13&&sin(q)<0)continue
      if(j===0||j===4)glyph(g,txt[i],x,y-16,18,L,op*.76*E(.12,.42,abs(sin(p+.27))),Math.atan2(v-y,u-x))
   }
   const [x,y]=at(p)
   if(sin(p)>0||hypot(x-cx,y-cy)>r){
    glow(g,x,y,59,j%2?V:A,op*.9);disc(g,x,y,3.4,W,op)
    draw(g,seq(28,t=>at(p-.47*t)),j%2?L:'#FFA77F',2.2,op*.74)
   }
 }
 const read=e(903,942)*(1-e(1039,1082))
 if(read>0){
   const fog=g.createLinearGradient(0,294,0,624);fog.addColorStop(0,K+'00');fog.addColorStop(.32,K+'DE');fog.addColorStop(.55,K+'E4');fog.addColorStop(1,K+'00')
   g.save();g.globalAlpha=read;ink(g,fog,0,294,1600,330);g.restore()
 }
 type(g,f)
 if(f<945){
    const q=e(897,939)
    g.save();g.globalAlpha=1-e(919,945)
    nova(g,800+1150*q,450-143*sin(PI*q),42+25*boom,true)
    g.restore()
    glow(g,800,450,1020,W,boom*.82)
 }
}
