'use strict'
// The argument stays in the oculus. Each byte of the outer call lives
// on a pair of lancets, and is read from that same slot during execution.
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
 const dist=1200*(h+(.955-h)*run+.079*follow+.103*cut+.044*E(887,921,f))
 const center=6*a*pan
 const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll)
 function P(x,y,z=0){
   const u=(x+center)*ca-z*sa,w=(x+center)*sa+z*ca,v=y*ct-w*st
   const k=1200/max(70,dist+w*ct+y*st)
   return [800+k*(u*cr-v*sr),430+k*(u*sr+v*cr),k]
 }
 return P
}
function at(g,P,x,y,z){
 const p=P(x,y,z),r=P(x+1,y,z),d=P(x,y+1,z)
 g.transform(r[0]-p[0],r[1]-p[1],d[0]-p[0],d[1]-p[1],p[0],p[1])
}
function wordLayer(g,P,f,fn){
 g.save();at(g,P,0,0,0);g.scale(h,h);g.translate(-800,-430);fn(g,f);g.restore()
}
function window(g,P,f,prism){
 const [x,y,k]=P(0,0)
 const compress=E(671,759,f),open=E(871,911,f)
 // In parallax the window recedes more slowly than the letters.
 const scale=mix(1,max(.54,k*h),compress)+open*.23
 const burn=pulse(f,889,10)
 glow(g,x,y,499,385,'#ff8548',.28*compress+.37*burn)
 fade(g,1-.42*compress+.33*open,()=>{
   g.translate(x,y);g.rotate(-.18*gate(665,724,724,811,f)+.17*open)
   g.scale(scale*(1-.16*gate(665,720,720,785,f)),scale);g.translate(-800,-430)
   prism.window(g,f)
 })
 // Keep the reader's eye on the type, even when the distant ribs
 // pass behind the argument and the method name.
 fade(g,.91*S(687,745,f),()=>{
   const [u,v]=P(-460,0)
   g.translate(u,v);g.rotate(Math.atan2(y-v,x-u))
   g.fillStyle=grad(g,0,-156,0,156,'#0d082300','#100922b3','#150d2af5','#100922b3','#0d082300')
   g.fillRect(-2400,-156,4800,312)
 })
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
function bays(g,P,f){
 const trigger=idx(f),rise=S(680,747,f)
 const unseal=E(875,903,f)
 const run=S(846,904,f)
 g.save();g.font='bold 16px Consolas';g.textAlign='center';g.textBaseline='middle'
 // The vaults are an addressable type case. There is no material
 // outside the glyphs. Leave an opening for the large rose on the right.
 for(let i=-5;i<24;i++){
   if(i>=11&&i<=18)continue
   const j=(i+18)%18,x=X(i),dist=abs(i-14.5)
   const sent=f-881-dist*.89
   const z=125+27*abs((i%4+4)%4-1.5)+.36*(i-4)**2
   const [X0,Y0,K]=P(x,0,z)
   if(X0<-240||X0>1840)continue
   const high=305+78*cos((i+2)*PI/5)+31*cos((i-2)*PI/2)+91*rise
   const hit=pulse(i,trigger,1.18)*S(840,862,f)+.42*pulse(i,mix(14.5,-.87,E(778,840,f)),1.5)*gate(767,786,835,855,f)
   const side=i<5?lilac:gold
   const alive=gate(0,7,13,46,sent)
   const lit=.28+.44*hit+.48*alive
   g.save();at(g,P,x,0,z)
   // The downward half reads as a reflection in deep ink.
   for(const sign of [-1,1]){
     g.save();g.scale(1,-sign)
     if(sign===1){g.scale(1,.87);g.globalAlpha*=.49}
     const cap=-high+92,lift=180*E(885,940,f)
     if(hit+alive>.005)glow(g,0,-239,88,313,i<5?'#9077ff':'#ff9850',.21*(hit+alive))
     fade(g,lit,()=>{
       for(let s of [-1,1]){
         g.fillStyle=side
         for(let t=0;t<8;t++){
           let v=t/7
           g.fillText(s===-1?'/':'\\',s*(36*(1-v*v)+3),cap-v*83)
         }
         const b=grad(g,0,cap,0,-106,side+'ba',side+'4c',side+'00')
         line(g,[36*s,cap],[36*s,-106],b,.94)
         for(let t=0;t<8;t++){
           const py=mix(cap+18,-122,t/7)
           g.fillText(t%4?'|':'+',s*32,py)
         }
       }
     })
     for(let b=0;b<8;b++){
        const bit=data[j][b],present=bit==='1', yy=-116-(high-195)*(b+.1)/8
        const sentHere=sent-b*1.15
        const flame=present?gate(0,4,9,25,sentHere):0
        const write=edge(i,f)
        const size=16+3*flame
        fade(g,min(1,(present?.54:.21)*(.73+.4*write)+.46*flame+.22*hit),()=>{
          g.fillStyle=flame>.35?ivory:present?side:'#9e88e8'
          g.font='bold '+Math.round(size)+'px Consolas'
          g.fillText(bit,0,yy-lift*.55)
          if(present){
            const active=flame*.85+.25*hit
            if(active>.01)glow(g,0,yy,34,38,side,active)
            g.fillText(':',-18,yy)
            g.fillText(':',18,yy)
          }
        })
     }
     if(alive>.01){
       fade(g,alive,()=>{
          const d=-110-clamp(sent/22)*high
          let flare=grad(g,0,-108,0,d,side+'00',side+'99',ivory)
          line(g,[-22,-109],[-22,d],flare,1.7)
          line(g,[22,-109],[22,d],flare,1.7)
          glow(g,0,d,54,92,side,.34)
          g.fillStyle=ivory;g.fillText('*',0,d)
       })
     }
     g.restore()
   }
   g.restore()
 }
 g.restore()
}
function edge(i,f){
 return E(678+2.8*(13-i),718+2.8*(13-i),f)
}
function word(g,P,f,prism){
 const sweep=idx(f),latch=pulse(f,884,6),settle=E(673,699,f)
 const solid=E(679,704,f)
 if(f<706)fade(g,1-E(691,705,f),()=>wordLayer(g,P,f,prism.type))
 if(f<723)fade(g,1-E(711,723,f),()=>wordLayer(g,P,f,prism.brackets))
 for(let i=0;i<18;i++){
   const arg=i===14||i===15,br=i===13||i===16,hot=pulse(i,sweep,1.1)
   const first=i===17?695:673+(13-i)*3.15
   const inking=arg?solid:br?E(701,723,f):E(first+23,first+58,f)
   const x=X(i),t=E(first,first+48,f),q=1-t
   const ink=arg?fire:br||i===17||i===5?gold:i<5?lilac:ivory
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
   glow(g,sx,sy,105*k,98*k,arg?'#fe5234':i<5?'#8568ff':'#ffad65',((arg?.49:.104)+power*.43)*inking)
   fade(g,inking,()=>{
      at(g,P,x,y,0)
      g.scale(h,h)
      g.font=font;g.textBaseline='alphabetic';g.textAlign='center'
      g.strokeStyle='#130a2c';g.lineWidth=19
      fade(g,arg?S(693,710,f):br?S(709,723,f):1,()=>g.strokeText(source[i],0,baseline))
      g.fillStyle=ink
      g.fillText(source[i],0,baseline)
      const relight=arg?.83*(1-S(690,727,f))+.43*latch:br?.59*power:.65*S(i-1,i+.4,sweep)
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
 fade(g,E(668,740,f)*(.15+.38*S(851,899,f)),()=>bays(g,P,f))
 window(g,P,f,prism)
 word(g,P,f,prism)
 signal(g,P,f)
}



module.exports.rose=f=>{
 const [x,y,k]=camera(f)(0,0)
 const scale=mix(1,max(.54,k*h),E(671,759,f))+.23*E(871,911,f)
 return {x,y,r:425*scale,roll:-.18*gate(665,724,724,811,f)+.17*E(871,911,f)}
}
