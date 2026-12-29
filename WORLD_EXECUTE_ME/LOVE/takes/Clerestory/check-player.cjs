const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(pathToFileURL(path.resolve('compare.html')).href)
 const video=p.locator('video')
 await video.evaluate(v=>{v.muted=true})
 await p.locator('button[data-t="11.2"]').click()
 await p.waitForFunction(()=>document.querySelector('video').currentTime>11.36)
 const t=await video.evaluate(v=>{v.pause();return v.currentTime})
 for(const i of [1,0]){
   await p.locator('[data-src]').nth(i).click()
   await p.waitForFunction(([src,t])=>{const v=document.querySelector('video');return v.src.includes(src)&&!v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.033},[i?'Lumen':'Clerestory',t])
 }
 await p.keyboard.press('ArrowRight')
 const t1=await video.evaluate(v=>v.currentTime)
 if(Math.abs(t1-(Math.floor(t*60+.0002)+1)/60)>.002)throw Error('step')
 console.log('Versions, seeking and step ok',t,t1)
 await p.locator('button[data-t="0"]').click()
 const result=await video.evaluate(async v=>{
   const start=performance.now()
   const q0=v.getVideoPlaybackQuality()
   await new Promise((accept,reject)=>{
     v.onended=accept
     v.onerror=()=>reject(v.error)
     setTimeout(()=>reject(new Error('timeout')),35000)
   })
   const q=v.getVideoPlaybackQuality()
   return {runtime:(performance.now()-start)*.001,total:q.totalVideoFrames-q0.totalVideoFrames,drops:q.droppedVideoFrames-q0.droppedVideoFrames,errors:v.error?.message}
 })
 console.log(result,errors)
 if(errors.length||result.errors)throw Error('player error')
 }finally{await b.close()}
})()
