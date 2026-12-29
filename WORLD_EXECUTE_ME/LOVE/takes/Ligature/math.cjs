'use strict'

// Continual transfers. The catalogue becomes a stroke, the enclosing
// stroke a length, the length a travelling baseline and then a tangent.
const {E,mix,catalogue,orbit,sine}=require('./math-paths.cjs')
const {Path2D}=require('@napi-rs/canvas')
const {sin,cos,PI,atan2,tan,max,min}=Math,tau=2*PI
const milk='#FFF6E9',lilac='#D7C9FF',ember='#FFA06C',hot='#FFC095'
const between=([x,y],[a,b],u)=>[mix(x,a,u),mix(y,b,u)]
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const turn=(x,y,d,a)=>[x+d*cos(a),y+d*sin(a)]
const clock=f=>(a,b)=>E(a,b,f)
const windowAt=(f,c)=>E(c.start,c.start+11,f)*(1-E(c.end-12,c.end,f))
function ink(g,a,fn){
  if(a<.003)return
  g.save();g.globalAlpha*=min(a,1);fn();g.restore()
}
function path(g,pts,col,w,a=1){
  ink(g,a,()=>{
    g.beginPath();g.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
    g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.strokeStyle=col;g.stroke()
  })
}
function glint(g,[x,y],r,col,a=1){
  ink(g,a,()=>{
    const grad=g.createRadialGradient(x,y,0,x,y,r*5)
    grad.addColorStop(0,col+'EC');grad.addColorStop(.25,col+'5E');grad.addColorStop(1,col+'00')
    g.fillStyle=grad;g.fillRect(x-r*5,y-r*5,10*r,10*r)
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=milk;g.fill()
  })
}
function tint(t){
  const v=[226,214,255].map((u,i)=>Math.round(mix(u,[255,172,119][i],t)))
  return 'rgb('+v.join(',')+')'
}
function verse(g,H,c,x,y,w,size,a,rows=false,angle=0){
  if(a<.003)return
  const words=c.en.split(' '),split=c.hit[0]
  const front=words.slice(0,split).join(' '),key=words.slice(split).join(' ')
  const m=H.en(g,front,0,0,size,{alpha:0}),n=H.en(g,key,0,0,size,{alpha:0,italic:true})
  const scale=min(1,w/(rows?max(m,n):m+n+size*.25))
  ink(g,a,()=>{
    g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
    H.en(g,front,rows?0:-(n+size*.25)/2,0,size,{color:milk})
    H.en(g,key,rows?0:(m+size*.25)/2,rows?1.09*size:0,size,{italic:true,color:hot})
  })
}

// Keep the original contours, including the hole in 占. Only the four
// separate bottom strokes leave the character and fly back into the ball.
const contours=require('./cache/glyphs.json')['点'].d.match(/M[^Z]+Z/g)
const top=new Path2D(contours.slice(0,2).join(''))
const strokes=[5,3,2,4].map(i=>new Path2D(contours[i]))
function four(g,f,star,x,y,size,color,a){
  const e=clock(f),s=size/1000
  function put(p,px,py,z,alpha){
    ink(g,alpha,()=>{
      g.translate(px,py);g.scale(s*z,s*z);g.lineJoin='round'
      g.strokeStyle='#100B2599';g.lineWidth=2.4/(s*z);g.stroke(p)
      g.fillStyle=g.strokeStyle=color;g.lineWidth=8;g.fill(p);g.stroke(p)
    })
  }
  put(top,x,y,1,a)
  for(const [j,offset] of [-351,-91,128,362].entries()){
    const start=e(1793+j*2,1809+j*2),leave=e(1854+j*3,1878+j*3)
    const u=start*(1-leave),v=1-u
    const life=e(1791+j*2,1798+j*2)*(1-e(1871+j*2,1880+j*2))
    const source=star(j),seat=[x+s*offset,y+331*s]
    function pos(t){
      const q=between(seat,source,t)
      q[1]+=sin(PI*t)*(leave>0?35+j*6:-72-j*13)
      return q
    }
    const p=pos(v),z=.14+.86*u
    const tail=sin(PI*u)
    if(tail>.01){
      path(g,samples(16,k=>pos(v+min(.18,v,u)*k*(leave>0?-1:1))),hot,3.6,life*tail*.83)
    }
    // The four strokes leave an impression before the rest breaks up.
    if(v>0)put(strokes[j],x,y,1,.78*v*a)
    put(strokes[j],p[0]-offset*s*z,p[1]-331*s*z,z,life)
    glint(g,p,4.6+2.5*v,ember,life*(.38+.62*v+.34*e(1825+j*3,1841+j*2)))
  }
}

