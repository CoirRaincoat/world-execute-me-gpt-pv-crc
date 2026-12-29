'use strict'
// Whole unmirrored cel. Landmarks are in the same pixel space as the PNG.
// One rigid camera transform carries all points throughout this shot.
const {createCanvas}=require('@napi-rs/canvas')
const {PNG}=require('pngjs')
const fs=require('node:fs'),path=require('node:path')
const {E}=require('../Refract/paint.cjs')
const original=fs.readFileSync(path.join(__dirname,'../../studies/DragonCel/P-ink-v1.png'))
const hash=require('node:crypto').createHash('sha256').update(original).digest('hex')
if(hash!=='d90b1deb5a68a249cfbb6013847f485d38f46cacf25002422e876d01a4d10c0e')
  throw Error('09 cel changed; remeasure anchors before rendering')
const png=PNG.sync.read(original)
const sheet=createCanvas(png.width,png.height),gc=sheet.getContext('2d')
const data=gc.createImageData(png.width,png.height)
data.data.set(png.data)
gc.putImageData(data,0,0)
const ink={sheet,id:'left',jewel:[424,366],tip:[193,373],wrist:[275,467],elbow:[324,602],shoulder:[399,445]}
const [hx,hy]=ink.jewel
const alpha=(dx,dy)=>png.data[4*((ink.tip[1]+dy)*png.width+ink.tip[0]+dx)+3]
if(alpha(0,0)<150 || alpha(0,-6)>120 || alpha(0,6)<180) throw Error('Contact must be on the actual upper edge of the finger')
const c={ink,fr:475}
const names=['tip','wrist','elbow','shoulder']
for(const k of names)c[k]=[ink[k][0]-hx,ink[k][1]-hy]
const {view}=require('../Counterpoint/refusal.cjs')
const {pose:resume}=require('../Palm10/whole.cjs')
const {mix}=require('../Refract/paint.cjs')
function project(A,u,v){
 return [A.x+A.s*(u*Math.cos(A.a)-v*Math.sin(A.a)),A.y+A.s*(u*Math.sin(A.a)+v*Math.cos(A.a))]
}
// Optical magnification and logarithmic speed per frame. Ease out of the
// original rising close-up, then pull back along a single axis to rest.
const lensKeys=[
 [428,view(428)(1304,0)[2]*72/25.4,.0063],
 [451,6.98,-.024],[491,3.09,-.017],[525,1.95,-.0105],
 [570,1.406,-.0049],[625,1.152,-.00195],[680,1.092,0]
]
function magnification(f){
 for(let j=1;j<lensKeys.length;j++){
   const [l,a,da]=lensKeys[j-1], [r,b,db]=lensKeys[j]
   if(f>r)continue
   const u=(f-l)/(r-l),v=1-u
   return Math.exp(mix(Math.log(a),Math.log(b),u*u*(3-2*u))+(r-l)*u*v*(da*v-db*u))
 }
 return 1.092
}
// Shoot past the glyph on the way out. Match both screen position and
// velocity at the inherited error shot, with no intermediate overshoot.
const previous=resume(791).A,join=resume(792).A,next=resume(793).A
function exitLens(f,base,key){
 const t=(f-711)/81, rate=81*(next[key]-previous[key])*.5
 return mix(base,join[key],E(0,1,t))+rate*t*t*t*(t-1)*(4-3*t)
}
function plate(f){
 const a=-.034
 if(f<=428){
   const [x,y,z]=view(f)(1304,0)
   return {x,y,s:z*72/25.4,a,reveal:0}
 }
 const focus=magnification(f)
 const reveal=Math.max(0,Math.log(lensKeys[0][1]/focus)/Math.log(lensKeys[0][1]/1.092))
 const s=focus-.078*E(515,674,f)
 const x=828+219*reveal, y=428.35-18*reveal
 if(f<=711)return {x,y,s,a,reveal}
 if(f>=792)return {...resume(f).A,reveal}
 return {x:exitLens(f,x,'x'),y:exitLens(f,y,'y'),s:exitLens(f,s,'s'),a:mix(a,resume(f).A.a,E(762,792,f)),reveal}
}
function pose(f){
 const A=plate(f)
 const p={A,c,jewel:[A.x,A.y]}
 for(const k of names)p[k]=project(A,...c[k])
 return p
}
function stop(f){return project(plate(f),...c.tip)}
function draw(g,p){
 const {x,y,a:angle,s}=p.A
 g.save()
 g.translate(x,y)
 g.rotate(angle)
 g.scale(s,s)
 g.imageSmoothingQuality='high'
 g.drawImage(sheet,-hx,-hy)
 g.restore()
}
module.exports={ink,pose,draw,stop}
