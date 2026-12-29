'use strict'
// Smoke test the local player against actual media durations and seek positions.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function check(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
   const page=await browser.newPage({viewport:{width:1280,height:820}})
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   await page.goto(pathToFileURL(path.resolve(__dirname,'../../index.html')).href)
   await page.locator('#pv').evaluate(v=>{v.muted=true})
   const inspect=async(id,file,count,frame)=>{
      await page.waitForFunction(id=>{
        const v=document.getElementById('pv')
        return v.readyState>=2 && !v.seeking && v.currentSrc===v.src && document.querySelector('button[aria-pressed=true][data-cut]').dataset.cut===id
      },id,{timeout:12000})
      const state=await page.locator('#pv').evaluate(v=>{
         v.pause()
         return [v.currentSrc.split('/').pop(),v.duration*60,v.currentTime*60,v.currentSrc===document.getElementById('direct').href,v.videoWidth,v.videoHeight]
      })
      console.log(id,state)
      assert.equal(state[0],file)
      assert.ok(Math.abs(state[1]-count)<.05)
      if(frame!==null)assert.ok(Math.abs(state[2]-frame)<10)
      assert.deepEqual(state.slice(3),[true,1920,1080])
      return Math.floor(state[2]+.001)
   }
   const video='LOVE-Palm11-extended.mp4'
   await inspect('full',video,8021,0)
   await page.locator('[data-frame="7476"]').click()
   const t=await inspect('full',video,8021,7476)
   await page.keyboard.press('v')
   await inspect('prev','LOVE-Palm09-extended.mp4',8021,t)
   await page.keyboard.press('v')
   await inspect('full',video,8021,t)
   await page.locator('[data-cut="new"]').click()
   await inspect('new','LOVE-Palm11-next.mp4',2830,0)
   await page.locator('[data-frame="7476"]').click()
   await inspect('new','LOVE-Palm11-next.mp4',2830,2285)
   await page.locator('[data-cut="palm11"]').click()
   await inspect('palm11','LOVE-Palm11.mp4',790,0)
   await page.locator('[data-cut="full"]').click()
   await inspect('full',video,8021,7231)
   assert.deepEqual(errors,[])
   console.log('Player checks passed.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
