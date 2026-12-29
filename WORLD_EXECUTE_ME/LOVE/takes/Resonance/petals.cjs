'use strict'
// The first accent is a pluck. The left and right sheets extend past
// the lens and hold under tension while the other six open. Each row of
// the value projection supplies the knots for one pleated surface. Its
// inner fold opens independently and becomes one of the lunar orbits.
const {painter,rig,seq,E,mix,clamp,T,W}=require('./draw.cjs')
const {cos,sin,max,min,abs,pow,exp,floor,PI}=Math
const span=(x,w)=>exp(-((x/w)**2))
const palettes=[
  ['#FFDFAE','#FB8052','#9B2B48','#410F42'],
  ['#ECDFFF','#BDA0FF','#7039E7','#391778'],
  ['#FFE8DB','#D093ED','#8A4AFF','#4B125F'],
  ['#EEE9FF','#9F9AFF','#6354F6','#251366'],
  ['#F8F2FF','#BBACFF','#6E4CF7','#38166E'],
  ['#FFEBD6','#FF8B61','#D44646','#460D35'],
  ['#FCDFEF','#E587BC','#AA52CC','#350F67'],
  ['#F4EDFF','#B3A6FF','#7847F1','#341A76']
]
module.exports=function petals(g,f,O,rMoon,w){
 const {alpha,shape,ball,glow,grad}=painter(g)
 const e=(a,b)=>E(a,b,f)
 const peak=e(898,910),echo=e(911,933),glide=e(924,958)
 const turn=e(947,989),end=e(995,1038),gather=e(998,1042)
 const a=e(901,905)*(1-e(1010,1043))
 if(a<.001)return
 const second=span(f-932,8),third=span(f-960,7)
 const pulse=.87*span(f-908,4)+.58*second+.34*third+.26*span(f-987,6)
 const force=1-e(918,954)
 const drift=.01*(f-915)*(.89+.22*turn)
 const yOffset=27*(1-peak)
 const pitch=(-.21+.58*peak+.36*echo-.98*glide+.38*turn)*(1-end)
 const yaw=(.035-.24*echo+.48*glide-.19*turn)*(1-end)
 const bank=(-.028-.109*peak+.31*echo-.44*glide+.49*turn)*(1-end)
 const cant=glide*(1-end)
 const distance=1590+400*glide
 const camera=rig(O[0],O[1]+yOffset,1,yaw,pitch,bank,distance)
 const stack=[]
 for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
   const major=i===0||i===4
   const diagonal=i%2===1
   const delay=major?0:diagonal?.9:4.5
   const shift=delay+(layer?11:0)+(i%4)*.51
   const wake=major&&!layer?e(898,906):e(902+shift,910+shift+(!major?8:0)+(layer?8:0))
   if(wake<.002)continue
   const flex=e(906+shift,930+shift),settle=e(924+shift,962+shift)
   const sweep=drift*(layer?-.41:.66)*e(909,956)
   const angle=i*PI/4+.051*sin(i*5.22)+(layer?.41:0)+sweep
   const value=k=>w(i,k%8)
   const signed=t=>{
     // Bernstein interpolation keeps petal outlines continuous
     // when a large neighbouring pair changes sign.
     const a=1-t
     return a**7*value(0)+7*t*a**6*value(1)+21*t*t*a**5*value(2)+
       35*t**3*a**4*value(3)+35*t**4*a**3*value(4)+21*t**5*a*a*value(5)+
       7*t**6*a*value(6)+t**7*value(7)
   }
   const influence=seq(7,(_,k)=>value(k)).reduce((z,v)=>z+v*v,0)
   const pleat=.81+.1*influence+.06*sin(i*4.8)
   const base=layer?71+39*echo:116+27*echo
   const throat=base+7*pleat+18*second
   const reach=(layer?217:318)*(1+.14*sin(4.5*i)+.045*influence)
   const stretch=major?(i===4?1110:831):diagonal?314:201
   const offset=major&&!layer?(i===4?1.48:1.21):.84+.27*cos(i*3.25+layer*2.1)
   const kick=(layer?.12:1)*force*stretch
   const extension=(reach*mix(1,offset,cant)+kick+(layer?75:114)*second+(layer?66:33)*third)*(1-.16*turn)
   const widen=(layer?.385:.321)+.035*pleat
   const bend=.75+.39*sin(i*3.4)+.095*influence
   const bract=major&&!layer
   const lean=(bract?(i===4?1:-1):.55*sin(i*7+.8))
   const tint=palettes[(i+(layer?4:0))%8]
   const layerPhase=layer?-.65:1
   const release=E(992+.95*(i%4),1035+layer*3,f)
   const retract=E(1000+i*.9,1034,f)
   // The same sheet is sampled at fixed longitudinal coordinates. Its
   // two sides curl in opposite directions and make a catchlight at the fold.
   function point(t,v){
     const k=signed(t),edge=abs(v)
     const tip=pow(max(0,sin(PI*t)),.64)*(.69+.47*t)
     const ridge=(1-edge)*tip
     const span=tip*v*widen*(1-.08*sin(i*3+4*t))
     const delay=(1-t)*flex+t*settle
     const petalWave=sin(T*t-.95+.61*flex)
     const wing=lean*force*(bract?1.15:.36)
     const turnA=layerPhase*(.27*t+.094*petalWave)*delay+.054*k+.032*sin(i)*t
     const curl=(.45*wing+.048*sin(i))*sin(t*PI*.92)*peak
     const facing=angle+cant*(.12*sin(i*2.45)+.25*sin(t*PI+layer)*layerPhase)+(turnA+curl+span*mix(.64,1,flex))*(bract?.46+.54*peak:1)
     const r=(throat+extension*t+tip*(27*k+19*v-13*v*v))*(.08+.92*wake)
     const yScale=bract?(.032+.968*e(899,907)):1
     const x=r*cos(facing)*(1+.24*cant)
     const y=r*sin(facing)*yScale*(1-.29*cant)
     const z= wake*(layer*92+136*(1-flex)*t+tip*(99*bend+96*ridge+43*k)
             -97*edge*tip+v*tip*(53+48*cos(i*2+4*t+flex))
             +t*(67*sin(3*i+1)-170*flex+131*settle)
             +wave(i,layer,t))
     const targetTheta=angle+sweep+.66*retract+T/8*(t-.5)
     const targetR=rMoon+56+i*14+v*4+18*layer
     return camera(mix(x,targetR*cos(targetTheta),release),mix(y,targetR*sin(targetTheta),release),z*(1-release))
   }
   function wave(i,layer,t){
     return (65+61*(1-layer))*sin((t-1)*PI*1.19+drift*3+.91*i)*t*(1-settle)
   }
   const n=48,bands=12
   const veins=Array.from({length:bands+1},(_,j)=>seq(n,u=>point(u,j*2/bands-1)))
   const mid=veins[bands/2]
   const depth=mid.reduce((v,p)=>v+p[3],0)/mid.length
   const bright=(.97+.13*sin(i*4.41+f*.05)+.21*pulse)
   const lift=.81+.31*clamp((depth+306)/685)
   const light=lift*bright
   const strength=a*min(1,2.1*wake)*(1-.66*gather)
   stack.push({depth,draw:()=>alpha(strength,()=>{
     const tip=mid[n],heart=mid[0]
     const recoil=bract?span(f-905,5):0
     const shade=grad(...heart.slice(0,2),...tip.slice(0,2),tint[3],tint[2],tint[1],tint[0])
     const silhouette=veins[0].concat(veins[bands].slice().reverse())
     shape(silhouette,'#160E30',0,.50*(1-end))
     shape(silhouette,shade,0,(.115+.11*light+.079*force+.33*recoil)*(1-end))
     // Curved transverse lines connect the actual eight weight samples.
     // Discrete colour bands trace the turning facets without a HUD.
     for(let b=0;b<bands;b++){
       const right=veins[b+1],left=veins[b]
       const edge=abs((b+.5)/bands-.5)*2
       const slope=.24+.21*sin(i+.23*b+drift*2)+.16*edge
       const side=b<bands/2
       const fill=side?tint[0]:tint[2]
       shape(left.concat(right.slice().reverse()),fill,0,(side?.018+slope*.18:.085+.13*slope)*(1-end))
       if(b%3===0)shape(left,tint[0],1.3,.51*(1-end))
       else if(b%3===1)shape(left,tint[1],1.15,.45*(1-end))
     }
     for(let j=1;j<7;j++){
       const c=veins.map(v=>v[Math.round(j*n/7)])
       const amp=abs(value(j))
       shape(c,tint[0],1.05,.1+.17*amp)
       ball(c[6],1.3+2.15*amp,W,.55)
     }
     for(const b of [0,6,bands]){
       const p=veins[b],major=b!==6
       const power=(major?1:.58)*(light+recoil*.6)
       shape(p,tint[2],major?16:9,.16*power)
       shape(p,tint[1],major?6:4,.36*power)
       shape(p,major?tint[0]:tint[1],major?3.5:1.85,.93*power)
     }
     const front=clamp(.18+1.2*flex)
     const hot=mid[floor(front*n)]
     glow(hot,82*lift,tint[1],(.42+.34*pulse)*light*(1-release))
     glow(tip,45*lift,tint[0],(.25+.27*pulse)*light*(1-release))
   })})
 }
 stack.sort((x,y)=>x.depth-y.depth)
 for(const s of stack)s.draw()
 glow(O,151+184*pulse,'#F38482',.41*a*(.2+pulse))
}
