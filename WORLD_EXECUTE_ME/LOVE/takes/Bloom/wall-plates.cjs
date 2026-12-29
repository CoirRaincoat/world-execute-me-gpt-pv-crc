'use strict'
// Inherited sets. The three exposures supply the original profiles and
// the six filaments must still resolve to the existing ornament at f706.
// These drawing functions are from Runtime/skies.cjs. Only the camera,
// contact, paths, overlays and surrounding light are replaced in wall.cjs.
const {glyph}=require('./glyph.cjs')
const pulse=require('../Runtime/pulse.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const {T,PI,K,W,L,V,R,S,cue,mix,clamp,set}=require('../../src/space5.cjs')
const {glow,random}=require('../../src/light6.cjs')
const {nova}=require('../C1-silhouette/light.cjs')
const dragon=require('../../src/dragon.cjs'),art=require('../../src/blossom7.cjs')
const {route,hero,finalRoll}=require('../../src/filament7.cjs')
const {sin,cos,pow,floor,sqrt,abs,hypot,max,min,exp}=Math
function E(a,b,t){const u=clamp((t-a)/(b-a));return u**3*(10+u*(6*u-15))}
const sample=(n,fn,a=0,b=1)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n),i))
function fade(g,k,draw){
 if(k<.001)return
 g.save();g.globalAlpha*=min(k,1);draw();g.restore()
}
function path(g,P,c,w=0){
 g.beginPath();g.moveTo(P[0][0],P[0][1])
 for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else { g.closePath();g.fillStyle=c;g.fill() }
}
function ring(g,x,y,r,c,w=0,a=0,b=T){
 if(r<.01)return
 g.beginPath();g.arc(x,y,r,a,b)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function grad(g,x,y,X,Y,...cols){
 const gr=g.createLinearGradient(x,y,X,Y)
 cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));return gr
}
function star(g,x,y,r,c){
 path(g,[[x,y-1.4*r],[x+.16*r,y-.16*r],[x+r,y],[x+.16*r,y+.16*r],[x,y+1.4*r],[x-.16*r,y+.16*r],[x-r,y],[x-.16*r,y-.16*r]],c)
}
const left=594,top=493,width=1824,height=1026
const canvases=[0,1,2].map(()=>createCanvas(2128,1197))
const srcScale=2128/width
const palettes=[[W,L,V,K],['#19152D','#43347C','#8465E3','#0E0D1A'],['#1C1839','#534197','#A189FF','#100C21']]
// Each new attempt is a different propagation through the same six strings.
const arrivals=[5.00,7.97,11.02],starts=[3.05,5.91,8.97]
const level=[-1940,-970,0]
const easing=(a,b,t)=>cue(a,b,t,.38,.48)

// The signal starts in the same earring in every plate. On the second
// plate the heart beats. The last is viewed from the receiver side.
function progress(i,t){
 if(i===1){const x=clamp((t-6.62)/1.35);return x+x*x*(1-x)}
 return easing(starts[i],arrivals[i],t)
}
const horizon=t=>105+12*sin(t*.54)
function pendantAngle(beat){return .09*(sin(beat*PI/4)+.26*sin(beat*PI/2))}
function pose(i,t){
 const b=t-starts[i],beat=.69*t+i
 if(i===1){
   const z=t-6.62,theta=.294*sin(2.49*z)*exp(-.57*max(0,z))
   const point=v=>[675-707*sin(v),-721+707*cos(v)]
   return {start:point(theta),theta,point}
 }
 const slide=S(-.63,2.24,b)
 const x=i?751+19*slide:866-91*slide
 const y=i?39+5*sin(.94*b):132+13*sin(PI*slide)
 const angle=i?.134-.008*sin(PI*slide):-.071+.093*slide
 const scale=i?1.29+.039*slide:1.298-.088*slide
 const pivot=pendantAngle(beat)
 const u=cos(pivot)-1-154*sin(pivot),v=sin(pivot)+154*cos(pivot)-154
 return {x,y,angle,beat,scale,start:[x+scale*(u*cos(angle)-v*sin(angle)),y+scale*(u*sin(angle)+v*cos(angle))],water:horizon(t)}
}

