'use strict'
// The inner wall carries a second, wider view of the same forward pass.
// Curved baselines are laid out in world space and projected by flight.cjs.
const {createCanvas}=require('@napi-rs/canvas')
const {steps}=require('../Learn/trace.json')
const row=steps[0]
const {sin,cos,min,max,abs,hypot,floor}=Math
const smooth=(a,b,f)=>{const x=min(1,max(0,(f-a)/(b-a)));return x*x*(3-2*x)}
const nums=(xs)=>xs.map(x=>(x<0?'−':'+')+abs(x).toFixed(4)).join('  ')
const series=[
 // A stack of equations, two streams of executable operations, and the
 // measured vectors of the last input. Superscripts follow the same arc.
 {
  title:['X = E [ ids ]','Q = R( X_n W_q )','K = R( X_n W_k )','V = X_n W_v'],
  code:['x = E[ids]','xn = x / rms(x) * rms1','q, k, v = split(xn @ Wq), split(xn @ Wk), split(xn @ Wv)',
        'q, k = rotate(q, offset), rotate(k, offset)'],
  data:[row.embedding[3],row.norm1[3],row.q[3],row.k[3],row.v[3]]
 },
 {
  title:['A = softmax( Q K^T / 2 + M )','C = A V','Σ_j a_i_j = 1','Y = X + C W_o'],
  code:['scores = q @ k.swapaxes(-1, -2) / sqrt(dh)','a = softmax(where(future, -inf, scores))',
        'context = merge(a @ v)','y = x + context @ Wo'],
  data:[row.q[3],row.k[2],row.heads[0][3],row.heads[1][3],row.context[3],row.residual1[3]]
 },
 {
  title:['SiLU( g ) = g σ( g )','g = Y_n W_g','Z = Y + ( SiLU( g ) ⊙ u ) W_d','σ( g ) = 1 / ( 1 + e^−^g )'],
  code:['yn = y / rms(y) * rms2','gate, up = yn @ Wgate, yn @ Wup',
        'sigmoid = 1 / (1 + exp(-gate))','swiglu = gate * sigmoid * up','z = y + swiglu @ Wdown'],
  data:[row.gate[3],row.up[3],row.swiglu[3],row.residual2[3]]
 }
]
const paint=createCanvas(1760,990),g=paint.getContext('2d')
const fonts=['italic 88px "Cambria"','500 64px "JetBrains Mono"','bold 64px "JetBrains Mono"']
const warm=['#432287','#270E61','#B23420','#7550A8']
const cold=['#DCCFFF','#FBF8FF','#FFB489','#A691FF']
const blend=(a,b,x)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-x)+parseInt(b.slice(i,i+2),16)*x).toString(16).padStart(2,'0')).join('')
// A path is made once. Each glyph retains a fixed advance along the dome
// regardless of lens depth, so the rows never reflow between frames.
function compose(string,font){
 let u=0,letters=[],shift=0
 const fragments=string.match(/[A-Za-z]+[0-9]*|[0-9.]+|./gu)
 for(const frag of fragments){
   let tone=font===0?1:/^(softmax|merge|where|split|rms|rotate|sqrt|exp|sigmoid)$/.test(frag)?1:
     /^[@=*/+−]|^[0-9]/.test(frag)?2:/^[()[\],.\-]$/.test(frag)?3:0
   if(font===0 && /[=+⊙Σ]/.test(frag))tone=2
   const style=font===0?0:tone===1?2:1
   g.font=fonts[style]
   for(const ch of frag){
     if(style===0&&(ch==='^'||ch==='_')){shift=ch==='^'?-.38:.24;continue}
     const factor=shift?.62:1
     const d=(font===0?ch==='⊙'?.81:g.measureText(ch).width/88+.014:.6)*factor
     if(ch!==' ')letters.push({at:u+d/2,ch,style,tone,shift,factor})
     shift=0
     u+=d
   }
 }
 return {letters,len:u}
}
const layouts=series.map(({title,code,data})=>({
 title:compose(title.join('      ')+'      ',0),
 code:compose(code.join('   ;   ')+'   ;   ',1),
 values:compose(data.map(x=>'[ '+nums(x)+' ]').join('     ')+'     ',1)
}))
// Belt: side, height, type size, depth, layer, angular offset, drift, density.
const belts=[
 [-1,.153,.020,12500,'values',.137,-.0019,.23],
 [-1,.465,.021,12500,'values',.73,-.0017,.24],
 [ 1,.155,.021,14900,'values',.09, .0013,.23],
 [ 1,.50, .018,14900,'values',.49, .0017,.24],
 [-1,.345,.075,10100,'title', .51, .0008,.37],
 [ 1,.361,.067,10850,'title',1.41,-.0010,.30],
 [-1,.257,.034, 9600,'code', .35,-.0020,.45],
 [-1,.205,.028, 9600,'code',1.52,-.0024,.32],
 [ 1,.269,.037,10300,'code',2.33, .0018,.44],
 [ 1,.218,.027,10300,'code', .91, .0023,.35],
]
module.exports=function theorem(out,f,cam){
 if(f<507||f>=708)return
 const life=smooth(507,544,f)*(1-smooth(674,708,f))
 const hue=smooth(544,584,f), palette=warm.map((c,i)=>blend(c,cold[i],hue))
 const global=1.1
 g.resetTransform()
 g.clearRect(0,0,paint.width,paint.height)
 g.textBaseline='middle';g.textAlign='center'
 for(let k=0;k<3;k++){
   if(f>[582,677,709][k]||f<[506,536,622][k])continue
   const dim=layouts[k]
   for(const [sign,y,size,depth,id,start,speed,op] of belts){
     const {letters,len}=dim[id]
     const z=depth+[0,3050,7420][k],r=depth*.89
     const offset=start+(f-590)*speed+(k===1?-.64:k===2?.64:0)
     const base=(n,h=0)=>[r*sin(n)+k*437,sign*depth*(y+.043*sin(n*1.44+.6+sign)) + h,z+r*(cos(n)-1)]
     const period=len*size
     const low=floor((offset-1.5)/period)
     const high=floor((offset+1.5)/period)
     for(let cycle=low;cycle<=high;cycle++){
       for(const {at,ch,style,tone,shift,factor} of letters){
         const n=cycle*period+at*size-offset
         if(abs(n)>1.49)continue
         // Sweep the equation change around the curved wall. Leave a
         // narrow dark gap between outgoing and incoming letterforms.
         const time=f-sign*5-10*n
         const reveal=k===0?1-smooth(548,563,time):k===1?
           smooth(560,575,time)*(1-smooth(634,649,time)):smooth(646,661,time)
         if(reveal<.003)continue
         const p=cam.map(base(n)),x=p[0],v=p[1],em=p[2]*r*size
         if(p[3]<2460||x < -em||v < -em||x>1600+em||v>900+em)continue
         const ext=hypot((x-800)/680,(v-450)/356)
         const al=(.04+.96*smooth(.39,1.03,ext))*op*reveal*(1-smooth(1.18,1.48,abs(n)))
         if(al<.01)continue
         const end=cam.map(base(n+.0005)),height=cam.map(base(n,10))
         const ratio=global/(style===0?88:64)
         const a=(end[0]-x)*2000*size*ratio,b=(end[1]-v)*2000*size*ratio
         const c=(height[0]-x)*r*size*.1*ratio,d=(height[1]-v)*r*size*.1*ratio
         if(a*d-b*c<=0)continue
         g.setTransform(a,b,c,d,x*global,v*global)
         g.globalAlpha=al
         g.font=fonts[style];g.fillStyle=palette[tone]
         if(ch==='⊙'){
            g.strokeStyle=palette[tone];g.lineWidth=3.2
            g.beginPath();g.arc(0,-5,25,0,Math.PI*2);g.stroke()
            g.beginPath();g.arc(0,-5,5,0,Math.PI*2);g.fill()
         }else{
            if(shift){g.translate(0,shift*88);g.scale(factor,factor)}
            g.fillText(ch,0,0)
         }
       }
     }
   }
 }
 out.save()
 out.globalAlpha*=life
 out.drawImage(paint,0,0,1600,900)
 out.restore()
}
