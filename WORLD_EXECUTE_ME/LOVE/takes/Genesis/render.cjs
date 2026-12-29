'use strict'
process.chdir(__dirname)
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const {homedir} = require('node:os')
const [ff, mode, ...args] = process.argv.slice(2)
// This renderer writes only the 886 frames following Inlay.
const edges = [0,17,37,59,78,97,150,204,250,303,360,416,465,519,581,640,681,712,749,779,828,886]
const cuts=edges.slice(1).map((n,i)=>[edges[i],n])
const cache = path.join(__dirname, 'cache')

async function single(i) {
  const frame = require('./stage.cjs')
  const [start,end] = cuts[i]
  const key = start < 97 && process.env.PV_EXIT==='AB' ? 'AB-'+start : String(start)
  const out = path.join(cache, key+'.mp4')
  const temp = path.join(cache, key+'.pending.mp4')
  const encode = spawn(ff, [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-s', '1920x1080',
    '-pix_fmt', 'rgba', '-r', '60', '-i', 'pipe:0',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-filter_threads', '2',
    '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '3', '-g', '30', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-crf', '14',
    '-video_track_timescale', '15360', '-movie_timescale', '44100', temp
  ], {windowsHide:true, stdio:['pipe','ignore','inherit']})
  const closed = once(encode, 'close')
  try {
    for(let f=start; f<end; f++) {
      if(!encode.stdin.write(Buffer.from(frame(f).data()))) await once(encode.stdin,'drain')
    }
  } finally {
    encode.stdin.end()
  }
  if((await closed)[0] !== 0) throw Error('Encoding failed for '+out)
  fs.renameSync(temp, out)
  console.log('Genesis rendered', start, end)
}

async function batch() {
  const valid = cuts.map(([start]) => String(start))
  if(args.some(s => !valid.includes(s))) throw Error('Expected cut starts in '+valid.join(', '))
  const concurrency = Number(process.env.PV_WORKERS || 2)
  if(!Number.isInteger(concurrency) || concurrency < 1) throw Error('PV_WORKERS must be a positive integer')
  // The project runtime is also available when a fresh PowerShell lacks NODE_PATH.
  const runtime = path.join(homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules')
  if(fs.existsSync(runtime)){
    process.env.NODE_PATH = [process.env.NODE_PATH,runtime].filter(Boolean).join(path.delimiter)
  }
  fs.mkdirSync(cache, {recursive:true})
  fs.writeFileSync(path.join(cache, 'cuts.json'), JSON.stringify(cuts))
  const queue = valid.map((start,i) => ({i,start,len:cuts[i][1]-cuts[i][0]}))
    .filter(x => !args.length || args.includes(x.start)).sort((a,b) => b.len-a.len)
  async function worker(){
    while(queue.length){
      const {i,start} = queue.shift()
      const p = spawn(process.execPath,[__filename,ff,'shot',String(i)],{windowsHide:true,stdio:'inherit'})
      if((await once(p,'close'))[0] !== 0) throw Error('Render failed at '+start)
    }
  }
  await Promise.all(Array.from({length:Math.min(queue.length,concurrency)},worker))
}

if(!ff || !['shot','batch'].includes(mode)) throw Error('Usage: node render.cjs <ffmpeg> batch [cut-start ...]')
if(mode === 'batch') batch()
else if(args.length === 1 && cuts.some((_,i)=>String(i)===args[0])) single(Number(args[0]))
else throw Error('Invalid segment index')
