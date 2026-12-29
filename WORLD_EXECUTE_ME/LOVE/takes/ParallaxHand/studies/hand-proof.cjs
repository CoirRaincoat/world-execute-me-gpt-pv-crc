'use strict'
const fs=require('node:fs')
const {createCanvas} = require('@napi-rs/canvas')
const {draw,pose}=require('../hand.cjs')
const [frames='485,560,635,680,705,733,775,820',size='570',cols='2',out='hand-view',dots='']=process.argv.slice(2)
const list=frames.split(',').map(Number),n=+cols,w=+size,h=Math.ceil(w*.82)
const sheet=createCanvas(w*n,h*Math.ceil(list.length/n)),g=sheet.getContext('2d')
for(let i=0;i<list.length;i++){
  const f=list[i]
  const xx=(i%n)*w,yy=Math.floor(i/n)*h
  g.save()
  g.beginPath();g.rect(xx,yy,w,h);g.clip()
  g.translate(xx,yy);g.scale(w/820,w/820);g.translate(-215,-255)
  g.fillStyle='#fdf0db';g.fillRect(0,0,1600,1100)
  g.strokeStyle='#9b6955';g.lineWidth=4
  g.beginPath();g.ellipse(616,337,260,106,-.04,0,2*Math.PI);g.stroke()
  g.fillStyle='#2d1842';g.font='bold 180px Georgia';g.fillText('I',588,389)
  draw(g,f)
  if(dots)for(let p of [...pose(f).tips,pose(f).edge,pose(f).cuff,pose(f).wrist,pose(f).palm]){
    g.fillStyle='red';g.beginPath();g.arc(...p,4,0,Math.PI*2);g.fill()
  }
  g.fillStyle='#23163a';g.font='26px Consolas';g.fillText(f+'',230,904)
  g.restore()
}
fs.writeFileSync(__dirname+'/'+out+'.png',sheet.toBuffer('image/png'))
