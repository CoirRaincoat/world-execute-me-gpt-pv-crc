'use strict'
// Lancet light. The coloured cartoon is sampled once, in glass coordinates.
// Changing the camera or projecting the light never re-seeds the type.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {PI,sin,cos,max,min,abs,floor,hypot}=Math
const W=768,H=1408,cache=[]
const lead='#110e2a'
const colours={
  lapis:['#191158','#344de6','#a19bff'], iris:['#381469','#8942e9','#ffc2f6'],
  sea:['#132d94','#00bde2','#bffff7'], jade:['#10458a','#21d1ae','#fcffaf'],
  ruby:['#741041','#ff235c','#ffb587'], plum:['#431163','#e036a5','#ffc1e8'],
  flame:['#a52350','#ff7238','#ffe29b'], sun:['#bc4e26','#ffbf3e','#fffacc'],
  pearl:['#e67249','#ffda80','#fffbe5'], sky:['#2c45ab','#5ca2ff','#edffff']
}
const choices=[
 ['ruby','flame','plum','sea','jade','iris','sky','lapis'],
 ['sea','sky','jade','ruby','plum','lapis','iris','flame'],
 ['sun','ruby','flame','sea','iris','sky','jade','plum'],
 ['iris','plum','ruby','jade','sky','flame','sea','lapis']
]
function random(n){
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
const path=d=>typeof d==='string'?new Path2D(d):d
function arch(i){
  const x=8+i,y=11+i*1.22
  return path(`M ${x},${1401-i} V500 Q ${x} ${201+i*.65} 384 ${y} Q ${W-x} ${201+i*.65} ${W-x} 500 V${1401-i} Z`)
}
function cartoon(g,n){
  const rand=random(81+n*912),pal=choices[n]
  g.lineJoin=g.lineCap='round'
  function stroke(d,c,w){
    g.strokeStyle=c;g.lineWidth=w;g.stroke(path(d))
  }
  function fill(d,c,w=8){
    g.fillStyle=c;g.fill(path(d))
    if(w)stroke(d,lead,w)
  }
  function grade(c,x0,y0,x1,y1){
    const p=g.createLinearGradient(x0,y0,x1,y1)
    const cs=colours[c]
    p.addColorStop(0,cs[0]);p.addColorStop(.54,cs[1]);p.addColorStop(1,cs[2])
    return p
  }
  function disc(x,y,r,c,w){
    const p=new Path2D();p.arc(x,y,r,0,2*PI)
    fill(p,grade(c,x+r*.7,y+r*.7,x-r*.7,y-r*.7),w)
  }
  // A broken surround of individually cut panes, with shared lead cames.
  function quarry(){
    const pts=[]
    for(let y=-110;y<H+110;y+=119)for(let x=-110;x<W+110;x+=105){
      pts.push([x+95*rand(),y+104*rand()])
    }
    for(const [x,y] of pts){
      let cell=[[0,0],[0,H],[W,H],[W,0]]
      for(const [u,v] of pts){
        const dx=u-x,dy=v-y,l=dx*dx+dy*dy
        if(!l||l>465*465||!cell.length)continue
        const clipped=[]
        let [a,b]=cell[cell.length-1],d=(a-x)*dx+(b-y)*dy-l*.5
        for(const [i,j] of cell){
          const s=(i-x)*dx+(j-y)*dy-l*.5
          if((s>0)!==(d>0))clipped.push([a+(i-a)*d/(d-s),b+(j-b)*d/(d-s)])
          if(s<=0)clipped.push([i,j])
          a=i;b=j;d=s
        }
        cell=clipped
      }
      if(!cell.length)continue
      const zone=sin(y/206+x/241+2*n)+.83*rand()
      const c=rand()>.86?pal[floor(rand()*6)]:zone>.91?'sea':zone>.25?'lapis':zone>-.32?'iris':'sky'
      const a=rand()*PI,b=65*cos(a),h=65*sin(a)
      const p=new Path2D();p.moveTo(...cell[0])
      for(const q of cell.slice(1))p.lineTo(...q)
      p.closePath()
      fill(p,grade(c,x-b,y-h,x+1.6*b,y+1.6*h),7)
    }
  }
  // Each leaf has its own centre vein and separately coloured edge.
  function leaf(x,y,dx,dy,w,bend,a,b,split=true){
    g.save();g.translate(x,y);g.rotate(Math.atan2(dx,-dy))
    const h=hypot(dx,dy)
    const edge=(t)=>` C${bend+t*w} ${-.25*h} ${bend+t*w*.69} ${-.74*h} 0 ${-h}`
    const vein=` C${bend*.84} ${-.79*h} ${bend*.86} ${-.37*h} 0 0 Z`
    for(const side of [-1,1]){
      const c=side<0?a:b
      fill('M0 0'+edge(side)+vein,grade(c,0,0,bend+side*w*.33,-h),6.5)
    }
    if(split){
      for(const s of [-1,1]){
        const x=.7*bend+s*.635*w
        stroke(`M${x} ${-.46*h} Q${.7*bend+s*.22*w} ${-.42*h} ${.56*bend} ${-.22*h}`,lead,5.3)
      }
    }
    g.restore()
  }
  function tendril(d,c,w=18){
    stroke(d,lead,w+14);stroke(d,c,w)
  }
  function facet(c,points,w=8){
    const [a,b]=points[0],[u,v]=points[1]
    const d='M'+points.map(p=>p.join(' ')).join(' L')+' Z'
    fill(d,grade(c,a,b,u,v),w)
  }
  function shard(A,B,C,D,c1,c2,c3){
    facet(c1,[A,D,B])
    facet(c2,[A,D,C])
    facet(c3,[B,C,D])
  }
  function refraction(){
    // A shaft of white light splits into a fan of cold and warm facets.
    const apex=[384,78],knee=[241,474],base=[438,884]
    shard(apex,[204,311],[552,281],[390,429],'sea','sky','sun')
    shard([652,267],[474,323],[361,651],[574,396],'iris','ruby','plum')
    shard([101,233],[290,396],[341,611],[156,474],'iris','plum','flame')
    facet('sun',[[377,752],[329,353],[352,385],[499,889]])
    facet('pearl',[[410,818],[716,304],[743,334],[464,850]])
    facet('flame',[[424,789],[718,557],[739,458]])
    const horizon=[[745,726],[738,817],[724,965],[725,1146],[703,1393],[450,1388],[201,1395],[47,1336],[35,1065],[40,950]]
    const fan=['iris','plum','ruby','flame','sun','jade','sea','sky','iris']
    for(let i=0;i<fan.length;i++){
      const [x,y]=horizon[i],[u,v]=horizon[i+1]
      const q=[(x+u)*.5,(y+v)*.5]
      const l=.44+.32*sin(i*1.27)
      const r=[443+l*(q[0]-443),804+l*(q[1]-804)]
      shard([443,804],[x,y],[u,v],r,fan[i],fan[(i+1)%9],i%3?'lapis':'iris')
    }
    facet('sun',[[13,543],[438,794],[424,832],[20,601]])
    facet('pearl',[[13,615],[434,827],[447,903],[13,680]])
    shard([53,858],[73,750],[207,1028],[160,827],'sea','sky','sun')
    shard([609,726],[700,581],[729,737],[657,678],'sea','jade','sky')
    // A skewed crystal with three overshooting points.
    const p=[[119,659],knee,[426,571],[594,515],[548,702],[653,835],base,[293,1085],[310,849],[152,846]]
    const c=['lapis','sky','sea','jade','sky','lapis','sea','jade','sky','iris']
    const centre=[370,734]
    for(let i=0;i<p.length;i++)facet(c[i],[p[i],centre,p[(i+1)%p.length]],9)
    shard([389,626],[496,757],[294,793],[423,711],'jade','pearl','sea')
    facet('pearl',[[446,821],[720,1260],[491,961]])
    shard([379,1046],[443,1196],[334,1299],[360,1178],'sky','iris','plum')
  }
  function veins(){
    // The lead changes direction with the current. Branches fork unevenly
    // and turn to slivers of coloured glass as they approach the jambs.
    fill('M280 1390 Q-15 1053 430 752 Q713 586 458 114 Q915 653 529 833 Q80 1059 530 1410 Z',
      grade('plum',352,1274,492,273),11)
    fill('M315 1390 Q28 1034 477 774 Q706 605 458 114 Q802 630 486 822 Q82 1072 438 1390 Z',
      grade('flame',432,1272,499,280),10)
    for(const [a,b,c,d,e,f,i,j,hue] of [
      [344,1339,136,1245,61,1201,241,1167,'sun'],
      [226,1113,38,1091,87,989,272,965,'plum'],
      [248,994,88,926,30,746,329,885,'ruby'],
      [329,885,92,702,328,743,475,791,'flame'],
      [433,793,255,663,113,399,545,678,'plum'],
      [550,669,194,462,234,291,560,502,'iris'],
      [570,488,190,249,383,74,498,247,'ruby']
    ]){
      const p=[a,b],q=[c,d],r=[e,f],s=[i,j]
      const t=[(c+i)*.5,(d+j)*.5]
      facet(hue,[q,p,t]);facet('iris',[r,t,q]);facet('plum',[s,t,r])
      facet('sun',[s,t,p],6)
    }
    for(const [a,b,c,d,e,f,i,j,hue] of [
      [360,1271,535,1260,628,1393,448,1392,'ruby'],
      [302,1120,588,1216,772,1377,368,1283,'iris'],
      [351,964,605,1091,692,1262,302,1120,'sea'],
      [414,921,665,1004,713,1130,351,964,'lapis'],
      [517,815,678,836,745,978,393,935,'jade'],
      [593,716,745,610,732,800,514,825,'sea'],
      [624,552,737,439,697,647,589,735,'jade'],
      [531,237,651,284,747,388,629,576,'sky']
    ]){
      const p=[a,b],q=[c,d],r=[e,f],s=[i,j],t=[(a+e+i)*.333,(b+f+j)*.333]
      facet(hue,[q,t,p]);facet('sky',[r,t,q]);facet('sea',[s,t,r])
      facet('iris',[s,t,p],6)
    }
    tendril('M389 1436 Q34 1054 463 798 Q750 622 458 114','#ffc762',21)
    tendril('M394 1407 Q263 1198 453 1070 Q675 938 734 746','#ffe397',13)
    tendril('M463 798 Q338 578 40 513','#ffd896',14)
    tendril('M530 741 Q383 458 81 331','#ffb74e',12)
    shard([143,502],[319,565],[387,702],[231,572],'flame','sun','plum')
    shard([323,1365],[408,1201],[609,1137],[480,1248],'iris','sky','sea')
    shard([163,681],[277,690],[296,769],[205,728],'sky','sea','jade')
  }
  function flower(){
    for(const s of [-1,1]){
      const d=`M384 43 C${384+s*42} 237 ${384+s*178} 229 ${384+s*183} 425 Q${384+s*190} 550 384 631`
      tendril(d,'#ffd578',14)
      leaf(384,434,s*153,-245,34,s*-74,'pearl',pal[2])
    }
    leaf(384,535,0,-417,88,0,pal[3],pal[4])
    disc(384,358,53,'sun',10);disc(384,358,30,'pearl',6)
    const y=n?704:741,x=n?431:364
    leaf(259,1421,389,-492,104,104,pal[4],pal[3])
    leaf(326,1380,-243,-570,107,-169,pal[3],pal[4])
    leaf(315,1329,319,-228,69,-126,'pearl',pal[1])
    leaf(428,1427,286,-173,57,-37,pal[0],pal[2])
    leaf(376,1456,-259,-278,75,35,pal[5],pal[6])
    tendril(`M521 1450 C169 1176 661 947 ${x} ${y}`,'#ffb54a',31)
    tendril(`M306 1450 C616 1106 248 951 ${x} ${y}`,'#fff5ac',21)
    for(const s of [-1,1]){
      const right=s>0
      const dx=(right?694:74)-x
      leaf(x,y,dx,right?-360:-272,116,64*s,pal[2],pal[1])
      leaf(x,y,dx,right?183:253,113,-149*s,pal[1],pal[0])
      leaf(x,y,dx*.92,right?-133:-79,92,-76*s,pal[0],'sun')
      leaf(x,y,(right?564:250)-x,285-y,88,-67*s,pal[1],pal[0])
    }
    leaf(x,y,384-x,435-y,80,17,'sun','pearl')
    leaf(x,y,376-x,927-y,62,-33,pal[2],'sun')
    disc(x,y,79,pal[0],11)
    disc(x,y,49,'sun',9)
    disc(x,y,27,'pearl',5)
  }
  fill(arch(0),lead,10)
  g.save();g.clip(arch(43))
  quarry()
  if(n===1)refraction()
  else if(n===3)veins()
  else flower()
  g.restore()
  typeset(g,n)
  const bezel=g.createLinearGradient(0,0,340,1408)
  const hues=['#472250','#7566de','#3344a2','#773f9e','#ad3a6e','#9c5649','#432674','#234386']
  for(let i=0;i<=17;i++)bezel.addColorStop(i/17,hues[(i+n*2)%hues.length])
  for(const [i,c,w] of [[3,'#eea369',4],[25,bezel,24],[43,'#ffc978',6],[52,lead,11]]){
    stroke(arch(i),c,w)
  }
  // The repeated unit along the stone rebate is a terminal character.
  g.textAlign='center';g.textBaseline='middle';g.font='bold 33px Consolas'
  for(const s of [-1,1]){
    const mark=(x,y,j,a)=>{
      g.save();g.translate(x,y);g.rotate(a)
      if(j%4===0){
        g.fillStyle=lead;g.fillRect(-14,-15,28,30)
        fill('M0 -17 L14 0 0 17 -14 0Z','#bc6041',3)
      }
      g.fillStyle=j%4?'#d3f8ff':'#fff3a1';g.fillText('+:10'[j%4],0,-1)
      g.restore()
    }
    for(let j=0;j<31;j++)mark(384+s*351,511+j*28,j,0)
    for(let j=1;j<=21;j++){
      const t=j/22.5,u=1-t
      mark(384+s*351*(1-t*t),500*u*u+435*t*u+42*t*t,j,-s*Math.atan2(702*t,565-214*t))
    }
  }
  disc(384,43,19,'sun',5)
  g.fillStyle='#fff9c3';g.fillText('+',384,42)
  for(let j=0;j<24;j++){
    g.fillStyle='#ffe99e';g.fillText('+01:'[j%4],384+(j-11.5)*28,1375)
  }
}
// Build a common stencil at the type's native resolution. A bolder cell
// is used for brighter areas, and directional symbols follow lead edges.
const cw=16,ch=22,marks='.:;!|*-+/\\=1(){}0x%#@<>'
const alphabet=(()=>{
  const c=createCanvas(cw*marks.length,ch),g=c.getContext('2d')
  g.font='bold 26px Consolas'
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=g.strokeStyle='white'
  g.lineWidth=.55
  for(let i=0;i<marks.length;i++){
    const x=(i+.5)*cw
    g.fillText(marks[i],x,19);g.strokeText(marks[i],x,19)
  }
  const a=c.data(),letters={}
  for(let i=0;i<marks.length;i++){
    const alpha=new Float32Array(cw*ch)
    for(let k=0;k<alpha.length;k++)alpha[k]=a[(floor(k/cw)*c.width+i*cw+k%cw)*4+3]/255
    letters[marks[i]]=alpha
  }
  return letters
})()
function dapple(rand){
  const map=Float32Array.from({length:256*256},()=>rand()*2-1)
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=(i+j*256)&65535,b=(a+256)&65535
    return (1-v)*((1-u)*map[a]+u*map[(a+1)&65535])+v*((1-u)*map[b]+u*map[(b+1)&65535])
  }
}
function typeset(g,n){
  const im=g.getImageData(0,0,W,H),p=im.data
  const rand=random(479+n*131),noise=dapple(rand)
  const ramp=['.:;!|','+*1=1','1x10+','010%#','0#@%#']
  const pick=s=>s[floor(rand()*s.length)]
  const brightness=i=>(p[i]+1.8*p[i+1]+p[i+2])*1.03e-3
  for(let y=0;y<H;y+=ch)for(let x=0;x<W;x+=cw){
    const i=((y+ch/2)*W+x+cw/2)*4
    if(!p[i+3])continue
    const dy=brightness(i+8*W*4)-brightness(i-8*W*4)
    const dx=brightness(i+6*4)-brightness(i-6*4)
    const t=noise(x/105,y/96)+.63*noise(x/51,y/56)+.4*noise(x/24,y/20)
    const value=brightness(i)+.16*t+.22*rand()-.06
    const slope=abs(dx)+abs(dy)>.45
    const edge=abs(dx)>2*abs(dy)?pick('1|()'):abs(dy)>2*abs(dx)?pick('-=+'):dx*dy>0?'/':'\\'
    const sym=slope?edge:pick(ramp[max(0,min(4,floor(value*5)))])
    const glyph=alphabet[sym]
    const light=.87+.22*t+.17*rand()
    for(let py=0,k=0;py<ch;py++)for(let px=0;px<cw;px++,k++){
      const X=x+px,Y=y+py,j=(Y*W+X)*4
      if(!p[j+3]||p[j]+p[j+1]+p[j+2]<87)continue
      const u=X+.37*Y,v=Y-.4*X
      const ripple=noise(u/33,v/31)*.19+noise(u/8,v/19)*.13+noise(u/3,v/5)*.095
      const h=max(.08,light+ripple)
      const density=glyph[k],gain=(.52+1.05*density)*h
      const bloom=max(0,(h-.9)*76+density*h*42)
      p[j]=p[j]*gain+bloom
      p[j+1]=p[j+1]*gain+bloom
      p[j+2]=p[j+2]*gain+bloom
    }
  }
  g.putImageData(im,0,0)
}
module.exports=function glass(index){
  const n=index&3
  if(!cache[n]){
    const c=createCanvas(W,H),g=c.getContext('2d')
    cartoon(g,n)
    cache[n]=c
  }
  return cache[n]
}
