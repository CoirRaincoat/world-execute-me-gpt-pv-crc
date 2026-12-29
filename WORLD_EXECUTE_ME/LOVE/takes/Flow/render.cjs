'use strict'
// node render.cjs <ffmpeg> all   (or: draw a2 a3 / join / compare)
const fs=require('node:fs'),path=require('node:path')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const root=__dirname
process.chdir(root)
const ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'all',targets=process.argv.slice(4)
const out='LOVE-Flow',prior='../Bloom/LOVE-Bloom.mp4'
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
   const reuse=!['a2','a3'].includes(name)
   const prefix=!reuse?'':['a1','b1','b2','c10'].includes(name)?'../Runtime/':['b0','c0','c4','c5'].includes(name)?'../Bloom/':'../Rush/'
   jobs.push({name,r,l,h,reuse,file:prefix+'cache/'+name+'.mp4'})
 }
}
const run=(...a)=>{
 const child=spawnSync(ff,base.concat(a),shell)
 if(child.status!==0)throw child.error||Error('FFmpeg failed with status '+child.status)
}
const list=(filename,rows)=>fs.writeFileSync('cache/'+filename+'.txt',rows.map(j=>"file '../"+j.file+"'\nduration "+((j.h-j.l)/60).toFixed(10)).join('\n')+'\n')
const input=name=>['-f','concat','-safe','0','-i','cache/'+name+'.txt']
async function part(t){
 const {r,l,h,file,reuse}=jobs.find(j=>j.name===t)
 if(reuse)throw Error('Immutable reference: '+t)
 const draw=require('./stage.cjs')(t==='a2'?'S':'C')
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
 const queue=(targets.length?jobs.filter(j=>targets.some(k=>k===j.name||k===j.r)):jobs.slice()).filter(j=>!j.reuse).sort((a,b)=>(b.h-b.l)*(b.r==='c'?2:1)-(a.h-a.l)*(a.r==='c'?2:1))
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
 await Promise.all(Array.from({length:Math.min(queue.length,+(process.env.FLOW_WORKERS||5))},worker))
}
function join(){
 list('all',jobs.filter(j=>j.l<886))
 run(...input('all'),'-i',prior,'-map','0:v:0','-map','1:a:0','-c','copy',...fast,'-metadata','title=LOVE | FLOW','-metadata','artist=Music by Mili',out+'.mp4')
 // Keep the full resolution and original AAC of the two joined shots.
 list('focus',jobs.filter(j=>['a2','a3','b0'].includes(j.name)))
 run(...input('focus'),'-ss',(443/60).toFixed(9),'-t',(665/60).toFixed(9),'-i',prior,'-map','0:v','-map','1:a','-c','copy',...fast,out+'-focus.mp4')
}
function compare(){
 // 426..923. Fill the twelve unchanged frames between the two independent
 // audition clips from the common source before pairing with the revision.
 const label=createCanvas(1280,1440),c=label.getContext('2d')
 for(let j=0;j<2;j++){
   const y=20+j*720
   c.fillStyle='#131021CC';c.fillRect(17,y,j?83:125,32)
   c.fillStyle=j?'#FF794D':'#C1B4FF';c.fillRect(17,y,3,32)
   c.fillStyle='white';c.font='bold 21px Consolas';c.fillText(j?'FLOW':'PREVIEW',32,y+23)
 }
 fs.writeFileSync('cache/labels.png',label.toBuffer('image/png'))
 const p='setpts=PTS-STARTPTS,setsar=1,scale=1280:720:flags=lanczos'
 const chain='[0:v]trim=end_frame=258,'+p+'[a];[1:v]trim=end_frame=12,'+p+'[b];[2:v]trim=end_frame=228,'+p+'[c];[3:v]trim=end_frame=498,'+p+'[n];[a][b][c]concat=n=3:v=1:a=0,fps=60[old];[old][n]vstack=inputs=2:shortest=1[q];[q][4:v]overlay=0:0:format=yuv420[v]'
 run('-i','../Axes/Sin-rhythm.mp4','-ss','11.4','-i',prior,'-i','../Axes/Axis-C.mp4','-ss','7.1','-t','8.3','-i',out+'.mp4','-i','cache/labels.png','-filter_complex_threads','4','-filter_complex',chain,'-map','[v]','-map','3:a','-c:a','copy',...fmt,'-crf','15',...fast,'compare.mp4')
}
async function main(){
 fs.mkdirSync('cache',{recursive:true})
 if(mode==='one')return part(targets[0])
 if(['draw','all'].includes(mode))await batch()
 if(['join','all'].includes(mode))join()
 if(['compare','all'].includes(mode))compare()
}
main().catch(err=>{console.error(err);process.exitCode=1})
