'use strict'

// The transfers carry actual outlines. The moving points in both pairs
// of words are the detached tittles from the italic font.
const {Path2D}=require('@napi-rs/canvas')
const {E,mix,catalogue,orbit,sine}=require('../Ligature/math-paths.cjs')
const cues=require('./cues.json').filter(c=>c.id[0]==='m')
const {sin,cos,tan,PI,atan2,min,max}=Math,tau=2*PI
const ivory='#FFF8ED',peach='#FFAD79',pale='#FFD1A5',violet='#D9CAFF'
const italic={italic:true}
const timer=f=>(a,b)=>E(a,b,f)
const sample=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n))
const between=([x,y],[u,v],t,lift=0)=>[mix(x,u,t),mix(y,v,t)-lift*sin(PI*t)]
const step=([x,y],r,a)=>[x+r*cos(a),y+r*sin(a)]
const phrase=(c,i,j)=>c.en.split(' ').slice(i,j).join(' ')
const key=c=>phrase(c,-1)
function paint(g,alpha,fn){
  if(alpha<=.002)return
  g.save();g.globalAlpha*=min(1,alpha)
  fn();g.restore()
}
function stroke(g,pts,color,weight,alpha){
  paint(g,alpha,()=>{
    g.beginPath();g.moveTo(...pts[0])
    for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
    g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.lineWidth=weight
    g.stroke()
  })
}
function lit(g,[x,y],r,color,alpha){
  paint(g,alpha,()=>{
    const w=5*r,b=g.createRadialGradient(x,y,0,x,y,w)
    b.addColorStop(0,color+'E8');b.addColorStop(.26,color+'5D');b.addColorStop(1,color+'00')
    g.fillStyle=b;g.fillRect(x-w,y-w,2*w,2*w)
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=ivory;g.fill()
  })
}
function heat(u){
  return 'rgb('+[221,209,255].map((n,i)=>Math.round(mix(n,[255,173,121][i],u))).join(',')+')'
}
// Each seat gives a true baseline origin, not a centre-of-ink estimate.
function row(H,s,x,base,size,track=0){
  const glyphs=[...s].map(ch=>({ch,w:H.info(ch,italic).w*size/1000}))
  let pen=x-(glyphs.reduce((u,a)=>u+a.w,0)+track*(glyphs.length-1))*.5
  return glyphs.map(({ch,w})=>{
    const x=pen;pen+=w+track
    return {ch,x,w,base,size}
  })
}
function seat(q,u,v){
  return [q.x+q.size*u*.001,q.base+q.size*v*.001]
}
function bridge(p,q,t,lift=0){
  const [x,base]=between([p.x,p.base],[q.x,q.base],t,lift)
  return {x,base,ch:p.ch,size:mix(p.size,q.size,t),w:mix(p.w,q.w,t)}
}
let stem,dot
function splitI(H){
  if(stem)return
  const strokes=H.info('i',italic).d.match(/M[^Z]+Z/g)
  stem=new Path2D(strokes[0]);dot=new Path2D(strokes[1])
}
function piece(g,H,q,color,alpha,p=null){
  if(alpha<.002)return
  if(q.ch!=='i'){
    H.en(g,q.ch,q.x,q.base-q.size*.30,q.size,{align:'left',italic:true,color,alpha})
    return
  }
  paint(g,alpha,()=>{
    g.translate(q.x,q.base);g.scale(q.size*.001,q.size*.001)
    g.lineJoin='round';g.strokeStyle='#110E25B0';g.lineWidth=40;g.stroke(stem)
    g.fillStyle=g.strokeStyle=color;g.lineWidth=6;g.fill(stem);g.stroke(stem)
  })
  if(!p)tittle(g,seat(q,241,-674),q.size,color,alpha)
}
function tittle(g,[x,y],size,color,alpha){
  paint(g,alpha,()=>{
    g.translate(x,y);g.scale(size*.001,size*.001);g.translate(-241,674)
    g.fillStyle=g.strokeStyle=color;g.lineWidth=6;g.fill(dot);g.stroke(dot)
  })
}
function shuttle(g,H,q,i,where,alpha,color,amp,size=1){
  const [x,y]=where(i)
  if(amp>.01){
    stroke(g,sample(12,u=>where(max(0,i-.10*u))),color,3.7,.72*alpha*amp)
    lit(g,[x,y],7,color,.91*alpha*amp)
  }
  tittle(g,[x,y],q.size*size,color,alpha)
  lit(g,[x,y],q.size*.021,peach,alpha*.86)
}

