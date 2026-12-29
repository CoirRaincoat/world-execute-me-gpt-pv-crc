'use strict'
// Work on the two transparent cels before the pendant, type and paper.
// A punched zero lifts out of each cut. The three raised bits in the
// previous 01001001 leave deeper notches than their neighbours.
const {S,mix,fade,path,text,glow}=require('../Refract/paint.cjs')
const {min,max,hypot,sin,PI}=Math
const byte='01001001'
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function axis(a,b) {
  const d=max(.01,dist(a,b))
  return [(b[0]-a[0])/d,(b[1]-a[1])/d]
}

// Each new drawing has its own curved ulnar edge. Read alpha once before
// the first cut and find the half-coverage point along each inward ray.
function inkEdge({sheet,wrist,pitch,weight,x:cx,y:cy},n) {
  const c=Math.cos(pitch)/weight,s=sin(pitch)/weight
  const w=sheet.width, data=sheet.data()
  const dx=c*n[0]+s*n[1],dy=c*n[1]-s*n[0]
  const alpha=(x,y)=>{
    const a=Math.floor(x),b=Math.floor(y),j=(a+w*b)*4+3
    return mix(mix(data[j],data[j+4],x-a),mix(data[j+w*4],data[j+w*4+4],x-a),y-b)
  }
  return ([px,py])=>{
    const u=px-wrist[0],v=py-wrist[1]
    const x=cx+c*u+s*v-.5,y=cy+c*v-s*u-.5
    let prev=0
    for(let d=-72;d<=72;d++) {
      const a=alpha(x+d*dx,y+d*dy)
      if(a>=127.5)return d-1+(127.5-prev)/(a-prev)
      prev=a
    }
    return null
  }
}

function handCuts(pose) {
  const {palm,wrist,edge,cuff}=pose
  const s=dist(palm,wrist)/223
  const cuts=[]
  const [x,y]=axis(edge,cuff)
  const t=[.94*x+.34*y,.94*y-.34*x],n=[-t[1],t[0]]
  const surface=inkEdge(pose,n)
  const pos=[-.12,.025,.16,.31,.44,.58,.72,.88]
  for(let i=0;i<pos.length;i++) {
    const base=between(edge,cuff,pos[i])
    const d=surface(base)
    if(d===null)continue
    const p=[base[0]+n[0]*d,base[1]+n[1]*d]
    const k=[6,10,7,5,11,8,6,10][i]*s
    cuts.push({p,n,t,s,i,k,surface,at:[655,660,666,670,675,682,685,690][i]})
  }
  return cuts
}

function hairCuts({edge,jewel,logo}) {
  const cuts=[], pos=[.91,.79,.69,.56,.45,.29,.19,.09]
  const [x,y]=axis(edge[0],edge.at(-1))
  const t=[.98*x-.2*y,.98*y+.2*x],n=[t[1],-t[0]]
  const s=dist(edge[0],edge.at(-1))/753
  for(let i=0;i<8;i++) {
    const u=pos[i]*(edge.length-1),j=Math.floor(u)
    const p=between(edge[j],edge[j+1],u-j)
    const keep=S(68*s,145*s,dist(p,jewel))*(logo?S(82*s,149*s,dist(p,logo)):1)
    const k=[11,16,12,9,13,11,9,13][i]*s*keep
    if(k<4*s)continue
    // Leave a dark surround even at the widest point of the bloom.
    const halo=min(6*k,dist(p,jewel)-45*s-1.3*k,logo?dist(p,logo)-65*s-1.3*k:Infinity)
    cuts.push({p,n,t,s,i,k,halo,at:[675,678,683,687,692,697,702,706][i]})
  }
  return cuts
}

// Staggered groups of missing typeset cells. The long axis of a cell
// is the diagonal of the approaching write head, even on the shoulder.
const cells=[
  [[0,0,1],[1,0,1],[0,-1,1],[1,1,1],[2,0,.63],[.46,1.81,.45]],
  [[0,0,1],[0,1,1],[1,-1,1],[1,0,1],[2,0,1],[1,1,1],[2,1,.58],[1,2,.72],[2,-1.5,.41]],
  [[0,-1,1],[1,-1,1],[1,0,1],[2,0,1],[1.6,1.6,.62],[2.6,-1.2,.47]],
  [[0,0,1],[1,0,1],[2,-.61,.58],[0,1,.55]]
]

