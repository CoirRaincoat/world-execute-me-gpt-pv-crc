'use strict'
const {project,frames,fps,cuts,fences,names}=require('./film.cjs')
const fs=require('node:fs'),path=require('node:path'),{once}=require('node:events')
const {spawn,spawnSync}=require('node:child_process')
const {createCanvas}=require('@napi-rs/canvas')
process.chdir(path.resolve(__dirname,'..'))
for(const p of ['build','review','output'])fs.mkdirSync(p,{recursive:true})
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const file=i=>'build/'+String(i).padStart(2,'0')+'-'+names[i]+'.mp4'
function run(a){
 const r=spawnSync(ffmpeg,['-hide_banner','-v','error','-y',...a],{stdio:'inherit',windowsHide:true})
 if(r.status!==0)throw r.error||Error('ffmpeg exit '+r.status)
}
async function part(i){
 const width=1920,height=1080
 if(!names[i])throw Error('Invalid part '+i)
 const render=project(width), start=Date.now()
 const ff=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-s',width+'x'+height,
 '-framerate',String(fps),'-i','pipe:0','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
 '-c:v','libx264','-crf','16','-preset','veryfast','-g','60','-threads','3','-pix_fmt','yuv420p',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000','-movie_timescale','30000',file(i)],
 {windowsHide:true,stdio:['pipe','ignore','inherit']})
 const done=once(ff,'close')
 for(let n=fences[i];n<fences[i+1];n++){
    const frame=render(n)
    if(!ff.stdin.write(frame.data()))await once(ff.stdin,'drain')
    if((n-fences[i])%200===0)console.log(names[i],n,'/',fences[i+1],Math.round((Date.now()-start)/1000)+'s')
 }
 ff.stdin.end()
 const [code]=await done
 if(code!==0)throw Error('encoding '+i)
 console.log('done',names[i],fences[i+1]-fences[i],'frames',((Date.now()-start)/1000).toFixed(2))
}
function board(times,name,cols=3,w=512){
 const h=w*9/16,render=project(w),sheet=createCanvas(w*cols,h*Math.ceil(times.length/cols)),g=sheet.getContext('2d')
 times.forEach((t,k)=>{
   let x=k%cols*w,y=Math.floor(k/cols)*h
   g.drawImage(render(Math.min(frames-1,Math.round(t*fps))),x,y)
   g.fillStyle='#051115ca';g.fillRect(x+3,y+3,50,18);g.fillStyle='#f2e2bc';g.font='12px Consolas';g.fillText(t.toFixed(1),x+11,y+16)
 })
 fs.writeFileSync('review/'+name+'.jpg',sheet.toBuffer('image/jpeg',92))
}
function join(){
 const lines=names.map((_,i)=>"file '"+path.basename(file(i))+"'\nduration "+((fences[i+1]-fences[i])/fps).toFixed(9))
 fs.writeFileSync('build/edit.ffconcat','ffconcat version 1.0\n'+lines.join('\n')+'\n')
 run(['-f','concat','-safe','0','-i','build/edit.ffconcat','-i','assets/song.mp3','-map','0:v:0','-map','1:a:0',
 '-map_metadata','-1','-map_chapters','-1','-c:v','copy','-video_track_timescale','30000','-movie_timescale','30000',
 '-af','volume=-2.4dB','-c:a','aac','-b:a','320k','-ar','44100','-movflags','+faststart','-metadata','title=world.execute(me); | 晚一圈的你',
 '-metadata','artist=Mili','output/World_Execute_Me.mp4'])
}
async function pool(ids,workers){
 const work=async()=>{while(ids.length){
    const i=ids.shift(),cp=spawn(process.execPath,[__filename,'part',String(i)],{stdio:'inherit',windowsHide:true})
    if((await once(cp,'close'))[0])throw Error('worker '+i)
 }}
 await Promise.all(Array.from({length:workers},work))
}
async function main(){
 const [op,...a]=process.argv.slice(2)
 if(op==='part')return part(Number(a[0]))
 if(op==='board')return board(a.slice(1).map(Number),a[0])
 if(op==='join')return join()
 if(op==='list')return console.log(names.map((s,i)=>[i,s,cuts[i].toFixed(3),fences[i],fences[i+1]]))
 const subset=a.length?a.map(Number):names.map((_,i)=>i)
 await pool(subset,Number(process.env.JOBS||3))
 if(op!=='parts')join()
}
main().catch(e=>{console.error(e);process.exitCode=1})