// The sphere drops a star into the first i. The same star is split into
// two on the way down. The o travels to its new position without a cut.
function points(g,f,c,H){
  const e=timer(f),first=c.id==='m1'
  const turn=e(1865,1907),rise=e(1924,1955),settle=e(1791,1825)
  const {star,ring}=catalogue(f-1791)
  const left=e(1787,1800)*(1-e(1867,1883)),right=e(1885,1901)*(1-e(1981,2005))
  const a=left+right,k=e(1850,1872)
  const one=row(H,key(cues[0]),316-26*k,368-65*k-16*settle,189-17*k,2)
  const two=row(H,key(cues[1]),305,936-198*rise,111+2*rise)
  const rowNow=first?one:two,x=first?316-26*k:305
  const y=rowNow[0].base
  H.haze(g,x,y-(first?140:160),485,first?317:361,false,.92*a)
  if(first){
    const pre=phrase(c,0,3),tail=phrase(c,3,-1)
    const sz=95-7*k,preW=H.en(g,pre,0,0,sz,{alpha:0}),tailW=H.en(g,tail,0,0,sz,{...italic,alpha:0})
    const yp=y-196+19*k
    H.en(g,pre,x-10-tailW/2,yp,sz,{alpha:left,color:ivory})
    H.en(g,tail,x+10+preW/2,yp,sz,{alpha:left*e(1793,1806),color:pale,...italic})
  }else{
    H.en(g,phrase(c,0,3),x,y-260,98,{alpha:right,color:ivory})
    H.en(g,phrase(c,3,-1),x,y-163,99,{alpha:right*e(1890,1905),color:ivory})
  }
  const shade=j=>first?heat(e(1815+3*j,1835+3*j)):heat(e(1921+2*j,1945+2*j))
  const o=bridge(one[1],two[7],turn,18)
  const unspool=e(1978,2002),join=e(1792,1817)
  const shape=H.info(o.ch,italic).pts
  const enter=e(1789,1800)*(1-e(1997,2007))
  const d=1-join+unspool+.55*sin(PI*turn)
  if(d>.001){
    paint(g,enter*min(1,d*1.44),()=>{
      g.fillStyle=pale;g.beginPath()
      for(let i=0;i<shape.length;i+=2){
        const u=i/shape.length,home=seat(o,...shape[i])
        const start=step([346,332],218+67*cos(i*3.3),u*tau*3+.024*f)
        const [px,py]=between(between(start,home,join),ring((i*2+126)%256),unspool,74*sin(u*tau))
        const r=1.7+.7*cos(i)+.9*d
        g.moveTo(px+r,py);g.arc(px,py,r,0,tau)
      }
      g.fill()
    })
  }
  piece(g,H,o,pale,e(1799,1818)*(1-e(1979,1996)))
  for(const [j,q] of rowNow.entries()){
    if(q.ch==='o')continue
    const entry=first?1791+2*j:1884+1.4*j
    const end=first?1860+2*j:1974+1.4*j
    const on=e(entry,entry+14),off=e(end,end+14)
    const from=first?-34:39
    piece(g,H,{...q,base:y+from*(1-on)+18*off},shade(j),on*(1-off),true)
  }
  const capture=e(1790,1819)
  for(const [j,q] of [two[1],two[6]].entries()){
    const z=seat(one[2],241,-674),to=seat(q,241,-674)
    const path=t=>t<1?between(star(0),z,t,66):between(z,to,t-1,30-64*j)
    const who={size:mix(one[2].size,q.size,turn)}
    const ink=enter*(j?e(1865,1877):1)*(1-e(1981+j*3,1994+j*3))
    shuttle(g,H,who,capture+turn,path,ink,j?violet:pale,sin(PI*capture)+sin(PI*turn),.42+.58*capture)
  }
}

