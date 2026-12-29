'use strict'
// Sparse rendering of the final position, preserving the channel indices
// across updates. The two banks are halves of the same three curved layers.
// Wdown terminates at the residual + RMS stage. Wout starts after that norm.
const {createCanvas}=require('@napi-rs/canvas')
const {painter,rig,seq,E,S,mix,clamp,W,L,H,T}=require('./draw.cjs')
const {sin,cos,abs,max,min,sqrt,exp,floor,PI}=Math
const {steps,vocab}=require('../Learn/trace.json')
const edge=require('./edges.json')
const canvas=createCanvas(1920,1080),ctx=canvas.getContext('2d')
const you=vocab.indexOf('you'),home=vocab.indexOf('home')
const ids=[
 [[3,15,11,6,7,8,10,12],[0,9,2,4,5,1,13,14]],
 [[0,3,5,2],[6,4,7,1]],
 [[0,1,2,3,5,4,6,7,8],[9,10,11,13,12,14,15,16,17]]
]
const graph=[]
// Rank across the whole shot, never by frame. Do not jump between edges
// when close contributions cross. Show the two strong competing routes
// from hidden units 2 and 5 to both the observed and target word.
for(let l=0;l<2;l++)for(let k=0;k<2;k++){
 const key=l?'out':'down'
 const anchor=ids[l?2:0][k]
 for(const n of anchor){
   const rows=ids[1][k].map(h=>{
     const i=l?h:n,j=l?n:h
     return {i,j,l,k,key,strength:max(...edge.map(a=>abs(a[key][i][j])))}
   }).sort((a,b)=>b.strength-a.strength)
   graph.push(rows[0])
   if(rows[1].strength>.09 && (!l||n%3===0||n===you))graph.push(rows[1])
 }
}
for(const i of [2,5])for(const j of [home,you]){
 if(!graph.some(a=>a.l&&a.i===i&&a.j===j))graph.push({l:1,k:j===home?1:0,i,j,key:'out'})
}
const prob=steps.slice(0,11).map(a=>vocab.map(v=>a.candidates.find(q=>q.word===v).p))
module.exports=function candidates(g,f){
 if(f<=704||f>=877)return
 const e=(a,b)=>E(a,b,f)
 const step=9*e(804,853)+e(870,877),a=floor(step),b=min(10,a+1)
 const fade=e(704,744)*(1-e(850,877))
 const {shape,ball,mark,glow,alpha}=painter(ctx)
 const turn=e(711,841),push=e(806,872)
 const rush=e(853,877)
 const proj=rig(800+34*sin(PI*turn),450,1+.032*push,.109-.24*turn,.062-.082*turn,-.049+.081*turn,2480)
 ctx.resetTransform();ctx.clearRect(0,0,1920,1080);ctx.scale(1.2,1.2)
 ctx.lineJoin='round';ctx.lineCap='round'
 const at=(l,k,t,offset=0)=>{
   const s=k?1:-1,q=sin(PI*t),w=cos(PI*t),u=t-.5
   let x,y,z
   if(l===0){
     x=-501-98*q+152*u
     y=s*(131+202*t+offset)
     z=184+99*w-88*s
   }else if(l===1){
     x=-288-94*q+169*u-(k?148*t*t:0)
     y=s*(161+169*t+offset)
     z=-123+164*w
   }else{
     x=(k?210:-53)+(k?497:806)*t
     y=s*((k?236:293)+96*q+offset+12*w)
     z=-174-209*q+203*t
   }
   const settle=e(707+l*8,745+l*9)
   // The entries fan out from the sixteen incoming filaments.
   y*=.64+.36*settle
   return [x-(1-settle)*125+54*push*(l-1),y*(1+.19*rush),z+151*push*(1-l)]
 }
 const nodes=[[],[],[]]
 for(let l=0;l<3;l++)for(let k=0;k<2;k++){
   const row=ids[l][k]
   row.forEach((n,j)=>{
     const t=j/(row.length-1),v=at(l,k,t),p=proj(...v)
     const value=i=>l===2?prob[i][n]:steps[i][l===0?'swiglu':'hidden'][3][n]
     const val=mix(value(a),value(b),step-a)
     const op=e(706+9*l+5*t,735+10*l+5*t)
     nodes[l][n]={n,l,k,v,p,val,op,t}
   })
 }
 const pulse=(t,c,w)=>exp(-(((t-c)/w)**2))

 for(const {i,j,l,k,key} of graph){
   const src=nodes[l][i],dst=nodes[l+1][j]
   const v=mix(edge[a][key][i][j],edge[b][key][i][j],step-a)
   const selected=l===1&&(j===home||j===you)
   const major=selected||(!l&&(j===2||j===5))
   const force=min(1,sqrt(abs(v)/(l?1.46:.6)))
   const c=v<0?'#FF9467':'#BCABFF'
   const phase=(i*3+j*7)%5
   const path=t=>{
     const [x,y,z]=src.v,[X,Y,Z]=dst.v,h=sin(PI*t)
     const skirt=k?1:-1
     return proj(mix(x,X,t),mix(y,Y,t)+skirt*h*(l?(k?55:42):13),mix(z,Z,t)+h*(88+13*phase))
   }
   const born=e(710+13*l+phase,743+11*l+phase)
   if(born<=0)continue
   const strength=(major?.29:.11)+(major?.30:.18)*force
   const span=(u,v)=>seq(28,t=>path(mix(u,v,t)))
   const crossing=src.k!==dst.k
   const opacity=strength*(.68+.32*born)*(crossing?.27:1)
   shape(span(0,born),c,.85+force*(major?1.86:1.08),opacity)
   // The returning wave shares exactly the painted curve, in reverse.
   // It marks error transport, not a second forward contribution.
   const back=l?S(775+phase,796+phase,f):S(796+phase,820+phase,f)
   const initial=S(710+l*29+phase,739+l*29+phase,f)
   const again=S(820+l*18+phase,841+l*16+phase,f)
   const returning=f>=775&&f<825
   const u=returning?1-back:f<775?initial:again
   if(u>0&&u<1&&(major||force>.44)){
      const p=path(u),effect=sin(PI*u)**.45*(major?.89:.59)*(.5+.5*force)*(crossing?.32:1)
      const tail=clamp(u+(returning?.24:-.18))
      const light=returning?'#FFB488':c
      shape(span(tail,u),light,1.7+force*2.1,effect*.93)
      ball(p,2.7+3.25*force,W,effect)
      glow(p,21+25*force,light,effect*.95)
   }
 }
 for(const l of [2,1,0])for(const k of [0,1]){
    const row=ids[l][k],s=k?1:-1
    const arc=(offset,end)=>seq(68,t=>proj(...at(l,k,mix(-.036,end,t),offset)))
    const op=e(710+7*l,740+10*l)
    const end=mix(-.036,1.036,op)
    const a0=arc(0,end),a1=arc(9,end)
    shape(a0.concat(a1.slice().reverse()),L,0,.049*op)
    shape(a0,L,1.2,.36*op)
    shape(a1,L,1,.22*op)
    for(const n of row){
      const {p,val,op,t}=nodes[l][n],chosen=l===2&&(n===home||n===you)
      const col=chosen?(n===you?L:'#FF9867'):val<0?'#FF956C':'#B7A5FF'
      const energy=sqrt(abs(val))
      const r=(l===2?7+18*energy:l===1?13+6*energy:7+8*energy)*p[2]
      const peak=pulse(f,776+(2-l)*22,8)
      const lit=chosen?.94:.71
      alpha(op,()=>{
        glow(p,r*4.6,col,(.25+peak*.5)*lit)
        ball(p,r*.91,'#1D1832',.96)
        const rim=(rr,from,to)=>seq(28,u=>proj(...nodes[l][n].v.map((x,m)=>x+rr*[cos(mix(from,to,u)),sin(mix(from,to,u)),.83*cos(mix(from,to,u))][m])))
        shape(rim(r/p[2],0,T),col,1.5,lit)
        shape(rim((r+4)/p[2],s*t+turn,s*t+turn+(.18+.33*min(1,energy))*T),col,2.1,lit)
        ball(p,r*.42,col,.82)
        ball(p,r*.19,W,.93)
        if(l===2&&!chosen){
          const name=vocab[n],label=proj(...at(l,k,t,-30))
          if(name.length<8)mark(name,label,27*label[2],col,.69,-.045,'Bodoni MT','italic')
        }
        if(chosen){
           // Two readout wires end on the bars in front, without
           // repeating the words already set in the main type.
           const endpoint=n===home?[1132,505]:[1115,284]
           const end=n===home?e(737,754):e(754,781)
           const points=seq(24,t=>[mix(p[0],endpoint[0],t*end)+sin(t*end*PI)*45,mix(p[1],endpoint[1],t*end)])
           shape(points,col,1.35,.49*end)
           ball(p,r*.26,W,.96)
        }
      })
    }
 }
 // Beneath the two outputs, show the readout and then the derivative
 // of one-hot cross entropy with respect to the logit vector.
 const equation=proj(511,447,-322)
 const reverse=e(772,790)
 mark('p = softmax(hW    )',equation,29,L,.54*(1-reverse),-.05,'Cambria','italic')
 mark('out',[equation[0]+94,equation[1]+2],16,L,.54*(1-reverse),-.05,'Cambria','italic')
 mark('δ = p − y',equation,35,H,.79*reverse*(1-e(818,844)),-.05,'Cambria','italic')
 // Hold the text and the central error filament outside the wire field.
 ctx.save();ctx.globalCompositeOperation='destination-out'
 function reserve(x,y,w,h,amount){
   ctx.save();ctx.translate(x,y);ctx.scale(w,h)
   const fill=ctx.createRadialGradient(0,0,.34,0,0,1)
   fill.addColorStop(0,'#FFFFFFFF');fill.addColorStop(.57,'#FFFFFFBF');fill.addColorStop(1,'#FFFFFF00')
   ctx.globalAlpha=amount;ctx.fillStyle=fill;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 reserve(809,412,1240,222,.998)
 reserve(1153,221,590,152,.98*e(748,772))
 reserve(726,748,468,219,.998*e(755,778))
 ctx.restore()
 g.save();g.globalAlpha*=fade*.86;g.drawImage(canvas,0,0,1600,900);g.restore()
}
