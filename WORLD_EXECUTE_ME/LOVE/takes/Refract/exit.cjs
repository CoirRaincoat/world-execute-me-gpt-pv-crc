'use strict'
// Load the approved camera and its live scenes in this renderer only. The
// original take stays unmodified. Closing a world changes its physical
// height prior to projection, so rims and water reflections fold together.
const {registerHooks}=require('node:module')
const {pathToFileURL}=require('node:url')
const file=pathToFileURL(require.resolve('../Rush/gallery.cjs')).href
const edits=[
 ['const vx=95-164*second+869*spread','const vx=95-164*second+869*spread+163*E(886,953,f)'],
 ['const vy=424+60*first+103*second-39*spread','const vy=424+60*first+103*second-47*E(886,951,f)-39*spread'],
 ['const yaw=.17*first+.21*second+.53*flight','const yaw=.17*first+.21*second+.53*flight+.31*E(885,931,f)'],
 ['const x=800+204*first+148*second+290*flight','const x=800+204*first+148*second+290*flight+163*E(886,953,f)'],
 ['if(p.x+p.w/2>=-ox&&p.x-p.w/2<=1600+ox)mirrors.push(p)',[
   'const start=888+Math.min(16,Math.max(0,(1.54-r)*8))+(dir<0?0:3)',
   'const fall=S(start,start+27,f)',
   'p.y+=p.h*(1-Math.cos(fall*PI*.5))*.51',
   'p.h*=Math.max(.008,Math.cos(fall*PI*.5))',
   'p.opacity*=1-S(.68,1,fall)',
   'p.hot=Math.max(p.hot,Math.sin(PI*fall)**3)',
   'if(p.opacity>.001&&p.x+p.w/2>=-ox&&p.x-p.w/2<=1600+ox)mirrors.push(p)'
  ].join('\n')],
 ['arches(c,cam,mirrors,f)','fade(c,1-S(888,916,f),()=>arches(c,cam,mirrors,f))'],
 ['execute(c,cam,f)','fade(c,1-S(889,911,f),()=>execute(c,cam,f))'],
 ['alpha:opacity})','alpha:opacity,shadow:f<891})']
]
const hook=registerHooks({load(url,ctx,next){
  const src=next(url,ctx)
  if(url!==file)return src
  let code=String(src.source)
  for(const [a,b] of edits){
    if(code.split(a).length!==2)throw Error('Gallery changed: '+a)
    code=code.replace(a,b)
  }
  return {...src,source:code}
}})
try{module.exports=require('../Rush/gallery.cjs')}finally{hook.deregister()}
