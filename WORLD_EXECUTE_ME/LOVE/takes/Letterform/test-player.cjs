'use strict'
process.chdir(__dirname)
// Offline check for both source changes, chapters, speed and single-frame seeks.
const h=require('node:fs').readFileSync('../../index-letterform.html','utf8')
const code=h.split('<script>')[1].split('</script>')[0]
function elem(d={}){
 return {paused:true,currentTime:60.32,readyState:4,dataset:d,events:{},attr:{},getAttribute(k){return this.attr[k]},setAttribute(k,v){this.attr[k]=v},removeAttribute(k){delete this.attr[k]},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()},addEventListener(k,v){this.events[k]=v},textContent:'test',getBoundingClientRect(){return {top:0}}}
}
const elm=elem(),speed=elem(),direct=elem(),chapters=[...h.matchAll(/button data-frame="(\d+)"/g)].map(m=>elem({frame:m[1]})),btns=[elem({cut:'full'}),elem({cut:'prev'})]
const doc={...elem(),getElementById:id=>({pv:elm,rate:speed,direct})[id],querySelectorAll:k=>k.includes('frame')?chapters:btns}
new Function('document','innerWidth',code)(doc,1440)
function key(code){doc.events.keydown({code,preventDefault(){}})}
if (chapters.length!==16)throw Error('chapter count')
let num=0
function verify(f){num++;const n=Math.floor(elm.currentTime*60+.001);if(n!==f)throw Error('expected '+f+' got '+n)}
for(const item of chapters){
 const f=+item.dataset.frame
 item.events.click();verify(f)
 for(const name of ['Ligature','Letterform']){
  key('KeyV');elm.currentSrc=elm.src;elm.events.loadedmetadata();verify(f)
  if(!elm.src.includes(name)||elm.src!==direct.href||elm.paused)throw Error('mismatch')
  key('Period');verify(f+1);key('Comma');verify(f)
  if(!elm.paused)throw Error('step')
  elm.play()
 }
}
speed.events.click(); if(elm.playbackRate!==.5)throw Error('speed')
speed.events.click(); if(elm.playbackRate!==1)throw Error('speed')
console.log(chapters.length+' chapters / '+num+' frame checks / A-B and rate OK')