// The first c catches 96 stations of the plate's circle. Once it opens,
// "circ" and the final e stay on screen while the e pays out eight letters.
function circleWord(g,f,c,H){
  const e=timer(f),short=c.id==='m3'
  const reel=e(1999,2029),lift=e(2070,2092),pull=e(2093,2124),pour=e(2137,2175)
  const a=e(2008,2020)*(1-e(2090,2105)),b=e(2106,2120)*(1-e(2201,2216))
  const k=e(2188,2214),u=e(2202,2222)
  const small=row(H,key(cues[2]),303,655-66*lift,204,1)
  const long=row(H,key(cues[3]),350+855*pour-83*k,611+213*pour+58*k,95+67*pour,1)
  const fade=e(2012,2034)*(1-e(2203,2220))
  H.haze(g,300,505,401,342,false,.48*a)
  if(short)H.en(g,phrase(c,0,-1),291,408-45*lift,114,{color:ivory,alpha:a})
  else{
    const x=321-16*pour
    const y=291-106*pour
    H.haze(g,x,y+46,382,211,false,b*.63)
    H.en(g,phrase(c,0,3),x,y,97,{color:ivory,alpha:b})
    H.en(g,phrase(c,3,-1),x,y+98,97,{color:ivory,alpha:b*e(2111,2124)})
  }
  const arc=orbit(f-1791)
  const c0=small[0],outline=H.info(c0.ch,italic).pts
  if(f<2040){
    const rim=sample(96,t=>between(arc.at(t+.21),seat(c0,...outline[Math.floor(t*(outline.length-1))]),reel))
    const n=e(1999,2011)*(1-e(2026,2040))
    stroke(g,rim,violet,2.2,n*.63)
    for(let i=0;i<96;i+=3)lit(g,rim[i],i%12===0?4.1:2,pale,n)
  }
  const envelope=sin(PI*pour)
  const bow=t=>envelope*(104+32*cos(PI*t))+224*e(2129,2149)*(1-e(2149,2163))
  const line=[]
  for(let i=0;i<long.length;i++){
    let q=long[i],alpha=fade
    if(i<4||i===long.length-1){
      const j=i<4?i:5
      q=bridge(small[j],q,pull)
      alpha*=e(2012+j*1.8,2027+j*1.8)
    }else{
      const drop=e(2108+(i-4)*1.3,2118+(i-4)*1.3)
      alpha*=drop
      const a=bridge(small[3],long[3],pull),b=bridge(small[5],long.at(-1),pull)
      const k=(b.x-a.x-a.w)/(long.at(-1).x-long[3].x-long[3].w)
      q={...q,x:a.x+a.w+(q.x-long[3].x-long[3].w)*k,size:q.size*k,base:a.base+14*(1-drop)}
    }
    q.base+=bow(i/12)
    if(envelope>.01)H.haze(g,q.x+q.w/2,q.base-q.size*.3,q.size*.89,q.size,false,.43*envelope)
    const tint=e(2031+i*4,2051+i*4)*(1-e(2095,2122))+e(2132+i*2,2152+i*2)
    line.push([q,heat(tint),alpha])
  }
  for(const letter of line)piece(g,H,...letter)
  piece(g,H,small[4],heat(e(2044,2060)),e(2020,2032)*(1-e(2092,2103)))
  const spark=e(2023,2030)*(1-e(2096,2110))
  const a0=outline[Math.floor(58+74*(1-arc.wind))]
  lit(g,seat(c0,...a0),5.8,peach,spark)
  const ink=e(2097,2111)*(1-u)
  const start=seat(bridge(c0,long[0],pull),226,10)
  const stop=long.at(-1)
  const path=sample(80,t=>[
    mix(start[0],stop.x+stop.w+16,t*pull),
    mix(start[1],stop.base,pull)+mix(17,35,pour)*pull+bow(t)
  ])
  stroke(g,path,violet,1.75,.71*ink)
  const n=Math.round(80*e(2122,2176))
  stroke(g,path.slice(0,n+1),peach,3.4,ink)
  lit(g,path[n],4.6,peach,ink)
  if(f>=2202)ribbon(g,f)
}