// The hand loses only material connected to the outside of the contour.
// Every column starts in clear space and ends at a different ink depth.
// The far finger, all four other digits and the wrist clasp stay intact.
function peel(P,age,k,surface,i) {
  const columns=byte[i]==='1'
    ? [[-1.72,.48],[-1.07,1.55],[-.19,2.29],[.72,1.02],[1.62,.48],[2.08]]
    : i%2 ? [[-1.14,.71],[-.55,1.74],[.36,.82],[1.2]]
          : [[-1.3,.54],[-.56,1.22],[.21,1.79],[.93,.39],[1.38]]
  const spots=[]
  for(let j=0;j<columns.length-1;j++) {
    const [lo,depth]=columns[j],hi=columns[j+1][0]
    const edge=surface(P(0,(lo+hi)/2))
    if(edge===null)continue
    const e=(edge+depth*k*S(4+1.5*j,11+1.5*j,age)-2.2)/k
    if(age<=4+1.5*j)continue
    spots.push([P(-4,lo-.05),P(e,lo-.05),P(e,hi+.05),P(-4,hi+.05)])
  }
  return spots
}

function notch(g,f,cut) {
  const {p,n,t,i,s,k,at,halo=6*k}=cut
  const age=f-at, start=S(0,8,age)
  const deep=byte[i]==='1'
  const P=(a,b)=>[p[0]+k*(a*n[0]+b*t[0]),p[1]+k*(a*n[1]+b*t[1])]
  const size=min(3.15*k,(deep?34:25)*s)
  const centre=P(1.22,0)
  const heat=(1-S(13,30,age))+.66*S(715,724,f)*(1-S(728,750,f))
  g.globalCompositeOperation='source-atop'
  fade(g,start,()=>{
    glow(g,...centre,halo,halo,deep?'#ff7035':'#ac7cf4',.57*heat)
    fade(g,1-S(8,14,age),()=>text(g,age<6?byte[i]:'0',...centre,size,deep?'#ffca8e':'#fff1cd'))
  })
  const spots=cut.surface?peel(P,age,k,cut.surface,i):cells[deep?1:i%4].map(([a,b,r],j)=>{
    const u=S(4+j*.96,9+j*.96,age)
    if(u<=.002)return null
    const h=(.52*k*r+1)/k*u
    const v=r*.52*u
    const y=i%2 ? b : -b
    return [P(a-h,y-v),P(a+h,y-v),P(a+h,y+v),P(a-h,y+v)]
  }).filter(Boolean)
  for(const spot of spots){
    const loop=spot.concat([spot[0]])
    path(g,loop,'#bf786aa8',3*s)
    fade(g,heat,()=>path(g,loop,'#fff0ba',1.65*s))
  }
  g.globalCompositeOperation='destination-out'
  for(const spot of spots)path(g,spot,'#000')
  return {centre,size,...cut}
}

function release(g,clock,alpha,cut) {
  const {centre:[x,y],n,t,i,s,size,at}=cut
  const age=clock-at-8
  const u=min(1,max(0,age/35))
  const visibility=alpha*S(0,6,age)*(1-S(20,35,age))
  if(visibility<.005)return
  const deep=byte[i]==='1', bent=sin(u*PI)*(i%2?1:-1)
  const travel=(117+i%3*19)*s*u, curl=9*s*bent
  const xx=x-travel*(.55*n[0]+.6)+curl*t[0]
  const yy=y-travel*(.55*n[1]+.17+.55*u)+curl*t[1]
  fade(g,visibility,()=>{
    g.translate(xx,yy)
    g.rotate(.1*bent-.54*u)
    const k=1-.33*u
    g.scale(k,k)
    text(g,'0',0,0,size,deep?'#76345f':'#3b2057')
    const q=(r,h)=>[size*(r*n[0]+h*t[0]),size*(r*n[1]+h*t[1])]
    const chip=(a,b,r,c)=>path(g,[q(a-r,b-r),q(a+r,b-r),q(a+r,b+r),q(a-r,b+r)],c)
    fade(g,1-S(12,28,age),()=>{
      chip(.47+u,.28+.54*bent,.16,'#3f285c')
      if(deep)chip(-.39-.94*u,-.52-.85*u,.12,'#b45e3e')
    })
  })
}

function erase(g,f,kind,anchors) {
  if(f<(kind==='hand'?655:675))return
  const cuts=kind==='hand'?handCuts(anchors):hairCuts(anchors)
  // Stop both the peeling and the flight as the pendant flares. Only
  // the loose type fades. The missing ink survives the rejection.
  const u=min(1,max(0,(f-714)/14))
  const clock=f<714?f:714+14*u-7*u*u
  g.save()
  g.lineJoin='miter';g.miterLimit=2.4
  const chips=cuts.filter(c=>f>c.at).map(c=>notch(g,f,c))
  g.globalCompositeOperation='source-over'
  if(f<752)for(const chip of chips)release(g,clock,1-S(733,752,f),chip)
  g.restore()
}

module.exports={erase}
