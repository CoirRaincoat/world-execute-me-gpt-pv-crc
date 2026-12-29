'use strict'
const clamp=x=>Math.max(0,Math.min(1,x))
const S=(a,b,f)=>{const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const cache=new Map()
function width(g,s,font,spacing=0){
  const key=font+'|'+s
  if(!cache.has(key)){g.font=font;cache.set(key,g.measureText(s).width)}
  return cache.get(key)+(s.length-1)*spacing
}
function soften(g,x,y,w,h,light,clear){
  g.save();g.translate(x,y);g.scale(w,h)
  const q=g.createRadialGradient(0,0,0,0,0,1)
  const c=light?'252,249,240':'11,8,31'
  for(const [u,k] of [[0,1],[.45,.85],[.72,.36],[1,0]])q.addColorStop(u,'rgba('+c+','+(k*clear)+')')
  g.fillStyle=q;g.fillRect(-1,-1,2,2)
  g.restore()
}
function text(g,word,x,y,font,ink,light,spacing=0){
  g.font=font;g.textBaseline='alphabetic';g.textAlign='left'
  g.lineJoin='round'
  const put=(s,u)=>{
    g.strokeStyle=light?'rgba(253,249,240,.68)':'rgba(14,8,34,.56)'
    g.lineWidth=light?3:3.35
    g.strokeText(s,u,y)
    if(font.includes('YaHei')){g.strokeStyle=ink;g.lineWidth=.64;g.strokeText(s,u,y)}
    g.fillStyle=ink;g.fillText(s,u,y)
  }
  if(Math.abs(spacing)<.15)put(word,x)
  else for(const l of word){put(l,x);x+=width(g,l,font)+spacing}
}
function layout(g,words,hit,size,split,track){
  let row={w:0,items:[]},rows=[row]
  for(const [i,w] of words.entries()){
    if(i===split&&i>0){row={w:0,items:[]};rows.push(row)}
    const hot=hit.includes(i)
    const font=hot?'italic '+Math.round(size*1.04)+'px Georgia':'bold '+Math.round(size)+'px Calibri'
    const len=width(g,w,font,track)
    const dx=i===0||i===split?0:size*.248+track
    row.items.push({word:w,x:row.w+dx,len,font,hot,i})
    row.w+=dx+len
  }
  return rows
}
function type(g,f,c,o={}){
  const {x,y,align='left',maxW=800,light=false,rotation=0,bend=0,track=0,alpha=1,
    side='below',split=0,stagger=2,adorn=true}=o
  const en=c.en.trim().split(/ +/),hit=c.hit||[]
  let size=o.size||62,zhSize=(o.zhSize||35)+4
  g.save()
  let rows=layout(g,en,hit,size,split,track)
  const span=Math.max(...rows.map(r=>r.w))
  if(span>maxW){
    size*=Math.max(.3,(maxW-6)/span)
    rows=layout(g,en,hit,size,split,track)
  }
  const aj={left:0,center:.5,right:1}[align],zhSpace=o.zhTrack??2.8
  let zhFont=Math.round(zhSize)+'px "Microsoft YaHei"'
  const zhLen=width(g,c.zh,zhFont,zhSpace)
  if(zhLen>maxW-5){zhSize*=Math.max(.4,(maxW-10)/zhLen);zhFont=Math.floor(zhSize)+'px "Microsoft YaHei"'}
  const zw=width(g,c.zh,zhFont,zhSpace)
  const W=Math.max(zw,...rows.map(r=>r.w))
  const lh=size*1.105,H=lh*(rows.length-1)+size+zhSize+17+Math.abs(bend)
  const ret={width:W,height:H}
  const d=f-c.start,left=c.end-f
  const depart=S(0,8,left)
  if(d<0||!depart||alpha<.001){g.restore();return ret}
  g.translate(x,y);g.rotate(rotation)
  g.globalAlpha*=clamp(alpha)*depart
  const main=light?'#23193F':'#FEFCF7',strong=light?'#B7392A':'#FFB189'
  const tone=light?'#46336F':'#EEE6FF',cool=light?'#553AA4':'#BFAAFF'
  const zy=(side==='above'?-1:1)*(size*.59+zhSize*.60+8+Math.abs(bend)*.75)+(side==='above'?0:(rows.length-1)*lh)
  const rise=S(0,10,d)
  g.save();g.globalAlpha*=rise
  soften(g,(.5-aj)*W,((rows.length-1)*lh+zy)*.5,W*.69+86,H*.88+52,light,o.fog??(light?.44:.49))
  g.restore()
  const cue=c.at??c.start+20
  for(const [j,row] of rows.entries()){
    for(const a of row.items){
      const local=d-(o.delays?.[a.i]??Math.min(13,a.i*stagger))
      const print=S(0,8,local)
      if(!print)continue
      const u=2*(a.x+a.len/2)/Math.max(row.w,1)-1
      const px=-aj*row.w+a.x+a.len/2
      const py=lh*j+bend*u*u+(1-print)*size*.25-6*(1-depart)
      const peak=Array.isArray(cue)?cue[hit.indexOf(a.i)]??cue[0]:cue
      const run=S(peak-7,peak+4,f),pulse=run*(1-S(peak+4,peak+22,f))
      g.save();g.translate(px,py);g.rotate(Math.atan(4*bend*u/row.w))
      g.globalAlpha*=print
      const pre=light?[97,66,166]:[218,206,255],post=light?[183,57,42]:[255,177,137]
      const tint='rgb('+pre.map((d,j)=>Math.round(mix(d,post[j],run))).join(',')+')'
      const ink=a.hot?(o.accent||tint):main
      const mag=a.hot?1+.052*pulse:1
      g.scale(mag,mag)
      const xx=-a.len/2
      text(g,a.word,xx,size*.30,a.font,ink,light,track)
      if(a.hot&&adorn&&run>.001){
        const len=run*a.len
        const h=size*.54
        g.globalAlpha*=.36+.45*pulse
        g.fillStyle=ink;g.fillRect(xx,h,len,1.7)
        if(pulse>.01){
          g.globalAlpha*=pulse
          g.translate(xx+len,h+1);g.rotate(Math.PI/4);g.fillRect(-3,-3,6,6)
        }
      }
      g.restore()
    }
  }
  const zshow=S(1,10,d)
  if(zhSize>0&&c.zh&&zshow){
    g.save();g.globalAlpha*=zshow
    const zx=-aj*zw
    g.translate(zx,zy+(1-zshow)*4+(o.zhOffset||0))
    text(g,c.zh,0,zhSize*.335,zhFont,tone,light,zhSpace)
    if(adorn&&W-zw>85){
      const ln=Math.min(74,(W-zw-36)*(align==='center'?.5:1))*rise
      for(const sign of (align==='center'?[-1,1]:[align==='left'?1:-1])){
        g.save();g.translate(sign===1?zw+17:-17,0);g.scale(sign,1)
        g.fillStyle=cool;g.globalAlpha*=.87;g.fillRect(0,-.8,ln,1.6)
        g.fillStyle=strong;g.fillRect(ln+6,-2,4,4)
        g.restore()
      }
    }
    g.restore()
  }
  g.restore()
  return ret
}
module.exports=type
module.exports.S=S
module.exports.soften=soften
