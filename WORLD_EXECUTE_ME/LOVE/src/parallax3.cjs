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

// A family of short ballistic returns. Use only current audio values so that
// scrubbing in the web viewer gives the very same frame as a straight render.
const bump=(t,a,w)=>Math.exp(-(((t-a)/w)**2))
const copper=rgb(R),TWO=2*pi
function swing(t,up=.11,fall=.28){
  return t<0?0:sin(t*5.8)*Math.min(1,t/up)*Math.exp(-t/fall)*2.24
}
function guides(g,t,x,y,b,energy){
  const a=1-ease(4.93,6.34,b)
  if(a<=0)return
  g.save()
  g.globalAlpha*=a
  g.lineWidth=1.65;g.lineCap='butt'
  for(let j of [-1,1]){
    const X=x*j,Y=y*j
    g.save()
    g.strokeStyle=L;g.globalAlpha*=.48;g.lineWidth=.8;g.beginPath()
    g.moveTo((x-14)*j,14-y);g.lineTo((x-14)*j,y-14)
    g.moveTo(x-14,(y-22)*j);g.lineTo(14-x,(y-22)*j)
    g.stroke();g.restore()
    for(let h of [-1,1]){
      g.strokeStyle=L;g.beginPath()
      g.moveTo(X-11,Y*h);g.lineTo(X+11,Y*h)
      g.moveTo(X,Y*h-11);g.lineTo(X,Y*h+11);g.stroke()
    }
    g.strokeStyle=V;g.beginPath()
    const head=j*(2*t-1)*27
    for(let i=-27;i<=27;i++){
      const p=x*i/42
      const len=(i%9===0?10:i%3===0?6:2)+bump(i,head,2.6)*(4+energy*10)
      g.moveTo(p,Y);g.lineTo(p,Y+len*j)
    }
    g.stroke()
    const d=4.5+energy*2.3
    g.fillStyle=R;g.fillRect(x*head/42-d,Y-d,d*2,d*2)
  }
  g.restore()
}

