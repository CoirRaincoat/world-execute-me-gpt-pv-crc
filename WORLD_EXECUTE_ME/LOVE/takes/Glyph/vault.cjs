'use strict'
// The vault is made only of type. Each cell is fixed on a curved strip
// in world space. The lens passes between the strips twice.
const {createCanvas}=require('@napi-rs/canvas')
const {S,E,clamp,mix}=require('../Legato/draw.cjs')
const {steps}=require('../Learn/trace.json')
const {abs,min,max,sin,cos,hypot,floor,ceil}=Math
const tr=steps[0]
const mod=(v,d)=>((v%d)+d)%d
const fixed=v=>(v<0?'-':'+')+abs(v).toFixed(4)
const row=a=>a.map(fixed).join(' ')+'  '
const density=' .:-=+*#%@'

// Each strip belongs to one input. The near rows are the original values
// on entry, then the weighted V coordinates from the two attention heads.
const data=tr.embedding.map((x,i)=>{
  const values=tr.v[i].map((v,k)=>v*tr.heads[k>>2][3][i])
  return [x,values].map((a,leg)=>{
    const span=max(...a.map(abs))
    const key=leg?'A*V':'X'
    const raw=leg?tr.v[i]:tr.norm1[i]
    const relief=a.map(v=>{
      const t=abs(v)/span
      return Array.from({length:8},(_,j)=>density[floor(9*t*(1-abs(j-3.5)/4.5))]).join('')
    }).join('')
    return [row(a),key+'['+i+'] '+row(a),row(raw),relief,
            (leg?'V':'K')+'['+i+'] '+row(leg?tr.v[i]:tr.k[i])]
  })
})

// Cache the individual cells. The native drawing context may copy the
// whole source for each draw, so a large sprite sheet would be costly.
const ink=['#45349B','#AA422B','#AC96FF','#F8F3FF','#FFAE76','#FFE1B9']
const atlas=[]
const cellW=52,cellH=76,em=64
function glyph(id,c){
  const key=id*128+c.charCodeAt(0)
  if(atlas[key])return atlas[key]
  const tile=createCanvas(cellW,cellH)
  const ctx=tile.getContext('2d')
  ctx.fillStyle=ink[id]
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.font='bold '+em+'px "Cascadia Mono"'
  ctx.fillText(c,cellW*.5,cellH*.5)
  atlas[key]=tile
  return tile
}

// Centre of the passage at fixed world depths. Off-axis bends cause the
// eye to see the front of one sheet and then to skim past the next.
const axis=[
  [-1300,-278,62],[-750,-180,0],[-55,40,-80],[820,490,-165],
  [1200,380,-170],[1500,-180,30],[2420,245,130],[3590,742,80],
  [5350,705,-153],[6800,745,-189],[11000,745,-189]
]
function center(z){
  let i=1
  while(i<axis.length-1&&axis[i][0]<z)i++
  const a=axis[i-1],b=axis[i],l=axis[max(0,i-2)],r=axis[min(axis.length-1,i+1)]
  const h=b[0]-a[0],t=clamp((z-a[0])/h)
  const interpolate=k=>mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*h*(
    (1-t)*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0]))
  return [interpolate(1),interpolate(2)]
}

// angle, radius, row spacing along Z, twist, ink temperature, input index.
// The amber and violet banks exchange sides on the way to the rotor.
const outside=[
  [3.26,710,59,-1,0,0],[.21,766,60,-1,0,2],
  [2.17,679,53,1,1,1],[5.03,644,53,1,0,3],
  [4.04,905,49,1,0,2],[.99,852,49,1,1,0]
]
const inside=[
  [5.67,386,66,1,0,3],[2.44,373,67,1,1,0],
  [3.59,246,98,-1,0,2],[.45,280,93,-1,0,1]
]
// [distance across the sheet, text source, height, intensity, stride].
const ribs=[[0,1,65,.83,1],[61,2,34,.54,.62],[-59,4,34,.47,.62],
            [-95,3,35,.64,.54],[98,3,33,.54,.54]]
const rails=[[0,0,119,1,1],[96,2,44,.64,.51],[-89,3,50,.80,.49]]

