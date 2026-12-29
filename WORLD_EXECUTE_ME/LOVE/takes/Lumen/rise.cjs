'use strict'
const {T,seq,dot,star,rand,text,S,gate,grad,fade,E,line,path,glow,mix}=require('../Refract/paint.cjs')
const {voids}=require('../Counterpoint/seam.cjs')
const {sin,cos,min,max,abs,exp,floor,pow}=Math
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
        if(i%6===0 && z>.1) text(g,'*:.+⋅'[i%5],x,y,11+z*10,fill)
        else dot(g,x,y,r,r,fill)
        if(i%29===0&&z>.38){
          glow(g,x,y,12,12,fill,.4)
          dot(g,x,y,r*3,.5,fill);dot(g,x,y,.6,r*4,fill)
        }
      })
    }
  })
}
function rise(g,n){
  const f=941+n, h=.84+.14*E(874,997,f)
  const takeoff=E(10,51,n),drive=S(2,66,n),tilt=-.13*gate(6,41,42,79,n)
  const kick=pulse(n,14,4.3)
  // Palm11's last address rails. The same rail indices pass the lens,
  // winding downwards as the camera tilts up along the rejected write.
  const index=1.48+E(875,1017,f)*.92+1.43*drive
  const travel=Math.pow(max(0,n-6),1.76)*1.87
  const starY=mix(450+h*(100-196*E(893,956,f)),430,E(15,54,n))-70*gate(10,28,28,54,n)
  g.save();g.translate(800,450)
  fade(g,1-S(23,75,n),()=>{
    for(let j=23;j>=0;j--){
      const depth=j*.132+1.5-index
      if(depth<.1)continue
      const k=1/depth
      if(550*k>1324)continue
      const alpha=(1-S(2.68,4.53,depth))*S(.12,.55,depth)
      const near=E(0,57,n),lift=travel*(.7+.18*k)
      const bank=-.07*sin(j*.7+f*.012)+tilt
      const warm=j%4===0,hue=warm?'#ff956e':'#a999e9'
      const echo=pulse(n,14+(23-j)*1.6,7)
      fade(g,alpha,()=>{
        g.rotate(bank);g.scale(k,k)
        for(let side of [-1,1]){
          const X=side*550,bottom=935+1100*near
          path(g,[[X,-bottom],[X,bottom],[X+side*62,bottom],[X+side*62,-bottom]],grad(g,X,0,X+side*62,0,warm?'#65313799':'#47307594','#20143100'))
          line(g,[X,-bottom],[X,bottom],hue+'9c',1.42)
          line(g,[X+side*7,-bottom],[X+side*7,bottom],hue+'57',1.34)
          const s=Math.floor(lift/45)
          for(let l=-20-s-Math.round(9*near);l<=20-s+Math.round(9*near);l++){
            const y=l*45+lift
            if(abs(y*k)>1230)continue
            const bit=(floor(l/2)+24+j)%8===7
            line(g,[X,y],[X+side*(l%4===0?37:13),y],hue+'89',1.14)
            if(l%2===0)text(g,bit?'1':'0',X+side*51,y,23,bit?'#ffe8c4':hue+'97')
          }
          fade(g,echo,()=>{
            glow(g,X,-96+lift,80,412,'#e76728',.88)
            line(g,[X,-850+lift],[X,375+lift],grad(g,X,-850+lift,X,375+lift,'#fea35a00','#ffb963','#fea35a00'),4)
            line(g,[X,-96+lift],[X-side*62,-96+lift],'#ffeab8',3)
          })
        }
        for(let s of [-1,1])line(g,[-550,s*965+lift],[550,s*965+lift],'#a999e946',1.6)
      })
    }
  })
  g.restore()
  // The lead's luminous I contracts into the first bit, still attached to the write head.
  const c=starY, bus=E(13,39,n),vis=1-S(28,54,n)
  const x=800
  const y=c
  const k=.74+.07*E(12,70,n)
  const fold=E(12,45,n)
  const a=mix(450-100*h,430+(131-114)*k,fold)
  const b=mix(450+100*h,430+(131+114)*k,fold)
  fade(g,vis,()=>{
    glow(g,800,450,278,298,'#a53d38',.35+.15*sin(f*.03))
    glow(g,800,450,82,312+254*bus,'#ff602c',.48)
    const hook=S(18,42,n)
    if(hook>0){
      for(const s of [-1,1]){
         line(g,[x,b],[x+s*64*k*hook,b],'#ffe29b',k*12)
         line(g,[x,b],[x+s*64*k*hook,b],'#fff7e2',k*4)
      }
      line(g,[x,a],[x-65*k*hook,a+48*k*hook],'#ffd489',k*12)
      line(g,[x,a],[x-65*k*hook,a+48*k*hook],'#fff8e2',k*4)
    }
    line(g,[x,a],[800,b],'#ffad62',h*(17-11*bus))
    line(g,[x,a],[800,b],'#fff7d2',h*(4.4-2.5*bus))
    glow(g,x,y,574,11,'#ffad63',.83*kick)
    glow(g,x,y,217,158,'#fa6828',kick*.66)
    for(let s of [-1,1])fade(g,gate(10,18,24,58,n),()=>{
      const l=E(10,46,n)
      line(g,[x,y],[x+s*639*l,y],grad(g,x,y,x+s*641*l,y,'#ff8a4500','#fff0a2','#ffc26500'),1.4)
    })
  })
  if(n<54)star(g,x,y,h*19+18*kick+2*bus,true)
}
module.exports={sky,rise}