module.exports=function math(g,f,c,H){
  splitI(H)
  const draw=[points,points,circleWord,circleWord,wave,tangents,limit,limit][Number(c.id[1])-1]
  draw(g,f,c,H)
}
// The height is compressed so that the projected section leaves the live
// trace visible under it. Derive each letter's local angle from this trace.
function curveAt(f){
  const e=timer(f),wave=sine(f-1791)
  const force=e(2230,2254)*(1-e(2310,2325))
  const baseline=x=>mix(263,104+wave.on(x)*.276,force)
  return x=>[x,baseline(x),atan2(baseline(x+16)-baseline(x-16),32)]
}
function tangentAt(f){
  const e=timer(f),wave=sine(f-1791)
  const first=wave.tangent(1),last=wave.tangent(2)
  const suspend=e(2343,2359),land=e(2369,2385),cast=e(2404,2437)
  const x=1492-1160*cast-97*suspend*(1-land)
  const intercept=t=>t.tip[1]+(x-t.tip[0])*tan(t.angle)
  const y=mix(mix(mix(intercept(first),254,suspend),intercept(last),land),361,cast)
    -250*sin(PI*cast)+54*e(2343,2364)*(1-e(2375,2385))
  const angle=mix(mix(first.angle,-.065,suspend),last.angle,land)*(1-cast)
  return {x,y,angle,first,last,suspend,land,cast}
}
function ribbon(g,f,curve=curveAt(f)){
  const e=timer(f),rise=e(2207,2240),life=e(2202,2215)*(1-e(2326,2338))
  const dock=e(2317,2332),t=tangentAt(max(2328,f)),trace=e(2274,2321)
  const line=sample(94,u=>{
    const x=669+1111*u
    const a=between([638+1013*u,917],curve(x),rise,87*sin(PI*u))
    return between(a,step([t.x,t.y],(u-.5)*647,t.angle),dock)
  })
  stroke(g,line,violet,2,life*.81)
  const n=Math.round(trace*94)
  stroke(g,line.slice(0,n+1),peach,3.1,life)
  lit(g,line[n],4.6,peach,life)
}
function wave(g,f,c,H){
  const e=timer(f),curve=curveAt(f)
  ribbon(g,f,curve)
  const words=c.en.split(' '),letters=[...c.en]
  const split=words.slice(0,3).join(' ').length
  const seats=letters.map((ch,j)=>{
    const italic=j>split,size=italic?162:92
    return {ch,size,italic,w:size*H.info(ch,{italic}).w*.001+(italic?5:2)}
  })
  let pen=1224-seats.reduce((s,q)=>s+q.w,0)/2
  for(const [i,{ch,size,italic,w}] of seats.entries()){
    const [x,y,angle]=curve(pen+w/2)
    pen+=w
    const rise=e(2229+i*.68,2241+i*.68),peel=e(2307+i*.64,2317+i*.64)
    if(ch===' ')continue
    const [a,b]=step([x,y],size*.30+12+49*(1-rise)+47*peel,angle-PI/2)
    const color=italic?heat(e(2254+i*1.4,2268+i*1.4)):ivory
    H.en(g,ch,a,b,size,{italic,color,angle,alpha:rise*(1-peel)})
  }
}
function tangents(g,f,c,H){
  const e=timer(f),pose=tangentAt(f)
  const {x,y,angle,first,last,suspend,land,cast}=pose
  if(f<2338)ribbon(g,f)
  const front=e(2328,2341)*(1-e(2404,2418))
  H.en(g,phrase(c,0,-1),1182,82,86,{alpha:front,haze:.62})
  const seats=row(H,key(c),0,-6,151,2)
  const touch=e(2328,2336)*(1-e(2410,2423))
  const u=step([x,y],-324,angle),v=step([x,y],324,angle)
  const hit=suspend<.5?first:last
  if(hit.tip[0]<u[0])stroke(g,[hit.tip,u],peach,1.7,touch*(1-suspend+land)*(1-cast)*.86)
  stroke(g,[u,v],peach,3.5,touch)
  lit(g,u,4.3,peach,touch);lit(g,v,4.3,peach,touch)
  paint(g,1,()=>{
    g.translate(x,y);g.rotate(angle)
    H.haze(g,0,-45,401,158,false,.52*e(2330,2348)*(1-e(2425,2448)))
    for(const [j,q] of seats.entries()){
      const sit=e(2331+j*1.4,2343+j*1.4)
      const alpha=sit*(1-e(2428+j*.8,2443+j*.8))
      const letter={...q,base:q.base-74*(1-sit)}
      const col=heat(e(2380+j*1.8,2393+j*1.8))
      piece(g,H,letter,col,alpha)
      if(j!==0)continue
      const bar=seat(letter,54,-455)
      const reach=-43*e(2349,2363)*(1-e(2402,2427))
      stroke(g,[bar,[bar[0]+reach,bar[1]]],col,5.4,alpha)
    }
  })
}

