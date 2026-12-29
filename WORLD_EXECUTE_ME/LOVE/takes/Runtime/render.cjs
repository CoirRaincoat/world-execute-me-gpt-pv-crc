'use strict'
// node render.cjs <ffmpeg> all   (or: draw a0 b1 ... / join / phone / compare)
const fs=require('node:fs'),path=require('node:path')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const root=__dirname
process.chdir(root)
const ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'all',targets=process.argv.slice(4)
const out='LOVE-Runtime',prior='../../LOVE-GPT-v10.mp4'
const shell={cwd:root,windowsHide:true,stdio:'inherit'}
const base=['-nostdin','-y','-hide_banner','-loglevel','error','-filter_threads','2']
const color=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p']
const fmt=['-c:v','libx264','-preset','veryfast','-threads','3','-g','30',...color,'-video_track_timescale','15360']
const fast=['-movflags','+faststart','-map_metadata','-1']
const parts={a:[0,222,443,665,886],b:[0,222,428,648,886],c:[0,116,226,337,463,577,706,791,824,855,886,914]}
const jobs=[]
for(const r of 'abc'){
 for(let i=0;i<parts[r].length-1;i++){
   const name=r+i,l=parts[r][i],h=parts[r][i+1]
   jobs.push({name,r,l,h,file:'cache/'+name+'.mp4'})
 }
}
const run=(...a)=>{
 const child=spawnSync(ff,base.concat(a),shell)
 if(child.status!==0)throw child.error||Error('FFmpeg failed with status '+child.status)
}
const list=(filename,rows)=>fs.writeFileSync('cache/'+filename+'.txt',rows.map(j=>"file '../"+j.file+"'\nduration "+((j.h-j.l)/60).toFixed(10)).join('\n')+'\n')
const input=name=>['-f','concat','-safe','0','-i','cache/'+name+'.txt']
async function part(t){
 const {r,l,h,file}=jobs.find(j=>j.name===t)
 const draw=require('./stage.cjs')(r)
 const args=[...base,'-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r','60','-i','pipe:0',
   '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',...fmt,'-crf','14',file]
 const enc=spawn(ff,args,{...shell,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
   for(let f=l;f<h;f++){
     const frame=draw(f)
     if(!enc.stdin.write(Buffer.from(frame.data())))await once(enc.stdin,'drain')
   }
 }finally{enc.stdin.end()}
 if((await done)[0]!==0)throw Error('Cannot encode '+t)
 console.log('ready',t,'frames',h-l)
}
async function batch(){
 const queue=(targets.length?jobs.filter(j=>targets.some(k=>k===j.name||k===j.r)):jobs.slice()).sort((a,b)=>(b.h-b.l)*(b.r==='c'?2:1)-(a.h-a.l)*(a.r==='c'?2:1))
 if(!queue.length)throw Error('No such reel')
 const worker=async()=>{
   while(queue.length){
     const {name}=queue.shift()
     await new Promise((ok,fail)=>{
       const p=spawn(process.execPath,[__filename,ff,'one',name],shell)
       p.on('error',fail);p.on('close',rc=>rc?fail(Error(name+' failed '+rc)):ok())
     })
   }
 }
 await Promise.all(Array.from({length:Math.min(queue.length,+(process.env.RUNTIME_WORKERS||5))},worker))
}
function join(){
 list('all',jobs.filter(j=>j.l<886))
 // Stream copy the existing demo's original continuous AAC track. No
 // volume or timestamp change at the reel boundaries.
 run(...input('all'),'-i',prior,'-map','0:v:0','-map','1:a:0','-c','copy',...fast,'-metadata','title=LOVE | RUNTIME','-metadata','artist=Music by Mili',out+'.mp4')
 for(const [name,chunk,source] of [['chorus',jobs.filter(j=>j.r==='c'&&j.l<886),'../Coast/LOVE-coast.mp4'],['carry',jobs.filter(j=>j.r==='c'&&j.l>=706),'../Coast/LOVE-coast-carry.mp4']]){
   list(name,chunk)
   run(...input(name),'-i',source,'-map','0:v:0','-map','1:a:0','-c','copy',...fast,out+'-'+name+'.mp4')
 }
}
function phone(){
 for(const reel of ['', '-chorus']){
   const full=!reel
   const input=out+reel+'.mp4',phone=out+reel+'-mobile.mp4'
   const vf=(full?'fps=30,':'')+'scale=960:540:flags=lanczos,setsar=1'
   const shared=['-i',input,'-vf',vf,...fmt,'-preset','fast','-threads','6','-b:v',full?'584k':'1810k','-passlogfile','cache/rate'+reel]
   run(...shared,'-pass','1','-an','-f','null','-')
   run(...shared,'-pass','2','-c:a','aac','-b:a',full?'96k':'128k',...fast,phone)
   if(fs.statSync(phone).size>=4000000)throw Error('Mobile size exceeded')
 }
}
// Give the first accent room to start. Preserve 28 frames of follow-through
// from the existing edit. Cut the audio on the exact 735-sample frame edge.
function review(){
 const cut=out+'-review.mp4'
 const v='[0:v]trim=start_frame=1710:end_frame=2658,setpts=PTS-STARTPTS[v0];[1:v]trim=start_frame=180:end_frame=208,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0,scale=960:540:flags=lanczos,setsar=1[v]'
 const a='[0:a]atrim=start_sample=1256850:end_sample=1953630,asetpts=PTS-STARTPTS[a0];[1:a]atrim=start_sample=132300:end_sample=152880,asetpts=PTS-STARTPTS[a1];[a0][a1]concat=n=2:v=0:a=1[a]'
 const common=['-threads','3','-i',out+'.mp4','-threads','2','-i',out+'-carry.mp4','-filter_complex_threads','3']
 const opt=['-map','[v]',...fmt,'-preset','fast','-threads','4','-b:v','1710k','-passlogfile','cache/rate-review']
 run(...common,'-filter_complex',v,...opt,'-pass','1','-an','-f','null','-')
 run(...common,'-filter_complex',v+';'+a,...opt,'-pass','2','-map','[a]','-c:a','aac','-b:a','128k',...fast,cut)
 if(fs.statSync(cut).size>=4000000)throw Error('Review size exceeded')
}
function compare(){

 const label=createCanvas(800,900),c=label.getContext('2d')
 for(let j=0;j<2;j++){
    c.fillStyle='#171427DF';c.fillRect(12,12+450*j,36,28)
    c.fillStyle=j?'#FF794D':'#C1B4FF';c.fillRect(12,12+450*j,3,28)
    c.fillStyle='white';c.textAlign='center';c.font='bold 18px Consolas';c.fillText('AB'[j],31,32+450*j)
 }
 fs.writeFileSync('cache/ab.png',label.toBuffer('image/png'))
 const grp='fps=30,scale=800:450:flags=lanczos,setsar=1'
 const chain='[0:v]'+grp+'[a];[1:v]'+grp+'[b];[a][b]vstack=inputs=2:shortest=1[c];[c][2:v]overlay=0:0:format=yuv420[ab]'
 run('-i','../Trace/LOVE-Trace.mp4','-i',out+'.mp4','-i','cache/ab.png','-filter_complex_threads','4','-filter_complex',chain,'-map','[ab]','-map','1:a','-c:a','copy',...fmt,'-crf','18',...fast,'compare.mp4')
}
function sheet(){
 const frames=[83,286,553,716,1001,1238,1484,1623,1894,1975,2007,2180,2378,2422,2459,2631]
 const sel='select='+frames.map(i=>'eq(n\\,'+i+')').join('+')+',scale=480:270:flags=lanczos,tile=4x4'
 run('-i',out+'.mp4','-vf',sel,'-frames:v','1','-q:v','2','storyboard.jpg')
}
async function main(){
 fs.mkdirSync('cache',{recursive:true})
 if(mode==='one')return part(targets[0])
 if(['draw','all'].includes(mode))await batch()
 if(['join','all'].includes(mode))join()
 if(['phone','all'].includes(mode))phone()
 if(['review','all'].includes(mode))review()
 if(['compare','all'].includes(mode))compare()
 if(['sheet','all'].includes(mode))sheet()
}
main().catch(err=>{console.error(err);process.exitCode=1})