function travel(i,u,P){
 if(i===2)return [0,0]
 const [x,y]=P.start
 return [x*(1-u),y*(1-u)+141*sin(PI*u)+11*sin(T*u)]
}
function strokeLight(g,x,y,r,a){
 fade(g,a,()=>{
   const light=g.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,'#FFE6C0ED');light.addColorStop(.14,'#FF683C9E')
   light.addColorStop(.49,'#FF562934');light.addColorStop(1,'#FF462100')
   g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
 })
}
function jewel(g,k,t,P){
 const {point,theta}=P
 const swing=theta,send=S(6.58,6.81,t)
 // Measure displacement along the actual circular arc of the tip.
 const arc=(r,a,b)=>sample(98,z=>[675-r*sin(z),-721+r*cos(z)],a,b)
 for(const d of [-98,-88,107,115]){
   const q=arc(707+d,-.91,.97)
   path(g,q,d===-88?'#423369B5':'#715CBE5D',d===-98?2.4:1.5)
 }
 for(let j=-27;j<=35;j++){
   const n=j*.025,mark=arc(822,n,n)[0],h=j%8===0?29:j%4===0?15:6
   path(g,[mark,[mark[0]-h*sin(n),mark[1]+h*cos(n)]],j%4?'#6647A383':K,j%8?1.34:2.15)
 }
 const note=S(5.78,6.61,t)*(1-E(6.65,7.93,t))
 fade(g,note,()=>path(g,arc(815,-.31,Math.min(.29,theta)),R,5))
 const touch=E(6.43,6.62,t)*(1-E(6.62,7.28,t))
 strokeLight(g,675,-14,262,touch)
 g.save();g.translate(675,-721);g.rotate(swing);g.translate(0,707)
 // Lamp, pivot and links share one rigid transform.
 const rim=(y,r)=>{
   ring(g,0,y,r,K);ring(g,0,y,r*.73,W)
   ring(g,0,y,r*.5,V);ring(g,0,y,r*.28,K)
 }
 path(g,[[0,-1110],[0,-36]],K,9)
 for(const dir of [-1,1]){
   path(g,[[dir*30,-1092],[dir*12,-339],[0,-266]],K,4)
   path(g,[[dir*18,-613],[dir*6,-339],[0,-266]],L,2)
 }
 for(const y of [-448,-412,-376,-340,-305,-277,-122,-98])rim(y,9)
 rim(-205,51)
 ring(g,0,-205,62,'#2D1B53AB',2)
 for(let j=0;j<4;j++){
   const a=PI/2*j+t*.77
   star(g,62*cos(a),-205+62*sin(a),8,K)
 }
 g.save();g.rotate(.12*sin(t*2.54))
 const heart=new (require('@napi-rs/canvas').Path2D)('M0 -37 C47 -112 138 -66 91 14 C67 54 19 71 0 95 C-19 71 -67 54 -91 14 C-138 -66 -47 -112 0 -37 Z')
 g.save();g.clip(heart)
 g.fillStyle=grad(g,0,-79,0,107,'#27214F','#694DAE','#CDA4DA','#FF795A')
 g.fillRect(-119,-119,238,238)
 fade(g,1-send,()=>{g.fillStyle=grad(g,0,-79,0,107,'#782653','#FF4426','#FF9157');g.fillRect(-119,-119,238,238)})
 // The landscape of the next exposure is already inside the glass.
 ring(g,0,8,38,grad(g,0,-30,0,46,W,'#FFD89F'))
 g.fillStyle=grad(g,0,28,0,99,'#684EAA','#321A5B');g.fillRect(-119,28,238,84)
 for(let j=0;j<12;j++){
    const y=29+4*j,x=4*sin(t*3+j),dx=(.9-.05*j)*(10+31*random(10+j))
    path(g,[[x-dx,y],[x+dx,y]],'#FFE6A8CD',2)
 }
 for(const s of [-1,1]){
    path(g,[[s*99,-81],[s*50,17],[0,98],[s*119,43]],'#FFFAFA44')
    path(g,[[0,-37],[s*50,17],[s*99,-81]],'#FFFCDC8C',2)
 }
 g.restore()
 g.strokeStyle=K;g.lineWidth=7;g.stroke(heart)
 g.strokeStyle=W;g.lineWidth=2.5;g.stroke(heart)
 g.restore();g.restore()
}
function portrait(g,P,i,k,t){
 const {scale,x,y,angle,beat}=P
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
 g.translate(-921,-552)
 const ink=i===2?['#231A40','#463166','#765093','#130E2B']:palettes[0]
 dragon.withPin(g,art.pin,()=>dragon(g,beat,ink,ctx=>{
    ctx.fillStyle=K;ctx.fillRect(919,523,4,21)
    ctx.save();ctx.translate(921,552)
    ctx.beginPath();ctx.moveTo(0,-11);ctx.bezierCurveTo(13,-35,37,-18,25,4)
    ctx.bezierCurveTo(18,15,4,20,0,26);ctx.bezierCurveTo(-4,20,-18,15,-25,4)
    ctx.bezierCurveTo(-37,-18,-13,-35,0,-11);ctx.closePath()
    ctx.strokeStyle=i?L:K;ctx.lineWidth=5;ctx.stroke()
    ctx.fillStyle=k<.041?R:(i?K:W);ctx.fill()
    ctx.lineWidth=1.7;ctx.strokeStyle=i?'#FF9D79':R;ctx.stroke();ctx.restore()
 }))
 g.restore()
}
// The writing head and its trail use the same parameter. The opening
// bracket remains on the receiver, the closing one rides the light.
function arc(g,P,t,k){
 if(k<.0001)return
 const pt=u=>travel(0,u,P),at=pt(k)
 const points=sample(119,pt,0,k)
 const rest=S(5.01,5.72,t),ink='#FFF4D5'
 fade(g,(1-.59*rest)*S(0,.04,k),()=>{
    path(g,points,'#4F1D54AF',8)
    path(g,points,grad(g,...P.start,...at,ink,'#FFA773','#FF5429'),3.4)
    const head=sample(26,pt,max(0,k-.21),k)
    path(g,head,'#FF854A53',13);path(g,head,ink,2.4)
    const word='arc(heart);'
    for(let j=0;j<word.length;j++){
      const x=.718-j*.036
      const a=pt(x+.002),b=pt(x-.002),c=pt(x)
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      const reveal=S(x-.03,x+.046,k)
      const r=30*reveal,px=c[0]+r*sin(angle),py=c[1]-r*cos(angle)
      glyph(g,word[j],px+1.2,py+2.1,41,'#281638',reveal,angle)
      glyph(g,word[j],px,py,39,j>3&&j<9?'#FFD0AB':W,reveal,angle)
    }
    for(let n=1;n<26;n++){
       const s=n/26
       if(s>=k||s>.32&&s<.77)continue
       const a=pt(s-.002),b=pt(s+.002),c=pt(s)
       const theta=Math.atan2(b[1]-a[1],b[0]-a[0])+PI*.5
       const h=n%4===0?9:4
       path(g,[[c[0]-h*cos(theta),c[1]-h*sin(theta)],[c[0]+h*cos(theta),c[1]+h*sin(theta)]],ink,1.7)
    }
 })
 strokeLight(g,...at,95,.75*(1-rest))
}
function sky(g,i,t){
 const phase=t*.12+i
 const light=i===1
 const c=light?K:W
 const bg=[['#100F1D','#25204E','#7455CE','#18102C'],['#FFFCF0','#F4EDFC','#CBBFFF','#F8F4FF'],['#392584','#956CF4','#FFCDB3','#322558']][i]
 g.fillStyle=grad(g,0,-top,0,540,...bg);g.fillRect(-left-1,-top-1,width+2,height+2)
 // Long exposure tracks, not a random particle spray.
 if(!light){
    for(let j=0;j<78;j++){
       const x=-620+1850*random(j+61),y=-520+640*random(j+364),r=1.2+2.3*random(j+493)
       if(j%11===0)star(g,x,y,r*4*(.68+.31*cos(t*2+j)),W)
       else ring(g,x,y,r*.67,'#F9F7FFAC')
    }
 }
 const opening=S(starts[i]-.4,arrivals[i],t)
 const charge=E(arrivals[i]-.24,arrivals[i]+.08,t)*(1-S(arrivals[i]+.17,arrivals[i]+.74,t))
 const r=[213,191,223][i]+12*cos(phase*3)+13*charge
 // The knot was opened into three pairs; the same arcs calibrate the skies.
 for(let j=0;j<3;j++){
   const offset=(j-1)*.88+.29*t*(i===1?-1:1)
   const size=r+18+26*j
   const colour=light?'#53368DAC':'#EDE6FFAB'
   fade(g,.58,()=>{
     for(let n=0;n<19;n++){
        const th=offset+.028*n,h=n%6===0?13:5
        path(g,[[cos(th)*size,sin(th)*size],[cos(th)*(size+h),sin(th)*(size+h)]],colour,n%6===0?2.6:1.22)
     }
     ring(g,0,0,size,colour,1.43,offset-.53,offset+.55)
   })
 }
 if(i!==1){
   for(let j=0;j<14;j++){
     const radius=r+4+j*3.5
     ring(g,0,0,radius,'#FCDBFF0F',4)
   }
 }
 const q=phase*.53
 // A lunar occultation, a solar eclipse and the same light on open water.
 if(i===0){
   glow(g,0,0,r*2.1,'#9983FF',.76)
   ring(g,0,0,r,W)
   ring(g,54-27*opening,-16-14*opening,r-4,grad(g,0,-r,0,r,'#292159','#382D65','#7B61CC'))
   ring(g,0,0,r+21,'#E4DFFF95',1.4)
   for(let j=0;j<4;j++){
     const a=-q+j*PI/2,rad=r+33
     ring(g,0,0,rad,L,2.7,a,a+1.06)
     ring(g,rad*cos(a),rad*sin(a),4,W)
   }
 }else if(light){
   for(let j=0;j<16;j++){
      const start=-PI-.095*t+j*.026
      const end=start+PI*1.68
      const p=sample(110,a=>{
         const s=r+88+6*j+39*sin(a*6+j*.15+t)
         return [s*cos(a),s*sin(a)]
      },start,end)
      path(g,p,'#735BA326',1.34)
   }
   for(let j=0;j<96;j++){
      const a=j*T/96+q*.15
      const l=(j%8===0?176:j%4===0?87:29)+14*cos(7*a-t)
      path(g,[[cos(a)*(r+27),sin(a)*(r+27)],[cos(a)*(r+27+l),sin(a)*(r+27+l)]],j%4===0?K:'#6642CC91',j%8===0?2.9:1.6)
   }
   ring(g,0,0,r+16,K,1.7);ring(g,0,0,r+5,W);ring(g,0,0,r,K)
   ring(g,26-47*opening,29-20*opening,r-18,grad(g,20,-r,0,r,'#8A60FA','#35215B','#171327'))
   ring(g,0,0,r+4,V,5,q,q+1.56)
   star(g,(r+7)*cos(q),(r+7)*sin(q),21,W)
 }else{
   glow(g,0,0,r*2.46,'#FFDBAC',.76)
   ring(g,0,0,r,grad(g,0,-r,0,160,'#FFFDEB','#FDE6C6','#FFC3AA'))
   ring(g,0,0,r+15,'#FFFAF0CF',1.6)
   ring(g,0,0,r+59,'#D5CCFFBD',1.55)
   for(let j=0;j<10;j++){
     const y=-192+random(61+j)*328,x=-730+random(93+j)*1226-9*t
     g.fillStyle=grad(g,x,y,x+536,y,'#FFF4E500','#FFF6DD80','#FFFAED00')
     g.fillRect(x,y,536,2+random(131+j)*6)
   }
 }
 // In the distance the moving curves become contours, like the old tangent.
 if(i<2){
   for(let h=0;h<4;h++){
     const base=(light?119:138)+71*h
     const shape=(u,j)=>{
       const x=mix(-630,1280,u),v=x*.0045+h*1.68+.36*sin(phase)+t*.025*(h+1)+(.075+.105*h*h)*opening
       const amp=(1+.3*cos(v*.46))*(54+15*sin(h+v*.57))
       return [x,base+j*7+amp*sin(v*.77+j*.086)+21*cos(2.06*v+.05*j)]
     }
     const colors=light?['#CABDEA','#AD98F3','#7050CB','#342658']:['#6852B7','#423883','#2B2353','#12111F']
     const ridge=sample(86,u=>shape(u,0))
     path(g,[...ridge,[1280,630],[-630,630]],colors[h])
     for(let j=0;j<(h===3?12:6);j++){
       path(g,sample(86,u=>shape(u,j)),j===0?(light?'#332364AA':L):(light?'#FFFFF357':'#C6B6FF55'),j===0?1.85:1.15)
     }
   }
 }else{
   const horizon=105+12*sin(t*.54)
   for(let j=0;j<21;j++){
     const y=horizon-9-4.8*j,wx=(2.2+.5*j)*sin(.7*t+j*.2)
     path(g,[[-615,y],[wx*17,y-2],[1220,y]],'#FAE4FF49',1.4)
   }
   g.fillStyle=grad(g,0,horizon,0,536,'#9970EC','#423D9B','#171832','#110E21')
   g.fillRect(-610,horizon,1900,620)
   g.fillStyle=W;g.fillRect(-610,horizon,1900,3)
   for(let j=0;j<95;j++){
     const v=((j+.19*t)%95)/95,y=horizon+470*v*v
     const x=36*sin(t*1.44+v*64)+50*v*cos(j*11+t*1.22)
     const w=230*(1-v)*(.08+.92*random(j+314))*(.81+.19*cos(t*2.5+j))
     g.fillStyle=j%4===0?'#FFCEA7A9':'#FFFBDFE0'
     g.fillRect(x-w,y,2*w,1.25+v*2.9)
     g.fillStyle='#D2C6FF75'
     for(let h=0;h<3;h++)g.fillRect(-609+1850*random(j+300*h)+26*sin(t+5*h+j),y,210*random(j+131),1+v)
   }
 }
 // The three orbital traces are the lateral projection of the old circle.
 if(i===2) {
   g.fillStyle=grad(g,200,-105,1200,-220,'#26154200','#35225C63','#201643BC')
   g.fillRect(-615,-top,1895,1040)
   for(let j=0;j<6;j++){
     const y=219+56*j
     const rim=sample(97,u=>[u,y+sin(.005*u+.4*t+j)*23+31*sin(u*.002-.5*t+j)],-604,1240)
     path(g,rim,'#FBC2FF70',1.9)
   }
 }
 // Two fine elliptical rails pass behind the character.
 for(let j=0;j<2;j++){
    const a=[-.43,.48,-.25][i]+.044*j+sin(t*.64)*.06
    const elem=v=>{
       const x=(874+202*j)*cos(v),y=(138+47*j)*sin(v)
       return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
    }
    path(g,sample(160,elem,0,T),light?'#21185969':'#FEFAF3A8',1.55)
    const [x,y]=elem(-phase*2+j*PI)
    ring(g,x,y,5,c)
 }
}
function drawWorld(i,t){
 const surface=canvases[i],g=surface.getContext('2d')
 g.setTransform((i===2?-1:1)*srcScale,0,0,srcScale,(i===2?1230:left)*srcScale,top*srcScale)
 g.lineJoin='round';g.lineCap='round'
 sky(g,i,t)
 const P=pose(i,t)
 const k=progress(i,t)
 if(i===1)jewel(g,k,t,P)
 else portrait(g,P,i,k,t)
 if(i===1)pulse(g,P,t,k)
 else if(i===0)arc(g,P,t,k)
 const track=S(arrivals[i]-.16,arrivals[i],t)*(1-S(14.49,14.82,t))
 if(track>0){
   // These notches live on the plate, not on the receiver. A close approach
   // registers one notch for each run. They separate along with the suns.
   for(let n=0;n<=i;n++){
     const a=-PI*.5+n*T/3
     fade(g,track,()=>{
       const radius=67+8*sin(.8*t+n)+30*S(12.27,13.61,t)
       ring(g,0,0,radius,i===1?'#EEE1FF67':'#34234C66',3.7,a-.57,a+.57)
       ring(g,0,0,radius,i===2?'#A94D8BCC':'#FFF2D9',2,a-.57,a+.57)
       star(g,radius*cos(a),radius*sin(a),5+9*S(12.27,13.61,t),W)
     })
   }
 }
 return surface
}


