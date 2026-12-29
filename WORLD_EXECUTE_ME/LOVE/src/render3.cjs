// Run from LOVE with node src/render3.cjs [path to ffmpeg].
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'..')
const music=path.resolve(root,'../film/assets/song.mp3')
const m=require('./pulse.json')
const w=1920,h=1080, {fps,start,frames:count}=m
const dur=count/fps
const output=path.join(root,'LOVE-GPT-v3.mp4')
const frames=new Map([[14,'opening'],[64,'triptych'],[104,'profile'],[185,'iris'],[219,'pin'],[274,'braid'],[348,'heart'],[391,'invert'],[449,'v'],[522,'wings'],[566,'detail'],[598,'reverse'],[676,'reveal'],[706,'projection'],[751,'slices'],[788,'turn'],[806,'letters'],[874,'end']])
async function main(){
 if(createHash('sha256').update(fs.readFileSync(music)).digest('hex')!==m.sha256)throw Error('Timing file and audio do not match')
 const draw=await require('./sequence-v3.cjs')(w)
 fs.mkdirSync(path.join(root,'frames','v3'),{recursive:true})
 const encoder=spawn(process.argv[2]||'ffmpeg',[
  '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',String(fps),'-i','pipe:0',
  '-ss',start.toFixed(8),'-t',dur.toFixed(8),'-i',music,
  '-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-af','volume=-2.8dB,afade=t=in:d=0.014,afade=t=out:st='+(dur-.103).toFixed(6)+':d=0.103',
  '-c:v','libx264','-threads','8','-preset','fast','-crf','15','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:a','aac','-b:a','256k','-ar','44100','-movflags','+faststart','-metadata','title=LOVE | GPT | 32-beat motion study 03',
  '-metadata','artist=Music by Mili',output
 ],{windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(encoder,'close')
 for(let i=0;i<count;i++){
   const canvas=draw(i)
   if(frames.has(i))fs.writeFileSync(path.join(root,'frames','v3',frames.get(i)+'.png'),canvas.toBuffer('image/png'))
   if(!encoder.stdin.write(Buffer.from(canvas.data())))await once(encoder.stdin,'drain')
   if(i%120===0)console.log(i,count)
 }
 encoder.stdin.end()
 const [result]=await done
 if(result!==0)throw Error('Encoder failed with exit code '+result)
 console.log({output,count,start,dur})
}
main().catch(e=>{console.error(e);process.exitCode=1})
