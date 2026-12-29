'use strict'
// Ink density comes from the same amplitudes as the moving stream.
// Each texture slice is one column tall in a 16-row ASCII field.
const {createCanvas}=require('@napi-rs/canvas')
const {S,E,clamp,mix}=require('../Legato/draw.cjs')
const {sin,cos,floor,ceil,max,min,abs,PI,sqrt,hypot}=Math
const tr=require('../Learn/trace.json').steps[0]
const mod=(v,m)=>(v%m+m)%m
const tones=' .::-=+*#%@'
const swatches=['#B3A0FF','#FFC594','#D5C6FF','#B1A0FF']
const tex=[]
function sheet(i){
 if(tex[i])return tex[i]
 const sheet=[]
 const v=tr.v[i],m=max(...v.map(abs))
 const code=(i%2?'head[1] = softmax(Q @ K.T * 0.5) @ V   ':'scores = Q @ K.T / sqrt(d_k)    ')+
     v.map(x=>x.toFixed(4)).join('  ')+'  '
 const binary=Buffer.from(new Float32Array(v).buffer).reduce((a,b)=>a+' '+b.toString(2).padStart(8,'0'),'')
 for(let j=0;j<192;j++){
   const tile=createCanvas(20,16*30),d=tile.getContext('2d')
   sheet.push(tile)
   d.fillStyle=swatches[i];d.font='bold 28px Consolas';d.textAlign='center';d.textBaseline='middle'
   const u=j/24,k=floor(u),amp=abs(mix(v[k],v[(k+1)%8],S(k,k+1,u)))/m
   for(let r=0;r<16;r++){
     const a=.36+.64*(.5+.5*cos(r*.85+j*.131+sin(j*.10)*1.7))
     const l=(.22+.78*amp)*a
     const ch=r===6||r===11?code[mod(j+21*r,code.length)]:
       r%3===0?binary[mod(j+r*5,binary.length)]:tones[floor(10*sqrt(l))]
     d.globalAlpha=(r===6?.96:.12+.83*l)*min(1,.23+sin(PI*r/15))
     d.fillText(ch,10,15+r*30)
   }
 }
 return tex[i]=sheet
}
const tracks=[[3.5,501,0],[.77,533,1],[5.56,814,2],[1.63,925,3]]
module.exports=(g,n,cam)=>{
 const visible=E(527,555,n)*(1-E(663,685,n))
 if(visible<.001)return
 const focus=S(556,577,n)*(1-S(625,641,n))
 const {map}=cam
 const alpha=g.globalAlpha
 for(let i=0;i<4;i++){
   const [ang,r]=tracks[i]
   const tile=sheet(i)
   const pitch=19
   const slide=(n-530)*-6.5+i*644
   const from=floor((cam.z-slide+50)/pitch)
   const section=(z,k)=>{
     const b=ang+.47*sin(z*.00171+i*.73)+.00024*z
     const t=S(1100,5300,z)
     const x=115*sin(.0012*z)+711*t
     const y=-117*t+88*cos(.0016*z)
     const fall=.84+.23*sin(z*.00232+2.1*i)
     const width=(.67+.36*sin(z*.00127+i))*k
     return map([x+r*cos(b)*fall-width*sin(b),y+.78*r*sin(b)*fall+width*cos(b),z])
   }
   let a=section(slide+pitch*from,-212),b=section(slide+pitch*from,212)
   for(let j=from+1;j<from+260;j++){
      const z=slide+pitch*j,c=section(z,-212),d=section(z,212)
      const x=(a[0]+b[0]+c[0]+d[0])*.25,y=(a[1]+b[1]+c[1]+d[1])*.25
      const depth=(a[3]+b[3]+c[3]+d[3])*.25
      const dx=(c[0]+d[0]-a[0]-b[0])*.5,dy=(c[1]+d[1]-a[1]-b[1])*.5
      const ux=(b[0]+d[0]-c[0]-a[0])*.5,uy=(b[1]+d[1]-c[1]-a[1])*.5
      a=c;b=d
      if(x< -abs(ux)||x>1600+abs(ux)||y< -abs(uy)||y>900+abs(uy))continue
      const area=abs(dx*uy-dy*ux),vis=S(295,689,depth)*(1-S(2280,4350,depth))*S(62,286,area)
      const edge=max(abs(x-800)/800,abs(y-450)/450)
      const shade=mix(.15+.85*S(.21,.74,edge),.051+.35*S(.53,1,edge),focus)
      const a1=visible*shade*vis*(i%2?.6:.85)
      if(a1<.012)continue
      g.save()
      g.globalAlpha=alpha*a1
      g.transform(dx/20,dy/20,ux/480,uy/480,x,y)
      g.drawImage(tile[mod(-j,192)],-10.3,-240,20.6,480)
      g.restore()
   }
 }
}
