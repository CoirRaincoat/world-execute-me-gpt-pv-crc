// Three paths from the same earring. UV (0,0) is the point where the
// projections coincide. Only the camera is allowed to cross that point.
const {glyph}=require('./glyph.cjs')
const pulse=require('./pulse.cjs')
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
 return i===0?cue(starts[i],arrivals[i],t,.48,.10):easing(starts[i],arrivals[i],t)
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

// At zero yaw all three panes fill the frame. The blue light is a
// foreground object, never painted on any of the simulated skies.
const portZ=522,wallZ=495,stopZ=474
function rig(t){
 const open=E(1.42,3.07,t),u=S(2.96,5.6,t),v=S(5.95,8.05,t),w=S(8.38,10.9,t)
 const turn=easing(11.45,13.79,t),edge=E(14.53,15.94,t)
 const push=easing(14.56,16.43,t),macro=E(16.41,17.93,t)
 const pull=E(18.27,20.21,t)
 const az=-1.131*turn-.096*sin(turn*PI)-(PI/2-1.131)*edge
 const roll=(-.078+.128*u-.128*v+.078*w)*open+.112*turn+.062*sin(turn*PI)-.22*edge+1.32*macro
 const settle=S(13.53,14.99,t)*(1-S(15.12,15.89,t))
 const frame=E(11.02,11.62,t)*(1-E(11.70,13.53,t))
 const zoom=(1-.278*frame)*(1.204-.119*u+.11*v-.113*w-.581*turn-.027*settle+1.12*push+3.68*macro)*(1-.904*pull)
 const aim=222*edge+276*push-393*pull
 const rev=S(8.99,9.01,t)*(1-turn)
 const cx=800-319*open-61*turn+380*push+(500+138*E(9.07,11.01,t))*rev-95*sin(turn*PI)-91*frame
 const cy=450-29*open+36*turn-7*edge-52*sin(turn*PI)+16*frame
 const shift=534*E(.04,1,turn)*(1-S(14.21,15.18,t))
 const slide=rev*(1-cue(9.35,11.02,t,.46,.10))
 const focal=5920,z0=focal/zoom,ca=cos(az),sa=sin(az),cr=cos(roll),sr=sin(roll)
 function p(x,y,z=0){
   // Off-axis perspective while tracking the rear face of the receiver.
   x+=slide*285*z/522
   y-=slide*108*z/522
   const a=x*ca+(z-aim)*sa,depth=z0+x*sa-(z-aim)*ca,k=focal/max(360,depth)
   return [cx+(cr*a-sr*y)*k,cy+(sr*a+cr*y)*k,k,depth]
 }
 return {p,cx,cy,az,roll,zoom,aim,turn,edge,push,macro,pull,open,shift,frame}
}
// Inverse project each screen sample, interpolating reciprocal depth
// across the image. Bilinear filtering avoids seams on the projected hair.
const rw=1920,rh=1080,plane=createCanvas(rw,rh),plot=plane.getContext('2d')
const buf=plot.createImageData(rw,rh),pixels=new Uint32Array(buf.data.buffer)
const small=createCanvas(1064,599),smallCtx=small.getContext('2d')
function project(g,source,tl,tr,bl,br,q){
 const cr=cos(q.roll),sr=sin(q.roll)
 const span=(tr[0]-tl[0])*cr+(tr[1]-tl[1])*sr
 if(span<=1)return
 if(span<1080){smallCtx.drawImage(source,0,0,1064,599);source=small}
 const raw=source.data(),img=new Uint32Array(raw.buffer,raw.byteOffset,raw.length>>2)
 const sw=source.width,sh=source.height
 const miny=max(0,floor(min(tl[1],tr[1])*1.2)),maxy=min(rh,Math.ceil(max(bl[1],br[1])*1.2))
 const minx=max(0,floor(min(tl[0],bl[0])*1.2)),maxx=min(rw,Math.ceil(max(tr[0],br[0])*1.2))
 if(maxx<=minx||maxy<=miny)return
 pixels.fill(0)
 const dk=tr[2]-tl[2],su=tr[2]*(sw-1),sv=(sh-1)/height
 const x0=(minx+.5)/1.2-tl[0]
 for(let j=miny;j<maxy;j++){
    const Y=(j+.5)/1.2-tl[1]
    let u=(cr*x0+sr*Y)/span,v=cr*Y-sr*x0-top*tl[2],addr=j*rw+minx
    for(let i=minx;i<maxx;i++,u+=cr/(1.2*span),v-=sr/1.2,addr++){
      if(u<0||u>=1)continue
      const ik=1/(tl[2]+dk*u),y=(v*ik+top)*sv
      if(y<0||y>=sh-1)continue
      const x=su*u*ik,ix=x|0,iy=y|0,id=iy*sw+ix
      const a=img[id],b=img[id+1],c=img[id+sw],d=img[id+sw+1]
      const fx=(x-ix)*256|0,fy=(y-iy)*256|0
      const p=(((a&0xff00ff)*(256-fx)+(b&0xff00ff)*fx)>>>8)&0xff00ff
      const q=(((c&0xff00ff)*(256-fx)+(d&0xff00ff)*fx)>>>8)&0xff00ff
      const l=((a&0xff00)*(256-fx)+(b&0xff00)*fx)>>>8
      const r=((c&0xff00)*(256-fx)+(d&0xff00)*fx)>>>8
      pixels[addr]=0xff000000|(((p*(256-fy)+q*fy)>>>8)&0xff00ff)|(((l*(256-fy)+r*fy)>>>8)&0xff00)
    }
 }
 plot.putImageData(buf,0,0)
 g.drawImage(plane,0,0,1600,900)
}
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
function port(g,P,r,t){
 const [x,y]=P
 const hit=max(...arrivals.map(a=>E(a-.16,a,t)*(1-E(a,a+.49,t))))
 const rad=r*(1+hit*.28)
 nova(g,x,y,rad,false)
 for(const a of arrivals){
    const u=(t-a)/.77
    if(u<=0||u>=1)continue
    fade(g,(1-u)**2,()=>{
       ring(g,x,y,rad+(1-(1-u)**2)*313,W,2+6*(1-u))
       ring(g,x,y,rad+(1-(1-u)**2)*246,'#FFF3B6',3)
    })
 }
}
function ball(g,x,y,r,pressure=0){
 if(r<.02)return
 g.save();g.translate(x,y);g.scale(1-pressure*.23,1+.15*pressure)
 nova(g,0,0,r,true);g.restore()
}
function bead(g,i,q,t){
 if(i===1)return
 const u=progress(i,t),pt=pose(i,t)
 const [x,y]=i===1&&u<=0?pt.start:travel(i,u,pt),a=q.p(x+(i===2?q.shift:0),y,t<11.49?0:level[i])
 const [x0,y0]=q.p(0,0,0),m=E(1.52,3.12,t)
 const offset=-251*sin(m*PI)
 const px=mix(x0,a[0],m),py=mix(y0,a[1],m)-offset
 const size=mix(16.5,21,q.turn)*a[2]+q.turn*(1-q.edge)*5.7
 ball(g,px,py,size)
}
// The [] containing the first result becomes the opening to the next.
function aperture(g,t,q,surface){
 const u=E(5.097,5.915,t)
 if(u<1)surface(0,0)
 const radius=51+u*1296,h=52+u*1540
 const a=S(3.44,4.18,t)
 const d=pose(0,t),k=progress(0,t),head=q.p(...travel(0,k,d))
 const x0=q.cx-radius,x1=head[0]+radius,y0=q.cy,y1=head[1]
 if(u>0){
    g.save()
    g.beginPath();g.rect(x0,y0-h,x1-x0,h*2);g.clip()
    surface(1,0)
    g.restore()
 }
 if(u<1){
   for(const s of [-1,1]){
      const x=s<0?x0:x1,y=s<0?y0:y1
      const r=18+u*74,dep=s*(4+u*63),z=u*47
      const m=[[x-s*r,y-h],[x,y-h],[x,y+h],[x-s*r,y+h]]
      const b=m.map(([X,Y])=>[X+dep,Y+z])
      fade(g,a,()=>{
         path(g,[m[1],b[1],b[2],m[2]],grad(g,x,y-h,x,y+h,L,V,'#251545'))
         path(g,b,V,5+u*17)
         path(g,m,'#3A1E6281',11+u*18)
         path(g,m,s<0?W:'#FFBC94',5+u*12)
         if(u>0){
            path(g,[[x,y-h],[x,y-h+2*h*S(0,.38,u)]],s>0?'#FF5925':W,4)
            for(let j=-18;j<=18;j++){
               const v=j/19
               path(g,[[x+dep*.22,y+h*v],[x+dep*(j%4?.55:1),y+h*v+z*.55]],W,1.5)
            }
         }
      })
   }
 }
 port(g,q.p(0,0,portZ),34*q.zoom,t)
 if(u<.03)bead(g,0,q,t)
}
// The next world is really inside the pendant. Its border runs past the
// lens at a different speed from the optical image inside the glass.
const windowPath=new (require('@napi-rs/canvas').Path2D)('M0 -37 C47 -112 138 -66 91 14 C67 54 19 71 0 95 C-19 71 -67 54 -91 14 C-138 -66 -47 -112 0 -37 Z')
function through(g,t,q,surface){
 const u=E(7.96,8.99,t),closing=S(7.99,8.67,t)
 const P=pose(1,t),center=q.p(...P.start)
 const mag=pow(18.5,u),cx=mix(center[0],800,closing),cy=mix(center[1],450,closing)-59*sin(PI*closing)
 const scale=center[2]*mag,angle=q.roll+P.theta+.12*sin(t*2.54)
 if(u<.985){
    g.save();g.translate(cx,cy);g.scale(mag,mag);g.translate(-center[0],-center[1])
    surface(1,0);port(g,q.p(0,0,portZ),34*q.zoom,t)
    g.restore()
 }
 if(t<7.74)return
 const lock=E(7.74,8.18,t)
 const progress=E(7.865,9.01,t)
 // At high magnification the camera clears the bevel before focus arrives.
 const target=rig(9.01),scene=drawWorld(2,t),m=mix(min(1.126,.186*scale),1,E(8.66,9.01,t))
 const theta=(angle+.065)*(1-progress)+target.roll*progress
 const sx=mix(cx+25*scale*(1-progress),800,progress),sy=mix(cy+10*scale,450,progress)
 fade(g,lock,()=>{
    g.save()
    g.translate(cx,cy);g.rotate(angle);g.scale(scale,scale)
    g.save();g.clip(windowPath)
    g.scale(1/scale,1/scale);g.rotate(-angle)
    g.translate(sx-cx,sy-cy);g.rotate(theta);g.scale(m,m)
    g.translate((target.cx-800)*cos(target.roll)+(target.cy-450)*sin(target.roll),
                (target.cy-450)*cos(target.roll)-(target.cx-800)*sin(target.roll))
    g.drawImage(scene,-1230*target.zoom,-top*target.zoom,width*target.zoom,height*target.zoom)
    g.restore()
    const leave=1-E(8.59,8.91,t)
    fade(g,leave,()=>{
       g.save();g.clip(windowPath)
       for(const s of [-1,1]){
          path(g,[[s*108,-91],[s*54,13],[0,97],[s*128,47]],'#FCF8FF47')
          path(g,[[0,-37],[s*54,13],[s*108,-91]],'#FFF4EAAA',1.36)
       }
       const x=-134+289*E(8.03,8.67,t)
       path(g,[[x,-135],[x+24,-135],[x-55,125],[x-79,125]],'#FFFEE35C')
       g.restore()
       g.strokeStyle='#271442';g.lineWidth=7;g.stroke(windowPath)
       g.strokeStyle='#FFF5E0';g.lineWidth=2.6;g.stroke(windowPath)
       g.scale(.927,.927);g.strokeStyle='#F8D3FFA1';g.lineWidth=1.4;g.stroke(windowPath)
    })
    g.restore()
 })
}
// From the receiver's side the two lights begin on different axes. A
// sideways track aligns them by parallax. Only the far one touches glass.
function receiver(g,t,q){
 const a=E(9.01,9.34,t),lock=E(9.16,11.02,t)
 const [x,y]=q.p(0,0,portZ),source=q.p(0,0,0)
 const r=E(9.57,10.91,t)
 const glass=q.p(0,0,wallZ)
 const [u,v,m]=glass
 const w=381*m,h=603*m
 const warm=E(9.36,10.61,t)
 fade(g,a,()=>{
    require('./glass.cjs')(g,q,.85,0,mix(-720,606,lock))
    // A fixed focus mark lives on the glass. Four corners contract from
    // the entire viewport to the size of the receiver.
    const focus=(1-S(11.05,11.44,t))
    const size=55+189*(1-warm)
    for(const dir of [-1,1]){
       const z=dir*size+u
       const len=14+.20*size
       const h=.76*size
       fade(g,focus,()=>{
           path(g,[[z-dir*len,v-h],[z,v-h],[z,v+h],[z-dir*len,v+h]],'#1D104F82',7.5)
           path(g,[[z-dir*len,v-h],[z,v-h],[z,v+h],[z-dir*len,v+h]],dir<0?'#EBE7FF':'#FFC6A7',3.7)
       })
    }
    port(g,[x,y],q.zoom*(34+11*(1-lock)),t)
 })
 const pin=q.p(-pose(2,t).start[0],pose(2,t).start[1])
 fade(g,a*(1-warm),()=>ball(g,pin[0],pin[1],21+18*sin(PI*warm)))
 // The aperture of the outgoing light closes in depth, with no arc.
 fade(g,warm,()=>{
    const d=138*(1-r)+21
    if(r<1)for(const s of [-1,1]){
       ring(g,source[0],source[1],d+12*s,'#FFB18EAC',3,.57+s*1.56+r*PI,2.35+s*1.56+r*PI)
    }
    ball(g,source[0],source[1],(21+22*(1-r))*q.zoom)
 })
}
function visibleWorld(g,t,q){
 const {p,turn,edge}=q
 const surface=(i,z)=>panel(g,drawWorld(i,t),z,q,i,t)
 if(t<11.45){
    if(t<5.92)aperture(g,t,q,surface)
    else if(t<9.01)through(g,t,q,surface)
    else{surface(2,0);receiver(g,t,q)}
 }else{
   const show=1-S(14.7,15.78,t)
   if(show>0){
     // Reveal each sky first where it protrudes beyond the nearer one.
     for(let i=0;i<3;i++){
       const reveal=i===2?1:S(11.54,11.96,t)
       fade(g,reveal,()=>surface(i,level[i],q))
       if(i<2)fade(g,reveal*(1-S(14.50,14.71,t)),()=>bead(g,i,q,t))
     }
     fade(g,1-show,()=>{g.fillStyle=K;g.fillRect(-50,-50,1700,1000)})
   }
 }
}

