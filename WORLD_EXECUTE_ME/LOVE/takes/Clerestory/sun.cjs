'use strict'
// Parallel sunlight, in the same world as the panes. At any point h is
// the vertical fall since the light crossed the left wall. Back-projecting
// by h gives a unique source texel for the air, floor and end wall alike.
const {createCanvas}=require('@napi-rs/canvas')
const {abs,exp,min,max,sqrt,round,sin,cos,tan}=Math
const X=-990,RIGHT=1460,FLOOR=550,EAST=1280
const W=352,H=198,step=1600/W,taps=32
const layer=createCanvas(W,H),ctx=layer.getContext('2d'),fog=ctx.createImageData(W,H)
const floor=createCanvas(2*W,2*H),fc=floor.getContext('2d'),print=fc.createImageData(2*W,2*H)
const smooth=(a,b,v)=>{v=min(1,max(0,(v-a)/(b-a)));return v*v*(3-2*v)}
const bell=t=>exp(-t*t)
const atlas=new Map()

// A single sundial for the side lancets and the rose. The origin of
// local time is the first frame after the lead-in. Rays have unit fall.
const angle=f=>min(1,max(0,f/911))
function direction(f){
  const t=angle(f),bearing=.68-1.08*t,reach=tan(.64+.48*t)
  return {dx:reach*cos(bearing),dz:reach*sin(bearing)}
}

function diffuse(source,width,height,radius){
  const out=new Float32Array(source.length)
  for(let pass=0;pass<2;pass++){
    const a=pass?out:source,b=pass?source:out
    const stride=pass?width*3:3
    for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++){
      const m=pass?y:x
      const left=min(m,radius),right=min((pass?height:width)-m-1,radius)
      for(let c=0;c<3;c++,i++){
        let sum=0
        for(let t=-left;t<=right;t++)sum+=a[i+t*stride]
        b[i]=sum/(2*radius+1)
      }
    }
  }
  return source
}
// Cache sub-texel interpolation for the volume sampler. The smaller pitch
// prevents coarse stripes when the lens skims the edge of a light shaft.
function subtile(source){
  const air=new Uint16Array(300*550*3)
  for(let j=0,i=0;j<550;j++)for(let x=0;x<300;x++){
    const u=max(0,min(98.999,(x-1)/3)),v=max(0,min(182.999,(j-1)/3))
    const s=((u|0)+(v|0)*100)*3,dx=u-(u|0),dy=v-(v|0)
    for(let c=0;c<3;c++,i++){
      const a=source[s+c]*(1-dx)+source[s+c+3]*dx
      const b=source[s+c+300]*(1-dx)+source[s+c+303]*dx
      air[i]=round((a+(b-a)*dy)*32)
    }
  }
  return air
}

// A few uneven openings in the weather feed the bright shafts. They are
// fixed in the world, so that a pan reveals the gaps between lit bays.
function prepare(index,terminal){
  const key=terminal?4:index
  if(atlas.has(key))return atlas.get(key)
  const glass=require('./glass.cjs')(index)
  const tile=createCanvas(300,550),g=tile.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(glass,0,0,300,550)
  const raw=tile.data()
  const direct=new Float32Array(150*275*3)
  const mist=new Float32Array(100*184*3)
  const slot=[-166,-365,-287,-484][index]
  const offset=[-101,38,113,-46][index]
  for(let j=0;j<550;j++)for(let i=0;i<300;i++){
    const q=4*(i+300*j),u=i*2-299,v=j*2-841
    const r=raw[q],b=raw[q+2],a=raw[q+1],l=(r+2*a+b)*.25
    // Subtract the dark leading; the high-transmission tesserae cast
    // both a sharp footprint and a softer, longer exposure in the air.
    const t=smooth(14,93,l)*(.72+.54*smooth(76,230,l))
    const hot=bell((v-slot)/119)*bell((u-offset)/130)
    const bands=bell((v-slot+5)/56)+.76*bell((v-slot-119)/17)+.67*bell((v-slot+184)/24)
    const edge=bell((v-slot-235)/64)*bell((u+offset+88)/85)
    // A high slit in the last bay catches the edge of the landing.
    const high=terminal?bell((u-119)/81)*(1.38*bell((v+537)/57)+1.66*bell((v+522)/16)):0
    const hole=.078+.88*hot+bands*bell((u-offset)/99)+.81*edge+high
    const d=((i>>1)+(j>>1)*150)*3
    const k=((i/3|0)+(j/3|0)*100)*3
    for(let c=0;c<3;c++){
      const val=max(0,raw[q+c]*1.27-l*.27)*t
      direct[d+c]+=val*(.28+.79*hole)*.25
      mist[k+c]+=val*hole/9
    }
  }
  // Do the filtering before projection. The full-frequency lettering
  // would scintillate on the floor as it recedes below a pixel.
  diffuse(direct,150,275,1)
  const far=diffuse(direct.slice(),150,275,4)
  diffuse(mist,100,184,1)
  diffuse(mist,100,184,1)
  const out={direct,far,mist:subtile(mist)}
  atlas.set(key,out)
  return out
}