// One contour sample for every real angular station in the plate.
// Keep station order through all three stages, including the cue boundary.
function pointSet(g,f,c,H){
  const e=clock(f),second=c.id==='m2',a=windowAt(f,c)
  const launch=e(1787,1814),pivot=e(1869,1902),give=e(1928,1976)
  const rise=e(1796,1832),cx=293+13*rise-34*pivot,cy=269-34*rise+411*pivot-38*give
  const size=175+16*e(1824,1841)-28*pivot
  const r=second?e(1887,1905)*(1-e(1979,1998)):e(1797,1813)*(1-e(1869,1881))
  const ch=second?c.zh.slice(4,6):c.zh.slice(5)
  const arch=second?0:-.023+.021*rise
  const halo=e(1787,1801)*(1-e(1945,1986))
  H.haze(g,cx,cy,505,378,false,.94*halo)
  const presence=a*(second?1-e(1981,1998):1)
  H.zh(g,c.zh.slice(0,second?4:5),cx,cy-148+(second?16:0),second?78:73,
    {color:milk,track:second?10:6,angle:arch,alpha:presence,haze:.46})
  if(second){
    const offer=e(1894,1927)
    H.zh(g,c.zh.slice(6),459+33*offer,cy+4,74,{vertical:true,alpha:presence*e(1891,1903),color:milk,haze:.57})
  }
  const {ring,star}=catalogue(f-1791),dissolve=e(1974,2008)
  const base0=['点','集'],base1=['维','度']
  for(let j=0;j<2;j++){
    const from=H.dots(base0[j]),to=H.dots(base1[j])
    const x=cx-26*pivot+(j-.5)*(size+18+9*sin(pivot*PI))
    const pick=second?e(1932+8*j,1956+5*j):e(1820+8*j,1841+6*j)
    const col=j===0?tint(pick):milk
    const particle=e(1787,1794)*(1-e(2000,2008))
    const scatter=1-r+.9*give*(1-e(1963,1986))
    const dots=[]
    for(let i=0;i<128;i++){
      const u=i/128,k=i+128*j
      const v=(1+sin(k*133.47))*.5
      const p=from[Math.floor(u*from.length)],q=to[Math.floor(u*to.length)]
      const k1=e(1787+6*v,1807+9*v)
      const k2=e(1867+v*11,1894+v*13)
      const k3=e(1972+v*7,2001+v*7)
      const [dx,dy]=between(p,q,k2)
      // Flatten the front of the moving shell into the four bottom strokes
      // of 点. A second compression sends the characters back to the rim.
      const h=sin(PI*k2),angle=k*2.399+1.95*k1
      const px=x+size*dx*.001+(1-k1)*cos(angle)*310+(j?1:-1)*h*(80+55*v)
      const py=cy+size*dy*.001+(1-k1)*sin(angle)*280+h*(v-.5)*118
      const pos=between([px,py],ring((k+126)%256),k3)
      pos[1]-=145*sin(k3*PI)*(j?1:-1)
      const rad=1.8+1.3*v+1.3*(1-r)
      dots.push([...pos,rad])
    }
    ink(g,particle*min(1,.11+scatter),()=>{
      g.beginPath()
      for(const [dx,dy,r] of dots){g.moveTo(dx+r,dy);g.arc(dx,dy,r,0,tau)}
      g.fillStyle=j?lilac:hot;g.fill()
    })
    if(dissolve>0||pivot>0&&pivot<1||launch<1){
      for(let k=0;k<128;k+=21)glint(g,dots[k],3.45,j?lilac:ember,particle*scatter)
    }
    if(!second&&j===0)four(g,f,star,x,cy,size,col,r)
    else H.zh(g,ch[j],x,cy,size,{alpha:r,color:col,weight:8})
  }
  const enY=cy+(second?142:144+71*e(1844,1862))
  H.haze(g,cx,enY+(second?25:0),422,113,false,.68*a*(1-give))
  verse(g,H,c,cx,enY,second?501:492,second?52:53,presence,second)
}