// One orthographic plate per depth sample. Adjacent plates share a highlight.
// No full frame fades between portrait and type.
module.exports=function parallax3(g,b,hit=0,fx={}){
 const {kick=hit,snap=hit*.7,tick=hit*.4,bass=.25,air=.3,accent=hit}=fx||{}
 const attack=clamp(.43*kick+.25*hit+.19*snap+.13*accent)
 // The large half-beat at 4½ drives the change of perspective.
 const manual=Number.isFinite(fx?.angle)
 const p=manual?clamp(fx.angle/90):.84*ease(.66,6.08,b)+.16*ease(4.12,4.62,b), open=sin(p*pi)
 const impulse=(swing(b-.79)*.6+swing(b-1)*.75+swing(b-2)-.87*swing(b-3)+swing(b-4.39)*1.03-swing(b-5)*.42)*open
 const t=manual?p:clamp(p+open*(.023*sin(2*pi*(b-1.18))+.028*impulse))
 const theta=t*pi/2, punch=bump(b,4.56,.22), latch=bump(b,6.08,.113)
 const zoom=1-.242*open+.014*attack*open-.036*punch
 const ca=cos(theta)*zoom, sa=sin(theta)*zoom
 const height=mix(PH,540,t)*(1-.256*open)
 const profile=buildMask(b)
 const palette=[white,light,violet,black]
 const form=ease(.48,.955,t)
 const glow=ease(.02,.27,t)*(1-ease(.83,.99,t))
 const count=46, borders=[110,390,775,1185,1490]
 const turn=sin(2*pi*t),yank=.81*impulse+.12*attack
 const scan=(b-.5)*.608
 const follow=.5-.57*cos(pi*scan)
 data.fill(hollow)
 // The same geometry in every pose. A broad faceted side wall bridges
 // adjacent slices, with just a narrow bevel where they catch the light.
 for(let k=0;k<count;k++){
   const ko=(k+.5)/count
   const group=k<9?0:k<22?1:k<36?2:3
   const i=[0,9,22,36][group], n=[9,13,14,10][group], local=(k-i)/n
   const z0=mix(borders[group],borders[group+1],local)
   const z1=mix(borders[group],borders[group+1],local+1/n)
   const q=(group-1.5)/1.5
   const align=swing(b-4.86-.3*group,.09,.22)*(1-ease(6,6.38,b))
   const phase=TWO*ko+b*1.49
   const fan=.42*turn+.22*open*sin(b*2.25)
   const s=sin(phase-2.56)
   const firing=sin(b*3.14-3.14*q+.4)
   const roll=1+open*(.075*cos(phase)+.068*s*yank)+.055*align+.048*latch
   const localH=Math.round(height*roll)
   const localX=ca*(1+.16*open*sin(.9*b+ko*4.14)+.13*yank*s)
   const curtain=turn*28*sin(local*pi)+q*18*open
   const lift=q*(95*fan+20*open+26*yank)+open*(42*s+18*firing+37*sin(ko*TWO*2-b*1.33)*yank)-46*align+(group%2?1:-1)*47*punch
   const offset=Math.round(SH/2-localH/2+lift)
   const sheen=glow*bump(ko,follow,.109)
   const shine=glow*bump(ko,follow,.029)*(.93+.07*tick)
   const flash=glow*bump(ko,1-follow,.087)
   const lum=clamp(.34+.39*sin(phase)+.25*ko+.22*flash)
   const pearl=color(violet,light,lum)
   const paint=color(color(black,pearl,.51+.34*lum),white,.38*sheen)
   const faces=palette.map((col,j)=>int(color(col,j===3?black:color(paint,black,j*.19),.96*ease(.04,.43,t))))
   const baseTone=color(color(black,violet,.52+.43*lum),light,.31+.16*bass+.13*firing)
   const main=color(baseTone,white,clamp(.23+.64*sheen+.24*flash))
   const edge= [0,1,2,3].map(n=>int(color(main,n===1?light:white,form)))
   const rim=int(color(color(main,white,.55+.37*air),copper,clamp(shine*1.39)))
   const ink=int(color(main,black,.49))
   const rimW=Math.round((1.3+3.4*sheen+3*shine+snap*2)*glow)
   const under=Math.round((.85+1.5*flash)*glow)
   let y1=lo(0,-offset),y2=hi(SH-offset,localH)
   const lean=21*open*sin(phase)*(.63+.43*yank)
   const depthOffset=SW/2+curtain+4*align*q
   const norm=PH/localH
   const seam=1-ease(.72,.98,t)
   for(let y=y1;y<y2;y++){
     const source=hi(PH-1,Math.floor((y+.5)*norm))
     const runs=profile[source]
     if(!runs.length)continue
     const col=cuts[source]
     const base=(offset+y)*SW
     const pivot=SW/2+seam*(depthOffset-SW/2+(y/localH-.5)*lean)
     for(let l=0;l<col.length;l++){
       const e=col[l],left=lo(z0,e[0]),right=hi(z1,e[1])
       if(right<=left)continue
       const from=pivot+(left-800)*sa*scale
       const to=pivot+(right-800)*sa*scale
       const side=edge[e[2]]
       for(let a=runs.length-3;a>=0;a-=3){
         const x=runs[a]*localX
         const m=Math.round(to+x),h=Math.round(to+runs[a+1]*localX)
         const wall=a===0||runs[a-2]!==runs[a]
         if(h>m)data.fill(faces[runs[a+2]-1],base+m,base+h)
         if(wall){
           const start=Math.round(from+x)
           if(m<=start)continue
           data.fill(side,base+start,base+m)
           if(rimW>0)data.fill(rim,base+start,base+hi(start+rimW,m))
           if(under>0&&m-start>rimW+2)data.fill(ink,base+m-under,base+m)
         }
       }
     }
   }
 }
 pg.putImageData(image,0,0)
 const ang=-.111*open+.058*turn+.024*impulse+.091*punch
 g.save();g.fillStyle=K;g.fillRect(0,0,1600,900)
 g.translate(800,450)
 guides(g,t,hi(765,504*ca+702*sa+80*open),hi(414,height/(2*scale)+22+199*open),b,attack)
 g.translate(8*impulse,-13*open*attack+8*turn)
 g.rotate(ang)
 g.drawImage(plate,-800,-450,1600,900)
 g.restore()
}

