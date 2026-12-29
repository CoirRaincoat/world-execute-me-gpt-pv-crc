'use strict'
// One surface with eight warp lines. Each material knot is the same Wv[j,k]
// throughout: the error bends it, the last update plucks it, then the
// camera clears its near rim and the inner edge finds the printed o.
const {painter,rig,seq,E,S,mix,clamp,T,W,L,V,A,H,K}=require('./draw.cjs')
const {cos,sin,PI,max,min,abs,sqrt,exp,floor}=Math
const coral='#FF7755',ice='#B39AFF'
const hill=(f,p,w)=>exp(-(((f-p)/w)**2))
const line=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]
function lens(g,p,w,h,c,a) {
 if(a<=.001)return
 g.save();g.translate(p[0],p[1]);g.scale(1,h/w)
 painter(g).glow([0,0],w,c,a);g.restore()
}
module.exports=function chord(g,f,origin,rMoon,w,ring,dots) {
 const {shape,ball,glow,star,grad,alpha}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const press=e(809,870),pluck=e(876,903)
 // Positive strike at 904; the following asymmetrical lobes are the turning
 // points of a single vibrating membrane. No camera shake or whole-frame flash.
 const open=e(903,911),surge=e(905,936),curl=e(923,956),turn=e(945,991)
 const fold=e(977,1039),release=e(1039,1083),returning=e(999,1059)
 const spark=hill(f,906,4),second=hill(f,934,9),third=hill(f,960,8)
 const pulse=hill(f,990,7)+.68*hill(f,1017,6)+1.5*hill(f,1044,8)
 const musical=spark+.45*second+.36*third+.29*pulse
 const O=origin
 const u=mix(817,O[0],.92*pluck+.08*open)
 const v=mix(509,O[1],pluck)
 const center=[u,v]
 const shrink=1-.24*pluck+.24*open
 const scale=(1+.28*surge-.33*curl+.13*turn)*(1-.11*fold)
 const pitch=.5+1.072*press-1.24*open+1.27*surge-2.28*curl+1.21*turn-.53*fold
 const roll=-.15+.19*press-.04*pluck-.23*open+.51*surge-.74*curl+.74*turn-.28*fold
 const yaw=-.28*(1-press)+.08*open-.32*surge+.43*curl-.19*turn+.06*fold
 const camera=rig(u,v,scale*shrink,yaw,pitch,roll,2090)
 const sweep=(f-803)*.0022+.25*open+.34*surge+.72*curl+.55*turn+.25*fold
 const twist=.65+1.55*surge+2.8*curl+2.16*turn+1.3*fold
 const trans=1-fold
 const pressure=press-open
 const clench=e(867,901)*(1-e(901,913))
 const crest=hill(f,1044,7)
 const width=96*(1-press)+255*open-26*surge+23*curl-95*turn-115*fold
 const base=640+170*press-284*open-62*curl-60*turn-35*fold
 const amp=1-pressure
 const ages=(f-904)/28
 const phase=2*PI*ages
 const bright=(1-.38*pressure+.34*musical)
 const position=(t,m)=>{
   const a=t*T+mix(T*(.46*e(726,869)+m*.066/8),sweep,e(841,876))
   const k=t*8,i=floor(k),j=min(6,floor(m)),b=m-j
   const val=(row)=>mix(w(row,i),w(row,i+1),S(0,1,k-i))
   const weight=mix(val(j),val(j+1),b)
   const offset=m/3.5-1
   const wave=2*a-twist+.36*sin(3*a+.6*twist)+.21*weight
   const pleat=amp*trans
   const rr=base+width*offset*cos(wave)+pleat*(42*weight+35*sin(3*a+ages))
   const z=width*offset*sin(wave)+pleat*(87*sin(3*a-twist*.81)+62*weight+24*sin(2*a-phase))
   const X=rr*cos(a)*(1.32+.32*press-.53*open-.11*fold)
   const Y=rr*sin(a)
   let p=camera(X,Y,z)
   // The tightening load is applied at the final slot of the sentence.
   if(pressure>.001){
     const x=p[0],y=p[1]
     const q=clamp((x+100)/1880)
     const deflect=(63+15*cos(f*.03))*sin(PI*q)+22*offset
     p[1]=mix(y,526+deflect*(1-pluck)+24*pluck*sin(PI*q),pressure)
     p[1]-=pressure*pluck*112*exp(-(((x-1153)/298)**2))
     // The final pull brings the crease level with the bottom of the o.
     p[1]=mix(p[1],479+5*offset,pressure*e(886,902))
   }
   if(press<1)p=line(line(ring(t,j,0),ring(t,j+1,0),b),p,press)
   if(returning>0){
     const radius=rMoon+53+14*m+(183+115*offset)*hill(f,1048,10)
     const v=a+.8*returning
     const target=[O[0]+radius*cos(v),O[1]+radius*sin(v),1,0]
     p=line(p,target,returning)
   }
   return p
 }
 // Silhouette reflections on the same turning planes, sorted by distance.
 const n=128,steps=28
 const rows=Array.from({length:steps+1},(_,j)=>seq(n,t=>position(t,7*j/steps)))
 const light=clamp(.81*open+.29*musical+.15*press+.44*clench)*(1-release)*(1-(.69-.56*crest)*returning)
 const surface=clamp(.12*press+.75*open+.08*second)*(1-returning+.27*crest)
 const colors=['#FF8261','#FF9D7D','#FFC6A7','#DDC1FF','#AE90FF','#8969F7','#BFBCFF','#F6EFFF']
 const fillColors=['#FA4C31','#FC8153','#E995B9','#A670EA','#7453EF','#6848EF','#8E74FF']
 const hide=1-release
 // The inner light is born at the printed o. Different portions of the
 // projection meet that source on different beats as the surface turns.
 if(f>=888){
    glow(O,405+370*open,'#8849FF',(.62*open+.46*musical+.34*crest)*hide)
    if(crest>.001){
      const limb=[O[0]+rMoon*.69,O[1]-.72*rMoon]
      glow(limb,440,'#FFC092',.66*crest)
      lens(g,limb,994,18,'#F6DEFF',.62*crest)
    }
    glow(O,314+60*musical,'#FF6542',(.55*spark+.32*second)*hide)
 }
 // The eight taut strings fold into eight independently curved sheets.
 // Keep the old surface as the carrier of the two light-paths, and let
 // its orbit reappear only as the sheets close around the moon.
 const releaseIntoFlower=e(903,905)*(1-e(1011,1043))
 alpha(1-releaseIntoFlower,()=>{
 const patches=[]
 for(let j=0;j<steps;j+=4)for(let i=0;i<n;i++){
    const a=rows[j][i],b=rows[j+4][i],c=rows[j+4][i+1],d=rows[j][i+1]
    const area=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
    const len=Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(d[0]-a[0],d[1]-a[1])
    const gleam=(1-abs(area)/max(1,len))**3
    const face=area>0
    const shade=face?.82:1
    patches.push([a[3]+b[3]+c[3]+d[3],j,i,shade,gleam,[a,b,c,d]])
 }
 patches.sort((a,b)=>a[0]-b[0])
 for(const [depth,j,i,shade,gleam,quad] of patches){
   const index=j/4
   const phase=i*T/n
   const proximity=clamp((depth/4+950)/1760)
   const luminosity=.61+.35*proximity+.29*(.5+.5*cos(phase*3-twist))
   const stripe=(.16+.24*gleam+.25*proximity)*shade*luminosity*surface
   shape(quad,fillColors[index],0,stripe)
   shape([quad[0],quad[1]],colors[index],i%4===0?1.9:.87,light*(.10+.34*gleam+.06*proximity)*(i%4===0?1.2:.66))
 }
 for(let j=0;j<=steps;j++){
   const row=rows[j],index=j/4,major=j%4===0,outer=j===0||j===steps
   const color=colors[floor(index)]
   const opacity=major?mix(.22,.93,light):.29*surface
   if(major){
     shape(row,color,outer?29:15,light*(outer?.13:.057)*bright)
     shape(row,color,outer?7:5,light*(outer?.25:.10)*bright)
   }
   shape(row,outer?(j===0?'#FFB397':'#F9E7FF'):color,outer?2.9:major?1.7:1,opacity)
   if(!major)continue
   for(let k=0;k<8;k++){
      const p=row[k*n/8],q=row[k*n/8+1],a=abs(w(index,k))
      const radi=(1.1+4*a)*(1-.68*pressure)*max(.3,p[2])
      ball(p,a>.48?radi+1:radi,color,.65)
      if(a>.52)ball(p,radi*.48,W,.88)
   }
 }
 })
 if(f>=904&&f<1044)require('./petals.cjs')(g,f,O,rMoon,w)
 // Keep the compressed probability legible while a rim sweeps past.
 if(f>906 && f<932){
   const p=[O[0]+259+24*e(905,929),O[1]-17*e(905,920)]
   const op=e(906,915)*(1-e(921,932))
   lens(g,p,234,84,'#161126',.93*op)
   lens(g,p,171,66,'#161126',.87*op)
 }
 // Two orbiters spring from the tension point and track the outside edges.
 let traveller
 if(f>=890){
   for(let j=0;j<2;j++){
     const launch=e(902+j,928+j*6),travel=e(918+j*3,985+j*4)
     const last=e(986,1057)
     const t=(.25+j*.5+(j?1:-1)*(.26*launch+.42*travel+.31*last)+1)%1
     const dot=position(t,j?7:0)
     const hand=e(961+j*6,995+j*8)
     const p=line(line([O[0],O[1]+29,1,0],dot,launch),[...dots[j],1,0],hand)
     if(j)star(p,27+27*musical+12*second,false,e(906,915)*(1-e(997,1007)))
     else traveller=p
   }

 }
 // Negative space behind the letters, so a glancing front rim can sweep past.
 const mask=e(801,840)*(1-e(931,975))
 if(mask>0){
   lens(g,[770,424],1580,276,'#151125',mask*.93)
   lens(g,[1253,389],660,301,'#191329',mask*.66)
   lens(g,[737,721],586,149,'#151125',mask*.72)
 }
 // When the near rim passes through the focal plane only its outer
 // shoulders remain exposed. Keep the two probability readings legible.
 if(f>829&&f<878){
   const a=e(829,841)*(1-e(854,878))
   for(const [x,y,w,h] of [[786,414,1030,162],[1303,431,488,127],[1156,241,670,168],[737,747,380,155]]){
     g.save();g.translate(x,y);g.scale(w,h)
     const shade=g.createRadialGradient(0,0,0,0,0,1)
     shade.addColorStop(0,'#161226F2');shade.addColorStop(.6,'#161226EA')
     shade.addColorStop(1,'#16122600')
     g.fillStyle=shade;g.globalAlpha*=a;g.fillRect(-1,-1,2,2);g.restore()
   }
 }
 if(f>887&&f<940){
   const impact=hill(f,905.5,4.3)*e(901,904)
   const pluckTip=[O[0],O[1]+29]
   lens(g,pluckTip,1370,60,coral,1.35*impact)
   lens(g,pluckTip,1760,20,'#FFC7A1',impact)
   lens(g,pluckTip,708,4,W,.95*impact)
   lens(g,pluckTip,338,210,'#D9ABFF',.39*impact)
   glow(pluckTip,155,coral,.72*impact)
 }
 if(f>=904 && f<930){
   const pluckTip=[O[0],O[1]+29]
   const sharp=hill(f,905,3.6),rise=hill(f,906,6.8)
   lens(g,pluckTip,266,16,'#FFDEB9',1.2*rise)
   lens(g,[O[0],O[1]+58],93,159,'#FFAD89',.99*sharp)
   lens(g,pluckTip,102,107,W,.72*sharp)
   g.save();g.translate(...pluckTip)
   const l=117*sharp
   shape([[0,-.3*l],[-.05*l,-.07*l],[-l,0],[-.09*l,.14*l],[0,l],[.09*l,.14*l],[l,0],[.05*l,-.07*l]],W,0,sharp)
   g.restore()
 }
 if(traveller)star(traveller,28+31*musical+12*second,true,e(902,905)*(1-e(991,1001)))
}
