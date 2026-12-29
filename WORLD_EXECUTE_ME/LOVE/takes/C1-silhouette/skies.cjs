// Three paths from the same earring. UV (0,0) is the point where the
// projections coincide. Only the camera is allowed to cross that point.
const {createCanvas}=require('@napi-rs/canvas')
const {T,PI,K,W,L,V,R,S,cue,mix,clamp,set}=require('../../src/space5.cjs')
const {glow,random}=require('../../src/light6.cjs')
const {nova}=require('./light.cjs')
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
// plate its suspension becomes a pendulum; on the last one it glances
// off the sea. All world positions are relative to the common target.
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
 const x=i?833-67*slide:866-91*slide
 const y=i?39+5*sin(.94*b):132+13*sin(PI*slide)
 const angle=i?.134-.008*sin(PI*slide):-.071+.093*slide
 const scale=i?1.29+.039*slide:1.298-.088*slide
 const pivot=pendantAngle(beat)
 const u=cos(pivot)-1-154*sin(pivot),v=sin(pivot)+154*cos(pivot)-154
 return {x,y,angle,beat,scale,start:[x+scale*(u*cos(angle)-v*sin(angle)),y+scale*(u*sin(angle)+v*cos(angle))],water:horizon(t)}
}
const bounce=.49
function travel(i,u,P){
 if(i===1){
    // The jewel keeps moving after its light detaches at the low point.
    return [675*(1-u),-14*(1-u)-216*pow(sin(PI*u),1.87)*(1-.25*u)]
 }
 const [x,y]=P.start
 if(!i)return [x*(1-u),y*(1-u)+141*sin(PI*u)+11*sin(T*u)]
 // An incandescent thread falls clear of the chin. The outgoing ray and
 // its reflected partner meet on the animated horizon at the same sample.
 const sea=P.water
 if(u<bounce){
    const s=u/bounce
    return [mix(x,321,s),mix(y,sea,s)+25*sin(PI*s)]
 }
 const s=(u-bounce)/(1-bounce)
 return [321*(1-s),sea*(1-s)-23*sin(PI*s)]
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
function stitch(g,i,P,t,k){
 if(k<=.0001)return
 const tail=i===1?max(0,k-.50)*.55:0
 const origin=travel(i,tail,P),at=travel(i,k,P)
 const pt=u=>travel(i,u,P)
 const rest=S(arrivals[i]-.03,arrivals[i]+.8,t)
 const strand=sample(131,pt,tail,k)
 const luminance=i===1?'#302057':'#FFE5CF'
 // Leave a hairline on each pane, brighter within one wavelength of the tip.
 fade(g,(1-.61*rest)*S(0,.055,k),()=>{
    path(g,strand,i===1?'#48245B4C':'#5A234F86',7.1)
    path(g,strand,grad(g,origin[0],origin[1],at[0],at[1],luminance,'#FF916A','#FF5429'),3.25)
    const after=sample(34,pt,max(0,k-.26),k)
    path(g,after,'#FF744336',14);path(g,after,'#FFEAC6',2.4)
    for(let j=1;j<9&&j/9<k;j++){
       if(j/9<tail)continue
       const s=j/9,a=pt(s-.001),b=pt(s+.001),c=pt(s)
       const rot=Math.atan2(b[1]-a[1],b[0]-a[0])+PI*.5
       const h=j%3===0?8:4
       path(g,[[c[0]-h*cos(rot),c[1]-h*sin(rot)],[c[0]+h*cos(rot),c[1]+h*sin(rot)]],luminance,1.6)
    }
 })
 strokeLight(g,...at,95,.75*(1-rest))
 if(i!==2)return
 const h=P.water,dx=321
 const q=S(.36,bounce,k)*(1-E(10.07,11.99,t))
 if(q>.001)fade(g,q,()=>{
    const age=max(0,t-9.97)
    for(let j=0;j<6;j++){
       const u=age-.095*j
       if(u<0)continue
       const r=10+234*(1-exp(-1.92*u))
       const ellipse=sample(96,a=>[dx+r*cos(a),h+r*.14*sin(a)],0,T)
       fade(g,exp(-1.44*u),()=>path(g,ellipse,j%2?'#FFCE90':'#FFF9E9',j===0?3.8:2.1))
    }
    strokeLight(g,dx,h,105,.95)
 })
 if(k>bounce){
    const refl=sample(74,u=>{const [x,y]=pt(u);return [x,2*h-y+4.5*sin(u*112+t*4)]},bounce,k)
    fade(g,.54*(1-rest),()=>path(g,refl,'#FFE5C0',2))
    for(let j=0;j<16;j++){
       const u=1-j/16,z=10+42*random(j+136)
       const x=at[0]+9*sin(t*8+j*2.51),y=2*h-at[1]+4.5*j-29
       fade(g,.5*u*(1-rest),()=>path(g,[[x-z,y],[x+z,y]],'#FFBE7F',2.3))
    }
 }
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
       const x=mix(-630,1280,u),v=x*.0045+h*1.68+.36*sin(phase)+t*.025*(h+1)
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
 g.setTransform(srcScale,0,0,srcScale,left*srcScale,top*srcScale)
 g.lineJoin='round';g.lineCap='round'
 sky(g,i,t)
 const P=pose(i,t)
 const k=progress(i,t)
 if(i===1)jewel(g,k,t,P)
 else portrait(g,P,i,k,t)
 stitch(g,i,P,t,k)
 const track=S(arrivals[i]-.16,arrivals[i],t)*(1-S(11.45,13.21,t))
 if(track>0){
   // These notches live on the plate, not on the receiver. A close approach
   // registers one notch for each run. They separate along with the suns.
   for(let n=0;n<=i;n++){
     const a=-PI*.5+n*T/3
     fade(g,track,()=>{
       const radius=67+8*sin(.8*t+n)
       ring(g,0,0,radius,i===1?'#EEE1FF67':'#34234C66',3.7,a-.57,a+.57)
       ring(g,0,0,radius,i===2?'#A94D8BCC':'#FFF2D9',2,a-.57,a+.57)
       star(g,radius*cos(a),radius*sin(a),5,W)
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
 const az=-1.131*turn-(PI/2-1.131)*edge
 const roll=(-.078+.128*u-.128*v+.078*w)*open+.112*turn-.22*edge+1.32*macro
 const settle=S(13.53,14.99,t)*(1-S(15.12,15.89,t))
 const zoom=(1.204-.119*u+.11*v-.113*w-.581*turn-.027*settle+1.12*push+3.68*macro)*(1-.904*pull)
 const aim=222*edge+276*push-393*pull
 const cx=800-319*open-61*turn+380*push,cy=450-29*open+36*turn-7*edge
 const focal=5920,z0=focal/zoom,ca=cos(az),sa=sin(az),cr=cos(roll),sr=sin(roll)
 function p(x,y,z=0){
   const a=x*ca+(z-aim)*sa,depth=z0+x*sa-(z-aim)*ca,k=focal/max(360,depth)
   return [cx+(cr*a-sr*y)*k,cy+(sr*a+cr*y)*k,k,depth]
 }
 return {p,cx,cy,az,roll,zoom,aim,turn,edge,push,macro,pull,open}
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
 const k=1-.56*E(.16,1,turn)
 const at=(x,y,back=0)=>{
    const u=(x-left)*k
    const hit=p(u*cos(pivot)-back*sin(pivot),(y-top)*k,z-u*sin(pivot)-back*cos(pivot))
    hit[2]*=k
    return hit
 }
 const tl=at(0,0),tr=at(width,0),br=at(width,height),bl=at(0,height)
 if([tl,tr,br,bl].every(([x,y])=>x>2048))return
 const outline=[tl,tr,br,bl,tl]
 if(turn<.0001){
    g.save();g.translate(tl[0],tl[1]);g.rotate(roll)
    g.drawImage(source,0,0,width*tl[2],height*tl[2]);g.restore()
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
 const u=progress(i,t),pt=pose(i,t)
 const [x,y]=i===1&&u<=0?pt.start:travel(i,u,pt),a=q.p(x,y,t<11.49?0:level[i])
 const [x0,y0]=q.p(0,0,0),m=E(1.52,3.12,t)
 const offset=-251*sin(m*PI)
 const px=mix(x0,a[0],m),py=mix(y0,a[1],m)-offset
 const size=mix(16.5,21,q.turn)*a[2]+q.turn*(1-q.edge)*5.7
 ball(g,px,py,size)
}
function visibleWorld(g,t,q){
 const {p,turn,edge}=q
 const surface=(i,z)=>panel(g,drawWorld(i,t),z,q,i,t)
 if(t<11.45){
    // Two circular wipes originate at the very point of impact. Each one
    // resets the heart, the landscape, and the path, but never moves the port.
    const wipe=t<8.25?easing(5.26,5.86,t):easing(8.25,8.88,t)
    const i=t<8.25?0:1,j=i+1
    if(wipe<1)surface(i,0)
    if(wipe>0){
      g.save()
      const r=1485*wipe
      if(wipe<1){g.beginPath();g.arc(q.cx,q.cy,r,0,T);g.clip()}
      surface(j,0)
      if(wipe<1)ring(g,q.cx,q.cy,r,W,12)
      g.restore()
    }
    port(g,p(0,0,portZ),34*q.zoom,t)
    if(wipe<.012)bead(g,i,q,t)
    if(wipe>.805)bead(g,j,q,t)
 }else{
   const show=1-S(14.7,15.78,t)
   if(show>0){
     // Reveal each sky first where it protrudes beyond the nearer one.
     for(let i=0;i<3;i++){
       surface(i,level[i],q)
       if(i<2)fade(g,1-S(14.50,14.71,t),()=>bead(g,i,q,t))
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
function enter(g,q,t){
 const m=E(1.32,3.1,t),w=mix(19.05,2,m)
 fade(g,1-S(2.42,3.26,t),()=>{
    for(let j=0;j<6;j++){
      const a=(j-2)*T/6
      function line(u){
         const [x,y]=knot(j,u)
         const theta=a-u*2.35+.17*t,sz=182+m*(450+j*36)
         const dx=sz*cos(theta),dy=(1-.76*m)*sz*sin(theta)
         const [tx,ty]=q.p(.91*dx+.411*dy,.91*dy-.411*dx,140*sin(theta))
         const u0=sin(m*PI)
         return [mix(x,tx,m)+u0*41*sin(a+u*T),mix(y,ty,m)+u0*76*cos(a+u*PI)]
      }
      ribbon(g,line,w,.7*m,(t-1.43)*.72-j*.034,0,t+j)
    }
 })
}
function sheet(g,t,q){
 const alpha=S(11.86,13.73,t)*(1-S(18.4,19.6,t))
 if(!alpha)return
 const {p,edge,roll,macro}=q
 const depth=wallZ
 const P=(x,y,z=0)=>p(x,y,depth+z)
 const pane=[P(-381,-603),P(437,-603),P(437,603),P(-381,603)]
 const mid=P(0,0)
 fade(g,alpha,()=>{
   path(g,pane,grad(g,...pane[0].slice(0,2),...pane[2].slice(0,2),'#BB9BFF37','#49308452','#F6E8FF47'))
   path(g,[...pane,pane[0]],'#C3B3FFA8',2)
   for(const s of [-1,1]){
     const a=P(0,-603,s*1.7),b=P(0,603,s*1.7)
     path(g,[a,b],s<0?'#F0E9FFBC':'#8565DDE2',s<0?2.15:4.6)
   }
   for(let j=0;j<13;j++){
     const a=j*114-694
     path(g,[P(-381,a*.8),P(-346,a*.8)],'#FDF7FF83',1.65)
   }
   // A wave can move along the boundary but never beyond it.
   for(let j=0;j<3;j++){
     const u=clamp((t-16.01-.125*j)/2.09)
     if(u<=0||u>=1)continue
     const r=245*(1-(1-u)**2)
     fade(g,1-u,()=>{
       const pulse=sample(86,a=>{
         const z=-4-(1+.88*sin(a*3+u*6))*11*sin(PI*u)
         return P(r*cos(a),r*sin(a),z)
       },0,T)
       path(g,pulse,j===0?W:L,j?2.1:3.3)
     })
   }
   glow(g,mid[0],mid[1],149*mid[2],V,.22)
   const quake=S(15.95,16.02,t)*(1-E(16.03,16.83,t))
   fade(g,quake,()=>{
     for(let side of [-1,1]){
       const h=side*(24+165*S(15.97,16.81,t))
       const [x,y]=P(0,h,-1)
       const tip=P(0,h*1.4,-1)
       path(g,[mid,tip],grad(g,mid[0],mid[1],tip[0],tip[1],R,W,'#B192FF00'),5.5)
       glow(g,x,y,62*mid[2],R,.79)
     }
   })
 })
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
 const x=(.62*amp+54*wave*s)*sin(v*PI*.93)
 const y=amp+sin(v*T)*(.5*amp+33*s)*wave
 return q.p(x,y,z)
}
// When the lens leaves the normal to the glass, simulation and user
// separate by parallax. Each pair of filaments remembers its own plane.
function collapse(g,q,t){
 const {p,turn,pull,macro}=q
 const hit=S(15.89,16.03,t)*(1-S(16.08,16.49,t))

 const light=E(21.7,22.61,t)
 const roll=-.37*PI*(1-E(19.55,20.91,t))-.33*PI*(1-E(20.94,21.86,t))-.32*PI*(1-E(21.92,22.78,t))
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
   const unite=1-S(16.02,16.29,t)
   const w=E(14.60,15.37,t)

   const brightness=E(21.57,22.54,t)

   fade(g,1-light*light,()=>{
    for(let j=0;j<6;j++){
      const i=j%3,s=j<3?1:-1
      const strength=signal(t,i)
      const form=E(18.56+.19*i,20.68+.47*i,t)
      const r=mix((2.1+macro*2.88)*(1+.18*i),19.09,form)+sin(PI*form)*13.2
      function strand(u){
         const v=strength*(1-u)
         const [x,y]=journey(q,t,i,s,v)
         const [a,b]=knot(j,u,roll)
         const turn=sin(PI*form),theta=PI*(j-2)/3+.83+1.7*u
         const size=(186+67*s)*turn
         return [mix(x,a,form)+cos(theta)*size,mix(y,b,form)+sin(theta)*size]
      }
      if(strength>.003)fade(g,w*(.44+.56*form),()=>ribbon(g,strand,r,1-form,(t-18.1-.19*i)*.37,brightness,t*1.2+j))
    }
   })
   // The two strands follow the signal head. Their orange afterglow
   // drains away at contact, leaving only the cold fibres.
   if(t<16.11)for(let i=0;i<3;i++){
      const f=signal(t,i)
      const len=[.112,.165,.3][i]
      const tail=sample(38,u=>journey(q,t,i,1,max(0,f-u*len)))
      fade(g,S(0,.24,f)*(1-S(.79,1,f)),()=>{
         path(g,tail,grad(g,...tail[0].slice(0,2),...tail[38].slice(0,2),R,'#FF713300'),6.7)
         path(g,tail.slice(0,17),'#FFE8C882',2.65)
      })
   }
   if(unite>0)for(let i=0;i<2;i++){
      const [x,y,s]=journey(q,t,i,1,signal(t,i))
      fade(g,S(14.5,14.86,t)*unite,()=>ball(g,x,y,s*21))
   }
   const [x,y,s]=journey(q,t,2,1,signal(t,2))
   const retreat=E(18.38,19.78,t)
   const tx=mix(x,800,retreat),ty=mix(y,450,retreat)

   if(light>0){
      g.save();g.translate(800,450);g.rotate(roll)
      fade(g,1-(1-light)**2,()=>art.paint(g,0,0,hero,light*light));g.restore()
   }
   // The message stays on the inside. The very same ember is carried
   // back down the chain in the portrait dolly.
   g.save();g.translate(tx,ty);g.rotate(q.roll*(1-retreat))
   const breathe=(1-E(21.92,23.4,t))*sin(PI*t)**2
   ball(g,0,0,mix(21*s+5.7*(1-q.edge),20+8*breathe,retreat),hit)
   g.restore()
 }
}
// Echo the tidal floor in the volume left outside the three skies.
function tide(g,t,q){
 const a=S(11.46,13.14,t)*(1-S(15.44,16.75,t))
 fade(g,a,()=>{
    glow(g,1260,640,860,'#5940C2',.48)
    glow(g,496,342,720,'#6552CD',.29)
    for(let j=0;j<32;j++){
       const x=1500-154*j
       const arc=sample(84,u=>{
           const z=-4220+5450*u
           const v=j*.129+t*.6+u*10.6
           return q.p(x,690+59*sin(v)+37*sin(v*2.43-.4*t)+5*j,z)
       })
       path(g,arc,j%5===2?'#B19DFF86':'#AE98FE37',j%5===2?1.54:1.17)
    }
    for(let j=0;j<33;j++){
       const [x,y,r]=q.p(random(217+j)*2450-2020,-1350+random(432+j)*2200,-3250+4380*random(j+62))
       if(x<-10||x>1610||y<-20||y>930)continue
       ring(g,x,y,r*(1.8+2*random(j+5)),'#EBE5FF89')
    }
 })
}
function simulation(g,t){
 g.save()
 // The caller centres the mark at the origin for the reverse dolly.
 g.translate(-800,-450)
 const q=rig(t)
 if(t<3.33){
    const u=E(1.68,3.05,t)
    if(u>0){
       g.save()
       const r=u*1472
       g.beginPath();g.arc(q.cx,q.cy,r,0,T);g.clip()
       visibleWorld(g,t,q);g.restore()
    }
    enter(g,q,t)
    if(u<.74)fade(g,1-S(.25,.74,u),()=>bead(g,0,q,t))
 }else{
    if(t>=11.45)tide(g,t,q)
    if(t<15.8)visibleWorld(g,t,q)
    if(t>=11.45){
       fade(g,S(11.52,13.42,t)*(1-E(18.2,20.31,t)),()=>glow(g,870,451,870,V,.27))
       collapse(g,q,t)
    }
 }
 g.restore()
}
module.exports=simulation
module.exports.ball=ball
module.exports.project=project
