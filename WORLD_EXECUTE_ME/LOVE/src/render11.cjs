// Regenerate a chapter with "node src/render11.cjs <ffmpeg> part <name>".
// "all" renders every chapter; "join" uses the existing per-chapter video.
'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {spawn,spawnSync}=require('node:child_process'), {once}=require('node:events')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),build=path.join(root,'frames','v11')
const input=path.resolve(root,'../film/assets/song.mp3')
const ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'list'
const {clock}=require('./nebula10.cjs'),grade=require('./optics9.cjs')
const w=1920,h=1080,fps=60,name='LOVE-GPT-v11',full=name+'.mp4'
const timeline=[
 ['origin',0,'origin11'],['math',1791,'dimension10'],['wheel',2677,'sequence-v10'],['worlds',3563,'loop10'],
 ['orchard',4449,'orchard11'],['duet',6222,'duet11'],['loss',7551,'loss11'],['stack',8852,'stack11'],['reset',9766,'reset11'],['answer',10652,'answer11']
].map(([id,start,src])=>({id,start,src}))
const end=12715
for(const [i,part] of timeline.entries()){
 part.count=(timeline[i+1]?.start??end)-part.start
 part.file=i>=1&&i<=3?'../v10/r'+(i-1)+'.mp4':part.id+'.mp4'
}
fs.mkdirSync(build,{recursive:true})
function run(...args){
 const job=spawnSync(ff,['-v','error','-nostdin','-y',...args],{cwd:root,stdio:'inherit',windowsHide:true})
 if(job.status!==0)throw job.error||Error('FFmpeg failed. Exit '+job.status)
}
async function render(part){
 const {start,count,src,id,file}=part
 const draw=require('./'+src+'.cjs'),canvas=createCanvas(w,h),g=canvas.getContext('2d')
 const tmp=id+'.work.mp4'
 const enc=spawn(ff,['-v','error','-nostdin','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0',
 '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','14','-threads','6','-g','30',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',tmp],{cwd:build,windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{
   for(let f=0;f<count;f++){
     g.setTransform(1.2,0,0,1.2,0,0);g.save()
     g.lineJoin=g.lineCap='round';clock(f+start)
     draw(g,f,count);g.restore();grade(g,canvas)
     if(!enc.stdin.write(Buffer.from(canvas.data())))await once(enc.stdin,'drain')
     if(!(f%400))console.log(id,f,'/',count)
   }
 }finally{enc.stdin.end()}
 const [code]=await done
 if(code)throw Error('Render failed '+code)
 fs.renameSync(path.join(build,tmp),path.resolve(build,file))
 console.log(id,count,'complete')
}
function join(){
 const recording=crypto.createHash('sha256').update(fs.readFileSync(input)).digest('hex')
 if(recording!==require('./pulse.json').sha256)throw Error('Recording changed')
 const list=path.join(build,'order.txt')
 for(const p of timeline)if(!fs.existsSync(path.resolve(build,p.file)))throw Error('Render first: '+p.id)
 fs.writeFileSync(list,timeline.map(a=>'file '+a.file+'\nduration '+(a.count/fps).toFixed(10)).join('\n')+'\n')
 run('-f','concat','-safe','0','-i',list,'-i',input,'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c:v','copy','-af','volume=-2.8dB',
 '-c:a','aac','-b:a','256k','-ar','44100','-metadata','title=LOVE 11 | world.execute(me);','-metadata','artist=Mili','-movflags','+faststart',full)
}
function preview(){
 run('-i',full,'-i',input,'-map','0:v','-map','1:a','-vf','fps=30,scale=960:540:flags=lanczos,setsar=1','-c:v','libx264','-crf','20','-preset','veryfast','-threads','8','-pix_fmt','yuv420p','-g','60','-profile:v','high','-c:a','aac','-b:a','128k','-af','volume=-4.5dB','-movflags','+faststart',name+'-mobile.mp4')
}
function lite(){
 const target=name+'-lite.mp4'
 for(let rate of [98,92,86]){
   const shared=['-i',name+'-mobile.mp4','-i',input,'-map','0:v','-vf','fps=15,scale=384:216:flags=lanczos,setsar=1','-c:v','libx264','-profile:v','high','-pix_fmt','yuv420p','-b:v',rate+'k','-g','60','-preset','slow','-threads','6','-passlogfile',path.join(build,'tiny')]
   run(...shared,'-pass','1','-an','-f','null','-')
   run(...shared,'-pass','2','-map','1:a','-af','volume=-8dB','-ac','1','-ar','32000','-c:a','aac','-b:a','44k','-movflags','+faststart',target)
   const size=fs.statSync(path.join(root,target)).size
   if(size<4000000){console.log('Lite:',size,'bytes');return}
 }
 throw Error('Preview over 4MB')
}
function board(){
 const sec=[2.7,6,12.75,16.7,23.9,28.3,34.5,43.35,52.8,63.0,66.4,72.8,78.7,84.8,90.5,98.8,107.9,115.4,122.6,129.2,138,144.7,150.9,155.8,161.6,167.9,173.3,181.0,186.4,190.1,197,205.9]
 const filter='select='+sec.map(s=>'eq(n\\,'+Math.round(s*30)+')').join('+')+',scale=432:243:flags=lanczos,tile=4x8'
 run('-i',name+'-mobile.mp4','-vf',filter,'-frames:v','1','-q:v','2',path.join(build,'storyboard.jpg'))
}
function stills(){
 const folder=path.join(build,'')
 const sec=[2.6,16.7,27.8,42.65,52,66.4,79.5,84.8,93.5,115.4,121.5,140.7,153.2,165.9,174.3,188.1]
 run('-ss','114.61','-i',full,'-frames:v','1','-q:v','1',path.join(folder,'cover.jpg'))
 const filter='select='+sec.map(t=>'eq(n\\,'+Math.round(t*30)+')').join('+')+',scale=576:324:flags=lanczos'
 run('-i',name+'-mobile.mp4','-an','-vf',filter,'-fps_mode','passthrough','-start_number','0','-q:v','2',path.join(folder,'s%02d.jpg'))
}
async function main(){
 if(mode==='list')return console.table(timeline)
 if(mode==='part')for(const id of process.argv.slice(4)){
   const p=timeline.find(p=>p.id===id)
   if(!p||p.file.startsWith('../'))throw Error('Choose origin, orchard, duet, loss, stack, reset or answer. V10 reels are read only.')
   await render(p)
 }
 if(mode==='all')for(const p of timeline)if(!p.file.startsWith('../'))await render(p)
 if(['all','join'].includes(mode))join()
 if(['all','mobile'].includes(mode))preview()
 if(['all','lite'].includes(mode))lite()
 if(['all','board'].includes(mode))board()
 if(['all','stills'].includes(mode))stills()
}
main().catch(e=>{console.error(e);process.exitCode=1})
