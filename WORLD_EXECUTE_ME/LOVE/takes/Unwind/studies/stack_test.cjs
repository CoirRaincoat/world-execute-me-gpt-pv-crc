const {createCanvas}=require('@napi-rs/canvas')
const {clock}=require('../../Refract/paint.cjs'),stack=require('../stack.cjs')
const args=process.argv.slice(2)
const frames=args[0]?args[0].split(',').map(Number):[80,110,136,161,181,210,241,270,299,321,339,360,380,400,422,443]
const w=+args[1]||400,h=w*9/16,n=+args[2]||4
const out=createCanvas(w*n,h*Math.ceil(frames.length/n)),o=out.getContext('2d')
frames.forEach((f,i)=>{
 let c=createCanvas(1600,900),g=c.getContext('2d')
 g.fillStyle='#100c24';g.fillRect(0,0,1600,900)
 clock(6230+f)
 stack(g,f)
 g.font='600 44px Consolas';g.fillStyle='white';g.fillText(f,10,65)
 o.drawImage(c,w*(i%n),h*Math.floor(i/n),w,h)
})
require('fs').writeFileSync('studies/stack-test.jpg',out.toBuffer('image/jpeg',95))
