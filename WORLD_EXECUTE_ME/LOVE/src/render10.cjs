// node src/render10.cjs <ffmpeg> [0|1|2|coda|join|all] — regenerate each reel independently
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),build=path.join(root,'frames','v10')
const optics=require('./optics9.cjs')
const music=path.resolve(root,'../film/assets/song.mp3')
const m=require('./pulse.json'),ff=process.argv[2]||'ffmpeg',mode=process.argv[3]||'all'
const {fps,frames}=m,w=1920,h=1080
const start=m.start-32*60/m.bpm
if(crypto.createHash('sha256').update(fs.readFileSync(music)).digest('hex')!==m.sha256)throw Error('Wrong recording')
fs.mkdirSync(build,{recursive:true})
const stills=[
 {75:'point',149:'volume',290:'circle',524:'tangent',743:'limit',810:'epsilon'},
 {16:'switch',64:'charge',110:'wave',132:'current',151:'bank',180:'level',195:'direct',302:'medallion',339:'axis',389:'flip',485:'hover',525:'time',566:'AD',628:'BC',737:'unite',800:'chain',875:'pendant'},
 {73:'pulse',116:'night',186:'sun',202:'cast',273:'sea',291:'release',320:'one',398:'planes',426:'stack',532:'flight',596:'gap',651:'latch',683:'blossom',711:'pin',756:'mount',790:'prison',814:'slip',854:'return'}
]
async function reel(i,first=0){
 const draw=require('./'+['dimension10','sequence-v10','loop10'][i]+'.cjs')
 const surface=createCanvas(w,h),g=surface.getContext('2d')
 const encoder=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',String(fps),'-i','pipe:0',
 '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-threads','7','-crf','14','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 (first?'last':'r'+i)+'.mp4'],{windowsHide:true,cwd:build,stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 try{
   for(let f=first;f<frames;f++){
     g.setTransform(w/1600,0,0,w/1600,0,0);g.save();g.lineJoin='round';g.lineCap='butt'
     require('./nebula10.cjs').clock(i*frames+f)
     draw(g,f);g.restore();optics(g,surface)
     if(stills[i][f])fs.writeFileSync(path.join(build,stills[i][f]+'.png'),surface.toBuffer('image/png'))
     if(!encoder.stdin.write(Buffer.from(surface.data())))await once(encoder.stdin,'drain')
     if(!(f%200))console.log('reel',i,'frame',f)
   }
 }finally{encoder.stdin.end()}
 const [rc]=await done
 if(rc)throw Error('Video encoder '+rc)
}
function mux(full){
 const output=path.join(root,full?'LOVE-GPT-v10.mp4':'LOVE-GPT-v10-limit.mp4')
 const first=full?0:443
 const dur=(full?3*frames:frames-first)/fps
 const input=full?['-f','concat','-safe','0','-i','reels.txt']:['-ss',(first/fps).toFixed(8),'-i','r0.mp4']
 const from=start+first/fps
 const args=['-loglevel','error','-y',...input,'-ss',from.toFixed(8),'-t',dur.toFixed(8),'-i',music,
 '-map','0:v:0','-map','1:a:0',...(full?['-c:v','copy']:['-c:v','libx264','-crf','14','-preset','fast','-threads','6']),
 '-af','volume=-2.8dB,afade=t=in:d=0.014,afade=t=out:st='+(dur-.114).toFixed(6)+':d=0.114',
 '-c:a','aac','-b:a','256k','-ar','44100','-metadata','title=LOVE 10 | '+(full?'96':'16')+' beats','-metadata','artist=Music by Mili','-movflags','+faststart',output]
 const result=spawnSync(ff,args,{cwd:build,windowsHide:true,stdio:'inherit'})
 if(result.status!==0)throw Error('Mux failed')
 console.log({from,output,dur})
}
// Patch the coda only on the original, already encoded 60fps V10 master.
// Cut at an IDR boundary so no earlier sample has to be re-encoded.
async function coda(){
 const first=738
 const ffRun=(...args)=>{
    const done=spawnSync(ff,['-nostdin','-v','error','-y',...args],{cwd:build,windowsHide:true,stdio:'inherit'})
    if(done.status)throw Error('Coda encode failed')
 }
 const keys=spawnSync(ff,['-hide_banner','-skip_frame','nokey','-i','r2.mp4','-vf','showinfo','-an','-f','null','-'],{cwd:build,windowsHide:true,encoding:'utf8'})
 const keyframes=Array.from(keys.stderr.matchAll(/pts_time:([\d.]+)/g),m=>Math.round(+m[1]*fps))
 if(!keyframes.includes(first))throw Error('Unexpected GOP boundaries. Render reel 2 in full.')
 await reel(2,first)
 ffRun('-i','r2.mp4','-frames:v',String(first),'-c:v','copy','before.mp4')
 fs.writeFileSync(path.join(build,'finish.txt'),'file before.mp4\nduration '+(first/fps).toFixed(8)+'\nfile last.mp4\n')
 ffRun('-f','concat','-safe','0','-i','finish.txt','-c:v','copy','joined.mp4')
 const check=spawnSync(ff,['-v','error','-xerror','-i','joined.mp4','-progress','pipe:1','-f','null','-'],{cwd:build,windowsHide:true,encoding:'utf8'})
 if(check.status!==0||!check.stdout.replaceAll('\r','').includes('frame='+frames+'\n'))throw Error('Coda length mismatch')
 fs.copyFileSync(path.join(build,'joined.mp4'),path.join(build,'r2.mp4'))
}
async function main(){
 if(mode==='coda')return coda()
 if(/^[012]$/.test(mode))return reel(+mode)
 if(mode==='all')for(let i of [0,1,2])await reel(i)
 if(mode==='all'||mode==='join'){
  fs.writeFileSync(path.join(build,'reels.txt'),[0,1,2].map(i=>'file r'+i+'.mp4\nduration '+(frames/fps).toFixed(8)).join('\n')+'\n')
  mux(false);mux(true)
  const chorus=spawnSync(ff,['-loglevel','error','-y','-i','r2.mp4','-ss',(start+2*frames/fps).toFixed(8),'-t',(frames/fps).toFixed(8),'-i',music,
  '-map','0:v:0','-map','1:a:0','-c:v','copy','-af','volume=-2.8dB,afade=t=in:d=0.014,afade=t=out:st=14.65:d=0.116','-c:a','aac','-b:a','256k','-movflags','+faststart',path.join(root,'LOVE-GPT-v10-chorus.mp4')],{cwd:build,windowsHide:true,stdio:'inherit'})
  if(chorus.status!==0)throw Error('Chorus mux failed')
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
