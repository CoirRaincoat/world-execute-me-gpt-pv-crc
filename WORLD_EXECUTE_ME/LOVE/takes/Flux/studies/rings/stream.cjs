'use strict'
// The values follow the world-space camera and the same attention paths
// as the leading charge. Typeset once, then sample the glyphs in perspective.
const {createCanvas}=require('@napi-rs/canvas')
const {S,E,clamp,mix,painter,T}=require('../Legato/draw.cjs')
const {sin,cos,abs,atan2,PI,sqrt,min,max,hypot,floor,round}=Math
const {tokens,steps}=require('../Learn/trace.json')
const tr=steps[0],mod=(n,m)=>((n%m)+m)%m
const fix=n=>(n<0?'-':'+')+abs(n).toFixed(4)
const numbers=a=>a.map(fix).join('  ')
const stack=Array.from({length:4},(_,i)=>['q','k','v'].map(key=>key+'['+i+'] = ['+numbers(tr[key][i])+']  '))
const cold=['#412E91','#7762CE','#B49AFF','#D9CCFF','#FFFAF1']
const warm=['#9D3824','#E76B47','#FFA275','#FFD9B3','#FFF5D9']
const bank=new Map()
function sheet(color){
 if(bank.has(color))return bank.get(color)
 const c=createCanvas(16*56,6*84),d=c.getContext('2d')
 d.fillStyle=color;d.font='bold 64px "Consolas"'
 d.textAlign='center';d.textBaseline='middle'
 for(let i=0;i<96;i++)d.fillText(String.fromCharCode(i+32),56*(i%16)+28,84*floor(i/16)+42)
 bank.set(color,c)
 return c
}
const expressions=Array.from({length:8},(_,j)=>{
 const h=j>>2,i=j%4,a=tr.heads[h][3][i],v=tr.v[i].slice(h*4,h*4+4)
 return tokens[i]+'   a['+h+']['+i+'] = '+a.toFixed(4)+'   v['+i+'] = ['+numbers(v)+']   '+a.toFixed(4)+' * V['+i+']   '+numbers(v.map(x=>x*a))+'   '
})
const gatescript=Array.from({length:16},(_,i)=>'silu('+fix(tr.gate[3][i])+') * '+fix(tr.up[3][i])+' = '+fix(tr.swiglu[3][i])+'   ')
const octets=tr.embedding.map(row=>row.map(v=>Buffer.from(new Float32Array([v]).buffer).toString('hex')).join('  ')+'   ')
const lines=[
 'X = embed(ids)   X = rms_norm(X)   Q = X @ Wq   K = X @ Wk   V = X @ Wv   ',
 'q, k = rope(q, k, pos)   scores = q @ k.T / sqrt(d)    ',
 'A = softmax(scores + mask)    context = A @ V    concat(heads) @ Wo    ',
 'up = x @ Wu   h = silu(x @ Wg) * up    y = h @ Wd    '
]
const xyz=(u,a,r)=>{
 const t=S(1620,5430,u),bend=sin(.00089*u+.2)
 return [745*t+cos(a)*r+142*bend,-185*t+sin(a)*r*.72+76*sin(u*.00135),u]
}
// Precompute an arc-length parameter in model space. Changing focal length
// advances neither data nor glyph indices, even near the film gate.
const arcs=new Map()
function arctable(key,path){
 if(arcs.has(key))return arcs.get(key)
 const table=[0],N=192
 let p=path(0)
 for(let i=1;i<=N;i++){
  const q=path(i/N)
  table.push(table[i-1]+hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))
  p=q
 }
 const arc=s=>{
   if(s<=0)return 0
   if(s>=table[N])return 1
   let i=0,j=N
   while(j-i>1){
    const m=(i+j)>>1
    if(table[m]<=s)i=m
    else j=m
   }
   return (i+(s-table[i])/(table[j]-table[i]))/N
 }
 const a={arc,length:table[N]}
 arcs.set(key,a);return a
}
module.exports=function stream(g,f,cam,signal,gates){
 const {map}=cam
 const {shape}=painter(g)
 const gates2=gates.map(map)
 const night=S(551,572,f)
 const active=S(508,554,f)*(1-S(678,704,f))
 
 function cutout(x,y,ring=true){
   let a=S(66,150,hypot(x-signal[0],y-signal[1]))
   if(ring&&f>553&&f<677)for(const p of gates2){
     if(p[3]<230)continue
     const dist=hypot(x-p[0],y-p[1])
     a*=1-.95*S(552,590,f)*(1-S(641,669,f))*(1-S(295*p[2],624*p[2],dist))
   }
   return a
 }
 function put(ch,x,y,h,angle,shade,al,ratio=1){
   if(al<.018||h<4.5||x< -h||x>1600+h||y< -h||y>900+h||ch===' ')return
   const id=ch.charCodeAt(0)-32
   if(id<0||id>95)return
   const k=h/64
   g.save()
   g.globalAlpha*=clamp(al)
   g.translate(x,y);g.rotate(angle);g.scale(k*ratio,k)
   g.drawImage(sheet(shade),56*(id%16),84*floor(id/16),56,84,-28,-42,56,84)
   g.restore()
 }
 function digit(ch,x,y,size,theta,warmth,level,alpha,width=1){
   const c=warmth?warm:cold,bright=level>1?4:level>0?3:2
   if(night<.99)put(ch,x,y,size,theta,c[level===0?1:0],alpha*(1-night),width)
   if(night>.01)put(ch,x,y,size,theta,c[bright],alpha*night,width)
 }
 // Several axially separated families of strands pass the lens. Each has
 // its own coordinate along the forward route; the eye can overtake them.
 function ray(j,k){
   const side=j%2?1:-1
   const theta=j*2.39996+.36
   const radius=770+117*(j%5)+22*k
   const pitch=51+(j%3)*6
   const moving=(f-500)*(-9.3)+j*397+k*201
   const first=floor((cam.z-moving+60)/pitch)
   const last=first+73
   const dimension=j%4
   const str=k===1?octets[dimension]:stack[dimension][(j+k+3)%3]
   const color=(j%5===1||j%5===3)
   const xyzAt=z=>{
     const a=theta+.00037*z*side+.21*sin(z*.00105+theta)+k*.049
     const u=radius*(1+.145*cos(z*.00168+j))
     return xyz(z,a,u)
   }
   let p=map(xyzAt(moving+first*pitch))
   for(let i=first+1;i<=last;i++){
     const z=moving+i*pitch
     const q=map(xyzAt(z))
     const x=(p[0]+q[0])*.5,y=(p[1]+q[1])*.5,depth=(p[3]+q[3])*.5
     const dx=q[0]-p[0],dy=q[1]-p[1],dist=hypot(dx,dy)
     const s=(p[2]+q[2])*.5
     p=q
     if(depth<150||depth>4200||x< -160||y< -160||x>1760||y>1060)continue
     const edge=hypot((x-800)/800,(y-450)/450)
     const dim=S(.27,.85,edge)
     if(dim<.01)continue
     const h=min(32,32*s,dist*1.45)
     const vis=S(180,470,depth)*(1-S(2300,4100,depth))*S(4.5,12,h)
     const op=vis*dim*active*cutout(x,y)*(k?.14:.21)
     if(op<.021)continue
     const dir=cos(theta)>0?-1:1
     const v=mod(i*dir,str.length)
     const ch=str[v]
     const angle=atan2(dy*dir,dx*dir)
     digit(ch,x,y,h,angle,color,k?0:/[0-9]/.test(ch)?1:2,op*S(-.39,.35,dx*dir/dist),.98)
   }
 }
 // A bank of adjacent text lines converges at the entrance of each
 // head. Depth is in model units: successive cells at a fixed spacing
 // pass the viewer as the camera gains on them. Give the two banks
 // different slopes, and let the residuals arc up to the outside.
 function tape(id,side,top){
   const h=side<0?1:0
   const twist=cam.bank*.86+.12*sin(.023*f+id)
   const a=cos(twist),b=sin(twist)
   const arc=top?-1:1
   const main=id<2
   const raw=gates2[h]
   const rise=S(514+id*3,558+id*3,f)*(1-S(652+id*5,689+id*4,f))
   if(rise<.01)return
   const targetX=800+side*(main?113:183)
   const targetY=450+arc*72
   const linked=S(551,602,f)*(1-S(620,662,f))
   const anchorX=mix(targetX,raw[0],linked*.57)
   const anchorY=mix(targetY,raw[1],linked*.54)
   const steer=(f-584)*.017+id*1.68
   const rad=(main?443:648)+69*sin(steer)
   const oblique=(main?.34:.49)+.21*sin(steer*.91)
   const baseY=arc*rad*oblique
   const baseX=side*rad
   const spool=cam.z+13.8*(f-513)-234*id
   const path=(z,rr)=>{
     const eye=z-spool
     const t=(z+id*480)*.00148
     const bend=sin(t)*81
     const x=(baseX+side*bend)*a-(baseY+rr)*b
     const y=(baseY+rr)*a+(baseX+side*bend)*b
     const focus=cam.locate([x,y,eye])
     const s=S(290,2330,eye)
     return [focus[0]+s*(anchorX-800),focus[1]+s*(anchorY-450)+arc*(116*sin(.73*t+.63*id)+49*cos(.37*t)),focus[2],eye]
   }
   for(const k of [1,-1,0]){
     if(!main&&k===1)continue
     const keys=stack[(id+(k+1))%4],axis=k+1
     const str= k>0 ? octets[id] : k<0 ? lines[id]+keys[axis] :
       (main?expressions[h*4+2]+ '    '+lines[2]+'    ':keys[id%3]+lines[id])
     const pitch=k===0?40:23
     const row=(k>0?39:k<0?-42:0)*arc
     const n0=floor((spool+255)/pitch)
     let p=path(n0*pitch,row)
     const dir=-side
     const pen=[],edge=[]
     for(let i=n0+1;i<=n0+Math.ceil(2450/pitch);i++){
        const q=path(i*pitch,row)
        const x=.5*(q[0]+p[0]),y=.5*(q[1]+p[1])
        const dx=(q[0]-p[0])*dir,dy=(q[1]-p[1])*dir
        const len=hypot(dx,dy)
        p=q
        const depth=q[3]
        if(x < -165||x>1765||y< -165||y>1065)continue
        const guide=k===0
        const height=min(len*1.5,q[2]*(guide?60:28),guide?126:54)
        const v=S(290,555,depth)*(1-S(guide?1490:1130,guide?2370:1820,depth))
        const foreground=clamp((height-27)/99)
        const vis=v*S(4,11,height)*S(-.31,.44,dx/max(1,len))*cutout(x,y)*S(.23,.80,hypot((x-800)/800,(y-450)/450))
        const op=vis*rise*(guide?(main?1:.74):.48)*(1-.57*foreground)
        const ch=str[mod(i*dir+13*id,str.length)]
        const theta=atan2(dy,dx)
        const level=guide?(/[0-9]/.test(ch)?2:1):0
        if(op>.018){
           digit(ch,x,y,height,theta,h,level,op)
           if(guide&&height>40){
              digit(ch,x+side*foreground*3.5,y+arc*foreground*1.45,height*1.009,theta,h,0,op*.34)
           }
        }
        if(guide){
          const norm=min(.57,height*.46/len)
          pen.push([x-dy*norm,y+dx*norm,op])
          edge.push([x+dy*norm,y-dx*norm,op])
        }
     }
     for(let j=1;j<pen.length;j++){
       const p=pen[j-1],q=pen[j]
       const col=h?'#FF9B67':'#AF98FF'
       const t=min(p[2],q[2])
       if(t<.002||hypot(p[0]-q[0],p[1]-q[1])>174)continue
       shape([p,q,edge[j],edge[j-1]],h?'#FF6123':'#9570FF',0,.125*t)
       shape([p,q],col,1.6,.60*t)
       shape([edge[j],edge[j-1]],col,.82,.41*t)
     }
   }
 }
 function depth(){
    if(active<.001)return
    for(let j=0;j<18;j++){
      ray(j,0)
      if(j%3===0)ray(j,1)
    }
    tape(2,-1,true);tape(3,1,false)
 }
 function frontrank(){
    if(active<.001)return
    tape(0,1,true);tape(1,-1,false)
 }
 // Type the actual value components along a weighted V path, from K to
 // the gate. Past the near clip, the same column expands off screen.
 function values(h,i,lip,to,opacity){
   if(to<.01||opacity<.025)return
   const id=h*4+i
   const data=expressions[id],amount=tr.heads[h][3][i]
   const leading=i===2
   const pitch=leading?51:41
   const offset=leading?(h?-.58:.50):.64
   const path=u=>lip(u,offset)
   const {arc,length}=arctable('v'+id,path)
   const travel=(f-565)*(17+11*sqrt(amount))+i*143+59*h
   const n0=floor(-travel/pitch)
   const end=n0+Math.ceil(length/pitch)+2
   const side=h?(i<1?1:-1):(i>1?-1:1)
   const strength=opacity*(leading?1.34:.90)
   let q=map(path(0))
   for(let n=n0+1;n<=end;n++){
     const u=arc(travel+n*pitch)
     if(u>to)break
     const p=q
     q=map(path(u))
     if(u<.018||p[3]<108||q[3]<108)continue
     const dx=q[0]-p[0],dy=q[1]-p[1],dist=hypot(dx,dy)
     const X=(q[0]+p[0])*.5,Y=(q[1]+p[1])*.5
     if(X< -145||Y< -145||X>1745||Y>1045||dist<4)continue
     const height=min(105,dist*1.53,(leading?64:52)*q[2])
     const shift=(h?1:-1)*(.84*height+3)/dist
     const x=X-dy*shift,y=Y+dx*shift
     const v=mod(n*side+(h?7:12),data.length),ch=data[v]
     const vis=S(4.8,13,height)*S(.01,.08,u)*S(0,.08,to-u)*(1-S(.82,.96,u))*S(185,440,q[3])*cutout(x,y)
     const alpha=vis*strength*S(-.35,.25,side*dx/dist)
     if(alpha<.028)continue
     const dir=atan2(side*dy,side*dx)
     digit(ch,x,y,height,dir,h,/[0-9]/.test(ch)?2:1,alpha)
   }
 }
 function gated(j,pos,m){
   if(j%2===1)return
   const envelope=S(641,667,f)*(1-S(684,705,f))
   if(envelope<.01)return
   const data=gatescript[j]
   const warm=tr.swiglu[3][j]<0
   for(let i=0;i<29;i++){
     const phase=(f-632)*.0072+(i+.38*j)*.032
     const u=.09+mod(phase,1)*.63
     const p=map(pos(u,-.7)),q=map(pos(u+.019,-.7))
     if(p[3]<145||q[3]<145)continue
     const x=p[0],y=p[1]
     const dx=q[0]-x,dy=q[1]-y,len=hypot(dx,dy)
     const size=min(66,35*p[2],len*1.39)
     const op=envelope*S(.09,.23,u)*(1-S(.54,.71,u))*cutout(x,y,false)*S(5,11,size)*S(176,490,p[3])
     const dir=j<8?-1:1
     digit(data[mod(i*dir+j,data.length)],x,y,size,atan2(dy*dir,dx*dir),warm,1,.79*op*S(-.42,.25,dx*dir/len))
   }
 }
 // Eight printed numbers peel off the end of each live basis vector.
 // They flatten into a single numerical trace as the data fans out.
 function split(i,nd,vert){
   const life=S(504+3*i,544+2*i,f)*(1-S(563,590,f))
   if(life<.002)return
   const row=tr.embedding[i]
   for(let j=0;j<8;j++){
     if(j%2===1)continue
     const t=S(512+j*2,551+j*2,f)
     if(t<.01)continue
     const tip=vert(j,1),root=nd(j),sign=row[j]<0?1:-1
     const str='['+j+'] '+fix(row[j])+'   '+fix(tr.norm1[i][j])+'  '
     const point=(k)=>{
       const r=(k+1)/str.length
       return map([tip[0]+(k+1)*18*t*(i%2===0?-1:1),tip[1]+sign*(27+80*r*t+29*sin(4*r+.024*f)),root[2]+r*235*t])
     }
     for(let k=0;k<str.length;k++){
       const p=point(k),q=point(k+.99)
       if(p[3]<160||q[3]<150)continue
       const side=i%2===0?-1:1
       const dx=(q[0]-p[0])*side,dy=(q[1]-p[1])*side
       const size=min(38,24*p[2],1.51*hypot(dx,dy))
       const al=.67*life*S(k*.038,k*.038+.31,t)*S(4,11,size)*S(0,7,dx)*cutout(p[0],p[1])*S(215,643,p[3])
       digit(str[side>0?k:str.length-1-k],p[0],p[1],size,atan2(dy,dx),sign>0,1,al)
     }
   }
 }
 return {depth,frontrank,values,gated,split}
}