// Orbital line through the six paths of the actual pin, in registration
// with the last camera pose of the previous reel.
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
const run=require('./motion.cjs')
// A pulse runs through the six pin lengths. Each rounded shoulder lifts
// away from the hub before its tucked end, then banks into an oblique
// orbit. The lit inner edges leave their image on the lunar aperture.
function enter(g,q,t){
 const f=t*360/13
 if(f>50)afterglow(g,q,f,t)
 if(f>=95)return
 const lift=run(40,51.8,64,f)
 const fan=run(46,55.3,68,f)
 const bank=run(43,54.3,66,f)
 const glide=run(52,64,97,f)
 const flare=E(45,55,f)*(1-S(56,72,f))
 const orbit=1-S(68,95,f)
 fade(g,orbit,()=>{
   for(let j=0;j<6;j++){
     const a=(j-2)*T/6
     const w=mix(19.05,2.22,fan)+1.3*flare
     function petal(u){
       const [x,y]=knot(j,u)
       if(!lift)return [x,y]
       // The tip of each curved shoulder moves outwards first.
       const arch=sin(PI*lift)
       const bow=sin(PI*clamp(.10+.98*u))
       const theta=a-2.35*u+.17*t+.53*glide
       const radius=182+fan*(450+j*36+88*glide)
       const dx=radius*cos(theta),dy=(1-.76*bank)*radius*sin(theta)
       const [tx,ty]=q.p(.91*dx+.411*dy,.91*dy-.411*dx,240*sin(theta))
       const spread=arch*(128-75*u+44*bow)
       const d=a-1.34-1.92*u+.69*lift
       return [mix(x,tx,lift)+spread*cos(d),mix(y,ty,lift)+spread*sin(d)]
     }
     const charge=clamp((f-38-j*1.28)/38)
     fade(g,.58*flare,()=>path(g,sample(66,petal),'#895CE473',w*3.22))
     ribbon(g,petal,w,.7*fan,charge,.19*flare,t+j)
   }
 })
}
function afterglow(g,q,f,t){
 const m=run(36,52,71,f)
 const tilt=S(49,74,f)*(1-E(74,112,f))
 const end=E(79,119,f)
 const alpha=S(50,76,f)*(1-S(94,136,f))
 const glowPulse=E(47,56,f)*(1-S(56,79,f))
 const rad=286+69*tilt-29*end
 const w=mix(19.05,6.1,m)+2.15*glowPulse-4.7*end
 const phase=.68*run(43,61,102,f)+.37*S(83,143,f)
 fade(g,alpha,()=>{
    for(let j=0;j<6;j++){
       const a=(j-2)*T/6
       function arc(u){
          const [x,y]=knot(j,u)
          if(!m)return [x,y]
          const theta=a-1.40-u*(T/6+.012)+phase
          const dx=rad*cos(theta),dy=rad*sin(theta)
          const pitch=tilt*.56
          const h=cos(pitch)*dy
          const r=tilt*-.40,depth=sin(pitch)*dy
          const [tx,ty]=q.p(dx*cos(r)-h*sin(r),dx*sin(r)+h*cos(r),depth)
          const dy0=y-450,dx0=x-800
          const bend=.40*sin(PI*m)
          return [mix(800+cos(bend)*dx0-sin(bend)*dy0,tx,m),mix(450+sin(bend)*dx0+cos(bend)*dy0,ty,m)]
       }
       const center=sample(54,arc)
       fade(g,m,()=>{
          path(g,center,'#7651E83B',w*5.6)
          path(g,center,'#5433B17F',w*2.55)
       })
       ribbon(g,arc,w,.13*m,0,.28*glowPulse,t+j)
       const [x,y]=arc(1)
       fade(g,m*(1-.65*end),()=>{
          glow(g,x,y,49,L,.74)
          star(g,x,y,10+5*glowPulse,W)
          path(g,center.slice(37),W,3.2)
       })
    }
 })
}
function sheet(g,t,q){
 const mid=q.p(0,0,wallZ),strength=S(11.44,13.61,t)
 const grid=.43*S(11.67,12.94,t)
 require('./glass.cjs')(g,q,.85+.15*strength,grid,670*cos(q.az)-64)
 glow(g,mid[0],mid[1],149*mid[2],V,.22*strength)
}
function signal(t,i){
 const a=[14.57,14.79,15.01][i],b=[16.19,16.07,16.01][i]
 return easing(a,b,t)
}
function journey(q,t,i,s,v){
 const wave=sin(v*PI)
 const after=clamp((t-16.03)/.62)
 const recoil=sin(PI*after)**2*16
 const z=mix(level[i],stopZ-recoil,v)
 const amp=[-196,211,0][i]*wave+wave*26*sin(3*PI*v+i*1.33+t*4.7)*s
 const x=(.62*amp+54*wave*s)*sin(v*PI*.93)+(i===2?q.shift*(1-v):0)
 const y=amp+sin(v*T)*(.5*amp+33*s)*wave
 return q.p(x,y,z)
}
// When the lens leaves the normal to the glass, simulation and user
// separate by parallax. Each pair of filaments remembers its own plane.
function collapse(g,q,t){
 const {turn,macro}=q
 const hit=S(15.89,16.03,t)*(1-S(16.08,16.49,t))


 // At the crash, motion propagates vertically through only one side.
 sheet(g,t,q)
 const target=q.p(0,0,portZ)
 const left=E(18.20,20.02,t)
 const px=mix(target[0],253,left),py=mix(target[1],424,left)
 const pr=mix((34-12*S(11.49,14.08,t))*target[2]+9*turn*(1-q.edge),21,left)
 const wire=E(13.1,14.18,t)
 const ang=.005+macro*.334*(1-left)
 let lead=[px-1500*cos(ang),py+1500*sin(ang)]
 fade(g,wire,()=>path(g,[lead,[px,py]],W,4+macro*(1-left)*6))
 port(g,[px,py],pr,t)
 if(t<14.5){
   bead(g,2,q,t)
 }else{
   require('../Runtime/orbit.cjs')(g,q,t,{knot,ribbon,journey,signal,ball,hit})
 }
}
// Echo the tidal floor in the volume left outside the three skies.
function tide(g,t,q){
 const a=S(11.46,13.14,t)*(1-S(15.44,16.75,t))
 fade(g,a,()=>{
    glow(g,1260,640,860,'#5940C2',.48)
    glow(g,496,342,720,'#6552CD',.29)
 })
}
function simulation(g,t){
 g.save()
 // The caller centres the mark at the origin for the reverse dolly.
 g.translate(-800,-450)
 const q=rig(t)
 if(t<4.92){
    const u=run(36.5,52.05,72.5,t*360/13)
    if(u>0){
       g.save()
       const r=u*1345
       g.beginPath();g.arc(q.cx,q.cy,r,0,T);g.clip()
       visibleWorld(g,t,q);g.restore()
       if(u<.99)fade(g,.54*(1-S(.46,.86,u)),()=>ring(g,q.cx,q.cy,r,'#DBCFFF',3.3))
    }
    enter(g,q,t)
    if(u<.74)fade(g,1-S(.25,.74,u),()=>bead(g,0,q,t))
 }else{
    if(t>=11.45)tide(g,t,q)
    if(t<15.8)visibleWorld(g,t,q)
    if(t>=11.45){
       fade(g,S(11.52,13.42,t)*(1-E(18.2,20.31,t)),()=>glow(g,870,451,870,V,.27))
       require("../Runtime/rail.cjs")(g,t,q)
       collapse(g,q,t)
    }
 }
 g.restore()
}
module.exports=simulation
module.exports.ball=ball
module.exports.project=project
module.exports.rig=rig
module.exports.gap=portZ-stopZ
