'use strict'
// Side aisle and split organ. Stone, wood and pipe mouths are placed
// on the same axes as the glazing, even during the sideways prism shot.
const {S,gate,grad}=require('../Refract/paint.cjs')
const {abs,sin,min,max,PI}=Math
const dark='#100b23',ink='#1a112e',violet='#423055',lilac='#9985c2'
const gold='#e4a168',pale='#ffe2ae',blue='#a7bbec'
const near=80
const trace=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// Clip the actual points in space. A panel can still be half in view
// when its near end passes the lens, particularly on the pitched bank.
function surface(g,P){
  return function draw(points,color,alpha,width=0){
    if(alpha<.004)return
    let pts=points.map(p=>P(...p))
    if(pts.some(p=>p[3]<near)){
      const out=[]
      for(let i=0;i<points.length;i++){
        const j=i?i-1:points.length-1
        const a=pts[j][3],b=pts[i][3]
        if((i||!width)&&(a<near)!==(b<near)){
          const t=(near-a)/(b-a)
          out.push(P(...points[j].map((v,k)=>v+(points[i][k]-v)*t)))
        }
        if(b>=near)out.push(pts[i])
      }
      pts=out
    }
    if(pts.length<2||pts.every(p=>p[0]<-20)||pts.every(p=>p[0]>1620)||
       pts.every(p=>p[1]<-20)||pts.every(p=>p[1]>920))return
    g.globalAlpha=min(1,alpha)
    g.beginPath()
    for(let i=0;i<pts.length;i++){
      if(i)g.lineTo(pts[i][0],pts[i][1])
      else g.moveTo(pts[i][0],pts[i][1])
    }
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
    else {g.closePath();g.fillStyle=color;g.fill()}
  }
}

