'use strict'
// Run from the take directory with the project's Node dependencies in NODE_PATH.
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const [ff]=process.argv.slice(2)
const [lo,hi,fps]=[443,665,60]
process.chdir(__dirname)
const draw=require('./rhythm.cjs')()
async function render(){
 const encoder=spawn(ff,[
   '-nostdin','-hide_banner','-y','-loglevel','error','-filter_threads','2',
   '-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r',String(fps),'-i','pipe:0',
   '-ss',(lo/fps).toFixed(9),'-t',((hi-lo)/fps).toFixed(9),'-i','../Flow/LOVE-Flow.mp4',
   '-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
   '-c:v','libx264','-crf','14','-preset','veryfast','-threads','5','-g','30',
   '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p',
   // Retain the existing 44.1 kHz AAC payload. End the last packet
   // at the picture out-point so a loop does not hang on a still frame.
   '-video_track_timescale','15360','-c:a','copy','-bsf:a',
   'setts=duration=min(DURATION\\,'+((hi-lo)*44100/fps)+'-PTS)',
   '-movflags','+faststart','-map_metadata','-1',
   '-metadata','title=LOVE | sin','-metadata','artist=Music by Mili',
   'Sin-Steady.mp4'
 ],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 try{
   for(let i=lo;i<hi;i++){
     if(!encoder.stdin.write(Buffer.from(draw(i).data())))await once(encoder.stdin,'drain')
   }
 }finally{encoder.stdin.end()}
 if((await done)[0]!==0)throw Error('Sin-Steady encode failed')
 console.log('Wrote',hi-lo,'frames')
}
render().catch(err=>{console.error(err);process.exitCode=1})
