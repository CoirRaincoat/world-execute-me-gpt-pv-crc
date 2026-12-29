'use strict'
// A single optical plane. Both versions follow the same arc around it.
// The hybrid version adds three measured indentation levels on the film.
const {createCanvas}=require('@napi-rs/canvas')
const hall=require('./gallery.cjs')
const {glyph}=require('../Rush/glyph.cjs')
const {clock,PI,S,E,mix,clamp,gate,fade,line,path,glow,star,dot,grad}=require('../Refract/paint.cjs')
const {cos,sin,max,min,abs,floor,pow}=Math
const plate=createCanvas(1920,1080),p=plate.getContext('2d')
const sw=124,sh=44,mini=createCanvas(sw,sh),small=mini.getContext('2d')
const letters=createCanvas(1920,1080),ink=letters.getContext('2d')
const alphabet=' .:-+=oO@#%#'
const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const cubic=(a,b,c,d,t)=>a.map((v,i)=>v*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+d[i]*t**3)
const tint='#5738a0',paper='#fff6e6',fire='#ff6130'
let sample=-1
function corridor(f){
 // Every new surface sample sees a different ring of mirrors, even when
 // the aperture is only an ASCII afterimage. No frame held at the handoff.
 const t=886+f
 if(sample===t)return
 sample=t
 p.setTransform(1.2,0,0,1.2,0,0)
 p.save();hall(p,t);p.restore()
 small.imageSmoothingQuality='high'
 small.drawImage(plate,0,0,sw,sh)
 const a=mini.data()
 ink.clearRect(0,0,1920,1080)
 for(let i=0;i<sw;i++)for(let j=0;j<sh;j++){
    const k=(j*sw+i)*4,r=a[k],b=a[k+2],m=(r*2+a[k+1]*3+b)/6
    const c=r>b? '#ff9a56':m>167?'#fff4e5':m>108?'#dac7ff':m>60?'#a183ff':'#654acc'
    const ch=alphabet[min(11,max(0,floor((m-18)/18)))]
    glyph(ink,ch,(i+.5)*1920/sw,(j+.5)*1080/sh,28,c,1,0,1.05)
 }
}
function brace(u){
 const t=u>.5?2-2*u:2*u
 const [x,y]=t<.48?cubic([.48,-1],[.77,-1],[.715,-.84],[.74,-.42],t/.48):
    cubic([.74,-.42],[.75,-.12],[.835,-.045],[1,0],(t-.48)/.52)
 return [x,u>.5?-y:y]
}

