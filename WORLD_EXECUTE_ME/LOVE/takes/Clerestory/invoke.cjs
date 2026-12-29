'use strict'
// Decoded light becomes the argument, still below the clerestory.
const {createCanvas}=require('@napi-rs/canvas')
const {T,S,E,gate,rand,fade,grad,line,path,glow,star,dot,mix,clamp}=require('../Refract/paint.cjs')
const {font,size,advance,baseline}=require('./mask.cjs')
const {max,min,sin,cos,abs,exp,PI,sqrt,floor}=Math
const source='world.execute(me);'
const data=[...source].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0'))
const a=76,h=a/advance
const pulse=(x,c,r)=>exp(-(((x-c)/r)**2))
const idx=f=>-.87+18.67*E(849,899,f)
const X=i=>(i-14.5)*a
function camera(f){
 const run=E(666,761,f),follow=E(703,829,f)
 const pan=E(691,776,f)
 const bank=gate(670,719,719,798,f),yaw=.265*bank-.026*S(772,840,f)
 const roll=-.114*bank+.014*S(740,838,f)-.014*E(854,887,f)
 const tilt=.147*bank-.04*follow
 const cut=E(846,895,f)
 const dist=1200*(2.5*h+(.955-2.5*h)*run+.079*follow+.103*cut+.044*E(887,921,f))
 const center=6*a*pan
 const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
 function P(x,y,z=0){
   const u=(x+center)*ca-z*sa,w=(x+center)*sa+z*ca,v=y*ct-w*st
   const k=1200/max(70,dist+w*ct+y*st)
   return [800+k*(u*cr-v*sr),698-108*run+32*follow-25*cut+k*(u*sr+v*cr),k]
 }
 return P
}
function at(g,P,x,y,z){
 const p=P(x,y,z),r=P(x+1,y,z),d=P(x,y+1,z)
 g.transform(r[0]-p[0],r[1]-p[1],d[0]-p[0],d[1]-p[1],p[0],p[1])
}
function rose(f){
 const run=E(665,775,f),pan=E(683,792,f),turn=gate(666,726,726,819,f)
 const kick=E(868,911,f)
 const x=800+354*pan-20*kick,y=304-29*pan-14*turn-6*kick
 const r=278-96*run+40*kick,roll=-.092*turn+.068*kick
 const ca=cos(roll),sa=sin(roll)
 const P=(X,Y,Z=1280)=>{
    const D=1100*425/r+Z-1280,k=1100/max(65,D)
    return [x+(X*ca-Y*sa)*k,y+(X*sa+Y*ca)*k,k,D]
 }
 const lens=require('./drift.cjs').tilt(P,f)
 const [X,Y,k]=lens(0,0,1280)
 return {P:lens,x:X,y:Y,r:k*425,roll:roll+(lens.roll||0)}
}
function window(g,P,f,prism){
 const {x,y,r,roll}=rose(f)
 const burn=pulse(f,889,10),compress=E(670,768,f)
 glow(g,x,y,499,385,'#ff8548',.13*compress+.39*burn)
 fade(g,1-.26*compress+.22*S(868,911,f),()=>{
   prism.wheel(g,rose(f).P,f)
 })
 const anchor=P(-456,0)
 glow(g,anchor[0],anchor[1],1043,202,'#07041c',.67*compress)
}
// The header and the ASCII of every glyph are sampled only once. They
// travel down their own arch into the strokes, then turn into solid ink.
const glyphs=[...source].map((ch,i)=>{
 const tile=createCanvas(92,156),g=tile.getContext('2d')
 g.translate(46,78);g.scale(h,h);g.font=font;g.textAlign='center';g.textBaseline='alphabetic'
 g.fillStyle='#fff';g.fillText(ch,0,baseline)
 const rgba=g.getImageData(0,0,92,156).data,pts=[]
 for(let y=2;y<156;y+=6)for(let x=3;x<92;x+=5){
   if(rgba[(y*92+x)*4+3]<100)continue
   const bit=(pts.length+floor(x/5))%8
   pts.push([x-46,y-78,bit,rand(i*345+pts.length)])
 }
 return pts
})
const gold='#ffdb8e',lilac='#c8b6ff',ivory='#fff5d5',fire='#ff7855'
// The instruction is stored as a vertical byte for every character.
// The active bit positions illuminate in the same order as the cursor.
function bays(g,P,f){
 const run=gate(685,767,820,860,f),pos=idx(f)
 g.save()
 for(let i=0;i<18;i++){
    const wake=S(715-i*2,773-i*2,f)
    const pulseAt=pulse(i,pos,1.5)*S(840,853,f)
    const fire=S(i-1,i+.35,pos)
    const ink=i<5?lilac:i>=14&&i<=15?'#ff8e60':gold
    const x=X(i)
    const [u,v,k]=P(x,0)
    const rise=pulseAt*46+fire*30
    const size=17*k
    fade(g,wake,()=>{
      for(let s of [-1,1]){
        if(s<0&&i>10)continue
        const phase=.74+.26*cos(i*.64+.039*f)
        fade(g,(.43*phase+.5*pulseAt+.19*fire)*(s>0?.82:.66),()=>{
          const [a,b]=P(x,s*82),r=s>0?1:.94
          for(let j=0;j<8;j++){
             const bit=data[i][j],high=bit==='1'
             const [x0,y0,zoom]=P(x+r*(j+1)*1.43,s*(89+17*j+rise))
             if(x0<0||x0>1600)continue
             g.textAlign='center';g.textBaseline='middle'
             g.font='bold '+size+'px Consolas';g.fillStyle=high?ink:'#9389c2'
             g.fillText(bit,x0,y0)
             if(high&&pulseAt>.087)glow(g,x0,y0,30,18,ink,pulseAt)
          }
          line(g,[a-14,b],[a+14,b],ink,1.75*k)
          if(s===1&&fire>.01){
             const end=P(x+23,340)
             line(g,[a+19,b],end,grad(g,a,b,end[0],end[1],ink,ink+'00'),1.34)
          }
        })
      }
    })
 }
 g.restore()
}
function word(g,P,f,prism){
 const sweep=idx(f),latch=pulse(f,884,6),settle=E(673,699,f)
 for(let i=0;i<18;i++){
   const arg=i===14||i===15,br=i===13||i===16,hot=pulse(i,sweep,1.1)
   const first=i===17?695:673+(13-i)*3.15
   const inking=arg||br?E(697,711,f):E(first+23,first+58,f)
   const x=X(i),t=E(first,first+48,f),q=1-t
   const ink=arg?'#ff8257':br?'#ffce88':i===17||i===5?gold:i<5?lilac:ivory
   const power=hot*S(844,856,f)
   if(!arg&&!br&&f>=first&&f<first+64){
     const [sx]=P(x,0)
     if(sx>-340&&sx<1960)fade(g,(1-inking)*S(first,first+11,f),()=>{
        g.textAlign='center';g.textBaseline='middle'
        const ps=glyphs[i]
        const cards=[[],[],[],[]]
        for(const [dx,dy,b,u] of ps){
           const merge=1-E(first+u*10,first+34+u*14,f)
           const [a,v,k]=P(x+dx+(b-3.5)*merge*5,dy-(106+u*314)*merge*(dy<0?1:-1),merge*(35+u*168))
           cards[min(3,floor(k*1.63))].push([a,v,b])
        }
        for(let r=0;r<4;r++){
          g.fillStyle=ink;g.font='bold '+[6,8,13,17][r]+'px Consolas'
          for(let [sx,sy,b] of cards[r])g.fillText(data[i][b],sx,sy)
        }
     })
   }
   if(inking<=0)continue
   const y=arg||br?0:mix(-12,0,t)
   const [sx,sy,k]=P(x,y)
   if(sx<-150||sx>1750)continue
   if(arg||br)glow(g,sx,sy,(arg?135:80)*k/(.4/h),(arg?117:118)*k/(.4/h),arg?'#ff6634':'#ff853d',(arg?.48:.28)+power*.38)
   else glow(g,sx,sy,105*k,98*k,i<5?'#8568ff':'#ffad65',(.104+power*.43)*inking)
   fade(g,inking,()=>{
      at(g,P,x,y,0)
      g.scale(h,h)
      g.font=font;g.textBaseline='alphabetic';g.textAlign='center'
      g.strokeStyle='#130a2c';g.lineWidth=19
      fade(g,arg?S(704,719,f):br?S(709,723,f):1,()=>g.strokeText(source[i],0,baseline))
      g.fillStyle=ink
      g.fillText(source[i],0,baseline)
      const relight=arg?.43*latch:br?.59*power:.65*S(i-1,i+.4,sweep)
      fade(g,relight,()=>{g.fillStyle=ivory;g.fillText(source[i],0,baseline)})
   })
 }
}
function signal(g,P,f){
 const pos=idx(f),active=pulse(f,884,4.9)
 const height=57+12*active
 // The terminal stem once again takes the shape of the opening I.
 // The return stroke is also the cursor that runs the call.
 const flight=t=>P(mix(0,X(-.87),E(778,840,t)),86*gate(767,793,819,845,t),-7)
 if(f>765 && f<853){
   const [x,y,k]=flight(f)
   const ghost=t=>flight(t).slice(0,2)
   const stroke=grad(g,...ghost(f-13),x+.001,y,'#ff733900','#ff886e','#ffe090')
   const points=Array.from({length:17},(_,i)=>ghost(f-13+13*i/16))
   fade(g,gate(765,787,830,851,f),()=>{
     path(g,points,stroke,2.6)
     glow(g,x,y,117,38,'#ff6938',.43)
     star(g,x,y,(14+pulse(f,808,8)*6)*k,true)
   })
 }
 fade(g,E(832,849,f),()=>{
    const [x,y,k]=P(X(pos),0,-7)
    const [p,v]=P(X(idx(f-9)),0,-7)
    const ignite=E(849,860,f)
    if(ignite>.01)line(g,[p,v+height*k],[x,y+height*k],grad(g,p,v,x,y,'#ff591800','#ff803c','#fff3d0'),2.2)
    glow(g,x,y,58,183,'#ff6127',.46+.31*active)
    g.save();g.translate(x,y);g.scale(k,k)
    line(g,[0,-height],[0,height],fire,6)
    line(g,[0,-height],[0,height],ivory,2.4)
    for(let s of [-1,1])line(g,[-7,s*height],[7,s*height],gold,2)
    star(g,0,0,14+8*pulse(f,857,5)+12*active,true)
    g.restore()
 })
}
module.exports=function invoke(g,f){
 const P=camera(f),prism=require('./prism.cjs')
 fade(g,E(668,740,f)*(.71+.25*S(851,899,f)),()=>bays(g,P,f))
 window(g,P,f,prism)
 require('./projection.cjs')(g,f,P)
 word(g,P,f,prism)
 signal(g,P,f)
}



module.exports.rose=rose
