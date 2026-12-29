'use strict'
// Palm10 – retain the projected slit, then hand over to the error trace.
const {initial,orbit,hot}=require('../ParallaxHand/base.cjs')
const {PI,T,S,E,gate,mix,seq,rand,fade,grad,line,dot,path,glow,text,star,W,A,R}=require('../Refract/paint.cjs')
const {sin,cos,abs,hypot,exp,max,min,floor}=Math
const {glint}=require('../Genesis/atlas.cjs')
const {voids,jewel}=require('../Counterpoint/seam.cjs')
const exception=require('./exception.cjs')
const D=require('../Runtime/type.cjs')
const label=(f,P)=>[P.a-38*E(631,675,f)-12*S(698,728,f),max(85,P.b-239*P.scale)]
const serif=[[-58,-102],[58,-102],[58,-91],[38,-89],[27,-84],[21,-74],[20,-53],[20,55],[22,75],[28,84],[40,90],[58,91],[58,102],[-58,102],[-58,91],[-40,90],[-28,84],[-22,75],[-20,55],[-20,-53],[-21,-74],[-27,-84],[-38,-89],[-58,-91]]
function leak(g,f,P){
  const {a:x,b:y,z}=P
  if(f<=670)return
  // With the cursor at the zero, the axis initially runs through the operand
  // and the I. The stroke only banks into the cut after it hits the letter.
  const [px,py]=label(f,P), dx=px+1.5*D.width('0',51)-x, dy=y-py+17
  const src=hypot(dx,dy),startAngle=Math.atan2(dx,dy)
  const turn=E(702,733,f)
  const dir=mix(startAngle,.37,turn)+.17*E(723,818,f)-.54*E(829,934,f)
  const q=E(769,903,f),half=4+1320*q
  const length=350+1310*E(742,792,f)
  const lengthUp=mix(src,length,E(702,722,f))
  const hit=mix(-350,350,E(677,747,706))
  const extent=f<706?mix(-src,hit,(max(0,f-682)/24)**2.8):mix(-length,length,E(677,747,f))
  const born=S(670,683,f)
  // The last insertion is crossed out before the page can absorb it.

  if(!born)return
  orbit(g,x,y,1,dir,()=>{
    const flash=hot(f,722,11)+hot(f,761,12)
    glow(g,0,extent,192,222,'#ff6423',.52*flash)
    glow(g,0,-src,59,49,'#ff6029',hot(f,680,6)*.94)
    fade(g,born,()=>{
      const w=(9+flash*16)*(1-S(791,823,f))
      if(w>.1){
        const tail=-lengthUp+min(15,max(0,extent+lengthUp))*(1-S(699,708,f))
        line(g,[0,tail],[0,extent],'#bf3928',w)
        line(g,[0,tail],[0,extent],'#ffc285',w*.39)
        if(f<748)star(g,0,extent,9+14*S(681,701,f),true)
      }
    })
    if(f<753)return
    g.save();g.globalAlpha*=S(752,765,f)
    // A red diagonal cut in the page becomes a moving boundary in
    // space. Its ruled faces sweep past at successive depths.
    const hard=hot(f,764,7)
    for(let side of [-1,1]){
      let prev=null
      for(let j=-32;j<=32;j++){
        const Y=j*42
        const X=side*(half+30*hard*(rand(48*j+side)*2-1))
        const p=[X,Y]
        if(prev)line(g,prev,p,'#ff703a',1.5)
        prev=p
      }
    }
    g.save()
    g.beginPath();g.rect(-half,-1730,2*half,3460);g.clip()
    g.save();g.rotate(-dir);g.translate(-x,-y)
    voids(g,f+70);g.restore()
    // Truck beside the near glass as the cut opens. Far and near rails
    // slip in opposite directions around the plane of the locked I.
    const pass=gate(785,864,871,931,f)
    const index=E(759,824,f)*.8+E(816,912,f)*.68+E(875,1017,f)*.92+.105*pass
    for(let n=23;n>=0;n--){
      const depth=n*.132+1.5-index
      if(depth<.03)continue
      const k=1/depth,c=550*k
      const parallax=(.4-k)*pass
      if(c>half+94+abs(153*parallax))continue
      const alpha=(1-S(2.68,4.53,depth))*S(.12,.55,depth)
      if(alpha<=.008)continue
      fade(g,alpha,()=>{
        const warm=n%4===0
        const hue=warm?'#ff956e':'#a999e9'
        const bank=-.07*sin(n*.7+f*.012)
        orbit(g,153*parallax,-58*parallax,k,bank-.023*parallax,()=>{
          const c=550
          for(let side of [-1,1]){
            const X=side*c
            path(g,[[X,-935],[X,935],[X+side*62,935],[X+side*62,-935]],grad(g,X,0,X+side*62,0,warm?'#65313799':'#47307594','#20143100'))
            line(g,[X,-936],[X,936],hue+'9c',1.42)
            line(g,[X+side*7,-935],[X+side*7,935],hue+'57',1.34)
            for(let j=-20;j<=20;j++){
              const y=j*45
              if(abs(y*k)>1230)continue
              const bit=(floor(j/2)+24+n)%8===7
              line(g,[X,y],[X+side*(j%4===0?37:13),y],hue+'89',1.14)
              if(j%2===0)text(g,bit?'1':'0',X+side*51,y,23,bit?'#ffe8c4':hue+'97')
            }
          }
          line(g,[-c,-965],[c,-965],hue+'47',1.6)
          line(g,[-c,965],[c,965],hue+'47',1.6)
        })
      })
    }
    // Retain the I right through the attempted write. The middle bar
    // is the cursor that pulls the camera into the instrumental phrase.
    const h=1.5-.66*E(758,872,f)+.14*E(874,997,f)
    const az=136*E(796,864,f)-136*E(867,937,f)
    require('./faultfield.cjs')(g,f,{half,pass,index,az})
    orbit(g,0,-az,h,0,()=>{
      glow(g,0,0,278,298,'#a53d38',.35+.15*sin(f*.03))
      const fz=E(878,930,f)
      if(f>=800)exception.letter(g,f,fz)
      fade(g,fz,()=>{
        glow(g,0,0,82,312,'#ff602c',.48)
        line(g,[0,-100],[0,100],'#ffad62',17)
        line(g,[0,-100],[0,100],'#fff7d2',4.4)
        star(g,0,100-196*E(893,956,f),19,true)
      })
    })
    exception.write(g,f,az,h)
    g.restore()
    for(let side of [-1,1]){
      const X=side*half
      glow(g,X,0,146,1333,'#ff5b27',.42)
      line(g,[X,-1430],[X,1430],'#fa6438',6.1)
      line(g,[X+side*11,-1430],[X+side*11,1430],'#ffb462',1.76)
      for(let j=-22;j<=22;j++){
        const Y=j*64
        text(g,'01001001'[(j+25)%8],X+side*32,Y,19,'#ac3326')
      }
    }
    g.restore()
  })
  // As the pen touches the top serif, register one unbroken letter on
  // the near side of the cut. Hand it to the dark slit only when both
  // edges clear its width, using precisely the same centre and scale.
  if(f>704&&f<800){
    const turn=E(747,799,f)
    const h=1.5-.66*E(758,872,f)
    const az=136*E(796,864,f)
    const spark=hot(f,710,5)
    fade(g,S(704,710,f),()=>orbit(g,x+az*sin(dir),y-az*cos(dir),mix(z,h,turn),mix(P.roll,dir,turn),()=>{
      glow(g,0,0,138,166,'#c55d12',.34*(1-turn))
      fade(g,1-S(774,799,f),()=>{
        path(g,[...serif,serif[0]],'#76332d',5.4)
        path(g,[...serif,serif[0]],'#e3913b',3.2)
      })
      initial(g,900,true)
      glow(g,23,-97,154,14,'#fff9bb',.91*spark)
      glint(g,23,-97,17*spark,'#fffbe8')
    }))
  }
}

module.exports={leak,label}