// Recover the affine world-space rays of the supplied pinhole camera
// from homogeneous coordinates. This includes the bank and orbit.
function rays(P){
  const origin=P(0,0,EAST)
  const column=p=>[p[0]*p[3]-origin[0]*origin[3],
    p[1]*p[3]-origin[1]*origin[3],p[3]-origin[3]]
  const x=column(P(1,0,EAST)),y=column(P(0,1,EAST)),z=column(P(0,0,EAST+1))
  const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  const r=cross(y,z),s=cross(z,x),t=cross(x,y)
  const k=1/(r[0]*x[0]+r[1]*x[1]+r[2]*x[2])
  const component=(w,m=0)=>{
    const [a,b,c]=w.map(n=>n*k)
    const eye=m-origin[3]*(a*origin[0]+b*origin[1]+c)
    return [a,b,c,eye]
  }
  return [component(r),component(s),component(t,EAST)]
}

function store(buf,i,r,g,b){
  const a=min(255,max(r,g,b))
  if(a<.5){buf[i+3]=0;return}
  const k=255/a
  buf[i]=r*k;buf[i+1]=g*k;buf[i+2]=b*k;buf[i+3]=a
}

// The floor is sampled at double the volume resolution. Its intersection
// also limits integration, keeping the shafts from bleeding below it.
function receive(camera,panes,amount,{dx:DX,dz:DZ},focus){
  const [x,y,z]=camera,ox=x[3],oy=y[3],oz=z[3]
  const data=print.data
  for(let j=0,i=0;j<2*H;j++){
    const sy=(j+.5)*step*.5
    for(let n=0;n<2*W;n++,i+=4){
      const sx=(n+.5)*step*.5
      const vx=x[0]*sx+x[1]*sy+x[2],vy=y[0]*sx+y[1]*sy+y[2],vz=z[0]*sx+z[1]*sy+z[2]
      const df=vy>0?(FLOOR-oy)/vy:1e6
      const de=vz>0?(EAST-oz)/vz:1e6
      const dr=vx>0?(RIGHT-ox)/vx:1e6
      const d=min(df,de,dr)
      data[i+3]=0
      if(d<65||d>6600)continue
      const wx=ox+d*vx,h=(wx-X)/DX
      if(h<0||h>1392)continue
      const v=oy+vy*d-h+842
      if(v<0||v>=1100)continue
      const u=oz+vz*d-h*DZ
      const p=panes[round((820-u)/840)]
      if(!p||abs(u-p.z)>=300)continue
      // Keep the central paving legible where the letters fall.
      const paving=1-.8*focus*(1-smooth(248,522,abs(wx)))
      const edge=1-.78*smooth(670,840,abs(wx))
      const surface=d===df?paving*edge:.28*smooth(364,728,abs(wx))
      const power=amount*p.alpha*surface*.9/(1+d*d/5e6)
      const tx=min(148.999,max(0,(u-p.z+300)*.25-.5)),ty=min(273.999,max(0,v*.25-.5))
      const si=3*((tx|0)+150*(ty|0))
      const a=p.light.direct,b=p.light.far
      const dx=tx-(tx|0),dy=ty-(ty|0),t=smooth(1100,3270,d)
      const c0=(1-dx)*(1-dy),c1=dx*(1-dy),c2=(1-dx)*dy,c3=dx*dy
      for(let q=0;q<3;q++){
        const k=si+q
        const near=a[k]*c0+a[k+3]*c1+a[k+450]*c2+a[k+453]*c3
        const far=b[k]*c0+b[k+3]*c1+b[k+450]*c2+b[k+453]*c3
        data[i+q]=power*(near+(far-near)*t)
      }
      store(data,i,data[i],data[i+1],data[i+2])
    }
  }
  fc.putImageData(print,0,0)
}

