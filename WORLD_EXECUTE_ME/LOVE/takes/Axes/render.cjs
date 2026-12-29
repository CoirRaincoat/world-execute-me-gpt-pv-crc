'use strict'
// node render.cjs <ffmpeg> A B C S  or node render.cjs <ffmpeg> grid
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const fs=require('node:fs')
process.chdir(__dirname)
fs.mkdirSync('cache',{recursive:true})
const [ff,...targets]=process.argv.slice(2)
const master='../Bloom/LOVE-Bloom.mp4'
const ranges={A:[696,924],B:[696,924],C:[696,924],S:[426,684]}
const file=k=>k==='S'?'Sin-rhythm.mp4':'Axis-'+k+'.mp4'
const base=['-nostdin','-y','-hide_banner','-loglevel','error','-filter_threads','2']
const fmt=['-c:v','libx264','-preset','veryfast','-threads','3','-g','30','-crf','14','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-pix_fmt','yuv420p','-video_track_timescale','15360','-c:a','copy','-movflags','+faststart','-map_metadata','-1']
const input=k=>['-ss',(ranges[k][0]/60).toFixed(8),'-t',((ranges[k][1]-ranges[k][0])/60).toFixed(8),'-i',master]
const opts={windowsHide:true,stdio:'inherit'}
async function render(k){
 const [lo,hi]=ranges[k]
 const draw=k==='S'?require('./rhythm.cjs')():require('./stage.cjs')(k)
 const enc=spawn(ff,[...base,'-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-r','60','-i','pipe:0',...input(k),'-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',...fmt,file(k)],{...opts,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 try{for(let i=lo;i<hi;i++)if(!enc.stdin.write(Buffer.from(draw(i).data())))await once(enc.stdin,'drain')}
 finally{enc.stdin.end()}
 if((await done)[0]!==0)throw Error(k+' encode failed')
 console.log(file(k),lo,hi)
}
function grid(isSin){
 const keys=isSin?['S']:['A','B','C'],n=keys.length+1
 const w=isSin?1152:960,h=w*9/16
 const label=createCanvas(isSin?w:w*2,h*2),g=label.getContext('2d')
 for(const [i,title] of ['BLOOM',...(isSin?['NEW']:keys)].entries()){
   const x=(isSin?0:i%2)*w+15,y=(isSin?i:i>>1)*h+17
   g.fillStyle='#141125DB';g.fillRect(x,y,title.length*15+22,33)
   g.fillStyle=i?'#FF955B':'#BAADFF';g.fillRect(x,y,3,33)
   g.font='bold 21px Consolas';g.fillStyle='#F7F2FF';g.fillText(title,x+12,y+24)
 }
 const name=isSin?'Sin-compare':'Axes-compare'
 fs.writeFileSync('cache/'+name+'.png',label.toBuffer('image/png'))
 const inputs=keys.flatMap(k=>['-i',file(k)])
 const rows=Array.from({length:n},(_,i)=>'['+i+':v]setpts=PTS-STARTPTS,scale='+w+':'+h+':flags=lanczos,setsar=1[v'+i+']').join(';')
 const filter=rows+';'+(isSin?'[v0][v1]vstack=2':'[v0][v1][v2][v3]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0')+':shortest=1[plates];[plates]['+n+':v]overlay=0:0:format=yuv420[all]'
 const cmd=[...base,...input(keys[0]),...inputs,'-i','cache/'+name+'.png','-filter_complex_threads','3','-filter_complex',filter,'-map','[all]','-map','1:a:0',...fmt,name+'.mp4']
 if(spawnSync(ff,cmd,opts).status!==0)throw Error('compare failed')
}
async function main(){
 if(targets[0]==='one')return render(targets[1])
 if(targets[0]==='grid')return grid(targets[1]==='S')
 await Promise.all(targets.map(async k=>{
    const proc=spawn(process.execPath,[__filename,ff,'one',k],opts)
    if((await once(proc,'close'))[0])throw Error('failed: '+k)
 }))
}
main().catch(err=>{console.error(err);process.exitCode=1})
