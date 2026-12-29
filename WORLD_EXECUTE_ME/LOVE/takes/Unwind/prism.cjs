'use strict'
// The point source is the spark on the last surviving frame, not an overlay.
// Aperture i passes a ray only if the same ray crossed every earlier plate.
// Geometrically similar masks lie on cross sections of a single light cone.
const {cols,rows,mask,pitch}=require('./mask.cjs')
const {mix,S,E,gate,rand,fade,grad,line,glow,path,star,dot}=require('../Refract/paint.cjs')
const {sin,cos,max,min,exp,PI,abs,sqrt}=Math
const z=[900,360,70,-220,-510],arrival=[438,473,518,561,614]
const ratio=d=>(z[0]-d)/(z[0]-z[4])
const cells=[]
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
 const id=r*cols+c+1,bit=mask[r][c],stop=Math.floor((rand(id*1.13)**.61)*3)
 const bits=[0,1,2].map(i=>bit||i!==stop&&rand(413+id*1.33+i*111)>.09)
 const pass=[true]
 bits.forEach(b=>pass.push(pass.at(-1)&&b))
 if(pass[3]!==bit)throw Error('Aperture mismatch')
 cells.push({x:(c-(cols-1)/2)*pitch,y:(r-(rows-1)/2)*pitch,bits,pass,h:rand(id*19),r,c})
}
function camera(f){
 const a=E(434,563,f),b=E(532,661,f),sweep=S(440,601,f),close=E(556,671,f)
 const yaw=1.31-.315*a-.995*b
 const tilt=.32-.65*S(449,576,f)+.33*E(577,665,f)
 const roll=-.21+.408*S(441,582,f)-.198*E(582,674,f)
 const C=cos(yaw),T=sin(yaw),U=cos(tilt),V=sin(tilt),R=cos(roll),L=sin(roll)
 const target=900-645*S(430,495,f)-465*S(481,572,f)-300*S(530,645,f)
 const distance=380+420*sweep+300*close+155*gate(464,524,542,580,f)
 // Dampen the side truck before it can push the emitter out of frame.
 const sx=-target+900,px=800+1100*(-sx*T*R+sx*C*V*L)/max(100,distance+sx*C*U)
 const ease=.5*(84-px+sqrt((84-px)**2+1225))*gate(445,459,510,555,f)
 return (x,y,d)=>{
  const q=d-target,A=x*C-q*T,B=x*T+q*C,H=U*y-B*V
  const k=1100/max(100,distance+B*U+y*V)
  return [800+ease+k*(A*R-H*L),430+k*(H*R+A*L),k]
 }
}
function plane(P,d){
 const m=ratio(d)
 return (x,y,dz=0)=>P(x*m,y*m,d+dz*m)
}
function quad(g,p,x,y,w,h){
 const a=p(x-w,y-h),b=p(x+w,y-h),c=p(x+w,y+h),d=p(x-w,y+h)
 g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath()
}
function poly(g,p,pts,c,w=0){
 g.beginPath()
 pts.forEach((pt,i)=>{const [x,y]=p(...pt);i?g.lineTo(x,y):g.moveTo(x,y)})
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.closePath();g.fill()}
}
function label(g,p,txt,x,y,h,col){
 const a=p(x,y),b=p(x+1,y),d=p(x,y+1)
 g.save();g.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1])
 g.font='bold '+h+'px Consolas';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,0);g.restore()
}
function plate(g,P,f,i){
 const d=z[i+1],p=plane(P,d),m=ratio(d),t=arrival[i+1],hot=S(t-6,t+7,f)
 const a=p(-355,0),b=p(355,0),o=p(0,0)
 const shine=exp(-(((f-t)/9)**2)),bloom=hot*.35+shine*.65
 const front=grad(g,a[0],a[1],b[0],b[1],'#513880','#2b245a','#180f32','#342657')
 const bevel=grad(g,a[0],a[1],b[0],b[1],'#8b7bb8','#3d287d','#9980df','#56439c')
 const contour=[[-391,-176],[-369,-198],[-286,-198],[-273,-210],[-132,-210],[-122,-196],[122,-196],[132,-210],[273,-210],[286,-198],[369,-198],[391,-176],[391,-65],[401,-48],[401,48],[391,65],[391,176],[369,198],[144,198],[125,218],[-125,218],[-144,198],[-369,198],[-391,176],[-391,65],[-401,48],[-401,-48],[-391,-65],[-391,-176]]
 // Mechanical cut edges and registration tabs. Their thickness stays fixed when the camera swings.
 poly(g,p,contour.map(([x,y])=>[x,y,20]),'#170f2f')
 for(let j=1;j<contour.length;j++){
  const u=contour[j-1],v=contour[j]
  poly(g,p,[u,v,[...v,20],[...u,20]],j%2?'#6654a9':'#433267')
 }
 poly(g,p,contour,front);poly(g,p,contour,bevel,2)
 fade(g,bloom,()=>poly(g,p,contour,'#ffc28f',4))
 poly(g,p,[[-367,-160],[367,-160],[367,160],[-367,160],[-367,-160]],'#c4baff77',1)
 poly(g,p,[[-362,-154],[362,-154],[362,154],[-362,154]],'#130e2c')
 for(const s of [-1,1]){
  const x=s*384
  poly(g,p,[[x,-465],[x,-313],[x+s*47,-277],[x+s*47,-208],[x,-164]],'#aa91ff92',1.25)
  poly(g,p,[[x,465],[x,313],[x+s*47,277],[x+s*47,208],[x,164]],'#aa91ff92',1.25)
  for(const q of [-1,1]){
   poly(g,p,[[s*145,q*176],[s*356,q*176],[x,q*150],[x,q*68]],'#bdabffaa',1.2)
   poly(g,p,[[s*204,q*188],[s*359,q*188],[x+s*2,q*163]],hot>.5?'#ffd6a4':'#7967ac',2)
   for(let j=0;j<23;j++){
    const u=s*(149+j*8)
    poly(g,p,[[u,q*180],[u,q*(j%4?184:191)]],j%4?'#ae9aea':'#fff0ce',j%4?1:2)
   }
  }
  poly(g,p,[[s*381,-42],[s*381,42]],'#ffc188',3)
 }
 label(g,p,'&   0'+(i+1),0,-179,33,'#fff4e4')
 const row=cells.filter(a=>a.r===1&&a.c>=17&&a.c<27)
 label(g,p,row.map(a=>+a.bits[i]).join(''),0,187,28,'#e4d8ff')
 const field=i===2?0:i===1?hot*.53:hot*.85
 const active=grad(g,a[0],a[1],b[0],b[1],'#ff8259','#ffd09b','#fff0b9','#ffb581')
 // Vector 0s are opaque and 1s have a bright punched slot. Sets exactly match the light transport.
 for(let j=0;j<4;j++){
  g.beginPath()
  for(const cell of cells){
   if((cell.bits[i]?2:0)+(cell.pass[i]?1:0)!==j)continue
   quad(g,p,cell.x,cell.y,6.8,6.8)
  }
  g.fillStyle=['#36295f','#36295f','#36295f','#36295f'][j];g.fill()
  if(j===3)fade(g,field,()=>{g.fillStyle=active;g.fill()})
  if(j===2&&i===1)fade(g,hot*.24,()=>{g.fillStyle=active;g.fill()})
  if(j===1)fade(g,shine,()=>{g.fillStyle='#fe4d49';g.fill()})
  g.beginPath()
  for(const cell of cells){
   if((cell.bits[i]?2:0)+(cell.pass[i]?1:0)!==j)continue
   const {x,y}=cell
   if(j&2){
    const a=p(x-2.8,y-1.5),b=p(x,y-4.5),c=p(x,y+4.5),d=p(x-2.5,y+4.5),e=p(x+2.5,y+4.5)
    g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.moveTo(d[0],d[1]);g.lineTo(e[0],e[1])
   }else quad(g,p,x,y,2.4,4)
  }
  g.lineWidth=max(.65,2*m*o[2]);g.strokeStyle=['#ad9de9','#ad9de9','#d2bbf9','#d2bbf9'][j];g.stroke()
  if(j===3)fade(g,field,()=>{g.strokeStyle='#2a1946';g.stroke()})
  if(j===1)fade(g,shine,()=>{g.strokeStyle='#fff6cc';g.stroke()})
 }
 g.save();g.globalCompositeOperation='screen'
 for(const s of [-1,1]){
  const corner=p(0,s*164),a=p(-365,s*164),b=p(365,s*164)
  g.save();g.translate(corner[0],corner[1]);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
  glow(g,0,0,min(570*m*o[2],.78*Math.hypot(b[1]-a[1],b[0]-a[0])),6*m*o[2],'#ffcf97',shine)
  glow(g,0,0,min(450*m*o[2],.83*Math.hypot(b[1]-a[1],b[0]-a[0])),130*m*o[2],'#ff663d',shine*.51);g.restore()
 }
 glow(g,o[0],o[1],m*o[2]*430,m*o[2]*264,'#ff8852',bloom*.58)
 for(const u of [-332,300]){
  const a=p(u,-178)
  glow(g,a[0],a[1],83*o[2]*m,7*o[2]*m,'#ffa454',bloom)
 }
 g.restore()
}
// A beam segment is emitted only by the apertures that survived upstream.
function rays(g,P,f,i){
 const t=arrival[i],u=arrival[i+1],advance=min(1,max(0,(f-t)/(u-t)))
 if(advance<=0)return
 const d0=z[i],d1=mix(d0,z[i+1],advance),a=plane(P,d0),b=plane(P,d1)
 const o=a(0,0),h=b(0,0)
 g.save();g.globalCompositeOperation='screen'
 const fog=grad(g,o[0],o[1],h[0],h[1],'#ff8059','#ffd784','#e095ff')
 for(let j=0;j<4;j++){
  g.beginPath()
  for(const q of cells){
   if(!q.pass[i]||q.h*4<j||q.h*4>=j+1)continue
   const x=q.x,y=q.y,e=j===0?7:4
   const l=a(x,y-e),r=b(x,y-e),s=b(x,y+e),v=a(x,y+e)
   g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1]);g.lineTo(s[0],s[1]);g.lineTo(v[0],v[1]);g.closePath()
  }
  fade(g,[.06,.048,.064,.073][j],()=>{g.fillStyle=fog;g.fill()})
 }
 for(let j=0;j<3;j++){
  g.beginPath()
  for(const q of cells){
   if(!q.pass[i]||q.h>=.12||Math.floor(q.h*25)!==j)continue
   const l=a(q.x,q.y),r=b(q.x,q.y)
   g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1])
  }
  g.lineWidth=[.65,1,1.5][j];g.strokeStyle=['#ffbe8b6c','#f5bdff40','#ffdf9557'][j];g.stroke()
 }
 const travel=(f-t)/(u-t)
 g.beginPath()
 for(const q of cells){
  if(!q.pass[i]||q.h>.15)continue
  const v=travel-q.h*7
  if(v<0)continue
  const l=plane(P,mix(d0,z[i+1],max(0,v%1-.09)))(q.x,q.y),r=plane(P,mix(d0,z[i+1],v%1))(q.x,q.y)
  g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1])
 }
 g.lineWidth=2;g.strokeStyle='#fff1b2cd';g.stroke()
 g.restore()
}
function project(g,P,f){
 const p=plane(P,z[4]),o=p(0,0)
 const w=S(590,628,f)
 const left=p(-163,0),right=p(154,0)
 g.save();g.globalCompositeOperation='screen'
 for(const pt of [left,right])glow(g,pt[0],pt[1],266,219,'#ffad73',.29*w)
 glow(g,o[0],o[1],612,270,'#ff8453',.12*w)
 g.restore()
 // The last mask releases individual squares. Each point owns one light;
 // no cross-dissolve between a double exposure of the argument.
 const wave=c=>arrival[3]+(c.x/720+.5)*29+3*c.h
 for(let j=0;j<2;j++){
  g.beginPath()
  for(const c of cells)if(c.pass[3]){
   const u=wave(c),v=S(u,u+57,f)
   if(f<u||!j&&v>=1)continue
   const a=plane(P,mix(z[3],z[4],v))
   if(!j){
    const b=plane(P,mix(z[3],z[4],S(u+10,u+67,f)))
    const l=a(c.x,c.y),r=b(c.x,c.y)
    g.moveTo(l[0],l[1]);g.lineTo(r[0],r[1])
   }else{
    const size=6.5*S(u,u+6,f);quad(g,a,c.x,c.y,size,size)
   }
  }
  if(!j){g.strokeStyle='#ffc88777';g.lineWidth=2;g.stroke()}
  else{g.fillStyle='#fff1c1';g.fill()}
 }
}
function prism(g,f){
 if(f<411||f>709)return
 const P=camera(f)
 const o=P(0,0,z[0])
 fade(g,1-S(575,625,f),()=>{
  g.save();g.globalCompositeOperation='screen'
  glow(g,o[0],o[1],350,340,'#ff5b41',.44);glow(g,o[0],o[1],590,5,'#ffc178',.83)
  g.restore();star(g,o[0],o[1],mix(28,16,S(436,535,f)),true)
 })
 for(let i=0;i<4;i++){
  fade(g,i===3?.32*(1-S(607,651,f)):1-S(579+i*10,638+i*10,f),()=>rays(g,P,f,i))
  if(i<3)fade(g,gate(arrival[i+1]-42,arrival[i+1]-13,564+i*10,610+i*10,f),()=>plate(g,P,f,i))
 }
 if(f>560)project(g,P,f)
}
prism.origin=f=>camera(f)(0,0,z[0])
module.exports=prism