module.exports=function interior(g,f,view,panels){
  const {P}=view,draw=surface(g,P),G=g.globalAlpha
  const depth=(x,y,z)=>P(x,y,z)[3]
  const haze=d=>G*S(100,530,d)*(1-S(2240,7450,d))
  const shade=1-.39*gate(375,428,512,576,f)-.16*S(694,773,f)
  const focus=1-.33*gate(510,567,695,741,f)-.55*S(708,760,f)
  g.save()
  g.lineJoin='round';g.lineCap='butt'
  // Course joints and thin brass inlays sit in the receiving surface.
  // No drawn seam through the centre of the paired light impressions.
  function pavement(z){
    const A=haze(depth(0,550,z))*focus
    if(A<.01)return
    const Q=(x,d)=>[x,550,z+d]
    const line=(a,b,c,v,w=1)=>draw([a,b],c,A*v,w)
    for(const x of [-953,-695,-680,680,695,1390]){
      line(Q(x,-420),Q(x,420),abs(x)===695?gold:lilac,.28,1.35)
      line(Q(x-5,-420),Q(x-5,420),dark,.71,2)
    }
    for(const d of [-420,0]){
      line(Q(-980,d),Q(1470,d),dark,.56,1.7)
      line(Q(-980,d+4),Q(1470,d+4),blue,.16)
    }
    for(const s of [-1,1]){
      const x=564*s
      for(const d of [-420,0]){
        line(Q(x,d),Q(680*s,d+116),lilac,.26)
        line(Q(680*s,d+304),Q(x,d+420),lilac,.26)
      }
      line(Q(s*230,-420),Q(s*230,420),violet,.37,1.55)
      const facet=[Q(s*680,-63),Q(s*744,0),Q(s*680,63),Q(s*616,0)]
      draw(facet,dark,.44*A)
      draw([...facet,facet[0]],gold,.34*A,1.2)
    }
  }

  // Each pipe has a foot, a dark rectangular mouth and a bright cut-up.
  // Its edges fold back in z to keep the rim visible from the orbit.
  function organ(s,base,count,pitch,heights,foot,d,A){
    const Q=(x,y,t=0)=>[s*x,y,1280-t]
    const plane=(points,c,v,w=0)=>draw(points.map(p=>Q(...p)),c,A*v,w)
    const l=base-8,r=base+count*pitch+8,face=d+55
    const bar=(a,b,y,h,t,c,v)=>plane([[a,y,t],[b,y,t],[b,y+h,t],[a,y+h,t]],c,v)
    const lip=(a,b,y,t,c,v,w=1.3)=>plane([[a,y,t],[b,y,t]],c,v,w)
    const bay=(r-l)/3
    bar(l,r,-1670,2220,1,dark,.93)
    plane([[l-20,550,face+60],[r+34,550,face+60],[r+60,550,face+180],[l-36,550,face+180]],dark,.46)
    // A second, receding rank is visible above the shorter metal pipes.
    for(let i=0;i<count*2;i++){
      const x=base+(i+.5)*pitch*.5,h=-550-430*(i/(count*2))**2
      bar(x-pitch*.17,x+pitch*.17,h,-h+100,14,violet,.63)
      plane([[x-pitch*.13,h,14],[x-pitch*.13,65,14]],lilac,.4,1.4)
      lip(x-pitch*.15,x+pitch*.15,h,14,gold,.41)
    }
    for(let i=0;i<count;i++){
      const x=base+(i+.5)*pitch,y=heights[i],b=foot-92
      const u=pitch*.44,v=d+pitch*.42*sin(PI*(i+.5)/count)
      const warm=i%3!==1,high=warm?'#b17b5b':'#8396c8'
      const q=(a,h,t=0)=>[x+u*a,h,v+t*u]
      const tube=(p,c,k,w=0)=>plane(p.map(a=>q(...a)),c,k,w)
      const contour=[[-1,y],[-.43,y-4,.84],[.36,y-4,.87],[1,y],[1,b],[.29,foot,.82],[-.29,foot,.82],[-1,b]]
      tube(contour,dark,.94)
      for(const [a,t,j,k,c] of [
        [-1,0,-.68,.73,warm?'#77525d':'#66537b'],
        [-.68,.73,-.43,.88,high],[-.43,.88,.31,.93,warm?'#5c394b':'#483655'],
        [.31,.93,.78,.62,'#33213e'],[.78,.62,1,0,'#543858']
      ]){
        tube([[a,y,t],[j,y,k],[j,b,k],[a,b,t]],c,.85)
        tube([[a,b,t],[j,b,k],[.25*j,foot,k],[.25*a,foot,t]],c,.53)
      }
      tube([[-.62,y,.78],[-.62,b,.78]],pale,.34,1.35)
      tube([[-1,y],[-.43,y-4,.84],[.36,y-4,.87],[1,y]],pale,.71,1.6)
      tube([[-.73,b-51,.76],[0,b-73,1],[.72,b-51,.75]],high,.95,1.6)
      tube([[-.72,b-50,.77],[.72,b-50,.77],[.72,b-26,.77],[-.72,b-26,.77]],dark,1)
      tube([[-.72,b-26,.77],[0,b-24,1],[.72,b-26,.77]],pale,.68,2)
      tube([[-1,b],[0,b+2,1],[1,b]],high,.87,1.5)
      if(i%3===1)tube([[-1,y+14],[0,y+10,1],[1,y+14]],gold,.83,1.7)
      // Dim foreshortened brass reflections are broken by the steps.
      const from=P(...Q(x,550,d+135)),to=P(...Q(x,895,d+135))
      if(from[3]>near&&to[3]>near){
        const light=grad(g,from[0],from[1],to[0],to[1],high+'3f',high,high+'00')
        plane([[x-u*.9,550,d+135],[x+u*.4,550,d+135],
          [x+u*1.57,895,d+135],[x-u*1.7,895,d+135]],light,.11*focus)
      }
    }
    // Ebonised casework and three low treads, all outside the landing.
    bar(l,r,foot,550-foot,face,ink,.97)
    for(const x of [l,r]){
      plane([[x,foot,face],[x,foot,0],[x,550,0],[x,550,face]],dark,.96)
      bar(x-7,x+7,-1102,1562,face,violet,.97)
      plane([[x-6,-1102,face],[x-6,446,face]],gold,.64,1.7)
    }
    for(let i=0;i<3;i++){
      const x=l+bay*(i+.5),a=bay*.38
      const detail=[[-a,430],[-a,foot+99],[-a*.83,foot+76],[0,foot+42],
        [a*.83,foot+76],[a,foot+99],[a,430]]
      const panel=detail.map(([t,y])=>[x+t,y,face+2])
      plane(panel,dark,.91)
      plane(panel,lilac,.49,1.5)
      plane([[x,foot+53,face+2],[x,404,face+2]],violet,.98,3)
    }
    const trim=[[foot-19,face+13,19],[foot+7,face+6,10]]
    const treads=[[424,face+6,22],[446,face+21,26],[472,face+47,34],[506,face+80,44]]
    for(const x of [l-8,r+8]){
      const cheek=[[x,424,2]]
      for(const [y,t,h] of treads)cheek.push([x,y,t],[x,y+h,t])
      cheek.push([x,550,2])
      plane(cheek,ink,.99)
    }
    for(const [y,t,h] of [...trim,...treads]){
      bar(l-8,r+8,y,h,t,dark,.99)
      plane([[l-8,y,t-31],[r+8,y,t-31],[r+8,y,t],[l-8,y,t]],violet,.9)
      lip(l-8,r+8,y,t,y===foot-19?gold:lilac,.68,1.8)
      lip(l-8,r+8,y+6,t,gold,.37)
    }
  }
  function east(){
    const A=haze(depth(0,0,1280))*shade
    if(A<.005)return
    // Ribs at the return reach up beyond the field of view. The broad
    // middle of the wall is free of transverse arch frames.
    for(const s of [-1,1]){
      const Q=(x,y,z=1275)=>[s*x,y,z]
      const a=s<0?980:1520
      draw([Q(554,-321),Q(398,-584),Q(0,-992),Q(0,-1730),Q(a,-1730),Q(a,538),Q(562,538)],
        violet,.31*A)
      for(const x of [591,623,898]){
        const rib=trace(16,t=>Q(x*(1-t*t),-267-1170*t+300*t*t,1220))
        draw(rib,dark,.96*A,9)
        draw(rib,x===542?gold:lilac,.61*A,1.55)
      }
      if(s===1)organ(s,982,10,51,[-810,-629,-520,-362,-293,-228,-265,-352,-460,-590],234,54,A*.73)
      organ(s,592,9,38,s<0?[-194,-218,-248,-289,-343,-421,-525,-641,-796]:
        [-209,-254,-326,-449,-570,-693,-846,-711,-594],s<0?224:164,74,A*.93)
    }
  }
  // A bundled shaft turns out from the plane of the glass. Each flute
  // continues into a different rib in the high vault, never into a
  // full-width arch at eye level.
  function pier(z,A){
    const Q=(u,y,d)=>[-990+d,y,z+u]
    const plane=(points,c,v,w=0)=>draw(points.map(p=>Q(...p)),c,A*v,w)
    for(const branch of [-1,0,1]){
      const rib=(w,h)=>trace(18,t=>{
        const start=branch?78:112
        return [branch*(34+386*t*t)+w,-540-1675*t+655*t*t+h,
          start+(1515-start)*t*t]
      })
      const edge=rib(-9,18)
      plane([...edge,...rib(9,-29).reverse()],dark,.92)
      plane([...edge,...rib(-27,-25).reverse()],violet,.83)
      plane(edge,branch===0?gold:lilac,.69,1.9)
      plane(rib(-27,-25),lilac,.52,1.3)
    }
    const section=(y,w,d)=>[[-w,y,9],[-w,y,d*.62],[-w*.59,y,d],[w*.59,y,d],[w,y,d*.62],[w,y,9]]
    function block(y,h,w,d){
      const top=section(y,w,d),bottom=section(y+h,w,d)
      plane(top,'#675273',.97)
      for(let i=0;i<5;i++){
        plane([top[i],top[i+1],bottom[i+1],bottom[i]],[ink,'#614967','#38284c',ink,dark][i],.98)
      }
      plane(top,gold,.63,1.4)
      plane(bottom,lilac,.57,1.25)
    }
    block(-553,1037,53,80)
    for(const [u,d] of [[31,77],[-36,70],[0,102]]){
      const edge=(a,h)=>[[u+a,-506,d+h],[u+a,440,d+h]]
      plane([...edge(-15,-12),...edge(15,-12).reverse()],dark,.99)
      plane([...edge(-14,-12),...edge(-8,4).reverse()],'#775578',.92)
      plane([...edge(-8,4),...edge(9,3).reverse()],violet,.97)
      plane(edge(-9,4),u?lilac:gold,u?.62:.76,1.6)
    }
    for(const p of [[-567,25,74,131],[-541,30,65,115],[-511,10,59,111],
      [407,17,62,117],[424,50,71,131],[474,76,83,154]])block(...p)
  }

  // Across the nave, a timber gallery rises under the high end of the
  // vault. The two walls have different elevations and bay rhythms.
  function gallery(z,A){
    const plane=(p,c,k,w=0)=>draw(p.map(([u,y,x=1460])=>[x,y,z+u]),c,k*A,w)
    const strip=(x,y,h,c,k)=>plane([[-840,y,x],[0,y,x],[0,y+h,x],[-840,y+h,x]],c,k)
    const edge=(x,y,c,k,w=1.5)=>plane([[-840,y,x],[0,y,x]],c,k,w)
    const post=(u,x,w,y,h,c,v)=>plane([[u-w,y,x],[u+w,y,x],[u+w,y+h,x],[u-w,y+h,x]],c,v)
    strip(1460,-1560,2110,dark,.71)
    strip(1450,-250,770,ink,.72)
    plane([[0,-1530,526],[-840,-1530,526],[-840,-919],[0,-919]],ink,.74)
    edge(526,-1548,gold,.65)
    edge(526,-1529,lilac,.82)
    for(const u of [-840,-420]){
      plane([[u,-1546,525],[u,-960,1370],[u,-474,1370]],dark,.83)
      plane([[u,-1546,525],[u,-960,1370],[u,-474,1370]],lilac,.59,2)
    }
    for(let i=0;i<7;i++){
      const u=-60-120*i
      post(u,1440,43,-685,1056,violet,.64)
      post(u,1439,36,-683,1021,dark,.96)
      post(u+39,1436,3,-665,670,gold,.33)
      post(u,1140,9,-699,163,violet,.92)
      post(u+7,1139,3,-699,163,lilac,.68)
    }
    strip(1134,-712,27,violet,.92)
    edge(1134,-712,gold,.82)
    plane([[0,-403,1104],[-840,-403,1104],[-840,-403],[0,-403]],ink,.96)
    strip(1104,-541,138,violet,.92)
    strip(1097,-501,73,ink,.94)
    edge(1097,-539,gold,.8)
    edge(1097,-521,lilac,.58)
    edge(1097,-407,lilac,.78,2)
    post(0,1198,48,-403,953,ink,.97)
    post(-37,1197,10,-403,953,violet,.95)
    plane([[-48,-403,1196],[-48,550,1196]],gold,.54,1.6)
    plane([[-42,-403,1104],[42,-403,1104],[35,-313,1196],[-35,-313,1196]],violet,.92)
    for(const y of [-385,-345,402,431])
      plane([[-56,y,1196],[56,y,1196]],lilac,.79,1.8)
  }

  // Rows terminate at the side of the chancel. End boards stand proud
  // of the backs; their silhouette shows the spacing during the pan.
  function pew(s,z,A){
    const u=s<0?676:752,v=s<0?908:1295
    const plane=(p,c,a,w=0)=>draw(p.map(([x,y,d])=>[s*x,y,z+d]),c,a*A,w)
    plane([[u-25,550,-12],[v,550,-12],[v,550,185],[u-25,550,185]],dark,.78)
    plane([[u,457,120],[v,457,120],[v,457,13],[u,457,13]],'#513054',.95)
    plane([[u,367,0],[v,367,0],[v,521,16],[u,521,16]],dark,1)
    plane([[u,367,0],[v,367,0],[v,367,22],[u,367,22]],'#70455a',.89)
    plane([[u,367,0],[v,367,0]],gold,.69,1.8)
    plane([[u,379,1],[v,379,1]],lilac,.49,1.3)
    const end=[[0,550],[-8,356],[9,325],[27,356],[22,389],[48,419],[108,422],[108,550]]
    const profile=(x)=>end.map(([d,y])=>[x,y,d])
    plane([...profile(u),...profile(u+21).reverse()],violet,.99)
    plane(profile(u),ink,.98)
    plane(profile(u).slice(1),lilac,.63,1.55)
    plane([[u,338,9],[u,519,24]],gold,.57,1.3)
    plane([[u,344,9],[u,356,17],[u,370,10],[u,356,1]],gold,.58)
  }

  // Far-to-near courses, at the fixed 840-unit rhythm of the windows.
  const count=max(26,...panels.map(p=>p.j+1))
  for(let j=0;j<count;j++)pavement(820-840*j)
  east()
  for(let j=0;j<count;j++){
    const z=400-j*840
    const d=depth(1370,0,z)
    if(d>120&&d<7450){
      const A=haze(d)*.69
      gallery(z,A)
    }
    const a=haze(depth(-903,0,z))*shade
    if(a>.007)pier(z,a)
    if(j>0)for(const dz of [411,108,-195]){
      for(const s of [-1,1]){
        const d=depth(787*s,420,z+dz)
        const A=haze(d)*focus*(s<0?.96:.9)
        if(A>.01)pew(s,z+dz,A)
      }
    }
  }
  g.restore()
}
