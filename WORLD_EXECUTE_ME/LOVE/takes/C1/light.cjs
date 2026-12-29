'use strict'
const previous=require('../../src/nebula10.cjs')
let frame=0
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
function clock(f){frame=f-1772;previous.clock(f)}
function nova(g,x,y,r,hot=true){
 if(r<=.01||g.globalAlpha<.001)return
 const a=smooth((frame-2)/20)*(1-smooth((frame-305)/29))
 if(a<1){g.save();g.globalAlpha*=1-a;previous.nova(g,x,y,r,hot);g.restore()}
 if(a<.001)return
 const time=frame/60,angle=(hot?1:-1)*(.47*time+.21*Math.sin(time*3.3))
 const gas=hot?'#FF4B26':'#8363FF',ice=hot?'#FFF1BE':'#E8F7FF'
 const shade=hot?'#EE1539':'#4A2CD7'
 g.save();g.globalAlpha*=a;g.translate(x,y);g.scale(r,r);g.rotate(angle)
 const haze=(x,y,w,h,colors)=>{
    g.save();g.translate(x,y);g.scale(w,h)
    const gr=g.createRadialGradient(0,0,0,0,0,1)
    for(const [at,c] of colors)gr.addColorStop(at,c)
    g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore()
 }
 const radius=1+.045*Math.sin(5.9*time)
 haze(0,0,2.24*radius,2.24*radius,[[0,shade+'F0'],[.3,shade+'8A'],[.63,gas+'22'],[1,gas+'00']])
 haze(.18,.05,1.52,.74,[[0,gas+'FF'],[.45,gas+'7C'],[1,gas+'00']])
 g.rotate(-2.14*angle+.8)
 haze(-.18,.08,1.24,.88,[[0,ice+'C3'],[.49,gas+'83'],[1,gas+'00']])
 haze(0,0,.8,.8,[[0,'#FFFFFF'],[.13,ice],[.42,gas+'CA'],[1,gas+'00']])
 haze(0,0,.36,.36,[[0,'#FFFFFF'],[.3,'#FFFFFF'],[1,ice+'00']])
 g.restore()
}
module.exports={nova,clock}
