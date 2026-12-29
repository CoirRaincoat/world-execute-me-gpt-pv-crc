'use strict'
// The Bodoni outlines wind clockwise on screen, with the counter reversed.
// Cache points in type space so the samples never slide as the camera turns.
const contours = new WeakMap()
function outlines(glyph) {
  if (contours.has(glyph)) return contours.get(glyph)
  const loops = []
  let loop
  for (const [op,p] of glyph) {
    if (op === 'M') { loop = [p]; loops.push(loop) }
    if (op === 'L') loop.push(p)
    if (op === 'Q') {
      const [x,y] = loop.at(-1), [u,v,X,Y] = p
      // Bound the chord error of each quadratic below .022 type units.
      const n = Math.max(4, Math.ceil(Math.sqrt(Math.hypot(x-2*u+X,y-2*v+Y)/.088)))
      for (let i=1; i<=n; i++) {
        const t=i/n, s=1-t
        loop.push([s*s*x+2*s*t*u+t*t*X,s*s*y+2*s*t*v+t*t*Y])
      }
    }
    if (op === 'Z') {
      const [x,y]=loop.at(-1)
      if (x===loop[0][0] && y===loop[0][1]) loop.pop()
    }
  }
  contours.set(glyph,loops)
  return loops
}

function walls(loop, xyz, depth, inner) {
  const points=loop.map(([x,y])=>({x,y,f:xyz(x,y,0),b:xyz(x,y,-depth)}))
  const edges=points.map((a,i)=>{
    const c=points[(i+1)%points.length]
    const dx=c.f[0]-a.f[0], dy=c.f[1]-a.f[1]
    const ex=a.b[0]-a.f[0], ey=a.b[1]-a.f[1]
    if (dx*ey-dy*ex>=0) return null
    const len=Math.hypot(c.x-a.x,c.y-a.y)
    return {a,c,nx:(c.y-a.y)/len,ny:(a.x-c.x)/len}
  })
  // Split at the silhouette. Each continuous run is one filled path,
  // avoiding the hairline gaps between independently antialiased quads.
  const start=edges.indexOf(null), runs=[]
  let run
  for (let i=1;i<=edges.length;i++) {
    const e=edges[(start+i)%edges.length]
    if (!e) { run=null; continue }
    if (!run) {
      run={points:[e.a],edges:[],inner,z:0}
      runs.push(run)
    }
    run.points.push(e.c)
    run.edges.push(e)
    run.z+=(e.a.f[3]+e.c.f[3])*.5
  }
  for (const r of runs) r.z/=r.edges.length
  return runs
}

function finish(g, {points,edges,inner}) {
  const mid=points[points.length>>1]
  const dx=mid.b[0]-mid.f[0],dy=mid.b[1]-mid.f[1]
  const width=Math.hypot(dx,dy)
  if (width<.03) return
  // Project the normals' highlights across the wall, perpendicular to the
  // sightline through its thickness. Highlights turn with the actual view.
  const ux=-dy/width, uy=dx/width, origin=points[0].f
  const dist=p=>(p[0]-origin[0])*ux+(p[1]-origin[1])*uy
  const span=dist(points.at(-1).f)
  if (span<.01) return
  const stone=g.createLinearGradient(origin[0],origin[1],origin[0]+ux*span,origin[1]+uy*span)
  let prev=0
  for (const {a,c,nx,ny} of edges) {
    const t=Math.max(prev,Math.min(1,(dist(a.f)+dist(c.f))/(2*span)))
    const normal=-.55*nx-.835*ny
    const spec=Math.exp(-105*(normal-.87)**2)
    const light=(.41+.39*normal+.36*spec+.15*Math.exp(-70*(normal+.38)**2))*(inner ? .66 : 1)
    const rgb=[49+108*light,31+104*light,89+139*light].map(Math.round)
    stone.addColorStop(t,'rgb('+rgb.join(',')+')')
    prev=t
  }
  g.beginPath()
  g.moveTo(origin[0],origin[1])
  for (let i=1;i<points.length;i++) g.lineTo(points[i].f[0],points[i].f[1])
  for (let i=points.length-1;i>=0;i--) g.lineTo(points[i].b[0],points[i].b[1])
  g.closePath()
  g.fillStyle=stone
  g.fill()
  // Reflected light along the back lip and a soft bevel under the enamel.
  // Trace each highlight in depth space to follow foreshortening on curves.
  const k=Math.min(4,mid.f[2]), strength=Math.min(1,width/5)
  g.save()
  g.globalAlpha*=strength
  function at({f,b},t) {
    g.lineTo(f[0]+t*(b[0]-f[0]),f[1]+t*(b[1]-f[1]))
  }
  function band(start,end,color) {
    g.beginPath()
    for (const p of points) at(p,start)
    for (let i=points.length-1;i>=0;i--) at(points[i],end)
    g.closePath()
    g.fillStyle=color
    g.fill()
  }
  const unit=Math.min(.075,(.48*k+.32)/width)
  band(.89,1,'#1F143C56')
  band(1-unit,1,inner?'#C7ABFF91':'#E3D3FFDC')
  band(.81,.81+unit*.6,'#DAC4FF57')
  band(0,.155,'#D4BEFF31')
  band(0,.082,'#DECBFF32')
  band(0,.039,'#F4DCFF88')
  g.restore()
}

module.exports=function volume(g,glyph,xyz,depth) {
  if (depth<=.01 || g.globalAlpha<=.001) return
  const runs=outlines(glyph).flatMap((loop,i)=>walls(loop,xyz,depth,i>0))
  g.save()
  g.lineJoin='round'
  for (const run of runs.sort((a,b)=>a.z-b.z)) finish(g,run)
  g.restore()
}
