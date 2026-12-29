'use strict'
process.chdir(__dirname)
const {spawn}=require('node:child_process'),{once}=require('node:events'),fs=require('node:fs')
const [ff,id,...args]=process.argv.slice(2)
const cuts=[904,934,990,1045,1075,1105,1126,1180,1240,1300]
async function single(i) {
 const frame=require('./stage.cjs')
 const start=cuts[i],end=cuts[i+1],out='cache/'+start+'.mp4'
 const encode=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r','60','-i','pipe:0',
  '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-filter_threads','2','-c:v','libx264','-preset','veryfast','-threads','3','-g','30','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-crf','14','-video_track_timescale','15360',out],
 {windowsHide:true,stdio:['pipe','ignore','inherit']})
 const closed=once(encode,'close')
 try{
 for(let f=start;f<end;f++) if(!encode.stdin.write(Buffer.from(frame(f).data())))await once(encode.stdin,'drain')
 }finally{encode.stdin.end()}
 if((await closed)[0]!==0)throw Error(out)
 console.log('rendered',start,end)
}
async function batch(){
 fs.mkdirSync('cache',{recursive:true})
 const valid=cuts.slice(0,-1).map(String)
 if(args.some(s=>!valid.includes(s)))throw Error('Expected cut starts in '+valid.join(', '))
 fs.writeFileSync('cache/cuts.json',JSON.stringify(cuts))
 const queue=cuts.slice(0,-1).map((start,i)=>({i,start,len:cuts[i+1]-start})).filter(x=>!args.length||args.includes(String(x.start))).sort((a,b)=>b.len-a.len)
 const worker=async()=>{while(queue.length){
   let p=spawn(process.execPath,[__filename,ff,'shot',String(queue.shift().i)],{windowsHide:true,stdio:'inherit'})
   if((await once(p,'close'))[0])throw Error('chunk failed')
 }}
 await Promise.all(Array.from({length:Math.min(queue.length,+(process.env.PV_WORKERS||5))},worker))
}
if(id==='shot')single(+args[0]);else batch()