module.exports=function vault(g,n,cam,signal,front){
  if(n<=502||n>=690)return
  const enter=E(520,544,n)*(1-E(560,575,n))
  const exit=E(627,640,n)*(1-E(657,671,n))
  const focus=E(559,575,n)*(1-E(627,640,n))
  const active=front?enter+exit:E(502,537,n)*(1-E(664,690,n))
  if(active<.001)return
  const night=S(526,550,n)
  const sets=front?inside:outside
  const styles=front?rails:ribs
  const baseAlpha=g.globalAlpha
  const map=cam.map
  g.save()
  for(let j=0;j<sets.length;j++){
    const [theta,radius,step,twist,warm,token]=sets[j]
    const size=front&&j<2?.72:1
    const hero=front&&j>=2
    const lead=j===2?enter:exit
    const power=active*(front?(hero?.57+.40*lead:.64):.58-.17*focus)
    // The passage bends under the glass so we see the data beyond it.
    // Every row has a stable index and the same drift as its neighbours.
    const phase=step*(j*4.61+.49)
    const drift=phase-(n-520)*(front?7.5:3.6)
    function point(z,offset){
      const c=center(z)
      const phi=theta+twist*(.34*sin(z*.00174+.7*j)+.00029*z)
      const r=radius*(1+.19*sin(.00256*z+1.6*j))
      const d=offset*size
      const side=sin(phi),top=cos(phi)
      return map([c[0]+r*top-d*side,c[1]+.81*r*side+d*top,z])
    }
    for(const [y,id,height,opacity,stride] of styles){
      const pitch=step*stride
      const first=floor((cam.z-drift-260)/pitch)
      const last=ceil((cam.z-drift+(front?2280:4070))/pitch)
      // The two alphabets meet at a fixed cell in the moving material.
      // A time switch here would retype the entire background in one frame.
      const split=ceil((2700-phase)/pitch)
      const sign=cos(theta)>0?-1:1
      const f0=drift+pitch*first
      let next=point(f0,y)
      for(let k=first;k<last;k++){
        const a=next
        next=point(drift+pitch*(k+1),y)
        const str=data[token][k<split?0:1][id]
        const c=str[mod(k*sign+j*11,str.length)]
        if(c===' ')continue
        const z=(a[3]+next[3])*.5
        if(z<98||min(a[3],next[3])<65)continue
        const x=(a[0]+next[0])*.5,b=(a[1]+next[1])*.5
        const dx=(next[0]-a[0])*sign,dy=(next[1]-a[1])*sign
        const dist=hypot(dx,dy)
        const h=min(1.56*dist,(a[2]+next[2])*.5*height*size,hero?324:169)
        if(h<5.4||x<-.62*h||x>1600+.62*h||b<-.62*h||b>900+.62*h)continue
        const u=abs(x-800)/800,v=abs(b-450)/450
        const reach=max(u,v)
        const margin=hypot(x-signal[0],b-signal[1])-.33*h
        const open=front?S(.20,.53,reach):mix(.32,1,S(.17,.78,reach))
        const clear=mix(1,.075+.925*S(.66,.94,reach),focus)
        const vis=S(100,front?240:400,z)*(1-S(front?1180:2220,front?2150:3960,z))
        const rim=front?1-.28*S(631,638,n)*(1-S(645,651,n)):1
        const op=power*opacity*open*clear*vis*S(5.4,12,h)*S(70,177,margin)*rim
        if(op<.014)continue
        const inkDay=warm?1:0
        const bright=(hero&&id===0)||c==='+'||c==='-'||c==='#'
        const inkNight=(warm?4:2)+(bright?1:0)
        const scale=h/em,ux=dx/dist,uy=dy/dist
        g.save()
        g.transform(scale*ux,scale*uy,-scale*uy,scale*ux,x,b)
        function print(color,alpha,offset=0){
          if(alpha<.008)return
          g.globalAlpha=baseAlpha*alpha
          g.drawImage(glyph(color,c),-cellW/2+offset,-cellH/2)
        }
        if(h>87&&front){
          const blur=S(87,222,h)
          print(warm?4:2,.24*op*blur,sign*6)
          print(warm?4:2,.14*op*blur,sign*13)
        }
        print(inkDay,op*(1-night))
        print(inkNight,op*night)
        g.restore()
      }
    }
  }
  g.restore()
}
