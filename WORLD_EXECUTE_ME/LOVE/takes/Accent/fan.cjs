// The first four channels turn about the same open space. The span and
// chord live in 3D. Every mark, including the bright leading edge, is type.
function fan(n,cam,point2,cells,stamp,g,painter,space){
 const {sin,cos,PI,atan2,hypot,abs,min,max}=Math
 const {S,E,mix,W}=require('../Legato/draw.cjs')
 const {glow,mark}=painter(g)
 const visual=(.4*S(645,649,n)+.6*S(649,654,n))*(1-S(666,673,n))
 const chase=S(662,671,n)
 const depth=2250-412*S(645,660,n)-1678*E(656,678,n)-147*S(668,675,n)
 const z=cam.z+depth
 const turn=-1.21+1.38*S(645,668,n)+.66*S(662,676,n)
 const y0=-98-134*S(659,669,n)
 const center=cam.map([745,y0,z])
 // The rim draws in before the word. Let the text clear before multiplication.
 const title=S(648.1,652.8,n)*(1-S(659,661.9,n))
 const throat=S(648,653,n)*(1-S(658,664,n))
 const label=[center[0],center[1]-23*throat]
 const order=[13,4,1,2]
 for(let i=3;i>=0;i--){
   const {palette,rows,body,result}=cells[order[i]]
   const a=turn+i*PI*.5,spin=E(660+(i%2)*2,672+(i%2)*2,n)
   const c=cos(a),s=sin(a)
   const roll=.34*sin(.23*(n-647)+i*1.9)+(i%2?-1:1)*1.43*spin
   const surface=(t,u)=>{
     const bend=roll+.28*sin(PI*t)+.47*(.5-t)
     const r=174+660*t+chase*112+(i===1?119:45)*(1-t)*throat
     const b= -103+(.79*t*t-.12*t)*445
     const v=u*cos(bend)+b
     return cam.map([745+r*c-v*s,y0+r*s+v*c,z+u*sin(bend)+54*cos(PI*t)+i*3.5])
   }
   const f=surface(.63,50)
   glow(f,206*f[2],palette[0],.30*visual)
   const flip=c<0
   const letterList=[rows[0], '////'+rows[1]+'\\\\',rows[7],rows[6],rows[4],
    'gate'+rows[1].slice(0,4)+' ',rows[0],body,rows[4],rows[5],rows[7],rows[8],rows[4],rows[9],rows[10],result+'   ']
   for(let r=15;r>=0;r--){
     const hero=r===7
     const edge=r===0||r===1
     const em=hero?36:22.6
     const pos=(r-5)*18+(r>7?12:hero?6:0)
     const start=.002+.44*(r/15)**1.42
     const end=.998-.41*((r-3)/12)**2
     const str=letterList[r],step=em*.568/660
     const len=hero?min(str.length,Math.floor((end-start)/step)):Math.floor((end-start)/step)
     const half=(end+start)*.5
     const base=half-step*len*.5
     let p=surface(base,pos)
     for(let k=0;k<len;k++){
       const t=base+step*(k+1)
       const q=surface(t,pos),v=surface(t,pos+1)
       const axis=flip?-1:1
       const ch=str[(flip?len-1-k:k)%str.length]
       const x=(q[0]+p[0])/2,y=(q[1]+p[1])/2
       const dx=axis*(q[0]-p[0]),dy=axis*(q[1]-p[1])
       p=q
       if(q[3]<84||ch===' ')continue
       const pitch=hypot(dx,dy)
       const scale=min(1,abs((v[1]-q[1])*dx-(v[0]-q[0])*dy)/max(.01,pitch*q[2]))
       const size=min(174,pitch*1.84,em*1.32*q[2])
       const shine=E(.01,.21,.43-abs(t-.054*(n-649)))
       const alpha=visual*S(.04,.38,scale)*S(86,237,q[3])*(edge||hero?1:.68+.31*shine)
       const color=palette[hero||r===0?3:r===1||r===9?2:shine>.34?2:1]
       const clear=.11+.89*S(51,135,hypot(x-point2[0],y-point2[1]))
       stamp(g,ch,x,y,size,atan2(dy,dx),color,alpha*clear*space(x,y)*(1-.40*S(661,664,n)),min(1,scale*1.06))
     }
   }
 }
 if(title>.001){
   const em=min(93,113*center[2])
   glow(label,em*2.86,'#130C30',.83*title)
   mark('SwiGLU',label,em,W,title,cam.bank*.6-.106,'Consolas',700)
 }
}
module.exports=fan
