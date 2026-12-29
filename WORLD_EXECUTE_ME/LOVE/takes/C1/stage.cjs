'use strict'
// Isolated study. Stage four local V10 vector modules and inject only
// the pose and light functions. Dependencies and original reels are read only.
const fs=require('fs'),path=require('path')
const base=path.resolve(__dirname,'../../src')
const dir=path.join(__dirname,'stage')
fs.mkdirSync(dir,{recursive:true})
function stage(name,edits){
 let code=fs.readFileSync(path.join(base,name+'.cjs'),'utf8')
 for(const [from,to] of edits){
   if(code.split(from).length!==2)throw Error('V10 anchor mismatch: '+from)
   code=code.replace(from,to)
 }
 code=code.replace(/require\('\.\/([\w-]+)\.cjs'\)/g,(m,file)=>{
   if(file==='nebula10')return "require('../light.cjs')"
   return file==='dragon'||file==='solo10'||file==='simulations10'?m:"require('../../../src/"+file+".cjs')"
 })
 fs.writeFileSync(path.join(dir,name+'.cjs'),"const study=require('../gesture.cjs')\n"+code)
}
stage('dragon',[
 ['// Backlit horn,','const {pitch,trail}=study.head(b);g.save();g.translate(831,563);g.rotate(pitch);g.translate(-831,-563)\n  // Backlit horn,'],
 ['// Neck, high','g.restore()\n  // Neck, high'],
 ['// Main mass of','g.save();g.translate(831,563);g.rotate(pitch);g.translate(-831,-563)\n  // Main mass of'],
 ['drift(920,398,.09,0)','drift(920,398,.09,0);g.translate(920,398);g.rotate(trail-pitch);g.translate(-920,-398)'],
 ['else smallKnot(920,355,61)','else smallKnot(920,355,61);g.restore()']
])
stage('solo10',[
 ["h.front=rigArm(h,false);h.back=rigArm(h,true)",'study.pose(h);h.front=study.solve(h,false,rigArm(h,false),digits);h.back=study.solve(h,true,rigArm(h,true),digits)'],
 ['const {pin,hand,tilt,a}=pose(opts);return {pin,hand,tilt,a}', 'const {pin,hand,tilt,a,front,back}=pose(opts);return {pin,hand,tilt,a,front,back}']
])
stage('simulations10',[
 ['at([cos(pivot)-1-154*sin(pivot),sin(pivot)+154*cos(pivot)-154])','at(study.jewel(beat,pivot))'],
 ['const contact=[.71,.676,.70]','const contact=[.71,.494,.357], carried=[0,.426,.661]'],
 ['const knots=contact.map','const knots=[.71,.676,.70].map'],
 ['with the wrist for five frames','with each wrist for a different interval'],
 ['S(d+.163,','S(d+carried[i],'],
 ['const angle=i?','const [dx,dy,da]=study.root(i,phase)\n const angle=da+(i?'],
 ['-.117+.166*a+.05*recoil','-.117+.166*a+.05*recoil)'],
 ['const x=[858,','const x=dx+[858,'],['const y=[141,','const y=dy+[141,'],
 ['const pluck=t-starts[i]-contact[i]-.14','const pluck=t-starts[i]-mix(contact[i]+carried[i],[.71,.676,.70][i]+.14,S(10.82,11.38,t))'],
 ['module.exports=simulation','module.exports=simulation;module.exports.pose=pose;module.exports.progress=progress;module.exports.travel=travel']
])
stage('loop10',[])
module.exports=require('./stage/loop10.cjs')
