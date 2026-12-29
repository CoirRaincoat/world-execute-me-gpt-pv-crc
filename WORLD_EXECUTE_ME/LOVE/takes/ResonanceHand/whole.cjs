'use strict'
// Exposure sheet. Every drawing contains the entire character from horn to elbow.
// The two registration points are the earring and the gold sleeve clasp. Time is
// local to the refusal sequence, with 151 as the first frame in the review file.
const {get}=require('./poses.cjs')
const {S,E,mix,gate}=require('../Refract/paint.cjs')
const {sin,cos}=Math
const keys=[
 // A breath with the palm low, then unfold. Coordinates are measured in each
 // atlas cell, first the pad facing the wire, then the centre of the cuff.
 [470,'float1', 78,318,129,345],
 [540,'float2', 67,300,125,338],
 [550,'float3', 51,275,118,326],
 [557,'float4', 43,269,111,320],
 [564,'float5', 37,250,107,305],
 [571,'float6', 34,231,104,291],
 [579,'settle3', 37,225,104,278],
 // The cuff keeps rising while the open palm glides beneath the ember.
 [593,'settle2', 31,203,100,259],
 [607,'hover2', 30,193,99,246],
 [623,'hover3', 31,191,102,249],
 [637,'hover8', 28,176,100,235],
 [648,'hover4', 26,168,96,235],
 [658,'hover5', 22,158,102,229],
 [678,'hover7', 25,161,105,226],
 // Wrist gives, fingers fold, cuff follows the elbow in rather than reversing.
 [698,'hover8', 28,176,100,235],
 [707,'hover9', 27,185,98,243],
 [713,'tuck1', 24,186,92,249],
 [718,'tuck2', 30,194,98,257],
 [722,'tuck3', 35,200,99,272],
 [725,'tuck4', 47,207,101,284],
 [728,'curl3', 60,201,104,287],
 [732,'tuck5', 71,208,109,295],
 [738,'tuck6', 89,222,116,308],
 [744,'tuck7', 96,232,115,314],
 [749,'curl7', 107,227,114,315],
 [755,'tuck8', 115,244,118,325],
]
function plate(f){
 const out=E(470,578,f),lower=E(507,551,f),life=E(541,632,f),
       reach=E(603,682,f),draw=E(688,778,f),leave=E(732,845,f)
 const x=1022+218*out-72*life-42*reach+97*draw+1110*leave
 const y=464+35*lower-4*life+32*gate(628,677,689,741,f)+9*reach-15*draw+285*leave
 const s=2.49+2.84*(1-out)+.065*life+.27*reach-.19*draw+1.47*leave
 const a=-.085+.054*out+.043*life+.013*reach-.123*draw+.045*leave
 return {x,y,s,a}
}
function project(A,u,v){
 return [A.x+A.s*(u*cos(A.a)-v*sin(A.a)),A.y+A.s*(u*sin(A.a)+v*cos(A.a))]
}
function stop(f){
 const A=plate(f)
 return project(A,-183,-41-14*S(644,674,f)+18*S(679,711,f))
}
// Separate the sustained exposure of the hair from the moving figure.
// The registration pass rotates a *whole drawing* on the camera stand by a
// few degrees at most. Every silhouette, including the wrist, is unmodified.
const entries=keys.map(([fr,id,u,v,x,y])=>{
 const ink=get(id.slice(0,-1))[Number(id.slice(-1))-1]
 const [hx,hy]=ink.jewel
 return {ink,fr,tip:[u-hx,v-hy],wrist:[x-hx,y-hy],
         elbow:[130+(x-95)*.35-hx,324+(y-226)*.45-hy],shoulder:[-26,268-hy]}
})
const hold=get('rise')[2]
const cap=(v,r)=>Math.max(-r,Math.min(r,v))
function registration(f,i){
 const curr=entries[i],N=entries.length
 const qs=[0,0],ws=[0,0]
 let norm=0
 // A shutter integrates the exposure sheet's desired positions, never
 // the colour of adjacent hands. Keeps fine contours single and sharp.
 for(let n=-12;n<=12;n++){
   const t=f+n
   let j=i
   while(j>0&&entries[j].fr>t)j--
   while(j<N-1&&entries[j+1].fr<=t)j++
   const amount=Math.exp(-(n*n)/31)
   norm+=amount
   for(let q=0;q<2;q++){
     qs[q]+=(entries[j].tip[q]-curr.tip[q])*amount
     ws[q]+=(entries[j].wrist[q]-curr.wrist[q])*amount
   }
 }
 let dot=0,length=0,tx=0,ty=0
 const pivot=[-30,81]
 for(const [field,d,s] of [['tip',qs,.46],['wrist',ws,.54]]){
   const x=curr[field][0]-pivot[0], y=curr[field][1]-pivot[1]
   dot+=s*(x*d[1]-y*d[0]);length+=s*(x*x+y*y)
   tx+=s*d[0];ty+=s*d[1]
 }
 const tilt=cap(dot/(norm*length),.060)
 const ox=cap(tx/norm+tilt*(curr.tip[1]*.46+curr.wrist[1]*.54-pivot[1]),4.1)
 const oy=cap(ty/norm-tilt*(curr.tip[0]*.46+curr.wrist[0]*.54-pivot[0]),4.1)
 const x=ox+pivot[0]*(1-cos(tilt))+pivot[1]*sin(tilt)
 const y=oy+pivot[1]*(1-cos(tilt))-pivot[0]*sin(tilt)
 return {a:tilt,s:1,x,y}
}
function pose(f){
 const A=plate(f)
 let i=0
 while(i<keys.length-1 && f>=keys[i+1][0])i++
 const c=entries[i],B=registration(f,i)
 const p={A,B,c,jewel:[A.x,A.y]}
 for(const k of ['tip','wrist','elbow','shoulder'])p[k]=project(A,...project(B,...c[k]))
 return p
}
function draw(g,p,f) {
 const {A,B,c}=p
 g.save()
 g.translate(A.x,A.y)
 g.rotate(A.a)
 g.scale(A.s,A.s)
 g.imageSmoothingQuality='high'
 function paint(ink){
   const {sheet,x0,y0,a,b,jewel:[hx,hy]}=ink
   g.drawImage(sheet,x0+4,y0+3,a-8,b-7,4-hx,3-hy,410,411)
 }
 // A constant exposure of the headdress prevents the tiny line changes
 // between sheets from shimmering in close-ups. Matte ends inside the robe.
 // The loose front lock is above the far shoulder. Carry it to its tip
 // in the gap between the sleeve and the neck. Never matte across the cuff.
 // The narrowest clear gap is measured in the atlas BEFORE registration.
 // At maximum extension the sleeve comes within two pixels of the curl.
 const high=c.ink.id.startsWith('hover')
 g.save()
 g.beginPath()
 g.moveTo(-73,-240);g.lineTo(-73,23)
 g.lineTo(-62,51);g.lineTo(-59,84);g.lineTo(-45,85)
 g.bezierCurveTo(-40,53,-31,43,-13,34)
 g.lineTo(0,39);g.lineTo(2,220);g.lineTo(235,220);g.lineTo(235,-240)
 g.closePath();g.clip();paint(hold);g.restore()
 g.save()
 g.translate(B.x,B.y);g.rotate(B.a)
 g.beginPath()
 g.moveTo(-75,-235);g.lineTo(-75,12)
 g.lineTo(-62,43);g.lineTo(-60,62)
 if(high){
   g.lineTo(-57,73);g.lineTo(-52,75);g.lineTo(-47,76);g.lineTo(-44,72)
 }else{
   g.lineTo(-57,79);g.lineTo(-48,82);g.lineTo(-44,81)
 }
 g.bezierCurveTo(-40,54,-31,40,-16,33)
 g.lineTo(22,26);g.bezierCurveTo(25,106,42,114,43,225)
 g.lineTo(-236,225);g.lineTo(-236,-235);g.closePath();g.clip()
 paint(c.ink)
 g.restore()
 g.restore()
}
module.exports={keys,pose,draw,stop}