// Use the very same three reductions of delta as PhaseLink/limit.cjs.
// Opposite rays stop just short. The three indices marking the i's are
// carried around the bottom of the graph, away from both plotted stars.
function limit(g,f,c,H){
  const e=timer(f),first=c.id==='m7'
  const d=.60-.40*e(2484,2497)-.15*e(2538,2552)-.04*e(2586,2598)
  const lean=e(2471,2509),leave=e(2631,2665),slide=e(2536,2569)
  const a=e(2450,2465)*(1-e(2528,2547)),b=e(2553,2570)*(1-e(2640,2663))
  const settle=e(2572,2597)
  const x1=346,y1=381-18*lean,x2=1431-47*settle-43*leave,y2=895-15*leave
  const one=row(H,key(cues[6]),x1,y1,169,2+8*d)
  const two=row(H,key(cues[7]),x2,y2,157+18*settle,2+8*d)
  const left=one.filter(q=>q.ch==='i'),right=two.filter(q=>q.ch==='i')
  const gap=8+173*d
  const cx=mix(x1,x2,slide),cy=mix(y1+76,y2+68,slide)+236*sin(PI*slide)
  const width=mix(282,393+35*settle,slide)
  if(first){
    H.haze(g,x1,249,468,321,false,a*.80)
    H.en(g,phrase(c,0,3),x1,y1-203,102,{alpha:a})
  }else{
    H.haze(g,x2,y2-116,480+68*settle,218,false,b*.53)
    H.en(g,phrase(c,0,-1),x2,y2-180-33*settle+22*leave,80+16*settle,{alpha:b*(1-e(2642,2650))})
  }
  const rail=e(2450,2467)*(1-e(2640,2666))
  for(const side of [-1,1]){
    const color=side<0?peach:violet
    const inner=cx+side*gap,outer=cx+side*width
    const life=rail*(1-.74*sin(PI*slide))
    stroke(g,[[outer,cy],[inner,cy]],color,2.4,.84*life)
    for(let k=0;k<=14;k++){
      const x=mix(inner,outer,k/14),h=k===0?12:k%7===0?9:3
      stroke(g,[[x,cy-h],[x,cy+h]],color,k===0?3.1:1.6,life*(k===0?1:.78))
    }
    lit(g,[inner,cy],4,color,life)
  }
  const chosen=first?one:two
  for(const [i,q] of chosen.entries()){
    const t=first?e(2451+1.4*i,2464+1.4*i):e(2551+1.15*i,2566+i)
    const end=first?e(2531+i,2542+i):e(2641+.97*i,2655+i)
    const color=heat(first?e(2479+i*2.3,2499+i*2.3):e(2581+i*1.8,2596+i*1.8))
    const drift=(1-t)*(first?29:-42)+end*(first?44:-43)
    piece(g,H,{...q,base:q.base+drift},color,t*(1-end),true)
  }
  for(let j=0;j<3;j++){
    const from=seat(left[j],241,-674),to=seat(right[j],241,-674)
    const speck=e(2452+2*j,2462+2*j)*(1-e(2660+j,2670+j))
    const grab=e(2453+2*j,2470+2*j),travel=e(2521+4*j,2564+3*j),switchOn=e(2638+4*j,2666+2*j)
    const color=[pale,ivory,violet][j]
    const railPt=[x1+(j-1)*261,y1+76]
    const contact=[[397,823],[673,823],[1068,823]][j]
    function fly(t){
      if(t<1)return between(railPt,from,t,56)
      if(t<2){
        const u=t-1,z=between(from,to,u,-259+29*j)
        z[0]-=(95-j*18)*sin(PI*u)
        return z
      }
      return between(to,contact,t-2,163+14*j)
    }
    const z=grab+travel+switchOn
    const size=mix(one[0].size,two[0].size,travel)
    const pulse=sin(PI*grab)+sin(PI*travel)+sin(PI*switchOn)
    shuttle(g,H,{size},z,fly,speck,color,pulse,(.66+.34*grab)*(1-.53*switchOn))
  }
}