// The counter of 圆 sits in a box made from the 96 orbital stations.
// The box first recovers its circular shape, then opens at the seam.
function enclosure(g,f,H){
  const e=clock(f),t=f-1791,ring=orbit(t)
  const pull=e(2005,2032),round=.30*e(2033,2066)+.70*e(2072,2104),open=e(2092,2129)
  const r=130+8*round+11*sin(open*PI)
  const z=e(2153,2180),center=[298+8*pull,526-42*round]
  const target=[301+33*z,473-262*z]
  function at(u){
    const angle=tau*(u-.5),x=sin(angle),y=-cos(angle)
    const k=mix(1/Math.pow(x**8+y**8,1/8),1,round)
    const px=center[0]+r*x*k,py=center[1]+r*y*k
    const p=between(ring.at(u-.5),[px,py],pull)
    return between(p,[target[0]+(u-.5)*146,target[1]-5],open)
  }
  const alpha=e(2002,2011)*(1-e(2130,2140))
  const pts=samples(96,at)
  path(g,pts,lilac,1.7+8.6*pull-4*open,alpha*.92)
  const head=ring.wind
  path(g,pts.slice(0,1+Math.floor(96*head)),hot,3+8*pull-5*open,alpha)
  if(open<1){
    for(let i=0;i<96;i+=3){
      glint(g,pts[i],i%12===0?4.2:2.35,i/96<head?ember:lilac,alpha*(1-open))
    }
    glint(g,at(head),6,ember,alpha*(1-open))
  }
  const inner=e(2018,2033)*(1-e(2095,2110))
  H.zh(g,'员',mix(960,center[0],pull),center[1],181-11*round,{color:milk,alpha:inner})
  return {center,r,pull}
}
function circle(g,f,c,H){
  const e=clock(f),a=windowAt(f,c)
  H.haze(g,305,510,294,394,false,.67*a)
  const {center:[x,y],r,pull}=enclosure(g,f,H)
  H.zh(g,c.zh.slice(0,5),x,y-r-80-128*(1-pull),76,{alpha:a,track:6,haze:.45})
  // English is typeset on the same rim, with a lower-hand reading arc.
  const letters=[...c.en],dist=letters.map((l,i)=>H.en(g,l,0,0,57,{italic:i>=8,alpha:0})+3)
  const total=dist.reduce((a,b)=>a+b,0),radius=r+81
  let pen=-total/2
  for(let i=0;i<letters.length;i++){
    const q=(pen+dist[i]/2)/radius,rt=radius+14*(1-a)
    H.en(g,letters[i],x+rt*sin(q),y+rt*cos(q)+238*(1-pull),57,{angle:-q,alpha:a,
      italic:i>=8,color:i>=8?hot:milk})
    pen+=dist[i]
  }
}
function length(g,f,c,H){
  const e=clock(f),z=e(2153,2180),a=windowAt(f,c),unroll=e(2161,2203)
  if(f<2140)enclosure(g,f,H)
  const x=301+33*z,y=473-262*z
  const give=e(2114,2136),tail=e(2205,2233)
  H.zh(g,c.zh.slice(0,4),x-49-9*z,y-121,74,{alpha:a,track:9,haze:.42})
  H.zh(g,c.zh[4],x-156,y,135,{alpha:a,color:milk})
  H.zh(g,c.zh[5],x,y,146,{alpha:give*(1-e(2211,2226)),color:tint(e(2137,2176))})
  // The horizontal of 长 is y=-36.5 in the 1000-unit source outline.
  // Lift that actual stroke from the body and carry it into 正.
  if(f>2130){
    const s=e(2130,2141),u=e(2158,2190),w=72+73*u
    const p=[x+63,y-5.33]
    path(g,[[x-65,y-5.33],[p[0]+w*u,p[1]]],hot,5.5,s*(1-tail))
    glint(g,[p[0]+w*u,p[1]],4.4,ember,s*(1-tail))
  }
  H.zh(g,c.zh.slice(6),x+153+157*unroll,y+3,74,{alpha:a*give,color:milk,haze:.48})
  const ex=mix(291,1115,e(2149,2177)),ey=mix(180,72,e(2121,2152))
  H.haze(g,ex,ey+26,419,132,false,.61*a)
  verse(g,H,c,ex,ey,514,51,a,true)
  if(f>=2205)ribbon(g,f)
}

