// Four connected motion studies with a shared 1600×900 coordinate frame.
const { createCanvas } = require('@napi-rs/canvas')
const parts = ['imprint','knot','wings','parallax'].map(s=>require('./'+s+'.cjs'))
const K='#100F19', accent='#FF572B'
module.exports = function sequence(width=1920){
  const surface=createCanvas(width,width*9/16)
  const ctx=surface.getContext('2d')
  return (beat,env=[0,0,0,0])=>{
    const n=Math.min(3,Math.floor(beat/8)), b=beat-8*n
    const hit=.62*Math.exp(-5.9*(beat%1))+.23*env[3]+.15*env[0]
    ctx.setTransform(width/1600,0,0,width/1600,0,0)
    ctx.save()
    ctx.lineJoin='round';ctx.lineCap='butt'
    if(n===3&&b<.48){
      ctx.fillStyle=K;ctx.fillRect(0,0,1600,900)
      const f=1-(1-b/.48)**3, x=810-1150*f
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(1600-x,0)
      ctx.lineTo(1820-x,900);ctx.lineTo(x+220,900);ctx.closePath();ctx.clip()
    }
    parts[n](ctx,b,hit)
    ctx.restore()
    if(n===3&&b>=6.45&&((b-6.45)%1)<.66){
      ctx.fillStyle=accent;ctx.fillRect(1515,569,12,106)
    }
    return surface
  }
}
