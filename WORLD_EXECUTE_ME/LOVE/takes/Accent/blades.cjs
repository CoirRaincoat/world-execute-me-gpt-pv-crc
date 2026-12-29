'use strict'
// Four pairs of counter-rotating ranks. Each of the sixteen leaves is a
// typeset strip in world space. Neither its face nor its edge is a polygon.
const {createCanvas}=require('@napi-rs/canvas')
const {painter,S,E,clamp,mix}=require('../Legato/draw.cjs')
const {sin,cos,PI,sqrt,hypot,abs,exp,min,max,atan2,floor}=Math
const sample=require('../Learn/trace.json').steps[0]
const cold=['#835CF3','#AB8FFF','#D2C3FF','#F3EFFF']
const hot=['#F6653B','#FF9253','#FFC18B','#FFF0CE']
const fix=x=>(x<0?'-':'+')+abs(x).toFixed(4)
const cells=Array.from({length:16},(_,j)=>{
  const g=sample.gate[3][j],b=sample.up[3][j],h=g/(1+exp(-g)),v=sample.swiglu[3][j]
  if(abs(h*b-v)>1e-6)throw Error('SwiGLU product mismatch at '+j)
  const name='['+String(j).padStart(2,'0')+']'
  const body='silu('+fix(g)+')*'+fix(b)+'='+fix(v)
  const tap=name+' '+fix(h)+' * '+fix(b)+' '
  return {v,body,tap,palette:v<0?hot:cold,result:fix(v),rows:[
    '>>>+====>>>+====',name+' '+fix(v)+'  ',body+'  ',tap+' :: ',
    '~~:..::==++#%#++==::..:', 'up'+name+'='+fix(b)+'  ',
    'silu('+fix(g)+')='+fix(h)+'  ','[]..:://::..[]','gate'+name+'='+fix(g)+' ',
    '0123++#*#++3210','>>>    >>>   >>> '
  ]}
})

// Cache individual letters. On Skia a tiny source rectangle of a large
// mutable canvas can trigger a copy of the whole surface on every draw.
const glyphs=new Map()
function bitmap(ch,color){
  const key=ch+color
  if(glyphs.has(key))return glyphs.get(key)
  const c=createCanvas(64,100),d=c.getContext('2d')
  d.fillStyle=color;d.font='bold 84px "Consolas"'
  d.textAlign='center';d.textBaseline='middle'
  d.fillText(ch,32,50)
  glyphs.set(key,c)
  return c
}
function stamp(g,ch,x,y,em,theta,color,a,compression=1){
  if(ch===' '||em<3.2||a<.018||x< -em||x>1600+em||y< -em||y>900+em)return
  const canvas=bitmap(ch,color)
  g.save()
  g.globalAlpha*=min(1,a)
  g.translate(x,y);g.rotate(theta)
  g.scale(em/84,em/84*compression)
  g.drawImage(canvas,-32,-50)
  g.restore()
}
// Depth, time at the eye, angle of the slit, vertical offset at the signal,
// upper and lower leading edges followed by the two trailing edges.
const ranks=[
  [6160,672,-.78,213,[13,4,1,2]],
  [6780,679,.22,108,[8,0,6,3]],
  [7350,688,-1.14,-20,[7,10,9,11]],
  [8000,699,.24,-45,[15,5,12,14]]
]
const bright=[1,.97,1,.82,.76,.84,.89,.65,.76,.56,.79]
const level=[3,2,3,1,1,1,2,1,1,0,2]
const size=[1,1,1.48,1,1,1,1,1,1,1,1]
const mod=(x,n)=>((x%n)+n)%n
const fadeAt=(p,q)=>.17+.83*S(37,125,hypot(p[0]-q[0],p[1]-q[1]))

