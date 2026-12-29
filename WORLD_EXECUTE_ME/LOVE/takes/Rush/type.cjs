'use strict'
// Typesetting shared by the three reels. All positions are in design pixels.
const {GlobalFonts,createCanvas}=require('@napi-rs/canvas')
const family=GlobalFonts.families.some(f=>f.family==='Cascadia Mono')?'Cascadia Mono':'Consolas'
const metrics=createCanvas(32,32).getContext('2d')
metrics.font='600 100px "'+family+'"'
const advance=metrics.measureText('0123456789').width/1000
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(x,y,t)=>x+(y-x)*t
const S=(l,h,x)=>{const t=clamp((x-l)/(h-l));return t*t*(3-2*t)}
const E=(l,h,x)=>{const t=clamp((x-l)/(h-l));return t*t*t*(10+t*(6*t-15))}
const width=(s,size=38)=>String(s).length*size*advance
const dark={main:'#FFF8E8',bracket:'#D5CBFF',fn:'#F9F6FF',hot:'#FF885D',ice:'#BEBCFF',id:'#ECE6FF',weak:'#B3A9E0',number:'#FFB597',key:'#BFA6FF'}
const light={main:'#191530',bracket:'#63519A',fn:'#2F1D5C',hot:'#CB3A1D',ice:'#5736BE',id:'#362B58',weak:'#7A6B9E',number:'#BB431F',key:'#7345C9'}
const lex=/\/\/.*|"[^"]*"|'[^']*'|[A-Za-z_$][\w$]*|0x[\da-fA-F]+|\d+(?:\.\d+)?|\s+|./g
const keywords=new Set('let int for if in of return while const double float do new await void else break true false null function yield'.split(' '))
function syntax(s,next,p){
 if(keywords.has(s))return p.key
 if(/^(me|heart|love|pulse|gap|false|ERROR|[+*/%&|!=><^~-])$/.test(s))return p.hot
 if(/^(you|world|truth|memory|target|signal)$/.test(s))return p.ice
 if(/^\/\//.test(s))return p.weak
 if(/^['"\d]/.test(s))return p.number
 if(/^[()[\].,{};:]/.test(s))return p.bracket
 return next==='('?p.fn:p.main
}
function type(g,value,x,y,o={},plain=false){
 const {size=38,light:day=false,alpha=1,angle=0,align='left',cursor=false,reveal=1,line=0,color=null}=o
 const str=String(value),step=advance*size,w=str.length*step
 if(!(alpha>.0005&&size>.05))return w
 const p=day?light:dark
 const start=align==='center'?-w*.5:align==='right'?-w:0
 const pos=clamp(reveal)*str.length,n=Math.floor(pos+.00001)
 g.save();g.translate(x,y);if(angle)g.rotate(angle);g.translate(start,0)
 g.globalAlpha*=clamp(alpha)
 g.textAlign='left';g.textBaseline='alphabetic'
 if(!plain&&line){
   g.fillStyle=p.weak;g.font='500 '+size*.57+'px "'+family+'"'
   g.fillText(String(line).padStart(2,'0'),-1.73*size,-.105*size)
   g.fillStyle=p.hot;g.fillRect(-.62*size,-size*.745,Math.max(1.5,size*.063),size*.83)
 }
 g.font=(o.weight||(plain?500:600))+' '+size+'px "'+family+'"'
 if(!plain&&size>=25&&o.shadow!==false){
   g.shadowColor=day?'#FFF9EFCA':'#0F092CC9'
   g.shadowBlur=.16*size
   g.shadowOffsetY=1
 }
 if(n>0){
  if(plain||color){
    g.fillStyle=color||p.main;g.fillText(str.slice(0,n),0,0)
  }else{
    for(const m of str.matchAll(lex)){
       if(m.index>=n)break
       const token=m[0]
       if(token.trim()==='')continue
       g.fillStyle=syntax(token,str[m.index+token.length],p)
       g.fillText(token.slice(0,n-m.index),m.index*step,0)
    }
  }
 }
 if(cursor){
    if(typeof cursor==='number')g.globalAlpha*=clamp(cursor)
    g.fillStyle=day?'#E94626':'#FF7446'
    g.shadowColor=g.fillStyle;g.shadowBlur=.13*size
    g.fillRect((n+.14)*step,-.768*size,Math.max(2,.082*size),size*.85)
 }
 g.restore()
 return w
}
module.exports={clamp,mix,S,E,width,code:type,text:(g,s,x,y,o)=>type(g,s,x,y,o,true),family}
