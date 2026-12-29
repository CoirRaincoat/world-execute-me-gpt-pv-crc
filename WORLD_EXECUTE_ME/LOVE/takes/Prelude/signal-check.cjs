const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs')
const draw=require('./signal.cjs'),optics=require('../../src/optics9.cjs'),light=require('../../src/nebula10.cjs')
const c=createCanvas(1920,1080),g=c.getContext('2d')
const list=process.argv[2]?process.argv[2].split(',').map(Number):[1100,1150,1185,1210,1237,1268,1300,1322,1347,1360,1390,1414,1430,1458,1483,1505,1530,1569]
const w=+(process.argv[3]||416),h=9*w/16,n=Math.min(3,list.length),s=createCanvas(n*w,Math.ceil(list.length/n)*h),q=s.getContext('2d')
for(let i=0;i<list.length;i++){
 const f=list[i];light.clock(f);g.setTransform(1.2,0,0,1.2,0,0);draw(g,f);optics(g,c)
 const x=i%n*w,y=Math.floor(i/n)*h
 q.drawImage(c,x,y,w,h); q.fillStyle='#15152BB9';q.fillRect(x,y,42,21);q.fillStyle='#fff';q.font='15px Consolas';q.fillText(''+f,x+3,y+16)
}
fs.writeFileSync('studies/signal-check.jpg',s.toBuffer('image/jpeg',94))
