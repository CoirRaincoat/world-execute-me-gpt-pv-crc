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
function plate(f){
 const pull=E(470,578,f),arc=E(528,687,f),exit=E(733,845,f)
 // The approved palm is 97 source pixels closer to her face. Split
 // that difference between the two subjects, retaining the original
 // earring and exit framing, ease curves, scale and roll.
 const x=1022+214*pull-65*arc+1225*exit-54*E(510,603,f)*(1-exit)
 // The upturned hand is level with the earring. Lift the framing as the
 // field opens so the orbit has room to settle over the palm.
 const y=464-18*pull-20*arc+285*exit
 const s=(2.57+2.76*(1-pull)-.46*arc+1.84*exit)*565/png.width
 const a=-.085+.074*pull+.014*arc-.048*exit
 return {x,y,s,a}
}
function project(A,u,v){
 return [A.x+A.s*(u*Math.cos(A.a)-v*Math.sin(A.a)),A.y+A.s*(u*Math.sin(A.a)+v*Math.cos(A.a))]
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