function scatter(camera,panes,amount,{dx:DX,dz:DZ}){
  const [x,y,z]=camera,h0=(x[3]-X)/DX,u0=z[3]-h0*DZ,v0=y[3]-h0
  const data=fog.data
  for(let j=0,i=0;j<H;j++){
    const sy=(j+.5)*step
    for(let n=0;n<W;n++,i+=4){
      const sx=(n+.5)*step
      const vx=x[0]*sx+x[1]*sy+x[2],vy=y[0]*sx+y[1]*sy+y[2],vz=z[0]*sx+z[1]*sy+z[2]
      const dh=vx/DX,du=vz-DZ*dh,dv=vy-dh
      const a=(-842-v0)/dv,b=(258-v0)/dv
      const front=max(68,min(a,b),dh>0?-h0/dh:0)
      const back=min(6500,max(a,b),dh<0?-h0/dh:1e6,
        vx>0?(RIGHT-x[3])/vx:1e6,vy>0?(FLOOR-y[3])/vy:1e6,vz>0?(EAST-z[3])/vz:1e6)
      data[i+3]=0
      if(back<=front)continue
      const left=u0+du*front,right=u0+du*back
      const j0=max(0,round((820-max(left,right))/840))
      const j1=min(panes.length-1,round((820-min(left,right))/840))
      let r=0,g=0,b0=0
      for(let m=j0;m<=j1;m++){
        const p=panes[m]
        if(!p)continue
        const c=(p.z-u0-300)/du,d=(p.z-u0+300)/du
        const start=max(front,min(c,d)),end=min(back,max(c,d))
        if(end<=start)continue
        const mid=(start+end)*.5,h=h0+dh*mid
        const power=p.alpha*(end-start)/((1+mid*mid/3e6)*(1+h*h/7e5))
        const mist=p.light.mist
        const dt=(end-start)/taps,us=du*dt/2,vs=dv*dt/2
        let u=(u0-p.z+300+du*(start+dt*.5))/2,v=(v0+842+dv*(start+dt*.5))/2
        let R=0,G=0,B=0
        for(let q=0;q<taps;q++,u+=us,v+=vs){
          const t=3*((u|0)+300*(v|0))
          R+=mist[t];G+=mist[t+1];B+=mist[t+2]
        }
        r+=R*power;g+=G*power;b0+=B*power
      }
      let gain=amount*sqrt(vx*vx+vy*vy+vz*vz)/(32*taps*238)
      const peak=max(r,g,b0)*gain
      if(peak>87)gain*=(87+51*(1-exp((87-peak)/51)))/peak
      store(data,i,r*gain,g*gain,b0*gain)
    }
  }
  ctx.putImageData(fog,0,0)
}
function sun(g,f,pose,panels){
  // The near jamb can pass behind the camera while its light still
  // crosses the nave. Do not cull incident light by on-screen visibility.
  const panes=[]
  for(let j=0;j<26;j++){
    const z=820-j*840,depth=pose.P(X,-292,z)[3]
    const alpha=.96*(1-smooth(3170,10200,depth))
    if(alpha<=.002)continue
    panes[j]={z,alpha,light:prepare(j%4,j===0)}
  }
  for(const p of panels){
    if(panes[p.j]&&p.open)panes[p.j].alpha*=1+.24*p.open
  }
  if(!panes.length)return
  const camera=rays(pose.P),ray=direction(f)
  const open=smooth(514,570,f),close=smooth(676,765,f)
  const focus=open*(1-close)
  const power=1-.71*smooth(324,391,f)-.15*smooth(392,416,f)
  receive(camera,panes,power+.53*open-.36*close,ray,focus)
  scatter(camera,panes,power+.19*open-.13*close,ray)
  g.save()
  g.globalCompositeOperation='screen'
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
  g.drawImage(floor,0,0,1600,900)
  g.drawImage(layer,0,0,1600,900)
  g.restore()
}
module.exports=Object.assign(sun,{angle})
