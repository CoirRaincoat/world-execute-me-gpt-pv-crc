'use strict'
const {S,E,mix,clamp,T}=require('../Legato/draw.cjs')
const curve=(keys,n)=>hermite(keys.map(([t,x,v=0])=>[t,x,v]),n)
const {sample:hermite,time}=require('../Legato/cadence.cjs')
const old=require('../Flux/flight.cjs')
const {cos,sin,PI,max,min,sqrt}=Math
const tr=require('../Learn/trace.json').steps[0]
const scores=tr.k.map(k=>k.slice(0,4).reduce((a,x,i)=>a+x*tr.q[3][i]/2,0))
const masses=scores.map(s=>Math.exp(s-max(...scores)))
const weights=masses.map((x,i)=>x/masses.reduce((a,b)=>a+b))
for(let i=0;i<4;i++)if(Math.abs(weights[i]-tr.heads[0][3][i])>1e-7)throw Error('Invalid weight')
const heights=weights.map(w=>w*521)
const Y=[-245,-59,133,337]
const A=[-290,-101,88,277]
const start=-84,Z=3020
const view=[
 [[515,-120],[534,-219,1],[553,26,29],[570,495,7],[581,373,-16],[602,-22,-18],[623,-207,1],[631,-130,22],[640,245,59],[651,749,11],[667,713]],
 [[515,35],[538,0,-6],[554,-98,-4],[571,-166],[600,-92,3],[625,30,6],[642,142],[650,80,-19],[666,-175]],
 [[515,-1067,5],[532,-910,14],[543,-636,39],[560,306,61],[574,1060,36],[585,1280,9],[610,1405,5],[625,1500,14],[634,1860,75],[642,2610,114],[654,4070,136],[663,5460,112],[676,6550,78]],
 [[519,.15],[538,.22,-.003],[552,.054,-.017],[571,-.188],[589,-.065,.010],[613,.173,.006],[625,.228,.006],[634,.429,.040],[641,.645],[650,.271,-.052],[660,.016,-.004],[672,0]],
 [[519,-.065],[541,.083,.006],[555,.089,-.01],[573,.075],[596,.061,-.002],[621,-.018,-.004],[637,-.024,.002],[647,-.02,-.004],[660,.031],[672,0]],
 [[519,-.093],[537,-.154],[555,.115,.011],[566,.17],[585,.026,-.004],[616,-.043,-.002],[628,-.082,-.009],[642,-.269],[654,.066,.034],[669,.25]],
 [[519,1127],[540,1050,-8],[558,928],[574,1144,18],[590,1370,4],[613,1410,1],[625,1395,-6],[641,964,-25],[655,799],[670,815]]
]
function camera(n,prior){
 const t=E(518,548,n)*(1-E(650,672,n))
 const out=prior.map((x,i)=>mix(x,curve(view[i],n),t))
 const read=S(574,615,n)*(1-S(625,641,n))
 out[3]-=.079*read
 out[6]*=1-.041*read
 return out
}
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t*t*t
function mid(i,t){
 const x=start+t*234, y=mix(A[i],Y[i],S(0,1,t))
 return [x-234,y,Z-6*sin(PI*t)]
}
function input(i,d){
 const a=-d/1350
 return [start-234+d,A[i]+a*a*(i-1.5)*87+24*sin(a*PI)*sin(i+.3),Z-640*a*a]
}
// Continue the plane into a smooth turn. The distant end focuses on
// the projection of the next block. Track width is measured at s=0.
function center(i,s){
 const t=clamp((s-1010)/3270)
 const x=s<1010?start+s:bez(start+1010,start+2100,555,812,t)
 const y=Y[i]+sin(PI*clamp(s/1700))**2*(i-1.8)*22
 const u=S(.035,.93,t),wave=sin(t*PI)
 const z=Z+(s<1010?0:bez(0,0,2490,3340,t))
 return [x+(i-2)*wave*164, mix(y,94,u)+wave*(sin(1.35*T*t+.29)*108+(i-2)*72),z]
}
function lane(i,s,k,l=0){
 const t=clamp((s-1010)/3270)
 const p=center(i,s)
 const width=heights[i]*(1+.25*S(0,1010,s)+.9*sin(PI*t))*(1-.87*S(.55,1,t))
 const angle=(-.14*sin(PI*clamp(s/1060))+sin(PI*t)*1.36-S(.2,.8,t)*1.96)
 const a=cos(angle),b=sin(angle),beta=PI*.5*S(0,.48,t)
 const h=k*width,j=l*width
 const q=h*b+j*a
 return [p[0]-q*sin(beta),p[1]+h*a-j*b,p[2]+q*cos(beta)]
}
function signal(n){
 const orig=old.head(time(n))
 if(n<=535||n>=667)return orig
 const pos=[
  [[535,480,-12],[548,208,-28],[562,-267,-32],[572,-731,-18],[576,-768],[583,-542,47],[588,-318,36]],
  [[535,-134],[550,-37,8],[568,159,-5],[583,101,-2],[588,88]],
  [[535,686,21],[549,1120,55],[569,2422,79],[580,2930,24],[588,Z,0]]
 ]
 let q=pos.map(row=>curve(row,n))
 if(n>588&&n<596){q=mid(2,(n-588)/8);q[1]+=.093*heights[2]*S(588,597,n);q[2]-=.10*heights[2]*S(588,596,n)}
 if(n>=596){
   const d=curve([[596,0,32],[608,382,24],[625,734,26],[632,1030,58],[641,1660,87],[651,2650,109],[660,3740,127],[665,4275,95]],n)
   const r=((.093+.024*S(603,619,n))*S(588,597,n))*(1-S(622,655,n))
   q=lane(2,d,r,-.1)
 }
 return v3(orig,q,E(535,553,n)*(1-E(650,667,n)))
}
const v3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
module.exports={camera,signal,weights,scores,heights,A,Y,input,mid,center,lane,start,Z}
