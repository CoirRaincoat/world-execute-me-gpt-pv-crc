const frame=require('./sequence.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const {pose}=require('./whole.cjs')
const fs=require('fs')
const fsamp=process.argv.slice(3).map(Number)
const w=346,h=339,p=createCanvas(4*w,h*Math.ceil(fsamp.length/4)),ctx=p.getContext('2d')
for(const [i,f] of fsamp.entries()){
 const m=pose(f)
 let [x,y]=m.tip.map(n=>n*1.2)
 let pic=frame(f)
 ctx.drawImage(pic,x-60,y-42,w,h,i%4*w,Math.floor(i/4)*h,w,h)
 ctx.fillStyle='#000';ctx.fillRect(i%4*w,Math.floor(i/4)*h,55,22)
 ctx.fillStyle='white';ctx.font='16px Consolas';ctx.fillText(''+f,i%4*w+3,Math.floor(i/4)*h+19)
}
fs.writeFileSync('studies/'+process.argv[2]+'.jpg',p.toBuffer('image/jpeg',98))

