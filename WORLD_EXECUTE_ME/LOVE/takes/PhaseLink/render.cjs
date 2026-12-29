'use strict'
// Run from the take directory with the project's Node dependencies in NODE_PATH.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const [ff]=process.argv.slice(2)
const fps=60
process.chdir(__dirname)
const draw=require('./stage.cjs')('a')
async function render(lo,hi){
 const encoder=spawn(ff,[
   '-nostdin','-hide_banner','-y','-loglevel','error','-filter_threads','2',
   '-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r',String(fps),'-i','pipe:0',
   '-map','0:v:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
   '-c:v','libx264','-crf','14','-preset','veryfast','-threads','5','-g','30',
   '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p',
   '-video_track_timescale','15360','-an','-movflags','+faststart','studies/link-'+lo+'.mp4'
 ],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 try{
   for(let i=lo;i<hi;i++){
     if(!encoder.stdin.write(Buffer.from(draw(i).data())))await once(encoder.stdin,'drain')
   }
 }finally{encoder.stdin.end()}
 if((await done)[0]!==0)throw Error('Transition encode failed')
 console.log('Wrote',hi-lo,'frames')
}
render(401,473).then(()=>render(618,695)).catch(err=>{console.error(err);process.exitCode=1})
