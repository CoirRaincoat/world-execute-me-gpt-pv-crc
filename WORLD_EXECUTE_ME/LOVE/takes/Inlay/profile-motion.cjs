'use strict'
process.chdir(__dirname)
const fs=require('node:fs')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const {modes,render,anchor}=require('./profile-stage.cjs')
const panel=createCanvas(1920,1080),g=panel.getContext('2d')
const limits=(x,a,b)=>Math.min(Math.max(x,a),b)
g.imageSmoothingQuality='high'
function draw(n){
  const [cx,cy,k]=anchor(n,775,480)
  // Same overscan on all four framings. Keep enough of the motion to see
  // where the signal enters, and leave room for the ear and pendant.
  const w=Math.round(345*k+298),h=Math.round(w*9/16)
  const ramp=(a,b)=>{const t=limits((n-a)/(b-a),0,1);return t*t*(3-2*t)}
  const lead=180*ramp(1300,1341)*(1-ramp(1380,1420))
  const left=limits(Math.round(.86*cx+.14*960-w/2-lead),0,1920-w)
  const top=limits(Math.round(.88*cy+.12*540-h/2),0,1080-h)
  for(const [i,m] of modes.entries()){
    const x=i%2*960,y=Math.floor(i/2)*540
    g.drawImage(render(n,m),left,top,w,h,x,y,960,540)
    g.fillStyle='#100E20CD';g.fillRect(x+24,y+24,59,52)
    g.textAlign='center';g.textBaseline='middle'
    g.font=i?'bold 36px Consolas':'bold 28px "Microsoft YaHei"'
    g.fillStyle=i?'#FFAB85':'#D8CEFF'
    g.fillText(i?m:'原',x+54,y+51)
  }
  g.fillStyle='#16112a';g.fillRect(958,0,4,1080);g.fillRect(0,538,1920,4)
  return panel
}
async function movie(ff){
  const out='studies/Profiles-motion.mp4',temp='cache/profiles.pending.mp4'
  const enc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','rawvideo',
    '-s','1920x1080','-r','60','-pix_fmt','rgba','-i','pipe:0','-i','cache/moon.mp4',
    '-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-filter_threads','2','-c:v','libx264','-threads','4','-preset','veryfast','-crf','15',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p',
    '-c:a','copy','-movflags','+faststart','-video_track_timescale','15360','-movie_timescale','44100',temp],
    {windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=once(enc,'close')
  try{
    for(let n=1300;n<1445;n++){
      if(!enc.stdin.write(Buffer.from(draw(n).data())))await once(enc.stdin,'drain')
      if(n%30===0)console.log(n)
    }
  }finally{enc.stdin.end()}
  if((await done)[0]!==0)throw Error('Encoding failed')
  fs.renameSync(temp,out)
}
if(process.argv[2]==='check'){
  for(const n of [1300,1357,1414,1444]){
    const pic=createCanvas(832,468);pic.getContext('2d').drawImage(draw(n),0,0,832,468)
    fs.writeFileSync('studies/key'+n+'.jpg',pic.toBuffer('image/jpeg',95))
  }
}else movie(process.argv[2])
