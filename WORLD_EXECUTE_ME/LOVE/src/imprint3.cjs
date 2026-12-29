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

const tau=2*pi
const inverse=[B,A,V,W], violet=[V,W,A,B], pure=[W,V,B,B]
const pow=t=>1-(1-clamp(t))**4
function ticks(g,r,n,w,h,c,phase=0){
  g.save();g.rotate(phase);g.strokeStyle=c;g.lineWidth=w
  g.beginPath()
  for(let i=0;i<n;i++){
    const a=tau*i/n,x=cos(a),y=sin(a),l=(i%9===0?1:i%3===0?.50:.23)*h
    g.moveTo(r*x,r*y);g.lineTo((r+l)*x,(r+l)*y)
  }
  g.stroke();g.restore()
}
function arc(g,r,start,d,c,w){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,start,start+d);g.stroke()
}
function point(g,x,y,l,c){
  g.fillStyle=c;g.beginPath();g.moveTo(x,y-l);g.lineTo(x+l,y);g.lineTo(x,y+l);g.lineTo(x-l,y);g.closePath();g.fill()
}
function burst(g,x,y,p,size,shade){
  if(p<0||p>1)return
  g.save();g.translate(x,y)
  const r=size*pow(p)
  g.globalAlpha=(1-p)**.63;arc(g,r,0,tau,shade,2.1+2*(1-p));ticks(g,r+6,54,2.5,36*(1-p),shade,.34*p)
  for(let j=0;j<6;j++){
    g.rotate(pi/3);point(g,r+36,0,5+9*(1-p),shade)
  }
  g.restore()
}
function field(g,b,hit,fx){
  const samples=scan(b),beat=b*1.73+.26*sin(pi*b),phase=beat%1
  const lines=[]
  g.save()
  for(let j=0;j<52;j++){
    const q=j+1-phase,f=clamp(q/49),id=j-Math.floor(beat)
    const r=11+q*11.5+q*q*.14
    const wave=envelope(samples,r)
    const p=clamp(1-Math.abs(q-(b%1)*47)/5)
    const glow=(p*p)*(.45+.55*fx.accent)
    let x=0
    for(let i=0;i<=450;i++){
      const y=i*2
      const straight=451-r+31*sin(.01*y+2.95*b+q*.12)
      const bend=sin(.009*y+.122*q-b*3.1)*f*(33+20*fx.bass)
      let desired=lerp(wave[i],straight,.36*f)+bend-r*(.08*hit+.024*fx.snap)+4*sin(f*9+3*b)
      if(i&&desired-x>42)desired=x+42
      wave[i]=x=Math.min(desired,wave[i]-2)
    }
    lines.push(wave)
    g.beginPath();g.moveTo(wave[0],-360)
    for(let i=0;i<=450;i+=2)g.lineTo(wave[i],2*i)
    g.lineTo(wave[450],1220)
    g.globalAlpha=clamp(q*.46)*clamp((52-q)*.28)*(.88-.22*f)
    g.lineWidth=1.75+1.05*cos(q*.61+2.2*b)+glow*3.4+(id%11===0?2.5:0)
    g.strokeStyle=glow>.46?W:id%11===0?V:id%4===0?'#A392FF':A
    g.stroke()
  }
  for(let j=0;j<10;j++){
    const ix=4+3*j+Math.floor(beat)
    const v=(.31+j*.616+b*(.22+.012*j))%1
    const i=Math.floor(v*449),x=lines[ix][i]
    g.globalAlpha=1
    const r=j%4===0?9+5*fx.tick:4.3+3*fx.air
    point(g,x,i*2,r, j%2===0?H:W)
    g.lineWidth=2.7;g.strokeStyle=j%2===0?H:W;g.beginPath()
    for(let u=0;u<=Math.min(i,13+18*fx.tick);u++)g.lineTo(lines[ix][i-u],(i-u)*2)
    g.stroke()
  }
  g.restore()
}
function dish(g,x,y,r,b,hit){
  g.save();g.translate(x,y)
  for(let i=0;i<4;i++){
    const phase=b*(i%2===1?-1.4:1.2)+i*pi*.5
    g.globalAlpha=i===2?.9:.62
    arc(g,r+i*7,phase,(i===2?.41:.76)*pi,i===2?H:W,i===2?4:1.25)
    point(g,(r+i*7)*cos(phase),(r+i*7)*sin(phase),i===2?7:3,W)
  }
  ticks(g,r+30,108,1.3,13+15*hit,V,-b*.46)
  g.restore()
}
function triptych(g,b,hit,fx){
  const u=b-1
  const pos=[0,340,1116,1600]
  const index=u<.5?0:u<1?1:2
  const q=pow(2*(u%0.5))
  for(let j=0;j<3;j++){
    const wide=index===j, x=pos[j],w=pos[j+1]-x,cx=x+w/2
    const reveal=pow((u+.115-j*.048)*3.6)
    g.save()
    g.beginPath();g.rect(x+3,(1-reveal)*(j===1?900:-900),w-6,900);g.clip()
    g.fillStyle=[A,W,B][j];g.fillRect(x,0,w,900)
    for(let r=0;r<8;r++){
      g.strokeStyle=[V,V,A][j];g.lineWidth=1.2;g.beginPath()
      g.arc(cx,450,122+58*r+48*(b%1),0,tau);g.stroke()
    }
    const z=[1.94,1.08,2.44][j]*(wide?1+.19*(1-q):1)
    const ax=[948,817,919][j], ay=[196-40*u,431,480-75*u][j]
    g.save()
    g.translate(cx,438+57*(1-reveal)*(-1)**j)
    g.rotate([.06+.08*u,-.05*u,.20-.16*u][j]);g.scale(z,z);g.translate(-ax,-ay)
    if(j===1){
      g.save();g.translate(16+25*fx.snap,0);dragon(g,b,[V,V,V,V]);g.restore()
    }
    dragon(g,b+j*.86,[pure,inverse,violet][j])
    g.restore()
    const band=j===1?B:W
    for(let h=0;h<2;h++){
      g.fillStyle=band;g.fillRect(x+15,h===0?33:866,w-30,1.4)
      for(let k=0;k<=23;k++){
        const l=k%4===0?12:4
        g.fillRect(x+16+(w-33)*k/23,h===0?33:866-l,1.5,l)
      }
      g.fillStyle=wide?H:band
      g.fillRect(x+16+(w-38)*((b*.5+j/3)%1),h===0?23:859,14,18)
    }
    if(wide){
      const cy=lerp(-30,974,q)
      g.fillStyle=H;g.fillRect(x,cy,w,4+8*fx.tick)
    }
    g.restore()
  }
}
module.exports=function imprint3(g,b,hit,fx={kick:.5,snap:.6,tick:.4,bass:.5,air:.4,accent:.7}){
  const u=b%1
  g.save()
  g.fillStyle=B;g.fillRect(0,0,1600,900)
  if(b<1||b>=3){
    const dive=ease(5.98,8,b)
    const jolt=(.71*hit+.29*fx.kick)
    const snap=(1-pow(2.5*u))*jolt
    const v=clamp((b-3)/2.7)
    let z=b<1?1.57-.35*pow(b):.958+.069*ease(3.5,5,b)+.073*snap
    let cx=b<1?lerp(1052,906,pow(b)):927+43*cos(b*2.1)+24*snap
    let cy=b<1?325+73*pow(b):371-13*sin(b*2.63)
    let a=b<1?-.17+.22*pow(b):.031*sin(2.2*b)+.022*snap
    if(b>5){
      z=1.02+.2*ease(5,5.94,b)+.04*jolt
      cx=lerp(cx,824,ease(5,5.98,b));cy=lerp(cy,435,ease(5,5.98,b))
    }
    if(b>=6){
      z=1.24+1.49*pow((b-6)*1.06)+3.12*ease(6.99,7.86,b)+.10*jolt*(1-dive)
      a=.012+.718*dive+.108*sin(pi*dive)
      cx=lerp(824,800,dive);cy=lerp(435,450,dive)
    }
    g.save();g.translate(cx,cy);g.rotate(a);g.scale(z,z);g.translate(-920,-355)
    if(b<6.36)field(g,b,hit,fx)
    for(let j=0;j<2;j++){
      g.save();g.translate(920,355)
      g.globalAlpha=j?.47:.25
      ticks(g,396+j*99,156,1.6,11+16*fx.air,V,-b*.13*(j?1:-1))
      arc(g,389+j*99,b*.44,3.14,V,1.5);g.restore()
    }
    if((b<.3||b>2.99&&b<3.42||b>=5&&b<5.4)){
      for(let j=3;j>0;j--){
        g.save()
        g.translate(-(j*26)*(1-ease(0,.41,u)),0)
        g.globalAlpha=.19+.16*(3-j)
        const c=[V,A,V,A][j]
        dragon(g,b-j*.1,[c,c,c,c]);g.restore()
      }
    }
    dragon(g,b+.17*sin(b*2.4))
    g.restore()
    if(b>=3&&b<5.7){
      const x=1250+144*cos(b*.68),y=214+73*sin(b*1.32)
      g.save();g.globalAlpha=ease(3,3.32,b)*(1-ease(5.16,5.67,b))
      dish(g,x,y,80+18*sin(b*2),b,hit)
      g.translate(x,y);g.rotate(b*.53)
      for(let j=0;j<6;j++){
        g.rotate(pi/3)
        g.strokeStyle=j%2===0?V:W;g.lineWidth=1.5;g.beginPath()
        g.ellipse(26,0,46+6*fx.tick,17,0,0,tau);g.stroke()
      }
      g.restore()
    }
    if(b<1){
      burst(g,cx,cy,b,380,W)
      burst(g,cx,cy,(b-.48)*2,278,H)
    }
    if(b>3.4&&b<6.77){
      g.save();g.globalAlpha=.86
      burst(g,cx,cy,(b-4)*1.09,644,V)
      burst(g,cx,cy,(b-5)*1.44,507,H)
      burst(g,cx,cy,(b-5.5)*1.93,387,V)
      g.restore()
    }
    if(b>5.52) {
      const t=ease(5.52,6.83,b)
      const r=lerp(1264,277,t)+59*ease(6.96,7.9,b)
      g.save();g.translate(cx,cy)
      g.fillStyle=B;g.beginPath();g.rect(-1950,-1950,3900,3900)
      g.arc(0,0,r,0,tau);g.fill('evenodd')
      g.globalAlpha=t*(1-ease(7.65,8,b))
      dish(g,0,0,r+15,b*1.7,hit)
      for(let i=0;i<6;i++){
        g.rotate(pi/3)
        const q=pow((b-6-i*.052)*1.91)*(1-ease(7.3,7.9,b))
        g.save();g.rotate(-b*.6);g.globalAlpha*=q
        const xr=480+70*(1-q)
        g.strokeStyle=A;g.lineWidth=2.2;g.beginPath();g.moveTo(xr-111,0);g.lineTo(xr+350,0);g.stroke()
        point(g,xr-90,0,10,H)
        for(let j=0;j<12;j++)point(g,xr-60+j*13,0,2+fx.tick,V)
        g.restore()
      }
      g.restore()
    }
  }else triptych(g,b,hit,fx)
  g.restore()
}
