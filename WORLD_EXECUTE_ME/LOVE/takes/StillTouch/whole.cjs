'use strict'
// One exposure, including the entire sleeve and fingertips. The rigid camera
// transform below is the only change to this drawing throughout the shot.
const {get}=require('../ResonanceHand/poses.cjs')
const {E}=require('../Refract/paint.cjs')
const ink=get('hover')[3]
const keys=[[475,'hover4',26,168,96,235]]
const [hx,hy]=ink.jewel
const local=(x,y)=>[x-hx,y-hy]
const c={ink,fr:475,tip:local(26,168),wrist:local(96,235),
         elbow:local(130,328),shoulder:local(183,268)}
const B={x:0,y:0,a:0,s:1}
function plate(f){
 const pull=E(470,578,f),arc=E(536,698,f),exit=E(733,845,f)
 const x=1022+224*pull-98*arc+1225*exit
 const y=464+35*pull+18*arc+285*exit
 const s=2.49+2.84*(1-pull)+.24*arc+1.56*exit
 const a=-.085+.074*pull+.019*arc-.048*exit
 return {x,y,s,a}
}
function project(A,u,v){
 return [A.x+A.s*(u*Math.cos(A.a)-v*Math.sin(A.a)),A.y+A.s*(u*Math.sin(A.a)+v*Math.cos(A.a))]
}
function pose(f){
 const A=plate(f)
 const p={A,B,c,jewel:[A.x,A.y]}
 for(const k of ['tip','wrist','elbow','shoulder'])p[k]=project(A,...c[k])
 return p
}
function stop(f){return project(plate(f),...c.tip)}
function draw(g,p){
 const {x,y,a:angle,s}=p.A
 const {sheet,x0,y0,a,b}=ink
 g.save()
 g.translate(x,y)
 g.rotate(angle)
 g.scale(s,s)
 g.imageSmoothingQuality='high'
 g.drawImage(sheet,x0+4,y0+3,a-8,b-7,4-hx,3-hy,410,411)
 g.restore()
}
module.exports={keys,pose,draw,stop}
