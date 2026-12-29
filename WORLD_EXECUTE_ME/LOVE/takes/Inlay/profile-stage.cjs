'use strict'
// Render the existing animation with a different face path, isolated in this
// preview process. All light, optics, hair animation and camera data stay live.
const {registerHooks}=require('node:module')
const {pathToFileURL}=require('node:url')
const {createCanvas}=require('@napi-rs/canvas')
const choices=require('./profiles.cjs')
const file=pathToFileURL(require.resolve('../../src/dragon.cjs')).href
const original=/M695 316 Q678 358 688 417[\s\S]*?L885 489 900 347 Z/
let choose
const hook=registerHooks({
 load(url,context,next){
  const r=next(url,context)
  if(url!==file)return r
  const src=String(r.source)
  const profile=src.match(original)?.[0]
  if(!profile)throw Error('Source face has changed')
  const token='`'+profile+'`'
  if(src.split(token).length!==2)throw Error('Expected one blank profile')
  // Move the beginning of the original triangular throat shadow inside the
  // new outline so its point cannot stick out below the raised jaw.
  const throat='`M724 579 Q784 596 763 675 L859 645 916 452 Z`'
  if(!src.includes(throat))throw Error('Unexpected throat path')
  function adjust(d,alt){
    const old=src.match(new RegExp("['`]"+d+"['`]"))?.[0]
    if(!old)throw Error('Unexpected profile overlap')
    return [old,'(custom ? `'+alt+'` : '+old+')']
  }
  const neck='M764 510 Q811 621 730 709 L618 847 590 948 1044 944 1018 681 922 535 Z'
  const temple='M853 374 Q890 415 872 515 Q897 462 897 416 L875 385 Z'
  const shaded=src.replace(...adjust(neck,neck.replace('764 510','778 510')))
    .replace(...adjust(temple,temple.replace('890 415','879 415')))
    .replace(throat,'(custom ? `M734 561 Q782 591 763 675 L859 645 916 452 Z` : '+throat+')')
  return {...r,source:shaded.replace(token,'shapePath')+'\nlet custom=false, shapePath='+JSON.stringify(profile)+'\nmodule.exports.setPreviewShape=path=>{custom=!!path;shapePath=path||'+JSON.stringify(profile)+'}\n'}
 }
})
try{choose=require('../../src/dragon.cjs').setPreviewShape}finally{hook.deregister()}
if(typeof choose!=='function')throw Error('Use this entry point before loading a scene')
const root=__dirname
const dark=require('../Legato/stage.cjs')
const light=require('../Phrase/brooch.cjs')
const pose=require('../Legato/receiver.cjs').geometry
process.chdir(root)
const modes=['source','A','B','C']
function render(n,mode){
 if(!modes.includes(mode))throw Error('Unknown profile')
 choose(choices[mode])
 try {
   if(n>=1237&&n<1475)return dark(n)
   if(n>=3472&&n<3709)return light(n)
   throw Error('Not a profile shot')
 }finally{choose(null); process.chdir(root)}
}
function anchor(n,x=698,y=490){
 if(n>=1237&&n<1475){
    const q=pose(n),cx=q.ax+q.scale*(x-920)-800,cy=q.ay+q.scale*(y-567)-450
    const co=Math.cos(q.bank),si=Math.sin(q.bank)
    return [(800+cx*co-cy*si)*1.2,(450+cx*si+cy*co)*1.2,q.scale*1.2]
 }
 if(n>=3540&&n<3557){
   const f=n-3563,{X,Y,radius}=require('../../src/blossom7.cjs')
   const pan=require('../Bloom/motion.cjs')(-21,-1,20,f)
   const s=1.36*(326/(1.36*radius))**pan
   return [1.2*((1148+(X-921)*1.36)*(1-pan)+800*pan+(x-X)*s),
     1.2*((620+(Y-552)*1.36)*(1-pan)+450*pan+(y-Y)*s),s*1.2]
 }
 throw Error('Missing anchor')
}
module.exports={modes,render,anchor}
if(require.main===module){
 const sheet=createCanvas(1560,880),g=sheet.getContext('2d')
 const frames=[1353,1377,1409,3542]
 for(const [i,n] of frames.entries()){
   const [x,y,s]=anchor(n)
   console.log(n,x,y,s)
   const pic=render(n,'source')
   g.drawImage(pic,i%2*780,Math.floor(i/2)*440,780,440)
 }
 require('fs').writeFileSync('studies/looks.jpg',sheet.toBuffer('image/jpeg',96))
}