const projected=createCanvas(1920,1080),q=projected.getContext('2d')
const at=(f)=>{
 // The retreat stays in motion as the camera swings behind the projection.
 const yaw=.72*S(0,45,f)+.846*E(34,56,f)
 const c=cos(yaw),s=sin(yaw),d=.335*s
 const x=800-248*S(0,50,f)-385*S(38,66,f)
 const y=450-5*S(2,15,f)+29*S(20,44,f)
 const r=800/(1+.0099*f*S(0,5,f))
 const point=(u,v,b=0)=>{
   const z=1/(1-d*u+.25*b*c)
   return [x+r*(u*c+b*s)*z,y+r*(.5625*v-.092*s*u)*z]
 }
 return {point,x,y,r,c,s,d}
}
// The nested lines share their physical cusp with the moving charge.
function code(g,f){
 const time=S(9,22,f)*(1-S(42,51,f))
 fade(g,time,()=>{
   for(let j=0;j<3;j++){
     const phase=S(23+5*j,29+5*j,f)
     const lit=S(23+5*j,29+5*j,f)
     const r=246+j*96,X=1106+154*j
     const edge=u=>{
        const [x,y]=brace(u)
        return [X+170*x,450+r*y]
     }
     const spine=series(80,edge)
     path(g,spine,'#190f38',20)
     path(g,spine,'#9f88ee',11)
     path(g,spine,'#fcf1ed',3.5)
     fade(g,lit,()=>{
        path(g,spine,'#ff814c',11)
        glow(g,...edge(.5),111,71,fire,.63-.48*S(30+5*j,34+5*j,f))
     })
     const title=['        simulate(me, you);','    while (gap > 0) {','{'][j]
     const end=X+79
     const lineY=450-r
     const begin=117+(2-j)*85
     line(g,[begin,lineY],[end,lineY],'#917addc2',1.2)
     line(g,[begin,lineY],[begin,450+r],'#a386fda1',2)
     line(g,[begin,450+r],[end,450+r],'#a386fdb0',1.6)
     const left=begin+22
     const str=title.trim()
     for(let k=0;k<str.length;k+=3)
        glow(g,left+26*k,lineY,108,49,'#100a2a',.62)
     for(let k=0;k<str.length;k++){
        glyph(g,str[k],left+26*k,lineY,44,'#190e34',1)
        glyph(g,str[k],left+26*k,lineY-2,41,j===0?'#ffaf77':paper,1)
     }
     const message='}   '
     glyph(g,message[0],begin+19,450+r,48,paper,.94)
     const h=450+r
     if(phase>0&&phase<1)line(g,[begin,h],[mix(begin,end,phase),h],fire,5)
   }
 })
}
function projection(g,f,hybrid){
 if(f>55)return
 const {point,x,y,r,c,s,d}=at(f)
 if(f<53)corridor(f)
 const expose=S(4,22,f),release=S(39,53,f)
 q.setTransform(1.2,0,0,1.2,0,0)
 q.fillStyle=grad(q,30,30,1580,870,'#211643','#30225b','#21163e')
 q.fillRect(0,0,1600,900)
 fade(q,1-.885*expose,()=>q.drawImage(plate,0,0,1600,900))
 fade(q,expose,()=>q.drawImage(letters,0,0,1600,900))
 if(hybrid)code(q,f)
 const left=point(-1,0)[0],right=point(1,0)[0]
 // The foreground projector is visible obliquely, before its mask thins
 // into a single slit. Light reaches the same plane as the projected grid.
 const focus=point(.21,.31,1.33)
 fade(g,gate(10,31,42,55,f),()=>{
    const top=point(1,-1),bottom=point(1,1)
    const ray=grad(g,...focus,...point(1,0),'#9272df20','#9261dd32','#5937a283')
    path(g,[top,focus,bottom],ray)
    for(let i=0;i<=44;i++){
      const end=point(1,i/22-1)
      line(g,end,focus,i%4?'#613e8e2c':'#7452a364',i%4?.9:1.65)
    }
    glow(g,...focus,44,39,'#6242d6',.78)
    star(g,...focus,13,false)
 })
 const X0=max(0,Math.round(left*1.2)),X1=min(1920,Math.round(right*1.2))
 const phase=gate(6,21,41,52,f)
 // Inverse-project one column at a time. Shared integer pixel boundaries
 // leave the vertical scanlines continuous at every angle.
 g.save();g.setTransform(1,0,0,1,0,0)
 for(let xi=X0;xi<X1;xi+=2){
    const w=min(2,X1-xi)
    const xx=(xi+.5*w)/1.2-x
    const u=xx/(r*c+d*xx)
    const z=1/(1-d*u)
    const h=1.35*r*z
    const y0=(y-.092*r*z*s*u)*1.2-h*.5
    const sx=960*(1+u)
    const dx=w*800/(r*c*z*z)
    const t=release*1.39-(1-u)*.195
    g.globalAlpha=1-S(.03,.97,t)
    if(!g.globalAlpha)continue
    g.drawImage(projected,max(0,sx-.5*dx),0,min(dx,1920-sx+.5*dx),1080,xi,y0,w,h)
 }
 g.restore()
 fade(g,phase,()=>{
    const top=point(1,-1),bottom=point(1,1)
    line(g,top,bottom,'#461b81',8)
    line(g,top,bottom,'#dbcaff',3)
    for(let i=0;i<=44;i++){
       const p=point(1,i/22-1)
       line(g,p,[p[0]+(i%4?7:17),p[1]],i%4?'#8965c5':'#432861',i%4?1.3:2.5)
    }
 })
}
function tip(t){
 const launch=at(20).point(.714,-.092)
 const breach=at(38).point(1,0)
 if(t<=20)return at(t).point(.714,-.092)
 if(t<=29){
   const end=at(29).point(.595,0)
   return cubic(launch,[launch[0]-98,launch[1]-73],[end[0]-155,end[1]-90],end,(t-20)/9)
 }
 if(t<=38)return at(t).point(.595+.405*(t-29)/9,.043*sin(PI*(t-29)/9))
 if(t<=48)return cubic(breach,[breach[0]+91,breach[1]-19],[1440,218],[1285,182],(t-38)/10)
 const b=clamp((t-48)/17)
 return cubic([1285,182],[1022,121],[783,212],[783,435],b*(1+b*(1-b)))
}
function spark(g,f){
 if(f<13||f>=80)return
 const pos=tip(f)
 const tail=max(20,f-15+9*S(46,70,f))
 const trace=series(77,u=>tip(mix(tail,f,u)))
 const lit=gate(33,38,39,46,f)
 fade(g,lit,()=>{
   const view=at(f)
   const a=view.point(1,-1),b=view.point(1,1)
   line(g,a,b,'#ff6837',9)
   line(g,a,b,'#fff4ad',3)
   glow(g,...view.point(1,0),150,210,fire,.6)
 })
 fade(g,gate(13,20,65,78,f),()=>{
   const launch=gate(13,18,23,29,f)
   glow(g,...pos,94,89,'#350d2e',.76*launch)
   if(f>20)for(const [width,col] of [[29,'#ff672f39'],[14,'#ec4823'],[8,'#ffb86b'],[3,'#fffcde']]){
      for(let j=0;j<7;j++)path(g,trace.slice(j*11,12+j*11),col,width*(.11+.89*S(0,6,j)))
   }
   const k=21+6*launch+13*lit+17*S(53,65,f)
   glow(g,...pos,k*4,k*4,'#ff4a21',.74)
   glow(g,...pos,k*6,.17*k,'#ffd7a2',1)
   star(g,...pos,k,true)
 })
}
module.exports=function(g,f,e,hybrid=false){
 if(f===0)return hall(g,886)
 if(f>85)return
 g.save();g.lineCap=g.lineJoin='round'
 clock(2658+f)
 projection(g,f,hybrid)
 spark(g,f)
 g.restore()
}
