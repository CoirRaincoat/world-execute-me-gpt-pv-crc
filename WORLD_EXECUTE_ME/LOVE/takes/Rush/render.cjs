'use strict'
// node render.cjs <ffmpeg> all   (or: draw a0 b3 ... / join / glass / compare / sheet)
const fs=require('node:fs'),path=require('node:path')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const root=__dirname
process.chdir(root)
const ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'all',targets=process.argv.slice(4)
const out='LOVE-Rush',prior='../Runtime/LOVE-Runtime.mp4'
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
   const reuse=['a1','b0','b1','b2','c10'].includes(name)
   const prefix=reuse?'../Runtime/':''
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
 await Promise.all(Array.from({length:Math.min(queue.length,+(process.env.RUSH_WORKERS||5))},worker))
}
function join(){
 list('all',jobs.filter(j=>j.l<886))
 // Stream copy the existing demo's original continuous AAC track. No
 // volume or timestamp change at the reel boundaries.
 run(...input('all'),'-i',prior,'-map','0:v:0','-map','1:a:0','-c','copy',...fast,'-metadata','title=LOVE | RUSH','-metadata','artist=Music by Mili',out+'.mp4')

 // A self-contained 60fps excerpt for judging the sprint at full resolution.
 list('head',jobs.filter(j=>j.r==='a'))
 run(...input('head'),'-i',out+'.mp4','-map','0:v','-map','1:a','-c','copy','-t','14.766666667',...fast,out+'-opening.mp4')
}
function glass(){
 // Keep the three source GOPs intact, including the transition into the chase.
 const shots=jobs.filter(j=>['c3','c4','c5'].includes(j.name))
 list('glass',shots)
 const start=(1772+shots[0].l)/60,end=(1772+shots.at(-1).h)/60
 run(...input('glass'),'-ss',String(start),'-t',(end-start).toFixed(8),'-i',out+'.mp4',
   '-map','0:v:0','-map','1:a:0','-c','copy',...fast,out+'-glass.mp4')
}
function compare(){

 const label=createCanvas(1088,1224),c=label.getContext('2d')
 for(let j=0;j<2;j++){
    c.fillStyle='#171427DF';c.fillRect(12,12+612*j,36,28)
    c.fillStyle=j?'#FF794D':'#C1B4FF';c.fillRect(12,12+612*j,3,28)
    c.fillStyle='white';c.textAlign='center';c.font='bold 18px Consolas';c.fillText('AB'[j],31,32+612*j)
 }
 fs.writeFileSync('cache/ab.png',label.toBuffer('image/png'))
 const grp='fps=60,scale=1088:612:flags=lanczos,setsar=1'
 const chain='[0:v]'+grp+'[a];[1:v]'+grp+'[b];[a][b]vstack=inputs=2:shortest=1[c];[c][2:v]overlay=0:0:format=yuv420[ab]'
 run('-i','../Runtime/LOVE-Runtime.mp4','-i',out+'.mp4','-i','cache/ab.png','-filter_complex_threads','4','-filter_complex',chain,'-map','[ab]','-map','1:a','-c:a','copy',...fmt,'-crf','16',...fast,'compare.mp4')
}
function sheet(){
 const frames=[24,59,108,151,471,523,743,827,1772,1845,1967,2126,2270,2298,2326,2376]
 const sel='select='+frames.map(i=>'eq(n\\,'+i+')').join('+')+',scale=480:270:flags=lanczos,tile=4x4'
 run('-i',out+'.mp4','-vf',sel,'-frames:v','1','-q:v','2','storyboard.jpg')
}
async function main(){
 fs.mkdirSync('cache',{recursive:true})
 if(mode==='one')return part(targets[0])
 if(['draw','all'].includes(mode))await batch()
 if(['join','all'].includes(mode))join()
 if(['glass','join','all'].includes(mode))glass()
 if(['compare','all'].includes(mode))compare()
 if(['sheet','all'].includes(mode))sheet()
}
main().catch(err=>{console.error(err);process.exitCode=1})