const {spin,read}=require('./tempo.cjs')
module.exports=function blades(g,n,cam,point2,t){
  if(t<=638||t>=720)return
  const {glow}=painter(g),{map}=cam
  const active=S(645,657,n)*(1-S(698,706,n))
  // Retire the passing fascia before the product settles. The small
  // output values continue moving from either side of the red cursor.
  const surround=(1-.42*S(665,673,t))*(1-S(691,703,t))
  const space=require('../Breath/proof.cjs')(g,read(t),point2,stamp)
  // A sparse depth buffer dims far-side letters behind each blade.
  // No opaque fill is drawn: the paper and all its edges remain type.
  const depthMap=new Float32Array(102*59).fill(1e6),stamps=[]
  function record(x,y,r,z){
    const x0=max(0,floor((x-r)/16)),x1=min(101,1+floor((x+r)/16))
    const y0=max(0,floor((y-r)/16)),y1=min(58,1+floor((y+r)/16))
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const idx=j*102+i
      if(z<depthMap[idx])depthMap[idx]=z
    }
  }
  function visible(x,y,z){
    const u=clamp(x/1600)*100,v=clamp(y/912)*57
    const i=floor(u),j=floor(v),idx=j*102+i
    const light=k=>1-.93*S(110,305,z-depthMap[idx+k])
    return mix(mix(light(0),light(1),u-i),mix(light(102),light(103),u-i),v-j)
  }
  const first=map([745,-189,8270])
  glow(first,580,'#7351EE',.27*active*(1-S(684,702,n)))
  output()
  for(let i=3;i>=1;i--){
    const [depth,pass,tilt,rise,ids]=ranks[i]
    const d=depth-cam.z
    if(d< -660||d>3710)continue
    const a=active*S(-580,30,d)*(1-S(1840,3580,d))*(.028+.65*S(663,675,n))
    if(a<.001)continue
    const turn=(i%2?1:-1)*(.085*sin((n-pass)*.096)+.16*E(pass-11,pass,n))
    const c=cos(tilt+turn),s=sin(tilt+turn)
    const center=rise*(1-S(pass-14,pass-2,n))
    const world=(x,y,z)=>[745+c*x-s*y,-189+center+c*y+s*x,depth+z]
    for(let k=3;k>=0;k--)leaf(ids[k],k)

    function leaf(j,k){
      const {v,palette,rows}=cells[j]
      const sign=k%2?1:-1,back=k>=2
      const side=(i%2?-1:1)*sign*(back?-1:1)
      const clock=n-pass-(back?1.5:0)-sign*1.2
      const power=min(1,sqrt(abs(v)))
      const roll=E(-13,-2,clock)
      const flick=E(-8,1,clock)
      const z0=back?212:sign*66
      const extend=(back?300:545)+130*power
      const span=extend+1350
      const axis=(u,v)=>{
        // A twisted leading edge and a cambered surface. The outside end
        // passes edge-on a few frames before the free tip of each blade.
        const twist=-.37+.55*u+.23*sin(PI*u)+1.72*roll
        const x=side*(span*u-extend+flick*605*(1-u)**2)
        const curve=31+u*u*(367+135*power)+64*sin(PI*u)
        const y=sign*(curve+(back?389:0)+v*cos(twist)+flick*(65+90*u))
        const z=z0-130*sin(PI*u)+v*sin(twist)+flick*134*(1-u)
        return map(world(x,y,z))
      }
      const alone=axis(.36,85)
      const light=a*(back?.69:1)*(.82+.18*power)*(.38+.67*S(2320,1090,d))
      if(alone[3]>240&&alone[0]>-460&&alone[0]<2060){
        glow(alone,min(486,286*alone[2]),palette[0],.26*surround*light*S(230,620,alone[3]))
      }
      for(let r=10;r>=0;r--){
        const em=35*size[r],step=em*.585
        const h=(r+.5)*32+(r>=3?18:r===2?9:0)
        const text=r===0&&side>0?rows[0].replaceAll('>','<'):rows[r]
        const start=(r/11)**.91*.68
        const stop=.99-.13*abs(r/10-.62)
        const count=floor((stop-start)*span/step)
        let p=axis(start,h)
        for(let k=0;k<count;k++){
          const u=start+(k+1)*step/span
          const q=axis(u,h)
          const dx=(q[0]-p[0])*side,dy=(q[1]-p[1])*side
          const x=(p[0]+q[0])*.5,y=(p[1]+q[1])*.5
          const z=(p[3]+q[3])*.5,scl=(p[2]+q[2])*.5
          p=q
          if(z<90||x< -175||x>1775||y< -175||y>1075)continue
          const theta=atan2(dy,dx)
          const pitch=hypot(dx,dy)
          const edge=axis(u,h+1)
          const shape=clamp(abs((edge[1]-q[1])*dx-(edge[0]-q[0])*dy)/max(.01,pitch*scl))
          const font=min(em*scl*1.04,pitch*1.80,188)
          const cull=S(92,217,z)*S(3.8,10,font)*(1-.34*S(105,185,font))
          const sheen=exp(-((u+clock*.075+.10)**2)/.023)
          const cut=space(x,y)
          const opacity=surround*light*bright[r]*cull*(.94+.31*sheen)*fadeAt([x,y],point2)*cut
          const fold=r===2?.50+.50*shape:shape
          const l=min(3,level[r]+(sheen>.46?1:0))
          const ch=text[mod((side>0?k:count-1-k)+(r===2?0:4*r+j*7),text.length)]
          if(fold>.11)record(x,y,font*.58,z)
          if(ch!==' '&&fold>.13)stamps.push([ch,x,y,font,theta,palette[l],opacity*S(.13,.55,fold),fold,z])
        }
      }
    }
  }
  for(const [ch,x,y,em,phi,color,a,h,z] of stamps){
    stamp(g,ch,x,y,em,phi,color,a*visible(x,y,z),h)
  }
  if(t<680)require('./fan.cjs')(spin(t),cam,point2,cells,stamp,g,painter,space)
  space.paint?.()

  // The folded products settle into the receiving baseline. Keep their
  // order fixed through the move so adjacent components never swap places.
  function output(){
    const life=S(675,693,n)*(1-S(699,711,t))
    if(life<.001)return
    const end=E(694,713,t)
    const anchor=map([760,-186,9120])
    for(let j=0;j<16;j++){
      const {result,palette,v}=cells[j]
      const line=(result+' ').repeat(6)
      const y=(floor(j/2)-3.5)*(1-end)
      const spread=(.67+.33*sqrt(abs(v)))*life
      let last=null
      for(let k=0;k<=line.length;k++){
        const u=k/line.length
        const side=j%2?1:-1
        const x=(u-1)*(1660-1420*end)*side
        const p=map([760+x,-186+x*.15+y*202*(1-u)+107*side*sin(PI*u)*(1-end),8660+460*u])
        p[0]+=(point2[0]-anchor[0])*u
        p[1]+=(point2[1]-anchor[1])*u
        if(last){
          const dx=p[0]-last[0],dy=p[1]-last[1]
          const em=min(54*p[2],hypot(dx,dy)*1.62,193*p[2]*(1-u)*(1-end))
          stamp(g,line[side>0?k-1:line.length-k],last[0],last[1],em,atan2(side*dy,side*dx),palette[2],
            spread*space(last[0],last[1])*fadeAt(last,point2)*(.24+.61*sin(PI*u))*(1-.51*end))
        }
        last=p
      }
    }
  }
}
