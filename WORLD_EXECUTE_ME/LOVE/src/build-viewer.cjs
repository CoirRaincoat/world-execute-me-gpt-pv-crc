// Reuse the two Node Canvas draw functions offline in an ordinary browser.
const fs=require('node:fs'), path=require('node:path')
const take=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const dragon=take('dragon.cjs').replace("const {Path2D}=require('@napi-rs/canvas')",'')
const project=take('parallax3.cjs').replace("const { createCanvas } = require('@napi-rs/canvas')",'').replace("const dragon = require('./dragon.cjs')",'')
const result=[
  '// Built from dragon.cjs + parallax3.cjs. Regenerate with node src/build-viewer.cjs.',
  '(()=>{',
  'const createCanvas=(w,h)=>{const el=document.createElement("canvas");el.width=w;el.height=h;return el}',
  'const dragon=(()=>{const module={};',dragon,';return module.exports})()',
  'const project=(()=>{const module={};',project,';return module.exports})()',
  take('controls.js'), '})()'
].join('\n')
fs.writeFileSync(path.resolve(__dirname,'../projection-v3.js'),result)
