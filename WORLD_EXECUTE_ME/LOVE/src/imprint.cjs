// The silhouette is the obstacle. The fronts are the lower envelope of
// expanding discs centered on the left edge of the live vector drawing.
const {createCanvas}=require('@napi-rs/canvas')
const dragon=require('./dragon.cjs')
const W='#F8F7F2',A='#8563FA',B='#100F19',V='#C3B5FF',H='#FF572B'
const cos=Math.cos,sin=Math.sin,pi=Math.PI
const lerp=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.min(1,Math.max(0,t))
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const mask=createCanvas(800,450).getContext('2d')
function scan(b){
  mask.clearRect(0,0,800,450)
  mask.save();mask.scale(.5,.5);dragon(mask,b);mask.restore()
  const pixels=mask.getImageData(0,0,800,450).data
  let rows=[]
  for(let y=0;y<450;y++){
    let k=3200*y+3
    for(let x=0;x<790;x++)if(pixels[k+4*x]>125){
      rows.push([y*2,x*2]);break
    }
  }
  return rows
}
function envelope(samples,r){
 // The x coordinate of a wavefront is the min over all valid support arcs.
 // The nearest support can only advance as y increases (Monge property).
 const out=new Float32Array(451)
 function interval(lo,hi,i,j){
   if(lo>hi)return
   const m=(lo+hi)>>1
   let winner=i,min=9999
   for(let a=i;a<=j;a++){
     const [y,x]=samples[a],dy=y-2*m,d2=r*r-dy*dy
     if(d2<0)continue
     const q=x-Math.sqrt(d2)
     if(q<min){min=q;winner=a}
   }
   if(min===9999){winner=0;min=samples[0][1]+10}
   out[m]=min
   interval(lo,m-1,i,winner)
   interval(m+1,hi,winner,j)
 }
 interval(0,450,0,samples.length-1)
 return out
}
module.exports=function imprint(g,b,hit){
 g.save()
 const samples=scan(b)
 const opening=ease(.10,2.85,b), dive=ease(5.83,8,b)
 const scale=1.001+.033*cos(.88*b)+.084*(1-opening)+dive**3*4.73
 const centerX=lerp(1000-80*opening,800,dive), centerY=lerp(374,450,dive)
 g.fillStyle=B;g.fillRect(0,0,1600,900)
 g.translate(centerX,centerY);g.rotate((1-opening)*.081-.032*sin(b*.82)+dive*.69)
 g.scale(scale,scale);g.translate(-920,-355)
 const pulse=(1-.3*hit)
 const beat=b*.92
 const phase=beat-Math.floor(beat)
 const fronts=[]
 // Return from bottom to top via an easing wave, with frequencies
 // attenuated on the more distant fronts.
 for(let j=0;j<58;j++){
   const q=j+1-phase
   const r=7+q*12.3+q*q*.16+26*ease(4.1,5.8,b)
   const line=envelope(samples,r),f=clamp(q/56),w=.08*q
   let lastX=-1
   for(let i=0;i<=450;i++){
     const y=i*2,local=ease(.04+.93*y/900,1.85+1.78*y/900,b)
     const straight=473-r+26*sin(y*.008-b*3+w)
     const bends=(14+f*46)*sin(y*.008+q*.071+beat*2.37)*(.38+.62*f)
     const far=lerp(line[i],straight,.43*f)+bends*f+32*f*sin(q*.28+b*2)
     let x=lerp(straight,far,local)
     if(i&&x-lastX>70)x=lastX+70
     line[i]=Math.min(x,line[i]-.9)
     lastX=line[i]
   }
   fronts.push(line)
   g.globalAlpha=clamp(q*.46)*clamp((57-q)*.32)*(.92-.23*f)
   g.beginPath();g.moveTo(line[0],-240)
   for(let i=0;i<=450;i++)g.lineTo(line[i],2*i)
   g.lineTo(line[450],1030)
   const id=j-Math.floor(beat)
   g.strokeStyle=id%8===0?W:id%3===0?V:A
   g.lineWidth=(2+1.2*cos(.54*q-b*2.1)+.6*hit)*pulse
   g.stroke()
 }
 // A broken orange tracer travels along the contour rather than crossing it.
 for(let j=0;j<7;j++){
   const k=6+j*6+Math.floor(beat), a=(j*.414+.2+b*(.165+.01*j))%1
   const y=Math.floor(448*a),x=fronts[k][y]
   g.fillStyle=H;g.globalAlpha=1;g.fillRect(x-5,y*2-5,10,10)
   for(let l=1;l<=9;l++)if(y-l*3>=0){
     g.globalAlpha=(1-l/10)*.65;g.fillRect(fronts[k][y-l*3]-2,y*2-6*l-2,4,4)
   }
 }
 g.globalAlpha=1
 // Reveal an unmarked white face in one piece. No lines are composited on it.
 dragon(g,b)
 g.restore()
 if(b<.4){
   const u=ease(0,.4,b)
   g.fillStyle=B
   g.fillRect(0,0,800*(1-u),901);g.fillRect(800*(1+u),0,800,901)
   g.fillStyle=H;g.fillRect(794+u*811,380,12,140)
 }
 // Pin aperture crops the world around the six-loop ornament.
 if(dive>.12){
   const iris=ease(.12,1,dive)
   g.save();g.translate(centerX,centerY)
   g.fillStyle=B;g.beginPath();g.rect(-2100,-2100,4200,4200)
   g.arc(0,0,lerp(1180,333,iris),0,2*pi);g.fill('evenodd')
   g.strokeStyle=V;g.lineWidth=1.55;g.beginPath();g.arc(0,0,lerp(1184,337,iris),0,2*pi);g.stroke()
   g.restore()
 }
}
