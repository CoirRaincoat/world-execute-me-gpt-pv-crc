// Run from LOVE with node src/render.cjs [path to ffmpeg].
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'..')
const music=path.resolve(root,'../film/assets/song.mp3')
const m=require('../../film/src/dynamics.json')
const w=1920,h=1080, fps=60
const len=32, start=m.phase+96*60/m.bpm
const count=Math.round(len*60/m.bpm*fps)
const dur=count/fps
const output=path.join(root,'LOVE-GPT-v2.mp4')
const frames=new Map([[103,'profile'],[219,'pin'],[273,'braid'],[346,'heart'],[449,'v'],[522,'wings'],[671,'reveal'],[701,'projection'],[754,'slices'],[789,'turn'],[837,'letters'],[874,'end']])
async function main(){
 if(createHash('sha256').update(fs.readFileSync(music)).digest('hex')!==m.sha256)throw Error('Timing file and audio do not match')
 const draw=await require('./sequence-v2.cjs')(w)
 fs.mkdirSync(path.join(root,'frames','v2'),{recursive:true})
 const encoder=spawn(process.argv[2]||'ffmpeg',[
  '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',String(fps),'-i','pipe:0',
  '-ss',start.toFixed(8),'-t',dur.toFixed(8),'-i',music,
  '-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-af','volume=-2.8dB,afade=t=in:d=0.014,afade=t=out:st='+(dur-.103).toFixed(6)+':d=0.103',
  '-c:v','libx264','-threads','8','-preset','fast','-crf','15','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:a','aac','-b:a','256k','-ar','44100','-movflags','+faststart','-metadata','title=LOVE | GPT | 32-beat motion study',
  '-metadata','artist=Music by Mili',output
 ],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 for(let i=0;i<count;i++){
   const b=i*m.bpm/(fps*60)
   const canvas=draw(b,m.env[Math.round((start+i/fps)*m.fps)])
   if(frames.has(i))fs.writeFileSync(path.join(root,'frames','v2',frames.get(i)+'.png'),canvas.toBuffer('image/png'))
   if(!encoder.stdin.write(Buffer.from(canvas.data())))await once(encoder.stdin,'drain')
   if(i%120===0)console.log(i,count)
 }
 encoder.stdin.end()
 const [result]=await done
 if(result!==0)throw Error('Encoder failed with exit code '+result)
 console.log({output,count,start,dur})
}
main().catch(e=>{console.error(e);process.exitCode=1})
