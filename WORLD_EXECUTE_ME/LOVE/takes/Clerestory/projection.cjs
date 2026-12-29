'use strict'
// A gobo built from two original strokes. The lower case letters are
// projected onto an oblique receiver before the terminal takes them up.
const {createCanvas}=require('@napi-rs/canvas')
const surface=createCanvas(1376,456),q=surface.getContext('2d')
const {S,E,gate,mix,glow,line,grad,path,fade,clamp,rand}=require('../Refract/paint.cjs')
const {sin,cos,PI,abs,min,max,exp,floor}=Math
function curve(n,f){return Array.from({length:n+1},(_,i)=>f(i/n))}
const stem=x=>curve(22,t=>[x,78-150*t])
const hump=(x,w)=>curve(42,t=>[x+w*(1-cos(PI*t)),-7-71*sin(PI*t)])
const gl=[
 [stem(-93),hump(-93,46.5),stem(0).slice(0,14),hump(0,46.5),stem(93).slice(0,12)],
 [curve(76,t=>{const a=PI*1.99-5.52*t;return [80*cos(a),78*sin(a)]}),curve(18,t=>[80-159*t,-4])],
]
const words=['01101101','01100101']
function projection(g,f,P){
 if(f<571||f>736)return
 const lift=E(660,719,f),focus=1-E(697,710,f)
 const drift=require('./drift.cjs')
 const view=(f<665?require('./prism.cjs'):require('./invoke.cjs')).rose(f)
 const floor=drift.floor(f,view.P)
 const iris=(s,j)=>{
   const angle=(j+.5)*PI/8
   return view.P(s*288*sin(angle),-288*cos(angle),1280).slice(0,2)
 }
 const shift=E(604,653,f),beam=gate(561,594,666,699,f)
 const base=gate(565,603,677,703,f)
 const width=1.025-.112*shift
 const project=(s,u,v,baseOnly=false)=>{
   const [X,Y]=floor(drift.glyph(f,s)+u*width,v)
   if(baseOnly||f<=665||!P)return [X,Y]
   const q=P(s*38+u*(s<0?.287:.303),v*.354)
   const w=E(665,696,f)
   return [mix(X,q[0],w),mix(Y,q[1],w)]
 }
 g.save()
 g.globalCompositeOperation='screen'
 g.lineJoin='round';g.lineCap='round'
 // A broad fan of sky light, with a dark interval at every closed shutter.
 for(let a=0;a<2;a++){
   const s=a*2-1,c=project(s,0,0)
   glow(g,c[0],c[1],312,101,'#ff954b',.25*base)
   glow(g,c[0],c[1]+31,339,127,'#348cf2',.24*base)
   for(let j=0;j<8;j++){
     const key=words[a][j],lit=key==='1',src=iris(s,j)
     const [x,y]=project(s,(j-3.5)*29,0)
     const [l,r]=[lit?'#ffb16b':'#56d8ff',lit?'#ffd989':'#9aabff']
     const k=(1+.31*cos(f*.099+j*6))*beam
     const edge=(w,t)=>[mix(src[0]+w*11,x+w*29,t),mix(src[1],y+w*12,t)]
     const ink=grad(g,...src,x,y,l+'00',l+'4d',r+'12',r+'42',r+'58')
     fade(g,k*(lit?.35:.23),()=>path(g,[edge(-1,0),edge(1,0),edge(1,1),edge(-1,1)],ink))
     fade(g,k*.31,()=>line(g,edge(-.31,.025),edge(-.31,1),ink,1.05))
     const flash=(f*.022+j*.189)%1
     fade(g,k*.34,()=>line(g,edge(0,max(.02,flash-.24)),edge(0,flash),ink,1.38))
   }
   const read=drift.readHead(f,a)
   if(read<=0)continue
   const tint=a?'#ff8552':'#ff9d56'
   const pulse=exp(-(((f-626-a*6)/8)**2))
   const alpha=focus*S(0,.46,read)
   const render=(u,v)=>project(s,u,v)
   const ink=grad(g,c[0],c[1]-55,c[0],c[1]+64,'#e5fbff','#ffe8b3','#ffa462','#ff835e','#ff8b5860')
   const [xt,yt]=render(0,-82+read*169)
   glow(g,xt,yt,173,7,'#ffe899',.69*read*(1-S(612+a*6,628+a*6,f)))
   const recv=g
   {
   const g=q
   g.resetTransform();g.clearRect(0,0,surface.width,surface.height)
   g.save();g.setTransform(1.34,0,0,1.34,-1.34*335,-1.34*518)
   g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='screen'
   g.beginPath()
   if(read<.999){
     g.moveTo(0,0);g.lineTo(1800,0)
     const q0=render(-210,-82+read*169),q1=render(210,-82+read*169)
     const slope=(q1[1]-q0[1])/(q1[0]-q0[0])
     g.lineTo(1800,yt+6+(1800-xt)*slope);g.lineTo(0,yt+6-xt*slope);g.closePath();g.clip()
   }
   // Transmitted letter, chromatic fringe and soft caustic scattering.
   for(let b=0;b<gl[a].length;b++){
     const shape=gl[a][b]
     const points=shape.map(([u,v])=>render(u,v))
     const w=1-.47*lift
     for(let [dx,dy,r,hue,k] of [[0,5,36,tint,.055],[-1,2,22,tint,.086],[0,0,16,tint,.13],[-4.2,-1.7,7,'#54e6ff',.52],[3,1.4,10,'#ff6229',.54],[0,0,8,ink,.88],[0,-1,2.8,'#fff5de',.64]]){
       fade(g,alpha*k,()=>{g.translate(dx*w,dy*w);path(g,points,hue,r*w)})
     }
     for(let n=0;n<shape.length;n+=3){
       const [u,v]=shape[n],h=rand(29*b+33*n+70*a)
       const byte=words[a][(b*3+n)%8]
       const [x,y]=render(u+(h-.5)*25,v)
       const l=rand(65*n+b)
       const [xx,yy]=render(u+(h-.5)*25,v+1)
       fade(g,alpha*(.25+.33*l),()=>line(g,[x,y],[x+(xx-x)*28*l,y+8+39*l],grad(g,x,y,x,y+6+41*l,'#ffb852','#ff673100'),1+3*h))
       if(n%6===0){
          const [x0,y0]=render(u+24*(h-.5),v+3)
          g.font='bold 12px Consolas';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffecad'
          fade(g,alpha*.67,()=>g.fillText(byte,x0,y0))
       }
     }
   }
   g.restore()
   // Modulate the entire beam by the surface it reaches. Nearest paving
   // catches only a broken, unfocused reflection of the projected light.
   g.save()
   g.globalCompositeOperation='destination-in'
   g.fillStyle=grad(g,0,86,0,452,'#ffffffc9','#ffffffff','#ffffffef','#ffffffca','#ffffffa3','#ffffff5c')
   g.fillRect(0,0,1376,456)
   g.globalCompositeOperation='destination-out'
   for(let j=0;j<96;j++){
     const h=76+j*2.2+j*j*.012
     const a=rand(832+j)
     const width=105+1230*rand(j+71)
     const x=1376*rand(j+9)-382
     g.fillStyle='rgba(0,0,0,'+(.085+.42*a)+')'
     g.fillRect(x,h,width,(j%8===1?4.6:1.04)*a+.71)
   }
   for(let j=0;j<8;j++){
     const u=178*j-32
     const dx=(u-606)*.41
     line(g,[u,70],[u+dx,420],'#00000094',4.5)
   }
   g.restore()
   }
   fade(g,.77,()=>recv.drawImage(surface,335,518,1376/1.34,456/1.34))
   fade(g,.25,()=>recv.drawImage(surface,323,510,1402/1.34,464/1.34))
   fade(g,.09,()=>recv.drawImage(surface,289,498,1499/1.34,505/1.34))
   glow(g,...c,191,97,tint,alpha*(.055+.13*pulse))
   // Broken horizontal glints lie on the same receiving surface as the glyphs.
   for(let j=0;j<14;j++){
     const t=rand(j+45*a),v=149*(t-.45),u=276*(rand(j+210*a)-.5)
     const p=render(u,v),q=render(u+28+44*t,v)
     const tone=j%2?'#ffcf76':'#87eaff'
     const a0=(.23+.18*sin(f*.09+t*12))*alpha
     fade(g,a0,()=>line(g,p,q,grad(g,...p,...q,tone+'00',tone,tone+'00'),1.4))
   }
   const bracket=E(634,670,f)
   if(bracket>0){
     const arc=curve(44,t=>[s*(117+38*sin(t*PI)),(t-.5)*185])
     const ps=arc.map(([u,v],j)=>{
       const aperture=project(s,u+55*s*(1-bracket),v,true)
       if(!P||f<666)return aperture
       const t=j/44
       const stroke=P(s*(100+26.3*sin(PI*t)),-61+115*t)
       const amount=E(665,694,f)
       return [mix(aperture[0],stroke[0],amount),mix(aperture[1],stroke[1],amount)]
     })
     const show=ps.slice(0,Math.ceil(bracket*44)+1)
     fade(g,alpha*bracket,()=>{
       path(g,show,'#ff8b4c38',13-5*lift)
       path(g,show,'#ffa97099',4-1*lift)
       path(g,show,'#ffedb4d0',1.86)
     })
   }
 }
 g.restore()
}
module.exports=projection
