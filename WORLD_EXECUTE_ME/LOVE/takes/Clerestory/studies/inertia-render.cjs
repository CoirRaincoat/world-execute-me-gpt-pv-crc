'use strict'
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const frame=require('../sequence.cjs')
const {distance}=require('../rise.cjs')
async function review(){
 const ff=spawn(process.argv[2],['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-filter_threads','2','-c:v','libx264','-preset','veryfast','-threads','3','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-crf','14','studies/inertia-test.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(ff,'close')
 for(let f=-120;f<=80;f++){
  if(f%15===0)console.log(f,...(f>=-81?[distance(f),distance(f+1)-distance(f)]:[]))
  const pic=frame(f)
  if(!ff.stdin.write(Buffer.from(pic.data())))await once(ff.stdin,'drain')
 }
 ff.stdin.end()
 if((await done)[0])throw Error('failed')
}
review()
