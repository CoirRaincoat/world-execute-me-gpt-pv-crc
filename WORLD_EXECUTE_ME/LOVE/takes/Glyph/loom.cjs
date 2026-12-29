'use strict'
// Material is printed in world space. A glyph has the same neighbours
// when it leaves the glass as it has when the lens passes through it.
const {createCanvas}=require('@napi-rs/canvas')
const {painter,seq,S,E,mix,clamp,T,W}=require('../Legato/draw.cjs')
const {weights,scores,heights,A,Y,input,mid,center,lane,start,Z}=require('./rig.cjs')
const {steps,tokens}=require('../Learn/trace.json')
const tr=steps[0]
const {cos,sin,abs,max,min,atan2,hypot,exp,floor,PI}=Math
const mod=(x,d)=>((x%d)+d)%d
const cool=['#8F74F3','#B09AFE','#D2C2FF','#FFF5FF']
const warm=['#FB935E','#FFBF90','#FFE2B3','#FFF2DA']
const col=['#A592FF','#FFB87B','#DED3FF','#FFC28E']
const atlas=new Map()
function sheet(c,ch){
 const key=c+ch
 if(atlas.has(key))return atlas.get(key)
 const im=createCanvas(56,84),p=im.getContext('2d')
 p.font='bold 66px Consolas'
 p.textBaseline='middle';p.textAlign='center';p.fillStyle=c
 p.fillText(ch,28,42)
 atlas.set(key,im)
 return im
}
function symbol(g,ch,x,y,h,theta,c,a){
 if(a<.015||h<3.8||x< -h||x>1600+h||y< -h||y>900+h||ch===' ')return
 const j=ch.charCodeAt(0)-32
 if(j<0||j>95)return
 g.save();g.translate(x,y);g.rotate(theta)
 g.globalAlpha*=clamp(a)
 g.drawImage(sheet(c,ch),-.424*h,-.636*h,.848*h,1.272*h)
 g.restore()
}
const str=(nums)=>nums.map(v=>(v<0?'-':'+')+abs(v).toFixed(4)).join('  ')
const rows=weights.map((w,i)=>{
 const v=tr.v[i].slice(0,4),m=max(...v.map(abs))
 const marks=v.map(x=>' .:-=+*#%@'[floor(9*abs(x)/m)].repeat(4)).join(' ')
 return [
   ' V['+i+']  '+str(v)+'   ',
   ' '+w.toFixed(4)+' * V['+i+']   '+str(v.map(x=>x*w))+'    ',
   ' ['+str(v)+']   ',
   marks+'   '+str(v.map(x=>x*w))+'   ',
   ' '+Buffer.from(new Float32Array(v).buffer).toString('hex')+'   '
 ]
})
module.exports=(g,n,cam,star)=>{
 const {map,eye,locate}=cam
 const {alpha,shape,mark,glow,grad,ball}=painter(g)
 const vis=S(561,579,n)*(1-S(647,669,n))
 if(vis<.001)return
 const glass=(1-S(624,640,n))
 const prop=S(591,607,n),rush=S(625,644,n)
 const span=prop*(1140+3160*rush)
 const open=S(584,598,n)
 const origin=(x,y,z=0)=>map([x,y,Z+z])
 const poly=ps=>ps.map(p=>origin(...p))
 function clip(path,loop){
  const out=[]
  let a=eye(loop?path.at(-1):path[0])
  for(const p of path){
   const b=eye(p)
   if((a[2]<112)!=(b[2]<112))out.push(locate(a.map((x,j)=>mix(x,b[j],(112-a[2])/(b[2]-a[2])))))
   if(b[2]>=112)out.push(locate(b))
   a=b
  }
  return out
 }
 function stream(i){
   if(span<.03)return
   const hue=col[i],main=i===2,thin=i===3
   const palette=i%2?warm:cool
   const swing=S(631,639,n)*(1-S(644,651,n))
   const gain=(main?1:i===0?.62:.88)*(1-swing*(main?.24:.45))
   const total=heights[i]
   const edge=(s,k,l=0)=>lane(i,s*span,k*S(0,114,s*span)*(1-.94*S(span-122,span,s*span)*(1-rush)),l)
   const path=(k)=>seq(134,t=>edge(t,k))
   const line=(k,c,w,a)=>shape(clip(path(k),false),c,w,a)
   const strip=(a,b,c,o)=>shape(clip(path(a).concat(path(b).reverse()),true),c,0,o*(1-.66*S(637,644,n)*(1-S(645,650,n))))
   strip(-.5,.5,palette[0],main?.18:.13)
   strip(-.5,-.446,hue,.13);strip(.41,.5,hue,.12)
   for(const k of thin?[0]:[-.5,.5]){
     line(k,hue,thin?9:8,.17)
     line(k,hue,thin?2.2:1.7,.84)
   }
   if(main){
     // Mark the centre row, so a near-tangent view can still resolve
     // the packet inside the strongest branch as the camera overtakes it.
     const t=S(597,619,n)*(1-S(653,664,n))
     const s0=seq(128,u=>lane(i,u*span,.12*(1-S(630,650,n)),-.1))
     shape(clip(s0,false),'#F48761',9,.25*t)
     shape(clip(s0,false),'#FFE1BA',1.8,.90*t)
   }
   const head=map(center(i,span)),pulse=S(590,597,n)*(1-S(606,614,n))
   glow(head,main?120:72,hue,pulse*.9);ball(head,main?5:3,W,pulse)
   if(thin)return
   const nr=[8,1,10,0][i]
   const speed=(n-580)*(main?20.2:14.8)
   for(let j=0;j<nr;j++){
     const k=(j+.5)/nr-.5, pitch=(j%3===1?15:12.4)
     const depth=(j%3-1)*.051
     const delta=mod(speed*(1+j%3*.081)+17*j,pitch)
     const base=floor((speed*(1+j%3*.081)+17*j)/pitch)
     const txt=rows[i][j%5]
     const c=palette[(j%3===1?3:j%2?1:2)]
     const mouth=main?312:287
     let p=map(lane(i,delta,k,depth))
     for(let idx=1;idx*pitch+delta<span;idx++){
       const s=idx*pitch+delta,q=map(lane(i,s,k,depth))
       const a=p;p=q
       if(min(q[3],a[3])<133)continue
       const dx=q[0]-a[0],dy=q[1]-a[1],x=q[0]-.5*dx,y=q[1]-.5*dy
       if(x< -160||x>1760||y< -160||y>1060)continue
       const d=hypot(dx,dy)
       const h=min(124,d*1.64,pitch*1.6*q[2])
       const occ=(.075+.925*S(mouth-49,mouth+69,s)+.83*rush)
       const al=S(0,76,span-s)*S(100,340,q[3])*S(0,95,s)*gain*min(1,occ)
         *S(.07,.37,abs(dx)/max(.15,d))*S(34,82,hypot(x-star[0],y-star[1]))
       const dir=dx<0?-1:1
       const ch=txt[mod((idx-base)*dir+7*j,txt.length)]
       const hot=(.6+.4*cos((s-speed)*.009+j*1.71)**2)
       symbol(g,ch,x,y,h,atan2(dy*dir,dx*dir),c,al*hot)
     }
   }
 }
 
 function slab(){
  const root=origin(-200,0),size=root[2]
  if(root[3]<215)return
  const angle=atan2(origin(0,0)[1]-root[1],origin(0,0)[0]-root[0])
  const pulse=S(582,591,n)*(1-S(592,609,n))
  const glassEdge=[[-318,-348],[-283,-413],[-123,-413],[-84,-367],[-84,345],[-122,392],[-279,392],[-318,327]]
  const body=poly(glassEdge),back=poly(glassEdge.map(([x,y])=>[x+36,y+20,116]))
  const outline=(shape1,c,w,o)=>shape(shape1.concat([shape1[0]]),c,w,o)
  outline(back,'#AB8FFF',1.7,.43)
  const a=origin(-320,-170),b=origin(-76,-170)
  const tint=grad(...a.slice(0,2),...b.slice(0,2),'#8E7ED2','#332371','#171438','#413481','#9271EC')
  glow(root,455*size,'#6143D6',.32)
  shape(body,tint,0,.76)
  for(let j=0;j<8;j++){
    const k=(j+1)%8
    shape([body[j],back[j],back[k],body[k]],j%2?'#B6A4FF':'#7661DF',0,j===3?.19:.28)
    shape([body[j],back[j]],'#DED5FF',1.5,.64)
  }
  const bands=[-348,-194,-8,184,327],bands2=[-367,-112,-8,297,345]
  for(let i=0;i<4;i++){
   const lt=origin(-318,bands[i]),lb=origin(-318,bands[i+1])
   const rt=origin(-84,bands2[i]),rb=origin(-84,bands2[i+1])
   const m=map(mid(i,.42))
   shape([lt,rt,m],col[i],0,.23)
   shape([lb,m,rb],col[i],0,.13+pulse*.11)
   shape([lt,m,lb],'#D7CCFF',0,.069)
   for(const v of [lt,lb,rt,rb])shape([v,m],W,.93,.35)
   const c=col[i],tc=i===2?'#FF9C69':c
   const aperture=(s,k)=>{
      const p=mid(i,s)
      p[1]+=(heights[i]*open*S(.22,1,s)+4)*k
      return map(p)
   }
   const wedge=seq(12,s=>aperture(s,-.5)).concat(seq(12,s=>aperture(1-s,.5)))
   shape(wedge,c,0,.34*open)
   for(let j=-4;j<=4;j++){
     const w=.28+.56*(j===0)
     shape(seq(15,s=>aperture(s,j/8)),j===0?W:c,j===0?2.4:1.1,w)
   }
   const r=clamp((n-585)/10),h=aperture(r,0)
   shape(seq(20,s=>aperture(s*r,0)),tc,14,.33*pulse)
   shape(seq(20,s=>aperture(s*r,0)),W,3,.97*pulse)
   glow(h,85*size,tc,.96*pulse);ball(h,4.5*size,W,.95*pulse)
   const v=aperture(1,0)
   glow(v,126*size,c,.57*open);ball(v,4.5*size,W,.89*open)
  }
  shape(poly([[-318,-348],[-283,-413],[-123,-413],[-84,-367],[-216,-334]]),'#BAA3FF',0,.31)
  outline(body,'#DED5FF',2.2,.92)
  for(const x of [-311,-92]){
    for(let k=0;k<=50;k++){
      const y=-339+13*k
      shape(poly([[x,y],[x+(x===-311?1:-1)*(k%5?5:13),y]]),W,k%5?.88:1.4,.72)
    }
  }
  const word=origin(-197,-375,-10)
  glow(word,161*size,'#151027',.9)
  mark('softmax',word,45*size,W,1,angle,'Consolas')
  const stamp=origin(-193,361)
  mark('sum = 1',stamp,26*size,W,.91*open,angle,'Consolas')
 }
 function inbound(i){
   const y=A[i],c=i===2?'#FFB685':col[i]
   const curve=seq(73,s=>input(i,-1390*(1-s)))
   shape(clip(curve,false),c,13,.087);shape(clip(curve,false),c,2,.88)
   const p=map(input(i,0))
   if(p[3]<200)return
   const q=map(input(i,-405)),size=min(p[2],1.5)
   const angle=atan2(p[1]-q[1],p[0]-q[0])
   const show=S(567+i,579+i,n)*(1-S(622,633,n))
   glow(p,90*size,c,.52);ball(p,4*size,W,.95)
   const text='Q[3] @ K['+i+']   '+str(tr.k[i].slice(0,4))+'   '
   const d=(n-560)*22
   for(let j=0;j<48;j++){
      const s=-j*29+mod(d,29)
      const v=map(input(i,s))
      if(v[3]<200)continue
      const al=S(0,194,-s)*(.20+.64*S(350,625,-s))
      symbol(g,text[mod(-j-floor(d/29),text.length)],v[0],v[1]+22*size,32*size,angle,c,al)
   }
   const label=(x,d)=>origin(x,y+d,-9)
   const op=(i===2?1:.79)*show
   const a=label(-710,-60),b=label(-366,-60)
   mark(tokens[i],a,56*size,i===2?'#FFBE93':'#ECE5FF',op,angle,'Consolas','bold','left')
   mark(scores[i].toFixed(2),b,57*size,W,op,angle,'Consolas','bold','right')
   if(i===2)shape([origin(-710,y),origin(-369,y)],'#FF864F',4.4,op)
 }
 function percent(i){
   const t=S(593,601,n)*(1-S(624,635,n)),c=col[i]
   const y=Y[i]-(i===2?54:i===0?29:i===1?43:36)
   const p=origin(69,y,-15),q=origin(162,y,-15)
   const a=atan2(q[1]-p[1],q[0]-p[0])
   const text=(100*weights[i]).toFixed(2)+'%'
   const size=min(p[2],1.35)*(i===2?66:55)
   const shade='#16112E'
   if(p[3]<230||t<.01)return
   glow(p,168*p[2],shade,t*.81)
   mark(text,[p[0],p[1]+2],size+2,shade,t,a,'Consolas')
   mark(text,p,size,i===2?W:i===0?'#DFD6FF':'#FFD2AF',t,a,'Consolas')
 }
 alpha(vis,()=>{
    if(glass>.003)alpha(glass,()=>{for(let i=0;i<4;i++)inbound(i)})
    for(const i of [0,3,1,2])stream(i)
    if(glass>.003)alpha(glass,()=>{slab();for(let i=0;i<4;i++)percent(i)})
 })
}