function wavePose(f){
  const e=clock(f),wave=sine(f-1791)
  const amount=e(2231,2257)*(1-e(2314,2332))
  const y=x=>mix(227,wave.on(x)*.29+111,amount)
  return x=>[x,y(x),atan2(y(x+24)-y(x-24),48)]
}
function ribbon(g,f){
  const e=clock(f),birth=e(2205,2250),curve=wavePose(f)
  const a=e(2205,2212)*(1-e(2328,2346))
  const v=e(2209,2242),finish=e(2284,2327)
  const contact=e(2318,2331),line=sine(max(2328,f)-1791).tangent(1)
  const pts=samples(84,u=>{
    const x=1234+mix(-61,-530,birth)+u*mix(122,1060,birth)
    const [,y]=curve(x)
    const px=334-65+u*137
    const arc=[mix(px,x,v),mix(205.67,y+62,v)-48*sin(v*PI)]
    const tx=1444+(u*595-315)*cos(line.angle)-90*sin(line.angle)
    return between(arc,[tx,line.tip[1]+(tx-line.tip[0])*tan(line.angle)-3/cos(line.angle)],contact)
  })
  path(g,pts,lilac,1.65+4.7*(1-birth),a*.88)
  const n=Math.round(84*finish)
  path(g,pts.slice(0,n+1),hot,3,a)
  glint(g,pts[n],3.8,ember,a)
}
function wave(g,f,c,H){
  const e=clock(f),a=windowAt(f,c),curve=wavePose(f)
  ribbon(g,f)
  for(const [j,ch] of [...c.zh].entries()){
    const lead=j<5
    const [x,y,angle]=curve(lead?714+j*98:1234+(j-5)*164)
    const w=lead?81:143
    const arrive=e(2229+j,2240+j),depart=e(2312+j*.7,2324+j*.55)
    const posY=y+(lead?18:0)+50*(1-arrive)
    H.zh(g,ch,x,posY,w,{alpha:arrive*(1-depart),angle,haze:.41,color:lead?milk:tint(e(2265+3*j,2275+3*j))})
  }
  H.haze(g,1220,84,396,84,false,.53*a)
  verse(g,H,c,1220,84,558,58,a,false)
}

function tangent(g,f,c,H){
  const e=clock(f),a=windowAt(f,c),wave=sine(f-1791)
  if(f<2346)ribbon(g,f)
  const travel=e(2398,2434),arm=e(2346,2357),swing=e(2363,2383)
  const line1=wave.tangent(1),line2=wave.tangent(2)
  const t=arm<1?line1:line2,theta=mix(mix(line1.angle,-.12,arm),line2.angle,swing)
  const lean=theta*(1-travel)
  const x=mix(1444,322,travel)
  const on=([px,py],a)=>py+(1444-px)*tan(a)-93/cos(a)
  const py=mix(mix(on(line1.tip,line1.angle),263,arm),on(line2.tip,line2.angle),swing)
  const lift=e(2400,2415)*(1-e(2422,2437))
  const y=mix(min(541,max(275,py)),301,travel)-142*lift
  const v=e(2328,2346)*(1-e(2398,2413))
  const seats=[-227,-124,14,180]
  const tick=turn(x,y,90,lean+PI/2)
  const start=turn(...tick,-315,lean),end=turn(...tick,280,lean)
  path(g,[start,end],hot,3.4,v)
  const aligned=1-arm+swing
  if(aligned>.001&&t.tip[0]<start[0])path(g,[t.tip,start],hot,1.7,v*aligned*.8)
  glint(g,start,4.3,ember,v);glint(g,end,4.3,ember,v)
  H.zh(g,c.zh.slice(0,7),x,max(82,y-174+59*lift),69,{haze:.58,track:6,alpha:a})
  for(let i=0;i<4;i++){
    const sit=e(2328+i*2,2341+i*2)
    const [px,py]=turn(x,y,seats[i],lean)
    const size=i<2?83:151
    H.zh(g,c.zh[i+7],px,py+(i<2?28:0)-58*(1-sit),size,{angle:lean,
      alpha:sit*(1-e(2433+i*2,2444+i*2)),haze:.61,color:i<2?milk:tint(e(2384+i*3,2396+i*3))})
  }
  const ex=mix(446,326,travel),ey=mix(872,461,e(2415,2441))
  H.haze(g,ex,ey+30,516,143,false,.66*a)
  verse(g,H,c,ex,ey,665-126*travel,53,a,true)
}

