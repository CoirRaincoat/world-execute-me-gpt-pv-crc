'use strict'
// The following closed GOPs are the only changed frames.
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const {homedir} = require('node:os')
const [ff, mode, ...args] = process.argv.slice(2)
const cache = path.join(__dirname, 'cache')
const cuts = [[-113,-77],[-77,-41],[-41,-11],[-11,0]]
const end = 912
for (let start = 0; start < end; start += 36) cuts.push([start, Math.min(start + 36, end)])

async function render([start, stop]) {
  const frame = require('./sequence.cjs')
  const temp = path.join(cache, start + '.pending.mp4')
  const out = path.join(cache, start + '.mp4')
  // Match the AVC headers and time base of Palm11-extended for stream copy.
  const proc = spawn(ff, [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-s', '1920x1080',
    '-pix_fmt', 'rgba', '-r', '60', '-i', 'pipe:0',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-filter_threads', '2',
    '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '3', '-g', '30', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-crf', '14',
    '-video_track_timescale', '15360', '-movie_timescale', '44100', temp
  ], {windowsHide: true, stdio: ['pipe', 'ignore', 'inherit']})
  const closed = once(proc, 'close')
  try {
    for (let f = start; f < stop; f++) {
      const pic = frame(f)
      if (pic.width !== 1920 || pic.height !== 1080) throw Error('Wrong frame size at ' + f)
      if (!proc.stdin.write(Buffer.from(pic.data()))) await once(proc.stdin, 'drain')
    }
  } finally {
    proc.stdin.end()
  }
  if ((await closed)[0] !== 0) throw Error('Encoder failed at ' + start)
  fs.renameSync(temp, out)
  console.log('Clerestory', start, stop, 'exclusive')
}

async function batch() {
  const workers = Number(process.env.PV_WORKERS || 2)
  if (!Number.isInteger(workers) || workers < 1) throw Error('PV_WORKERS must be a positive integer')
  const starts = cuts.map(([s]) => String(s))
  if (args.some(s => !starts.includes(s))) throw Error('Expected local starts from ' + starts.join(', '))
  const runtime = path.join(homedir(), '.cache', 'codex-runtimes', 'codex-primary-runtime',
                            'dependencies', 'node', 'node_modules')
  if (fs.existsSync(runtime)) {
    process.env.NODE_PATH = [process.env.NODE_PATH, runtime].filter(Boolean).join(path.delimiter)
  }
  fs.mkdirSync(cache, {recursive: true})
  fs.writeFileSync(path.join(cache, 'cuts.json'), JSON.stringify(cuts))
  const queue = starts.filter(s => !args.length || args.includes(s))
  async function worker() {
    while (queue.length) {
      const start = queue.shift()
      const proc = spawn(process.execPath, [__filename, ff, 'shot', start],
                         {windowsHide: true, cwd: __dirname, stdio: 'inherit'})
      if ((await once(proc, 'close'))[0] !== 0) throw Error('Render failed at ' + start)
    }
  }
  await Promise.all(Array.from({length: Math.min(queue.length, workers)}, worker))
}

if (ff && mode === 'batch') batch()
else if (ff && mode === 'shot' && args.length === 1 && cuts.some(([s]) => String(s) === args[0])) {
  render(cuts.find(([s]) => String(s) === args[0]))
} else throw Error('Usage: node render.cjs <ffmpeg> batch [local-cut-start ...]')