const {project,ball}=require('../Runtime/skies.cjs')
function panel(g,source,z,q,i,t){
 const {p,roll,turn}=q
 // Fold the individual panes back towards the audience while the
 // camera comes around. Each picture keeps its aspect ratio and the
 // common impact stays at (0, 0, z) for the flight across the gap.
 const pivot=.89*turn+.24*q.edge
 const k=1-.59*E(.16,1,turn)
 const at=(x,y,back=0)=>{
    const u=(x-(i===2?1230:left))*k
    const hit=p((i===2?q.shift:0)+u*cos(pivot)-back*sin(pivot),(y-top)*k,z-u*sin(pivot)-back*cos(pivot))
    hit[2]*=k
    return hit
 }
 const tl=at(0,0),tr=at(width,0),br=at(width,height),bl=at(0,height)
 if([tl,tr,br,bl].every(([x,y])=>x>2048))return
 const outline=[tl,tr,br,bl,tl]
 if(turn<.0001){
    g.save();g.translate(tl[0],tl[1]);g.rotate(roll)
    g.drawImage(source,0,0,width*tl[2],height*tl[2]);g.restore()
    if(i===2&&q.frame>0)fade(g,q.frame,()=>{
       path(g,outline,'#E9E6FF',2.4);path(g,[tl,tr],W,3.8);path(g,[br,bl],V,4.3)
    })
    return
 }
 const corners=[at(0,0),at(width,0),at(width,height),at(0,height)]
 const edge=9+3*i
 const rear=[at(0,0,edge),at(width,0,edge),at(width,height,edge),at(0,height,edge)]
 path(g,[corners[1],rear[1],rear[2],corners[2]],grad(g,...tr.slice(0,2),...br.slice(0,2),L,V,'#362659',V,W))
 path(g,[corners[0],corners[1],rear[1],rear[0]],V)
 path(g,outline,K)
 project(g,source,tl,tr,bl,br,q)
 path(g,outline,'#E9E6FF',2.4)
 path(g,[tl,tr],W,3.8)
 path(g,[br,bl],V,4.3)
 for(const p0 of corners)ring(g,p0[0],p0[1],3.3,W)
}

