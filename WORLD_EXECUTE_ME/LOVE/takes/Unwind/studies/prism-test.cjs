const {createCanvas}=require('@napi-rs/canvas'), p=require('../prism.cjs'), fs=require('fs')
const nums=process.argv[2].split(',').map(Number),w=Number(process.argv[3]||480),h=w/16*9
const n=Math.min(nums.length,Number(process.argv[4]||3))
const C=createCanvas(w*n,Math.ceil(nums.length/n)*h),G=C.getContext('2d')
nums.forEach((f,i)=>{
 const cv=createCanvas(1600,900),g=cv.getContext('2d')
 g.fillStyle='#1e163b';g.fillRect(0,0,1600,900);p(g,f)
 g.fillStyle='white';g.font='48px Consolas';g.fillText(f,20,60)
 G.drawImage(cv,(i%n)*w,Math.floor(i/n)*h,w,h)
})
fs.writeFileSync('studies/prism-test.jpg',C.toBuffer('image/jpeg',93))
