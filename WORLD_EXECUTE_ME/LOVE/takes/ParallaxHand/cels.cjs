'use strict'
// Seven separate production drawings. Wrist registration is the gold
// diamond, not the origin of the sprite cell. No optical interpolation.
const {createCanvas}=require('@napi-rs/canvas')
const {PNG}=require('pngjs')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {E,S,gate,grad,line,path}=require('../Refract/paint.cjs')
const {sin,cos}=Math
function cel(name){
 const img=PNG.sync.read(readFileSync(join(__dirname,name)))
 const canvas=createCanvas(img.width,img.height)
 const g=canvas.getContext('2d'),d=g.createImageData(img.width,img.height)
 d.data.set(img.data);g.putImageData(d,0,0)
 return canvas
}
const R=cel('reach.png'),B=cel('bridge.png'),L=cel('soft.png')
// Plate, cuff, sample bounds, five pads (relative to the cuff), ridge.
const frames=[
 [L,350,276, 12,91,418,399,[[-255,-71],[-318,-126],[-312,-145],[-267,-154],[-189,-157]],[-69,-129]],
 [L,756,278,440,88,826,399,[[-246,-72],[-300,-126],[-296,-153],[-259,-168],[-195,-165]],[-68,-130]],
 [R,755,279,438,68,818,399,[[-245,-70],[-301,-123],[-301,-165],[-260,-185],[-191,-176]],[-67,-128]],
 [B,339,279, 22,60,411,399,[[-248,-72],[-299,-125],[-294,-176],[-258,-200],[-205,-184]],[-65,-129]],
 [B,1162,279,848,53,1235,399,[[-249,-72],[-298,-124],[-290,-187],[-257,-211],[-204,-192]],[-68,-130]],
 [B,749,690,439,446,822,816,[[-246,-70],[-288,-128],[-274,-197],[-244,-224],[-192,-198]],[-72,-134]],
 [R,336,692,43,448,410,819,[[-234,-65],[-280,-121],[-264,-201],[-235,-224],[-185,-193]],[-72,-130]]
]
// The tallest of the middle pair of fingers is stopped by the lower
// left section of the wire. The drawn poses stay on twos or longer;
// the camera and the movement of the wrist continue at 60 fps.
function pose(f){
 const i=f<529?0:f<542?1:f<594?2:f<611?3:f<624?4:f<636?5:f<721?6:f<726?5:f<732?4:f<737?3:f<745?2:f<753?1:0
 const [sheet,x,y,l,t,r,b,pads,knuckle]=frames[i]
 const drift=E(481,599,f),raise=E(585,661,f)
 const press=gate(653,693,702,730,f),pull=E(708,740,f)-.30*E(742,780,f)
 const weight=1.50
 const pitch=.077*(1-drift)-.042*gate(548,602,603,659,f)+.046*press-.126*pull
 const axial=([u,v])=>[(u*cos(pitch)-v*sin(pitch))*weight,(u*sin(pitch)+v*cos(pitch))*weight]
 const aim=axial(frames[6][7][3])
 const wrist=[380-aim[0]+83*(1-drift)+31*(1-raise)+107*pull,393-aim[1]+52*(1-drift)+31*(1-raise)+62*pull]
 const point=p=>axial(p).map((v,j)=>v+wrist[j])
 const tips=pads.map(point)
 return {i,sheet,x,y,l,t,r,b,tips,pitch,weight,wrist,tip:tips[3],
         edge:point(knuckle),cuff:point([0,-40]),palm:point([-117,-92])}
}
function sleeve(g){
 // Extend the illuminated V of the wrist band into a flared sleeve.
 // All poses share the same fabric below the seam.
 g.beginPath();g.moveTo(-36,51)
 g.bezierCurveTo(-10,31,8,1,34,-6)
 g.bezierCurveTo(77,25,208,60,318,139)
 g.lineTo(344,302);g.lineTo(18,364)
 g.bezierCurveTo(15,270,-8,138,-36,51)
 g.closePath()
 g.fillStyle=grad(g,60,-9,1,132,'#22102f','#412155','#1a1029');g.fill()
 g.lineWidth=2;g.strokeStyle='#180d22';g.stroke()
 path(g,[[34,-6],[284,131],[290,165],[34,-6]],'#542e6f')
 path(g,[[15,26],[64,294],[132,304],[15,26]],'#45265c')
 path(g,[[24,17],[149,227],[202,184],[24,17]],'#251331')
 path(g,[[-34,51],[-9,155],[8,274],[19,180],[-34,51]],'#3c2052')
 line(g,[29,10],[163,179],'#b68474',1.8)
 line(g,[17,25],[60,225],'#b77961',1.6)
 g.beginPath();g.moveTo(-35,51);g.bezierCurveTo(-12,34,6,3,35,-5)
 g.strokeStyle='#ffcd93';g.lineWidth=2;g.stroke()
}
function draw(g,f){
 const {sheet,x,y,l,t,r,b,weight,wrist,pitch}=pose(f)
 g.save()
 g.translate(...wrist);g.rotate(pitch);g.scale(weight,weight)
 g.imageSmoothingQuality='high'
 g.save()
 g.beginPath()
 g.moveTo(-417,-300);g.lineTo(35,-300);g.lineTo(46,3)
 g.lineTo(-30,63);g.lineTo(-417,62);g.closePath();g.clip()
 g.drawImage(sheet,l,t,r-l,b-t,l-x,t-y,r-l,b-t)
 g.restore()
 sleeve(g)
 g.restore()
}
module.exports={pose,draw}
