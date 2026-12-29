'use strict'
// Run in this directory. Rebuild with node render.cjs <ffmpeg>.
// Matching 60 fps pieces are independently replaceable; no edits to V10.
const {createCanvas}=require('@napi-rs/canvas')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const path=require('node:path'),fs=require('node:fs')
const ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'all'
const here=__dirname
const out='LOVE-coast'
const pieces=[[0,337],[337,706],[706,791],[791,831],[831,843],[843,855],[855,871],[871,886],[886,914]]
const args=['-nostdin','-y','-loglevel','error','-hide_banner']
const fmt=['-c:v','libx264','-g','30','-preset','veryfast','-threads','4','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p']
const opts={cwd:here,windowsHide:true,stdio:'inherit'}
const run=(...a)=>{
 const r=spawnSync(ff,[...args,...a],opts)
 if(r.status!==0)throw r.error||new Error('FFmpeg '+r.status)
}
async function part(i){
 const [start,stop]=pieces[i],can=createCanvas(1920,1080),g=can.getContext('2d')
 const draw=require('./chorus.cjs'),grade=require('../../src/optics9.cjs')
 const enc=spawn(ff,[...args,'-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0',
 '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',...fmt,'-crf','14','-video_track_timescale','15360','segment'+i+'.mp4'],{...opts,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 for(let f=start;f<stop;f++){
   g.save();g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
   draw(g,f);g.restore();grade(g,can)
   if(!enc.stdin.write(Buffer.from(can.data())))await once(enc.stdin,'drain')
   if((f-start)%140===0)console.log(i,f)
 }
 enc.stdin.end()
 if((await done)[0]!==0)throw Error('Encode failure on '+i)
 console.log('ready',i)
}
function join(){
 const playlist=pieces.map(([a,b],i)=>"file '"+(i<2?'../C1-silhouette/':i===2?'../Infinite/':'')+'segment'+i+".mp4'\nduration "+((b-a)/60).toFixed(10))
 fs.writeFileSync(path.join(here,'order.txt'),playlist.slice(0,-1).join('\n')+'\n')
 fs.writeFileSync(path.join(here,'finale.txt'),playlist.slice(2,-1).join('\n')+'\n')
 fs.writeFileSync(path.join(here,'carry.txt'),playlist.slice(2).join('\n')+'\n')
 const pulse=require('../../src/pulse.json'),offset=pulse.start-32*60/pulse.bpm+1772/60
 const input='../../../film/assets/song.mp3'
 if(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(here,input))).digest('hex')!==pulse.sha256)throw Error('Source mismatch')
 function addMusic(files,name,count,local=0){
   const secs=count/60
   run(...files,'-ss',(offset+local/60).toFixed(8),'-i',input,'-map','0:v','-map','1:a','-c:v','copy','-map_metadata','-1',
    '-af','atrim=end='+secs+',asetpts=PTS-STARTPTS,volume=-5dB,afade=t=in:d=0.014,afade=t=out:st='+(secs-.115)+':d=0.114','-ar','44100','-c:a','aac','-b:a','256k','-movflags','+faststart',name+'.mp4')
 }
 addMusic(['-f','concat','-safe','0','-i','order.txt'],out,886)
 addMusic(['-f','concat','-safe','0','-i','finale.txt'],out+'-finale',180,706)
 addMusic(['-f','concat','-safe','0','-i','carry.txt'],out+'-carry',208,706)
}
function preview(){
 const short=out+'-preview.mp4'
 run('-i',out+'-carry.mp4','-vf','scale=1280:720:flags=lanczos,setsar=1',...fmt,'-preset','fast','-crf','16','-maxrate','6400k','-bufsize','6400k','-c:a','copy','-movflags','+faststart',short)
 if(fs.statSync(path.resolve(here,short)).size>=4000000)throw Error('Short preview exceeds 4 MB')
 const phone=out+'-mobile.mp4'
 const shared=['-i',out+'.mp4','-vf','scale=960:540:flags=lanczos,setsar=1',...fmt,'-preset','fast','-b:v','1810k','-passlogfile','mobile-bitrate']
 run(...shared,'-pass','1','-an','-f','null','-')
 run(...shared,'-pass','2','-c:a','aac','-b:a','128k','-movflags','+faststart',phone)
 if(fs.statSync(path.resolve(here,phone)).size>=4000000)throw Error('Preview exceeds 4 MB')
}
function compare(){
 const label=createCanvas(960,1080),ctx=label.getContext('2d')
 for(const [i,name] of ['A','B'].entries()){
    ctx.fillStyle='#171321DA';ctx.fillRect(17,15+540*i,36,31)
    ctx.fillStyle=i?'#FF794D':'#C1B4FF';ctx.fillRect(17,15+540*i,4,31)
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 19px Consolas';ctx.fillText(name,35,37+540*i)
 }
 fs.writeFileSync(path.join(here,'labels.png'),label.toBuffer('image/png'))
 const filter='[0:v]scale=960:540:flags=lanczos[a];[1:v]scale=960:540:flags=lanczos[b];[a][b]vstack=inputs=2:shortest=1[stack];[stack][2:v]overlay=0:0:format=yuv420[view]'
 run('-ss','11.5','-i','../Infinite/LOVE-infinite.mp4','-ss','11.5','-i',out+'.mp4','-i','labels.png','-filter_complex',filter,'-map','[view]','-map','1:a','-c:a','aac','-b:a','192k',...fmt,'-crf','19','-movflags','+faststart','compare.mp4')
 const frames=[776,809,824,832,841,851,858,863,868,876,881,885]
 const select='select='+frames.map(i=>'eq(n\\,'+i+')').join('+')+',scale=432:243:flags=lanczos,tile=3x4'
 run('-i',out+'.mp4','-vf',select,'-frames:v','1','-q:v','2','sheet.jpg')
}
async function main(){
 if(mode==='part')return part(+process.argv[4])
 if(mode==='all')await Promise.all(pieces.slice(3).map((_,j)=>new Promise((resolve,reject)=>{
   const p=spawn(process.execPath,[__filename,ff,'part',String(j+3)],opts)
   p.on('error',reject)
   p.on('close',code=>code?reject(new Error('Part '+(j+3)+' failed')):resolve())
 })))
 if(mode==='all'||mode==='join')join()
 if(mode==='all'||mode==='preview')preview()
 if(mode==='all'||mode==='compare')compare()
}
main().catch(e=>{console.error(e);process.exitCode=1})
