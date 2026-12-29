'use strict'
// A travelling camera, one continuous folding object, two marked edge knots.
// The word has the same depth as the hinge. It is never painted on top at
// screen size. Positive Z is towards the eye, distances are in design units.
const {painter,rig,seq,between,E,S,mix,clamp,W,L,H,V,K,T}=require('./draw.cjs')
const {cos,sin,PI,sqrt,abs,max,min,exp,floor}=Math
const F=1260
const corpus=require('../Learn/trace.json').corpus
const echoes=corpus.filter((s,i)=>i>0&&s.endsWith(' you'))
const pages=[echoes.filter(s=>s.startsWith('I ')),echoes.filter(s=>s.startsWith('We '))]
if(!pages.every(p=>p.length===6))throw Error('lost a line of the corpus')
function camera(f,X,Y,frame){
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const rush=clamp((f-903)/25)
 const push=e(867,903)
 const recoil=(1-(1-rush)**2.3)
 const d=frame>930?require('./timing.cjs').distance(frame):
         F-(F-420)*push+1860*recoil+142*s(924,944)+134*s(913,924)*(1-s(928,949))
 const z=F/d
 const cx=mix(X,817,push)-17*recoil-43*sin(PI*s(917,984))
 const cy=mix(Y,450+clamp((Y-410)/80)*11,push)+63*(s(902,928)-s(936,963))-31*(s(938,967)-s(967,1000))
 // The camera approaches the two traces without hiding their relative drop.
 const aim=push*(1-s(903,916))
 const y=cy+aim*(Y-438)*1.15
 const pan=.092*s(902,936)-.322*s(942,978)+.23*s(978,1031)
 const pitch=.09*s(902,927)-.46*s(932,967)+.37*s(967,1032)
 const bank=-.045*s(903,929)+.126*s(937,972)-.081*s(972,1024)
 const home=e(1007,1039)
 return {X,Y,cx:mix(cx,X,home),cy:mix(y,Y,home),d,z,pan,pitch,bank,push,recoil,frame}
}
const a=[['#6132D7','#AD93FF','#F4EBFF'],['#4459C8','#B1C8FF','#EDF7FF'],['#D9484E','#FF9564','#FFF0C1'],['#372390','#9C84FF','#F5E6FF']]
function draw(g,f,cam,rMoon,w,dots){
 const {alpha,shape,ball,glow,grad,mark,star}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const {cx,cy,d,z,pan,pitch,bank,frame}=cam
 const spanTime=clamp((frame-937)/65)
 const held=sin(PI*spanTime)**2
 const proj=rig(cx,cy,z,pan,pitch,bank,d)
 const power=e(903,904)*(1-e(1013,1044))
 const launch=s(903,933),rise=s(904,925)
 const brake=e(932,966),wheel=e(958,1009),lock=e(992,1041)
 const t=(f-904)/28+.6*spanTime
 const spot=(v,r)=>exp(-(((f-v)/r)**2))
 // Three sparse depths of calibration wires. The outside tracks pass the
 // lens first. As focus settles, the edge of the distant aperture is revealed.
 const mist=e(863,896)*(1-e(992,1037))
 alpha(mist,()=>{
   glow([cx,cy],930,'#573EA1',.29+.41*spot(909,9))
   for(let layer=0;layer<3;layer++){
     const depth=[-1890,-846,237][layer]
     const C=rig(cx,cy,z,pan+.06*(layer-1),pitch,bank,d)
     const start=(layer-1)*.23+t*.024
     const arc=(u,v=0)=>C((1650-191*layer+v)*cos(u),(1023-123*layer+v)*sin(u),depth)
     const b=.82+.1*layer
     for(let j=0;j<8;j++){
       const angle=start+T*j/8
       for(let k=0;k<2;k++)shape(seq(30,u=>arc(angle+u*.714,k*17)),k?L:W,1.25,(layer==2?.32:.2)*(k?.57:.9)*b)
       for(let m=0;m<12;m++){
         const u=angle+.0595*m
         const p=arc(u,17)
         shape([p,arc(u,m%3?25:48)],L,1.35,m%3?.23:.52)
         if(!m)ball(p,min(4,p[2]*4),H,.71)
       }
     }
   }
 })
 if(f<904)return
 const center=[cx,cy]
 const accent=(at,r)=>exp(-(((frame-at)/r)**2))
 const pulse=accent(907,5)+.64*accent(932,7)+.32*accent(960,7)+.39*accent(990,7)+.44*accent(1017,6)+.36*accent(1044,6)
 const sparks=[],phrases=[]
 // Thirteen contexts end in the same word. The twelve other lines in the batch divide into I / We.
 // A pleat has an end stop: the tensile wave hits the inner section first,
 // the tip catches up, then the rigid edge drives down and overshoots once.
 function surface(side,j,u,v){
    const row=(j+(side<0?0:2))%8
    const k=floor(min(6,u*7)),val=mix(w(row,k),w(row,k+1),S(k,k+1,u*7))
    const lag=2.5*u+1.14*j
    const opening=S(900+lag*.25,921+lag,f)
    const snap=S(900,908+lag,f),full=E(907+lag,929+lag,f)
    const drive=E(944+u*7+j*.39,970+u*8,f)
    const arch=E(970+u*4,996+u*3,f)
    const turn=E(967+u*3,993+u*5,f)
    const fold=E(986+u*6+j*.38,1034+u*2,f)
    const rank=j/5
    const strong=[.88,.98,1.08,1.0,.92,.84][j]
    // The outer edges are thin, the ridges alternate towards/away from camera.
    const span=.092+.071*full+.06*drive+.08*turn
    const clean=sin(PI*u)
    const vn=(v-.5)*2*(1-.96*S(.79,1,u))
    const pleat=sin(PI*v)
    const asym=.019*side+.037*sin(j*5)
    const angle=(-.04-.145*snap-(.54-.098*rank)*opening-.042*full)
                +rank*(.12+1.15*full)+drive*(.84-.2*rank)
                -.86*arch+turn*(rank*1.92-.64)+asym*opening
                +clean*(.24*(1-turn)-.125*drive+.13*val)
                +vn*span*(.53+.47*sin(PI*u))*(1-.25*turn)
    const radius=35+19*full+(155*snap+987*opening)*strong*u
               +clean*(35+30*val)+opening*u*4*(1+v)
    const extent=radius*(1-.138*turn)
    const press=E(907+lag*.4,925+lag*.52,f)*(1-E(951+lag*.5,974+lag*.6,f))
    // A fan folds flat on the first accent. Paper width increases as
    // the lines separate. The centre of every printed line is on its ridge.
    const pageU=(1-.18*(1-u)**2)*u
    const tip=1195+111*cos(PI*(rank-.42))+70*sin(2.4*j+.7*side)
    const pageX=side*(69+tip*pageU-88*rank*u+36*vn*clean+83*u**5*(1-rank))
    const pageY=(-579+rank*1076)*S(-.04,.86,u)-77*u**3-20*clean-46*(1-rank)*u**6
             +(89*vn+16*val)*S(0,.49,u)
    const X=mix(side*(24+extent*cos(angle)),pageX,press)
    // A little tension at the paper tips, with the printed ridges held still.
    const Y=mix(extent*sin(angle)+9*(1-rise),pageY,press)
          +held*(8+9*rank)*u**3*sin(spanTime*T-2.65*u-.43*j)
    const Z=(118*opening+42)*pleat*clean+opening*(159*sin(PI*u*1.37+rank*2)+107*cos(j*2.23+u*1.65)*u+87*val*clean)
            +180*sin(PI*drive)*u+turn*(j-3)*23+snap*(1-opening)*122*u
    // Close into the moon on oppositely directed arcs. Spokes turn edge-on.
    const depth=Z*(1-fold)*(1-.54*press)
    // Pull and extension use the same perspective law. The root recedes
    // immediately, but the leading tips are still gaining distance.
    const shoot=1-S(914,926,f)
    const reach=427+232*S(902,915,f)+63*S(915,928,f)
    const spanX=(reach-12*j-16*rank)*(1+.069*sin(PI*rank))*(d-depth)/F
    const extend=side*mix(42,spanX,u)+side*vn*21*clean
    const arm=mix(X,extend,shoot)
    const step=rank*2.78-1.38
    const angular=mix(angle,step+side*(.66+u*1.92)+.092*vn,fold)
    const distance=mix(extent,rMoon+63+j*11+19*v+11*u,fold)
    return proj(mix(arm,side*distance*cos(angular),S(0,.32,fold)),mix(Y,distance*sin(angular),S(0,.32,fold)),depth)
 }
 
 const collect=[]
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
    const birth=s(900.4+(j%2)*1.2+j*.72,904+j*.88)
    if(birth<.001)continue
    const shade=a[[1,0,3,2,0,1][j]]
    const rows=[0,.5,1].map(v=>seq(18,u=>surface(side,j,u,v)))
    const mid=rows[1],tip=mid.at(-1)
    const Z=mid[9][3]
    phrases.push({side,j,mid,shade})
    const thick=mid[9][2]
    const charge=(side<0?2:1)
    if(j===charge)sparks.push({side,p:mid})
    collect.push({Z,paint:()=>alpha(power*birth,()=>{
      const edge=(j%3===1||j===2)
      const n=mid.length-1
      const tone=grad(...mid[0].slice(0,2),...tip.slice(0,2),'#211445',shade[0],shade[0],shade[1],shade[2])
      const front=clamp((.48+.13*cos(j*2+side+3*brake)+.17*pulse+.15*turnBias())*(1-.54*lock))
      function turnBias(){return cos(PI*wheel)*side}
      const left=rows[0],right=rows[2]
      shape(left.concat(right.slice().reverse()),'#100C28',0,.86*(1-lock))
      for(let h=0;h<2;h++){
         const one=rows[h],two=rows[h+1]
         const lit=h===+(side>0)
         const sideLight=lit?front:.13+.14*front
         shape(one.concat(two.slice().reverse()),tone,0,sideLight)
         // A sequence of eight large triangular glass facets. Their bevels
         // pass the key light once as the fold changes its facing.
         for(let k=0;k<8;k++){
           const m=Math.floor(k*n/8),v=Math.floor((k+1)*n/8)
           const mag=abs(w(j,k))
           const shine=spot(912+3*k+j,3)+.8*spot(956+side*5+2*k,6)
                      +held*.68*accent(947+3.1*k+1.7*j,5)
           const tri=k%2?[one[m],two[m],two[v]]:[two[m],one[m],one[v]]
           shape(tri,shade[2],0,(.034+.066*mag+.27*shine)*(1-lock))
           shape([tri[0],tri[2]],shade[2],.9,.24*(1-lock))
         }
      }
      const ribs=seq(12,u=>surface(side,j,u,.17))
      shape(ribs,shade[1],1.2,.7*(1-lock))
      const width=min(3.7,1+1.5*thick)
      shape(mid,shade[0],11,.16+.17*pulse)
      shape(mid,shade[2],width,.85)
      shape(left,shade[2],1.47,.81)
      shape(right,shade[1],1.32,.87)
      const flare=s(905+1.6*j,926+j)
      const stop=Math.floor(flare*n)
      shape(mid.slice(max(0,stop-4),stop+1),W,3.7,(1-flare)*.92)
      for(let k=1;k<=8;k++){
        const u=k/8, val=w(j,k-1)
        const sp=surface(side,j,u,.5)
        const end=surface(side,j,u,.5+.39*val)
        shape([sp,end],W,1.6,.68)
        ball(sp,min(5,1.36+thick*2*abs(val)),W,.8)
      }
      glow(tip,edge?83:42,shade[1],.31+.4*spot(931+j,5)+.52*spot(907+j,4))
      ball(tip,edge?3.9:2.6,W,.9)
    })})
  }
 }
 collect.sort((a,b)=>a.Z-b.Z)
 collect.forEach(v=>v.paint())
 alpha(e(915,925)*(1-e(950,962)),()=>{
   // The original held-out line remains readable above its twelve echoes.
   const pt=proj(0,-514,-171)
   const arc=seq(85,u=>proj(1050*(u-.5),-422+76*(u-.5)**2,-171))
   shape(arc,L,1.6,.62)
   for(const end of [arc[0],arc.at(-1)])ball(end,3.3,W)
   g.save();g.translate(pt[0],pt[1]);g.rotate(bank)
   const em=112*pt[2]
   mark('I still miss',[-.91*em,0],em,W,.95,0,'Bodoni MT','bold')
   mark('you',[2.33*em,0],em*1.03,H,1,0,'Bodoni MT','italic bold')
   g.restore()
 })
 for(const piece of phrases)inscribe(piece)
 function inscribe({side,j,mid,shade}){
   const line=pages[+(side>0)][j]
   const start=912+j*1.04
   const show=S(start,start+9,f)*(1-E(956+j*.46,965+j*.46,f))
   if(show<.001)return
   const done=S(922+1.4*j,930+1.4*j,f)
   const far=surface(side,j,.84,.5),near=surface(side,j,.39,.5)
   const left=side<0?far:near,right=side<0?near:far
   
   alpha(show,()=>{
     const m=surface(side,j,.644,.5)
     const rot=Math.atan2(right[1]-left[1],right[0]-left[0])
     const size=min(42,66*m[2])
     const font='Bodoni MT'
     g.save();g.translate(m[0],m[1]);g.rotate(rot)
     const prefix=line.slice(0,-3)
     g.font='italic bold '+size+'px "'+font+'"'
     const w1=g.measureText(prefix.trim()).width+.27*size,w2=g.measureText('you').width
     const start=-(w1+w2)*.5
     const end=start+w1
     g.save();g.scale(1,.216)
     glow([0,0],(w1+w2)*.86,'#100D31',.87)
     glow([0,0],(w1+w2)*.75,'#100D31',.91)
     g.restore()
     g.shadowColor='#100B24';g.shadowBlur=7
     mark(prefix,[start,1],size,W,.99-(.41-.14*held)*done,0,font,'italic bold','left')
     const c=side<0?'#FFBF94':'#CFDAFF'
     shape([[end,15],[end+w2,15]],c,2.2,1-done)
     g.shadowColor=side<0?'#F45429':'#6439F5';g.shadowBlur=11
     mark('you',[end,1],size*1.14,c,done,0,font,'italic bold','left')
     mark('you',[end,1],size*1.14,W,.58*done,0,font,'italic bold','left')
     g.restore()
     const v=S(917+1.4*j,929+1.4*j,f)
     const finish=[m[0]+cos(rot)*w1*.5,m[1]+sin(rot)*w1*.5]
     const p=surface(side,j,.644*v,.5)
     const pos=between(p,finish,E(.55,1,v))
     if(v>0&&v<1){
       const trail=seq(15,u=>{
         const t=mix(max(0,v-.22),v,u)
         return between(surface(side,j,.644*t,.5),finish,E(.55,1,t))
       })
       shape(trail,side>0?L:H,3.5,sin(PI*v))
       glow(pos,62,side>0?L:H,.69*sin(PI*v))
       ball(pos,4.7,W,sin(PI*v))
     }
   })
 }
 alpha(power,()=>{
   // Meter the available light with the two actual edge events.
   const hold=e(911,920)*(1-e(957,970))
   const core=(39+72*hold)*z
   glow(center,217+193*pulse,'#9163FF',.64)
   glow(center,112+115*pulse,'#FF7C45',.5+.32*spot(906,6))
   for(let j=0;j<8;j++){
      const th=T*j/8+t*.32,cr=core+12+15*launch
      shape(seq(22,u=>[cx+cr*cos(th+.71*u),cy+cr*sin(th+.71*u)]),j%3?L:H,2.5,.79)
      shape([[cx+cr*cos(th),cy+cr*sin(th)],[cx+cr*1.17*cos(th),cy+cr*1.17*sin(th)]],W,1.58,.83)
   }
   ball(center,core*.89,grad(cx,cy-core,cx,cy+core,'#392563','#15112C'),.96*S(908,924,f))
   shape(seq(64,u=>[cx+core*cos(T*u),cy+core*sin(T*u)]),W,3,.94)
   mark('you',[cx,cy-5],77*z,W,hold,bank,'Bodoni MT','italic bold')
   glow(center,54,'#FFDCAF',1-e(910,925))
 })
 for(const {side,p} of sparks){
   const j=side<0?0:1
   const u=.03+.939*s(905,928)-.15*s(957,972)
   const t=u*(p.length-1),i=floor(t),pt=between(p[i],p[i+1],t-i)
   const fold=e(960,1012)
   const angle=-PI/2+side*(.8+4.93*fold+1.9*brake)
   const R=(rMoon+78)*z
   const home=[cx+R*cos(angle),cy+R*sin(angle)]
   const end=[cx+z*(dots[j][0]-cam.X),cy+z*(dots[j][1]-cam.Y)]
   const pos=between(between(pt,home,fold),end,e(981,1011))
   star(pos,31+22*pulse,j===0,e(906+j*2,916+j*2)*(1-e(991+j*6,1001+j*6)))
 }
}
module.exports={camera,draw}
