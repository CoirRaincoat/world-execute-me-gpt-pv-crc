// Usage: node src/render.cjs [ffmpeg executable]
// Requires Node 20+, @napi-rs/canvas, ffmpeg with libx264.
const {createCanvas} = require('@napi-rs/canvas')
const {spawn} = require('node:child_process')
const {join} = require('node:path')
const {mkdirSync,writeFileSync} = require('node:fs')
const {once} = require('node:events')
const makePlotter = require('./plotter.js')
const root=join(__dirname,'..')
const width=1920, height=1080, fps=30, seconds=30
const render=makePlotter(createCanvas(width,height),createCanvas)
const stills=new Map([[54,'01_solo'],[162,'02_reply'],[264,'03_waltz'],[490,'04_error'],[587,'05_memory'],[853,'06_glass']])
async function main(){
  mkdirSync(join(root,'frames'),{recursive:true})
  const target=join(root,'one-turn-behind.mp4')
  const ff=spawn(process.argv[2]||'ffmpeg',[
    '-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
    '-s',width+'x'+height,'-r',String(fps),'-i','-','-an',
    '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v','libx264','-crf','15','-preset','fast','-threads','8',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-movflags','+faststart','-metadata','title=One Turn Behind | Silent motion study',target
  ],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=once(ff,'close')
  for(let n=0;n<fps*seconds;n++){
    const frame=render(n/fps)
    if(stills.has(n))writeFileSync(join(root,'frames',stills.get(n)+'.jpg'),frame.toBuffer('image/jpeg',96))
    if(!ff.stdin.write(Buffer.from(frame.data())))await once(ff.stdin,'drain')
    if(n%90===0)console.log('Frame',n,'/',fps*seconds)
  }
  ff.stdin.end()
  const [exitCode]=await done
  if(exitCode!==0)throw Error('FFmpeg exit code '+exitCode)
  console.log(target)
}
main().catch(e=>{console.error(e);process.exitCode=1})
