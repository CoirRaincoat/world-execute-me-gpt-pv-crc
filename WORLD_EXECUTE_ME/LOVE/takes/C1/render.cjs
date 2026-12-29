'use strict'
// node takes/C1/render.cjs <ffmpeg>
const {createCanvas}=require('@napi-rs/canvas')
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const path=require('path'),fs=require('fs'),assert=require('node:assert')
const draw=require('./stage.cjs'),base=require('../../src/loop10.cjs')
const grade=require('../../src/optics9.cjs'),old=require('../../src/nebula10.cjs')
const ff=process.argv[2]||'ffmpeg',width=1920,height=1080,count=337,sec=(count/60).toFixed(7)
const input='../../LOVE-GPT-v10-chorus.mp4'
const params=['-hide_banner','-loglevel','error','-nostdin','-y']
const matrix='scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'
const fmt=['-c:v','libx264','-g','30','-preset','fast','-threads','6','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p']
function run(...args){
 const ret=spawnSync(ff,[...params,...args],{cwd:__dirname,windowsHide:true,stdio:'inherit'})
 if(ret.status!==0)throw ret.error||Error('Encoding failed')
}
function frame(c,f,fn){
 const g=c.getContext('2d')
 g.save();g.setTransform(1.2,0,0,1.2,0,0);g.lineJoin='round';g.lineCap='butt'
 old.clock(1772+f);fn(g,f);g.restore();grade(g,c)
 return Buffer.from(c.data())
}
const canvas=createCanvas(width,height)
async function main(){
 for(const f of [0,1,335,336]){
   const a=frame(canvas,f,base),b=frame(canvas,f,draw)
   if(!a.equals(b)){
     let sum=0,peak=0
     for(let k=0;k<a.length;k++){let e=Math.abs(a[k]-b[k]);sum+=e;peak=Math.max(peak,e)}
     console.log('cut difference',f,sum/a.length,peak);assert(sum/a.length<.1)
   }else console.log('cut matched',f)
 }
 const pulse=require('../../src/pulse.json')
 const offset=(pulse.start-32*60/pulse.bpm+1772/60).toFixed(8)
 const music=['-ss',offset,'-i','../../../film/assets/song.mp3']
 const mastering=['-af','atrim=end='+sec+',asetpts=PTS-STARTPTS,volume=-5dB,afade=t=in:d=0.014,afade=t=out:st=5.535:d=0.081','-ar','44100','-c:a','aac','-b:a','256k','-movflags','+faststart']
 if(process.argv[3]==='mix'){
    run('-i','C1.mp4',...music,'-map','0:v:0','-map','1:a:0','-c:v','copy',...mastering,'remix.mp4')
    fs.renameSync(path.join(__dirname,'remix.mp4'),path.join(__dirname,'C1.mp4'))
 }else{
 const proc=spawn(ff,[...params,'-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0',...music,
 '-map','0:v','-map','1:a','-vf',matrix,...fmt,'-crf','14',...mastering,'C1.mp4'],{cwd:__dirname,windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close')
 for(let f=0;f<count;f++){
   if(!proc.stdin.write(frame(canvas,f,draw)))await once(proc.stdin,'drain')
   if(f%100===0)console.log(f)
 }
 proc.stdin.end()
 if((await done)[0]!==0)throw Error('Render failed')
 }
 const label=createCanvas(960,1080),ctx=label.getContext('2d')
 for(const [i,name] of ['V10','C1'].entries()){
    ctx.fillStyle='#151327DA';ctx.fillRect(16,16+540*i,68,32)
    ctx.fillStyle=i?'#FF764D':'#C1B4FF';ctx.fillRect(16,16+540*i,4,32)
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 20px Consolas';ctx.fillText(name,52,39+540*i)
 }
 fs.writeFileSync(path.join(__dirname,'labels.png'),label.toBuffer('image/png'))
 const filter='[0:v]trim=end_frame=337,scale=960:540:flags=lanczos[a];[1:v]scale=960:540:flags=lanczos[b];[a][b]vstack=inputs=2:shortest=1[stack];[stack][2:v]overlay=0:0:format=yuv420[view]'
 run('-i',input,'-i','C1.mp4','-i','labels.png','-filter_complex',filter,'-map','[view]','-map','1:a','-c:a','copy',...fmt,'-crf','24','-movflags','+faststart','compare.mp4')
 run('-i','C1.mp4','-vf','scale=960:540:flags=lanczos',...fmt,'-crf','20','-c:a','copy','-movflags','+faststart','phone.mp4')
}
main().catch(e=>{console.error(e);process.exitCode=1})
