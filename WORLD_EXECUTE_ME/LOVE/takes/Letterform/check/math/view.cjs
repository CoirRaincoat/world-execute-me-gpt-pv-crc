'use strict'
const fs=require('node:fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const [name,w,c,mode,...list]=process.argv.slice(2)
const W=+w,H=Math.round(W*9/16),C=+c,rows=Math.ceil(list.length/C)
const poster=createCanvas(W*C,H*rows),p=poster.getContext('2d'),still=createCanvas(1920,1080),g=still.getContext('2d')
p.imageSmoothingQuality='high'
;(async()=>{
  for(const [j,str] of list.entries()){
    const f=+str,src=['check/math/','cache/','../Ligature/cache/'].map(dir=>dir+'bg'+str+'.jpg').find(x=>fs.existsSync(x))
    if(!src){console.log('Missing',str);continue}
    g.drawImage(await loadImage(src),0,0,1920,1080)
    if(mode!=='raw'){
      const H=require('../../type.cjs'),cue=require('../../cues.json').find(c=>f>=c.start&&f<c.end)
      if(cue){
        const canvas=createCanvas(1920,1080),t=canvas.getContext('2d')
        require('../../math.cjs')(t,f,cue,H);g.drawImage(canvas,0,0)
      }
    }
    const x=j%C*W,y=Math.floor(j/C)*H
    p.drawImage(still,x,y,W,H)
    p.fillStyle='#170D29';p.fillRect(x,y,33,14);p.fillStyle='#FFFFFF';p.font='12px Consolas';p.fillText(str,x+2,y+11)
  }
  fs.writeFileSync('check/math/'+name+'.jpg',poster.toBuffer('image/jpeg',96))
})()