function boundary(g,f,c,H){
  const e=clock(f),a=windowAt(f,c),second=c.id==='m8'
  const delta=.60-.40*e(2484,2497)-.15*e(2538,2552)-.04*e(2586,2598)
  const move=e(2533,2570),split=e(2558,2609),end=e(2637,2672)
  const x=321+1125*move-88*split,y=303+465*move-67*end+232*sin(PI*move)
  const gap=92+40*delta/.60+58*move*(1-split)
  const w=156+17*move
  const compress=e(2534,2550)*(1-e(2550,2569)),fold=e(2651,2672)
  const solid=second?e(2551,2569):e(2450,2467)*(1-e(2534,2547))
  const eye=e(2449,2477)*(1-e(2596,2616))
  const h=125+29*delta
  function infinity(u){
    const s=tau*u
    const r=2.04*gap
    const px=cos(s)*r,py=h*sin(2*s)
    const rot=.48*sin(move*PI)
    return [x+px*cos(rot)-py*sin(rot),y+py*cos(rot)+px*sin(rot)]
  }
  path(g,samples(160,infinity),lilac,2.2,eye*.64)
  const j=.41+.0045*(f-2450)+move*.5
  path(g,samples(42,u=>infinity(j-.14+u*.14)),hot,3.9,eye)
  glint(g,infinity(j),5.5,ember,eye)
  for(let i=0;i<2;i++){
    const ch=c.zh.at(i-2),side=i?1:-1
    const p=[x+side*gap,y]
    const alpha=solid*(1-e(2645+i*4,2662+i*4))
    const hue=i?lilac:tint(e(2489,2509))
    H.zh(g,ch,...p,w,{color:hue,alpha,haze:.66,weight:8})
    if(compress>.001||fold>.001){
      const src=H.dots(['无','穷'][i]),dest=H.dots(['极','限'][i])
      ink(g,(1-alpha)*(1-e(2662,2672)),()=>{
        g.fillStyle=i?lilac:hot;g.beginPath()
        for(let j=0;j<128;j++){
          const u=j/128,pt=between(src[Math.floor(u*src.length)],dest[Math.floor(u*dest.length)],move)
          const spin=infinity((i?.75:.25)+u*.5)
          const rest=[p[0]+pt[0]*w/1000,p[1]+pt[1]*w/1000]
          const [px,py]=between(between(rest,spin,compress),[i?915+u*232:686+u*211,823],fold)
          g.moveTo(px+2.45,py);g.arc(px,py,2.45,0,tau)
        }
        g.fill()
      })
    }
  }
  const pre=a*(second?e(2558,2570)*(1-e(2652,2666)):1-e(2527,2542))
  const dx=second?1410-46*split:321,dy=second?607-82*end:128
  H.zh(g,c.zh.slice(0,-2),dx,dy,second?71:78,{alpha:pre,track:7,haze:.72})
  const ex=second?dx:321,ey=second?936-28*end:477
  H.haze(g,ex,ey,546,110,false,.61*pre)
  verse(g,H,c,ex,ey,second?810:522,second?54:52,pre)
}
module.exports=function math(g,f,c,H){
  const draw=[pointSet,pointSet,circle,length,wave,tangent,boundary,boundary][Number(c.id[1])-1]
  draw(g,f,c,H)
  if(f>=2002&&f<2008)enclosure(g,f,H)
}
