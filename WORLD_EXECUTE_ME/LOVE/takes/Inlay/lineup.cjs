'use strict'
const fs=require('node:fs')
const {createCanvas}=require('@napi-rs/canvas')
const {modes,render,anchor}=require('./profile-stage.cjs')
const sheet=createCanvas(1920,1176),g=sheet.getContext('2d')
const names=['原轮廓','柔和短鼻','清冷斜颌','轻抬下颌']
const bg='#13121E'
g.fillStyle=bg;g.fillRect(0,0,1920,1176)
g.imageSmoothingQuality='high'
function label(i,x){
  g.textAlign='left';g.textBaseline='middle'
  g.fillStyle=i?'#F9F6EF':'#ADA1CC'
  g.font='bold 29px "Microsoft YaHei"'
  g.fillText(names[i],x+81,592)
  g.font='bold 34px Consolas'
  g.fillStyle=i?'#FF9971':'#A397BF'
  g.fillText(i?modes[i]:'–',x+29,592)
  g.fillStyle='#ADA1CC'
  g.fillRect(x+258,591,194,1)
}
for(const [i,m] of modes.entries()){
  const x=i*480
  let p=render(3543,m)
  g.drawImage(p,776,157,746,854,x,0,480,550)
  label(i,x)
  const n=1414
  const [cx,cy,k]=anchor(n,703,505)
  const w=195*k,h=w*550/480
  p=render(n,m)
  g.drawImage(p,Math.round(cx-w/2),Math.round(cy-h/2),Math.round(w),Math.round(h),x,626,480,550)
  if(i>0){g.fillStyle='#3A3455';g.fillRect(x-1,0,2,1176)}
}
fs.writeFileSync('studies/Profiles.png',sheet.toBuffer('image/png'))
const small=createCanvas(1408,862)
const view=small.getContext('2d');view.imageSmoothingQuality='high'
view.drawImage(sheet,0,0,small.width,small.height)
fs.writeFileSync('studies/faces.jpg',small.toBuffer('image/jpeg',96))