function knot(j,u,angle=0){
 const [x,y]=route(j,u),a=angle+finalRoll
 return [800+cos(a)*x-sin(a)*y,450+sin(a)*x+cos(a)*y]
}
function ribbon(g,curve,width,signedLight,lit,shine,phase){
 const P=sample(124,curve)
 const normals=P.map(([x,y],i)=>{
    const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)]
    const dx=b[0]-a[0],dy=b[1]-a[1],m=hypot(dx,dy)||1
    return [-dy/m,dx/m]
 })
 const rail=(k,v=0)=>P.map(([x,y],i)=>{
    const u=i/124,r=width*(1+signedLight*(.41*sin(u*T*1.71-phase)+.12*cos(u*PI*4+phase)))*(k+v*sin(T*u+phase))
    return [x+r*normals[i][0],y+r*normals[i][1]]
 })
 const upper=rail(1),lower=rail(-1)
 path(g,[...upper,...lower.slice().reverse()],'#8859EF83')
 path(g,[...rail(.66,.35),...rail(-.07,.29).reverse()],'#BFAAFF80')
 path(g,upper,'#EFE4FFC9',1.83);path(g,lower,'#A488FED7',1.76)
 path(g,rail(.27,.57),W,1.6);path(g,rail(-.56,.38),L,1.27)
 if(shine>0)path(g,P,'#FFFBFF',max(.1,shine*width*1.87))
 if(lit>0){
   const v=clamp(lit)
   const p=curve(v),streak=sample(32,u=>curve(max(0,v-u*.19)))
   fade(g,S(0,.08,v)*(1-S(.82,1,v)),()=>{
     path(g,streak,'#FF52275F',13);path(g,streak.slice(0,24),R,5.1);path(g,streak.slice(0,9),W,3)
     glow(g,p[0],p[1],60,R,.96);ring(g,p[0],p[1],5,W)
   })
 }
}

module.exports={knot,ribbon,ball,plates(g,t,q){
  for(let i=0;i<3;i++)panel(g,drawWorld(i,t),level[i],q,i,t)
}}