// A cut-paper anamorph. At every height, intersect X (the moving portrait)
// with Z (the four letterforms). Orthographic projections 90 degrees apart
// recover the two different silhouettes of one object.
const { createCanvas } = require('@napi-rs/canvas')
const dragon = require('./dragon.cjs')
const W='#F8F7F2', L='#C3B5FF', V='#8563FA', K='#100F19', R='#FF572B'
const pi=Math.PI, sin=Math.sin, cos=Math.cos
const clamp=t=>Math.min(1,Math.max(0,t)), mix=(a,b,t)=>a+(b-a)*t
const ease=(a,b,t)=>{const s=clamp((t-a)/(b-a));return s*s*(3-2*s)}
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const color=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)|0)
const int=([r,g,b])=>(0xff000000|b<<16|g<<8|r)>>>0
const white=rgb(W),light=rgb(L),violet=rgb(V),black=rgb(K)
const hollow=0, dark=int(black), scale=1.2
const SW=1920, SH=1080, PW=1176, PH=876
const plate=createCanvas(SW,SH), pg=plate.getContext('2d')
const image=pg.createImageData(SW,SH), data=new Uint32Array(image.data.buffer)
const head=createCanvas(PW,PH), hg=head.getContext('2d')
const lo=(i,a)=>Math.max(i,a), hi=(i,a)=>Math.min(i,a)
function buildMask(b){
 hg.setTransform(1,0,0,1,0,0);hg.clearRect(0,0,PW,PH)
 hg.setTransform(.974,0,0,.974,-435,-24)
 dragon(hg,b)
 const rowData=new Uint32Array(hg.getImageData(0,0,PW,PH).data.buffer)
 const rows=[]
 for(let y=0;y<PH;y++){
   let start=-1,last=0
   const runs=[]
   for(let x=0;x<=PW;x++){
     const bits=x===PW?0:rowData[x+y*PW]
     const col=(bits>>>24)<115?0:(bits&255)>218?1:(bits&255)>164?2:(bits&255)>85?3:4
     if(last!==col){
       if(last)runs.push(start-PW/2,x-PW/2,last)
       start=x;last=col
     }
   }
   rows.push(runs)
 }
 return rows
}
// Letter faces at a given y in [0,1], specified by left and right Z planes.
function love(y){
 let d=Math.sqrt(Math.max(0,1-(y*2-1)**2)), o=(y-.5)/.267
 const r=[[110,y>.763?385:228,0]]
 if(Math.abs(o)<1){
   const v=Math.sqrt(1-o*o)
   r.push([583-d*191,583-v*71,1],[583+v*71,583+d*191,1])
 }else r.push([583-d*191,583+d*191,1])
 const m=203-139*y,j=Math.max(0,76-131*y)
 if(j)r.push([975-m,975-j,2],[975+j,975+m,2])
 else r.push([975-m,975+m,2])
 r.push([1191,y<.223||y>.777?1490:y>.389&&y<.61?1450:1306,3])
 return r
}
const cuts=Array.from({length:PH},(_,i)=>love((i+.5)/PH))
function register(g,angle,x,y,alpha){
  // Registration marks on the carrier move apart as its depth becomes visible.
  g.save();g.globalAlpha*=alpha
  g.lineWidth=1.5;g.lineCap='butt'
  for(let v of [-1,1])for(let u of [-1,1]){
    const X=x*u,Y=y*v
    g.strokeStyle=L;g.beginPath()
    g.moveTo(X-11,Y);g.lineTo(X+11,Y)
    g.moveTo(X,Y-11);g.lineTo(X,Y+11)
    g.moveTo(X,Y-34*v);g.lineTo(X,Y-64*v)
    g.moveTo(X-34*u,Y);g.lineTo(X-64*u,Y);g.stroke()
  }
  for(let k=0;k<2;k++){
    const d=k?1:-1
    g.strokeStyle=L;g.lineWidth=.9;g.globalAlpha*=.7
    g.beginPath()
    g.moveTo((x-14)*d,14-y);g.lineTo((x-14)*d,y-14)
    g.moveTo(x-14,(y-22)*d);g.lineTo(14-x,(y-22)*d)
    g.stroke();g.globalAlpha/=.7
    g.strokeStyle=V;g.lineWidth=1.65;g.beginPath()
    for(let i=-27;i<=27;i++){
      const p=x*i/42
      g.moveTo(p,y*d);g.lineTo(p,(y+(i%9===0?11:i%3===0?6:2))*d)
    }
    g.stroke()
    const x1=d*x*(2*angle-1)*27/42
    g.fillStyle=R;g.fillRect(x1-5,y*d-5,10,10)
  }
  g.restore()
}
function draw(g,b,hit=0){
 const t=ease(.65,6.42,b), theta=t*pi/2
 const open=sin(t*pi), pulse=hit*open
 const zoom=1-.185*open+.012*pulse, ca=cos(theta)*zoom, sa=sin(theta)*zoom
 const height= Math.round(mix(PH,540,t)*(1-.18*open)), tall=height/PH
 const depth=sin(pi*t), twist=sin(t*2*pi)
 const profile=buildMask(b)
 const palette=[white,light,violet,black], wire=ease(.06,.4,t)
 const form=ease(.66,.985,t)
 const groove=.49*depth**.7*ease(.01,.2,t)*(1-form)
 const count=46, width=1380/count
 data.fill(hollow)
 // Paint far to near. For each interval extrude the exposed end cap
 // and broad front face separately; the latter carries the hair cutouts.
 for(let k=0;k<count;k++){
   const ko=(k+.5)/count, z0=k*width+110,z1=z0+width
   const lift=(ko-.5)*213*depth+43*twist*sin(ko*2*pi+.45)+17*depth*sin(ko*8*pi-.8*b)
   const offset=Math.round(SH/2-height/2+lift)
   const sharp=(k%5===4)?1:.15
   const lum=(.32+.32*sin(4*pi*ko+theta*4)+.35*ko)
   const tint=color(violet,light,lum)
   const faces=palette.map((col,i)=>int(color(col,i===3?black:color(black,tint,1-i*.14),wire*.9)))
   const edges=[0,1,2,3].map((n)=>int(color(color(white,light,sharp*.65),n===1?light:white,form)))
   let y1=lo(0,-offset),y2=hi(SH-offset,height)
   for(let y=y1;y<y2;y++){
     const source=hi(PH-1,Math.floor((y+.5)/tall))
     const runs=profile[source]
     if(!runs.length)continue
     const col=cuts[source]
     const base=(offset+y)*SW
     for(let l=0;l<col.length;l++){
       const e=col[l],left=lo(z0,e[0]),right=hi(z1,e[1])
       if(right<=left)continue
       const from=SW*.5+(left-800)*sa*scale
       const to=SW*.5+(right-800)*sa*scale
       const edge=edges[e[2]]
       // Only the left wall of each disconnected contour is visible.
       for(let a=runs.length-3;a>=0;a-=3){
         const x=runs[a]*ca
         const m=Math.round(to+x),h=Math.round(to+runs[a+1]*ca)
         const wall=a===0||runs[a-2]!==runs[a]
         if(h>m)data.fill(faces[runs[a+2]-1],base+m,base+h)
         if(wall){
           const q=Math.round(from+x)
           if(m>q)data.fill(edge,base+q,base+m)
           if(m-q>=3){
             const w=Math.round((m-q)*groove)
             if(w>0)data.fill(dark,base+q,base+q+w)
           }
         }
       }
     }
   }
 }
 pg.putImageData(image,0,0)
 g.save();g.fillStyle=K;g.fillRect(0,0,1600,900)
 g.translate(800,450)
 register(g,t,504*ca+702*sa+60*open,Math.min(416,height/(2*scale)+22+140*open),1-ease(5.4,6.38,b))
 g.rotate(-.15*open)
 g.drawImage(plate,-800,-450,1600,900)
 g.restore()
}
module.exports=draw
