'use strict'
process.chdir(__dirname)
const fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
const [ff,mode,...chosen]=process.argv.slice(2)
const cuts=[[0,320],[320,536],[536,904],[1766,2000],[2000,2216],[2216,2439],[2439,2666],[2666,2883],[2883,3105],[3105,3355],[3355,3532],[3532,3769],[3769,3990],[3990,4228],[4228,4449]]
const base='../Inlay/LOVE-Inlay.mp4'
async function one(start){
  const layer=require('./layer.cjs')
  const [a,b]=cuts.find(x=>x[0]===start)
  const temp='cache/'+a+'.tmp.mp4'
  const p=spawn(ff,['-hide_banner','-v','error','-y','-threads','2','-ss',(a/60).toFixed(8),'-i',base,
    '-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r','60','-i','pipe:0',
    '-filter_complex_threads','2','-filter_complex','[0:v]setpts=N/(60*TB)[src];[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva420p,setpts=N/(60*TB)[txt];[src][txt]overlay=shortest=1:format=yuv420[done]',
    '-map','[done]','-frames:v',String(b-a),'-an','-c:v','libx264','-preset','veryfast','-threads','3',
    '-g','30','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-crf','14','-video_track_timescale','15360','-movie_timescale','44100',temp],
    {windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=once(p,'close')
  try {
    for(let i=a;i<b;i++){
      const frame=layer(i)
      // Canvas.data() is premultiplied. Convert to straight RGBA for the YUV overlay.
      const rgba=frame.getContext('2d').getImageData(0,0,1920,1080).data
      if(!p.stdin.write(Buffer.from(rgba.buffer,rgba.byteOffset,rgba.byteLength)))await once(p.stdin,'drain')
    }
  }finally{p.stdin.end()}
  if((await done)[0]!==0)throw Error('Failed clip '+start)
  fs.renameSync(temp,'cache/'+start+'.mp4')
  console.log('Rendered',a,b)
}
async function batch(){
  fs.mkdirSync('cache',{recursive:true})
  fs.writeFileSync('cache/cuts.json',JSON.stringify(cuts))
  const queue=cuts.filter(row=>!chosen.length||chosen.includes(String(row[0])))
  if(chosen.length&&queue.length!==chosen.length)throw Error('Bad start values')
  async function worker(){
    while(queue.length){
      const [start]=queue.shift()
      const p=spawn(process.execPath,[__filename,ff,'shot',String(start)],{windowsHide:true,stdio:'inherit'})
      if((await once(p,'close'))[0]!==0)throw Error('Clip '+start)
    }
  }
  await Promise.all(Array.from({length:+process.env.PV_WORKERS||3},worker))
}
if(mode==='shot')one(+chosen[0])
else if(mode==='batch')batch()
else throw Error('node render.cjs <ffmpeg> batch [start ...]')
