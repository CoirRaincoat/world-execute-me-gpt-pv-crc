// The same complete foreground compound path is used at both scales.
// Source: https://openai.com/favicon.svg (OpenAI Blossom). The surrounding
// icon tile is not part of the metal fitting. The SVG is read as data only.
const fs=require('node:fs'),path=require('node:path')
const {Path2D}=require('@napi-rs/canvas')
const src=fs.readFileSync(path.join(__dirname,'../assets/openai-favicon.svg'),'utf8')
const d=src.match(/d="(M75\.91 [^"]+)"/)[1]
const mark=new Path2D(d)
const outline=new Path2D('M99.061 149.919'+d.split('m29.748 14.274')[1])
const X=920,Y=355,radius=64.5
const K='#13121E'
function paint(g,x,y,r,backing=1){
 g.save();g.translate(x,y);g.scale(r/60.52,r/60.52);g.translate(-90.004,-89.942)
 g.lineJoin='round'
 g.fillStyle=K;g.strokeStyle=K;g.lineWidth=9.8
 g.save();g.globalAlpha*=backing
 g.fill(outline);g.stroke(outline)
 g.restore()
 g.fillStyle='#FFFFFF';g.fill(mark,'evenodd')
 g.restore()
}
function pin(g){paint(g,X,Y,radius)}
module.exports={X,Y,radius,paint,pin}
