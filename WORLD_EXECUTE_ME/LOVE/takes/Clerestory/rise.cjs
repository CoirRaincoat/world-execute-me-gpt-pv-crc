'use strict'
const {dot,star,rand,text,S,gate,grad,fade,E,line,path,glow,mix}=require('../Refract/paint.cjs')
const {voids}=require('../Counterpoint/seam.cjs')
const {sin,cos,min,max,exp,floor}=Math
const pulse=(v,t,d)=>exp(-(((v-t)/d)**2))
function sky(g,n){
  if(n<68)voids(g,n+1011)
  fade(g,S(2,68,n),()=>{
    const c=n*.003,y=420+86*sin(c*3)
    g.fillStyle=grad(g,560,0,994,900,'#070619','#140e2c','#100d24','#07061a')
    g.fillRect(-1,-1,1602,902)
    glow(g,1154+171*sin(c*4),y-120,1050,660,'#5138c2',.33)
    glow(g,145+159*cos(c*3),y+114,830,650,'#bd4258',.19)
    glow(g,776,410,632,524,'#58386f',.19)
    // Distant reflected glints sit behind all three optical benches.
    const yaw=365*E(151,297,n)-280*E(395,575,n)+90*gate(656,728,729,810,n)
    const travel=126*E(8,68,n)+915*E(191,389,n)+95*E(395,613,n)
    for(let i=0;i<625;i++){
      let a=rand(i*27+44),z=rand(i+531)**2
      let x=((rand(i+107)*1880+(yaw-188+n*.096)*(.35+z)+1880)%1880)-140
      let y=(a*1040+z*travel)%1040-70
      const r=.5+z*.91, fill=i%7===1?'#ffb780':'#b2a3fc'
      fade(g,(.105+.39*z)*(.8+.2*sin(7*i+c*17)),()=>{
        if(i%6===0 && z>.1) text(g,'*:.++'[i%5],x,y,11+z*10,fill)
        else dot(g,x,y,r,r,fill)
        if(i%29===0&&z>.38){
          glow(g,x,y,12,12,fill,.4)
          dot(g,x,y,r*3,.5,fill);dot(g,x,y,.6,r*4,fill)
        }
      })
    }
  })
}
// The camera is already inside the slit by Palm10 frame 860. The address
// rails, the error brackets and the new contact pads share this Z origin.
// The derivative of index is measured in focal lengths per frame.
const {orbit}=require('../ParallaxHand/base.cjs')
const exception=require('../Palm10/exception.cjs')
const faultfield=require('../Palm10/faultfield.cjs')
const F=1100
const view=f=>require('./cathedral.cjs').pose(f)
const initialIndex=.8+.68*E(816,912,860)+.105*gate(785,864,871,931,860)
const stations=[[ -81,initialIndex,.01345 ],[-59,1.579,.023],[-35,2.393,.045],[-13,3.588,.062]]
function distance(n){
  const origin=view(0),speed=(view(.01).cz-origin.cz)*100/F
  const end=3.588+13*(.062+speed)/2
  if(n>=0)return end+(view(n).cz-origin.cz)/F
  for(let i=0;i<stations.length;i++){
    const [a,x,p]=stations[i],[b,y,q]=stations[i+1]||[0,end,speed]
    if(n<=b){
      const t=(n-a)/(b-a)
      return mix(x,y,S(a,b,n))+t*(1-t)*(b-a)*(p*(1-t)-q*t)
    }
  }
}
// Beyond the old planes the pins spread to the spacing of the receiving
// bus. A constant pitch at full speed would alias to a stationary grid.
const depthAt=j=>1.5+.132*j+max(j-23,0)*.191+.029*sin(j*1.64)*S(23,26,j)
function camera(n){
  const f=n+941,truck=gate(-52,-23,-23,0,n)
  const pass=gate(785,864,871,931,f)-.53*truck,index=distance(n)
  const tilt=.54*(1-E(829,934,f)),u=cos(tilt),v=sin(tilt)
  const lens=view(max(n,0)),origin=view(0)
  const x0=-48*gate(-45,-15,-15,0,n)+31*truck
  const y0=-20*E(-36,0,n)-48*gate(-47,-12,-12,0,n)-12*truck
  const project=(x,y,z)=>{
    const d=z-index
    if(n>=0)return lens.P(origin.cx+x,origin.cy+y,lens.cz+F*d)
    const k=1/max(.018,d),p=(.4-k)*pass
    const dx=x*k+153*p+x0,dy=y*k-58*p+y0
    return [800+u*dx-v*dy,450+u*dy+v*dx,k,d*F]
  }
  function plane(j){
    const z=depthAt(j),d=z-index
    const b=-.07*sin(j*.7+f*.012)-.023*(.4-1/max(.15,d))*pass
    const w=cos(b),s=sin(b)
    return (x,y)=>project(x*w-y*s,x*s+y*w,z)
  }
  return {plane,index,tilt,pass,x0,y0}
}
// Same angular scale and clipping as the Palm10 pen stroke. The moving
// nib is free of the error row only after its final pair of cells meets.
function nib(n){
  const f=n+941
  const az=136*E(796,864,f)-136*E(867,937,f)
  const angle=.54*(1-E(829,934,f))-.16*gate(-24,5,5,40,n)
  const h=(1.5-.66*E(758,872,f)+.14*E(874,997,f))/(1+1.08*gate(-27,6,6,40,n))
  const x=800+az*sin(angle)-92*gate(-25,10,10,47,n)
  const y=450-az*cos(angle)-94*gate(-27,5,5,43,n)
  const tip=h*(100-196*E(893,956,f))
  const a=E(12,44,n),k=.74+.07*E(12,70,n)
  const head=n>35?require('./entry.cjs').point(n):[800,430]
  const X=mix(x-sin(angle)*tip,head[0],a),Y=mix(y+cos(angle)*tip,head[1],a)
  const top=[mix(x+sin(angle)*100*h,800,a),mix(y-cos(angle)*100*h,430+17*k,a)]
  const bottom=[mix(x-sin(angle)*100*h,800,a),mix(y+cos(angle)*100*h,430+245*k,a)]
  return {X,Y,angle,az,h,x,y,k,top,bottom}
}
function rails(g,n,c){
  const dwell=S(-58,-21,n),body=S(-76,-41,n)
  for(let j=34;j>=0;j--){
    const depth=depthAt(j)-c.index
    if(depth<.19||depth>4.53)continue
    const p=c.plane(j)
    const alpha=(1-S(2.68,4.53,depth))*S(.27,.54,depth)*(j<=23?1:S(-74,-39,n))
    const warm=j%4===0||j===31||j===34,hue=warm?'#ff956e':'#a999e9'
    const yb=935
    fade(g,alpha,()=>{
      for(const s of [-1,1]){
        const X=s*550,outer=X+s*62
        const a=p(X,-yb),b=p(X,yb),u=p(outer,-yb),v=p(outer,yb)
        if(max(a[0],b[0]) < -48||min(a[0],b[0])>1648)continue
        const t=p(X,0),r=p(outer,0),k=t[2]
        const shade=grad(g,t[0],t[1],r[0],r[1],warm?'#65313799':'#47307594','#20143100')
        path(g,[a,b,v,u],shade)
        if(warm){
          // Recessed copper uprights mask the following bank as they pass.
          const in0=X+s*8,in1=X+s*34
          fade(g,body,()=>{
            path(g,[p(in0,-yb),p(in0,yb),p(in1,yb),p(in1,-yb)],'#1e0b22c3')
            line(g,p(in1,-yb),p(in1,yb),'#ffae6d95',1.42*k)
          })
        }
        line(g,a,b,hue+'9c',1.42*k)
        line(g,p(X+s*7,-yb),p(X+s*7,yb),hue+'57',1.34*k)
        const turn=Math.atan2(a[0]-b[0],b[1]-a[1])
        for(let l=-20;l<=20;l++){
          const y=l*45,z=p(X,y)
          if(z[1]<-97||z[1]>997)continue
          const bit=(floor(l/2)+24+j)%8===7
          line(g,z,p(X+s*(l%4===0?37:13),y),hue+'89',1.14*z[2])
          if(l%2===0){
            const pt=p(X+s*51,y)
            orbit(g,pt[0],pt[1],pt[2],turn,()=>text(g,bit?'1':'0',0,0,23,bit?'#ffe8c4':hue+'97'))
          }
        }
      }
      fade(g,1-dwell,()=>{
        for(const s of [-1,1])line(g,p(-550,s*965),p(550,s*965),hue+'47',1.6/depth)
      })
    })
  }
}
function lead(g,n){
  const f=n+941,c=camera(n)
  const {x,y,h,az,angle}=nib(n)
  voids(g,f+70)
  rails(g,n,c)
  const half=4+1320*E(769,903,f)
  orbit(g,800,450,1,c.tilt,()=>{
    // Keep the diagnostic attached to Palm10's original rail IDs. Plane
    // shifts in the copper carriers start beyond this group of 23.
    g.save()
    g.translate(c.x0,c.y0)
    faultfield(g,f,{half,pass:c.pass,index:c.index,az})
    g.restore()
    if(f<870)for(const side of [-1,1])glow(g,side*half,0,146,1333,'#ff5b27',.42)
  })
  orbit(g,x,y,h,angle,()=>{
    glow(g,0,0,278,298,'#a53d38',.35+.15*sin(f*.03))
    const fz=E(878,930,f)
    exception.letter(g,f,fz)
    fade(g,fz,()=>{
      glow(g,0,0,82,312,'#ff602c',.48)
      line(g,[0,-100],[0,100],'#ffad62',17)
      line(g,[0,-100],[0,100],'#fff7d2',4.4)
      star(g,0,100-196*E(893,956,f),19,true)
    })
  })
  orbit(g,800,450,1,c.tilt,()=>exception.write(g,f,az,h))
}
function rise(g,n){
  const c=camera(n),kick=pulse(n,14,4.3),bus=E(13,39,n)
  const {X,Y,x,y,k,h,angle,top,bottom}=nib(n)
  fade(g,1-S(25,69,n),()=>rails(g,n,c))
  const vis=1-S(28,54,n)
  fade(g,vis,()=>{
    orbit(g,x,y,h,angle,()=>{
      glow(g,0,0,278,298,'#a53d38',.35+.15*sin((941+n)*.03))
      glow(g,0,0,82,312+254*bus,'#ff602c',.48)
    })
    const hook=S(18,42,n)
    if(hook>0){
      const branch=(p,dx,dy)=>{
        const q=[p[0]+dx*hook*k,p[1]+dy*hook*k]
        line(g,p,q,'#ffd489',k*12)
        line(g,p,q,'#fff8e2',k*4)
      }
      for(const s of [-1,1])branch(bottom,s*64,0)
      branch(top,-65,48)
    }
    line(g,top,bottom,'#ffad62',h*(17-11*bus))
    line(g,top,bottom,'#fff7d2',h*(4.4-2.5*bus))
    glow(g,X,Y,574,11,'#ffad63',.83*kick)
    glow(g,X,Y,217,158,'#fa6828',kick*.66)
  })
}
// This pinpoint lives on the near surface of the head. Draw after the
// receiving bit's shadow so the hand-off at 54 is continuous in exposure.
function pen(g,n){
  const {X,Y,h}=nib(n)
  star(g,X,Y,mix(h*19,20,E(1,44,n))+18*pulse(n,14,4.3),true)
}
module.exports={sky,rise,lead,pen,nib,camera,depthAt,distance}
