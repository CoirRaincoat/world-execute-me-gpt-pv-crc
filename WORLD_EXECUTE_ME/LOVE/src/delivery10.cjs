// Run after render10.cjs join. Encode the complete mobile cut twice for
// predictable size, then inspect the MP4 header and decode both streams.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const base=path.join(__dirname,'..'),ff=process.argv[2]||'ffmpeg'
const input='LOVE-GPT-v10.mp4',output='LOVE-GPT-v10-mobile.mp4'
const temp=fs.mkdtempSync(path.join(base,'frames','v10','mobile-'))
function run(...args){
 const proc=spawnSync(ff,['-nostdin','-v','error',...args],{cwd:base,windowsHide:true,stdio:'inherit'})
 if(proc.status!==0)throw proc.error||Error('FFmpeg failed with code '+proc.status)
}
function encode(k){
 const mobile=path.join(temp,'review.mp4')
 const shared=['-i',input,'-map','0:v:0','-vf','fps=30,scale=960:540:flags=lanczos,setsar=1',
 '-c:v','libx264','-preset','slow','-threads','8','-profile:v','high','-level:v','3.1',
 '-pix_fmt','yuv420p','-g','90','-b:v',k+'k','-passlogfile',path.join(temp,'rate')]
 run(...shared,'-pass','1','-an','-f','null','-')
 run(...shared,'-pass','2','-map','0:a:0','-c:a','aac','-b:a','96k','-ac','2','-ar','44100',
 '-af','atrim=duration=44.30,volume=-2dB','-movflags','+faststart','-y',mobile)
 const file=fs.readFileSync(mobile)
 if(file.length>=4000000)return false
 const moov=file.indexOf('moov'),mdat=file.indexOf('mdat'),header=file.indexOf('mvhd')
 if(moov<4||moov>=mdat||header<moov||file[header+4]!==0)throw Error('Unexpected MP4 header')
 const duration=file.readUInt32BE(header+20)/file.readUInt32BE(header+16)
 if(duration!==44.30)throw Error('Unexpected duration '+duration)
 run('-xerror','-i',mobile,'-map','0:v:0','-map','0:a:0','-f','null','-')
 fs.copyFileSync(mobile,path.join(base,output))
 console.log(output,file.length,'bytes',duration,'seconds',k,'kbps target')
 return true
}
try{
 if(![602,580,551].some(encode))throw Error('Size exceeds 4000000 bytes')
 const storyboard=[75,290,524,810,1018,1136,1371,1514,1618,1888,1974,2058,2178,2373,2525,2640]
 const select=storyboard.map(i=>'eq(n\\,'+i+')').join('+')
 run('-i',input,'-vf','select='+select+',scale=416:234:flags=lanczos,tile=4x4','-frames:v','1','-q:v','2','-y','frames/v10/storyboard.jpg')
}finally{
 for(const name of ['review.mp4','rate-0.log','rate-0.log.mbtree']) {
   const item=path.join(temp,name)
   if(fs.existsSync(item))fs.unlinkSync(item)
 }
 fs.rmdirSync(temp)
}
