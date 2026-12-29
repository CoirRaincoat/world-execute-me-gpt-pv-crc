'use strict'
// One rigid portrait in the armillary. The point of the earring is the
// pivot of the camera. Before the verdict the pivot changes to the type
// above her palm. All the meridians and the blot share this camera.
const {createCanvas}=require('@napi-rs/canvas')
const {PNG}=require('pngjs')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {PI,T,S,E,gate,mix,seq,rand,fade,grad,line,dot,path,glow,text,star,W,A,R}=require('../Refract/paint.cjs')
const {sin,cos,abs,hypot,exp,max,min,floor}=Math
const {glint}=require('../Genesis/atlas.cjs')
const {voids,jewel}=require('./seam.cjs')
const D=require('../Runtime/type.cjs')
let cel
function portrait(){
  if(cel)return cel
  const img=PNG.sync.read(readFileSync(join(__dirname,'../Still/dragon-palm-up.png')))
  cel=createCanvas(img.width,img.height)
  const ctx=cel.getContext('2d'),d=ctx.createImageData(img.width,img.height)
  d.data.set(img.data);ctx.putImageData(d,0,0)
  return cel
}
const polar=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
const hot=(f,t,w)=>exp(-(((f-t)/w)**2))
const brass='#ba6536',ink='#2b144a',orange='#ea4b25'
const orbit=(g,x,y,z,a,fn)=>{
  g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);fn();g.restore()
}
function lens(f,hx,hy,k){
  const widen=E(439,572,f),drift=E(483,646,f),rise=E(571,769,f),fall=E(678,854,f)
  // The camera follows the ember away from the earring, bending back
  // towards the palm for the attempted write. At the turn the type is
  // nearer to the glass than her shoulder, the brass dial is behind it.
  const out=gate(442,543,551,682,f),press=gate(559,668,681,760,f)
  const arc=out-press
  const z=mix(k*1.01,1.065,E(433,542,f))-.18*drift+.30*rise+1.46*E(728,903,f)+.066*press
  const roll=-.068*gate(431,512,533,652,f)+.131*gate(589,759,772,874,f)-.02*out
  const p=mix(hx,1124,widen)-117*drift+66*rise+83*out
  const q=mix(hy,506,widen)-66*drift+52*rise+26*gate(493,593,620,684,f)+40*press
  const u=-581+27*arc,v=-161-41*rise+14*cos((f-533)*.025)+11*out
  const x=mix(p,800-z*(u*cos(roll)-v*sin(roll)),fall)
  const y=mix(q,450-z*(u*sin(roll)+v*cos(roll)),fall)
  const a=x+z*(u*cos(roll)-v*sin(roll)),b=y+z*(u*sin(roll)+v*cos(roll))
  return {x,y,z,roll,u,v,a,b,arc}
}
function paper(g,f,P){
  const {x,y,z}=P
  const drift=.71*E(431,531,f)+.27*E(563,669,f)
  let turn=.10+(f-425)*.0013+E(653,801,f)*.32
  const cx=715+.26*(x-824)+41*drift-75*P.arc,cy=401-.18*(y-437)+21*P.arc
  g.fillStyle=grad(g,0,0,1670,720,'#eaddf3','#fffae9','#ffefd5','#eacebf','#b38594');g.fillRect(-1,-1,1602,902)
  glow(g,549,372,912,712,'#fffdf7',1)
  glow(g,x-247*z,y-170*z,811,620,'#ffb458',.48)
  glow(g,311,680,603,480,'#c2a3f7',.20)
  orbit(g,cx,cy,.86+.11*z,turn,()=>{
    for(let n=-6;n<7;n++){
      line(g,[n*169,-1050],[n*169,1050],'#693c6f1a',.88)
      line(g,[-1420,n*169],[1420,n*169],'#693c6f16',1.03)
    }
    for(let i=0;i<5;i++){
      const r=452+159*i
      dot(g,0,0,r,r,'#774d9842',.77)
      if(i%2===0)dot(g,0,0,r+5,r+5,'#774d9825',.98)
    }
    for(let j=0;j<120;j++){
      const a=T*j/120
      const r=j%10===0?53:j%5===0?32:9
      line(g,polar(0,0,611,a),polar(0,0,611+r,a),'#76388464',1.4)
      if(j%10===0){
        line(g,polar(0,0,125,a),polar(0,0,1350,a),'#5a498431',1.12)
        let p=polar(0,0,688,a)
        text(g,j*3+'°',...p,18,'#6b467894','Consolas',500)
      }
    }
    for(let j=0;j<112;j++){
      const u=(rand(j*13+98)-.5)*2300,v=(rand(j*7+45)-.5)*1650
      const r=2+6*rand(j*9)
      if(j%5===0)glint(g,u,v,r,'#9f512c77')
      else dot(g,u,v,r*.27,r*.27,'#6c417a78')
    }
  })
  // Far threads slide behind the portrait, slower than the gold work.
  const a=turn*.82
  for(let i=0;i<7;i++){
    dot(g,cx-135,cy+136,1178+i*9,295+i*3,'#bc6b493b',1.04,0,T,-a)
  }
}
// A rose whose 8 lobes are etched between the rim and the head's
// orbit. The same bit gates the length of each of the eight spires.
function crown(g,f){
  const theta=.29+f*.0029-.67*E(532,621,f)+.73*E(647,799,f)
  const X=-71,Y=-187,r=316+14*sin(f*.025)
  const erupt=E(682,815,f)
  const paint=grad(g,X-r,Y-132,X+r,Y+131,'#8a4435','#e79044','#983d43','#f1ab57')
  glow(g,X,Y,682,658,'#ffc782',.89)
  glow(g,X,Y,376,387,'#fffadc',.98)
  orbit(g,X,Y,1,theta,()=>{
    for(const d of [-104,-83,-42,-22,0,7,41,54,136])dot(g,0,0,r+d,r+d,d===7?'#faf6ca':paint,d===7?4.6:d===0?2.5:.95)
    for(let i=0;i<8;i++){
      const a=i*T/8
      const h=19+69*E(441+i*3,511+i*2,f)+127*erupt+(i===7?83:0)
      const p=(d,s)=>polar(0,0,r+d,a+s)
      path(g,[p(56,-.021),p(56+h,0),p(56,.021),p(86,0),p(56,-.021)],paint,1.65)
      path(g,[p(56,-.021),p(56+h,0),p(86,0)],paint)
      dot(g,...p(56,0),6.5,6.5,'#fff7ce');dot(g,...p(56,0),7.5,7.5,paint,1.93)
      line(g,p(-124,0),p(h+211,0),'#c3714188',1.14)
      for(let b of [-1,1]){
        const stem=seq(32,m=>{
          const u=m/31,theta=a+b*.386*u
          return polar(0,0,r-93+94*sin(u*PI),theta)
        })
        path(g,stem,paint,1.38)
        path(g,stem.map(([x,y])=>[x*1.032,y*1.032]),paint,.71)
      }
      const side=p(107,.39)
      orbit(g,...side,1,a+.39+PI/2,()=>text(g,'0x0'+i,0,0,16,'#a9503a'))
      glint(g,...p(144,.39),8,brass)
    }
    for(let n=0;n<160;n++){
      const a=T*n/160
      const a0=polar(0,0,r+9,a),a1=polar(0,0,r+(n%8===0?38:n%4===0?28:16),a)
      line(g,a0,a1,paint,n%8===0?2.52:1.47)
      if(n%2===0){
        const q=polar(0,0,r-32,a)
        orbit(g,...q,1,a+PI/2,()=>text(g,n%16===14?'1':'0',0,0,16,'#9b4a36'))
      }
    }
  })
}
const serif=[[-58,-102],[58,-102],[58,-91],[38,-89],[27,-84],[21,-74],[20,-53],[20,55],[22,75],[28,84],[40,90],[58,91],[58,102],[-58,102],[-58,91],[-40,90],[-28,84],[-22,75],[-20,55],[-20,-53],[-21,-74],[-27,-84],[-38,-89],[-58,-91]]
function initial(g,f,light){
  const alpha=S(518,544,f)
  if(alpha<=0)return
  const shade=light?grad(g,-36,-102,31,105,'#fff5ce','#ffb06f','#fff9de'):grad(g,-62,-95,68,96,'#2e1540','#693779','#331954')
  fade(g,alpha,()=>{
    for(let i=-1;i<=1;i++){
      const phase=E(502+i*5,553+i*5,f)
      const tilt=1.47*(1-phase)
      const dx=(1-phase)*(84*i-64)
      const dy=(1-phase)*18*i
      g.save();g.translate(dx,dy);g.rotate(tilt)
      const y0=i<0?-112:i===0?-76:76
      const y1=i<0?-76:i===0?76:112
      g.beginPath();g.rect(-109,y0,218,y1-y0+.53);g.clip()
      path(g,serif.map(([x,y])=>[x+4,y+4]),light?'#ac443c':'#ad7f66')
      path(g,serif,shade)
      for(let n=-6;n<=6;n++){
        const d=n*14
        text(g,n===6?'1':'0',0,d,13,light?'#ad452e':'#ffe7ac9b','Consolas',500)
      }
      g.restore()
    }
  })
}
// The front and back arcs differ in scale, position and occlusion. The
// forbidden write moves on a meridian and is cast through the metal I.
function cage(g,f,front){
  const pulse=hot(f,664,17)+hot(f,757,14)
  const grow=E(478,570,f)
  const pressure=E(610,777,f)
  for(let n=0;n<3;n++){
    const turn=[-.29,.88,-.97][n]+(f-499)*[.0011,.004,-.003][n]+pressure*[.11,.44,-.67][n]
    const width=[214,169,242][n]*(.64+.36*grow)+n*8*pulse
    const yaw=[.36,.73,.14][n]+.10*sin(f*.022+n)
    const P=(a,dr=0)=>{
      const r=width+dr
      const x=r*cos(a),y=r*sin(a)*yaw,z=r*sin(a)*Math.sqrt(1-yaw*yaw)
      const k=840/(840-z)
      return [k*(x*cos(turn)-y*sin(turn)),k*(y*cos(turn)+x*sin(turn))]
    }
    const start=front?0:PI,end=start+PI*grow
    if(end-start<.01)continue
    const c=n===0?grad(g,-110,-119,121,152,'#3d1f74','#a84c4a','#d45527'):'#854172b8'
    const stripe=d=>seq(60,j=>P(mix(start,end,j/59),d))
    if(!n){
      path(g,stripe(8).concat(stripe(-8).reverse()),grad(g,-166,0,175,0,'#5c287c66','#d5594366','#f7995478'))
      path(g,stripe(-3),'#fff9c5',2.48)
    }
    for(let d of n===0?[-8,0,8]:[0,5]){
      path(g,stripe(d),c,n===0&&d===0?2.56:1.37)
    }
    if(n!==0)continue
    for(let j=0;j<48;j++){
      const a=start+(j+.5)/48*PI
      if(a>end)break
      line(g,P(a,6),P(a,j%4===0?22:10),c,1.21)
      if(j%6===0){
        const [x,y]=P(a,32)
        text(g,String(j===42&&front?1:0),x,y,16,'#592d73')
      }
    }
    const hit=T*(f-510)/182+pressure*1.4
    const norm=hit-floor(hit/T)*T
    if((norm<PI)===front&&norm<end){
      const p=P(norm)
      fade(g,gate(525,539,623,643,f),()=>{
        dot(g,...p,6,6,'#fb6636')
        glint(g,...p,9,'#f8c784')
        star(g,...p,15+11*pulse,true)
      })
    }
  }
}
function halo(g,f,P){
  const {x,y,z,u,v,roll}=P
  orbit(g,x,y,z,roll,()=>{
    orbit(g,-34*P.arc,11*P.arc,1,0,()=>crown(g,f))
    if(f<857){
      const face=portrait()
      g.imageSmoothingQuality='high'
      // The cel remains intact. Never expose the rectangular hem at the
      // bottom: place it slightly below the camera's viewing frustum.
      g.drawImage(face,-1046,-436)
      const flash=hot(f,492,17)+hot(f,669,12)+hot(f,767,21)
      glow(g,0,0,184,163,'#fc502c',.36*flash)
      glow(g,0,0,75,4,'#ffffca',.86*flash)
      fade(g,1-S(423,493,f),()=>jewel(g,0,0,35.6))
    }
    const push=f<609?E(460,541,f):1-E(634,710,f)
    const tail=f<609?gate(455,478,517,540,f):gate(625,648,693,725,f)
    fade(g,tail,()=>{
      const p=t=>[u*t*t*(3-2*t),v*t*t+167*sin(PI*t)*(1-.72*t)]
      const a=f<609?1:-1
      for(let j=0;j<26;j++){
        const t=mix(push,Math.max(0,Math.min(1,push-.37*a)),j/26)
        const b=Math.max(0,Math.min(1,t-.37*a/26))
        line(g,p(t),p(b),grad(g,0,0,u,v,'#ff9962','#ffa559','#ad4247'),3*(1-j/26))
      }
      star(g,...p(push),18,true)
    })
    orbit(g,u,v,1,0,()=>{
      const t=gate(464,525,775,833,f)
      glow(g,0,0,263,202,'#fff8dc',.69*t)
      fade(g,t,()=>cage(g,f,false))
      if(f<710)initial(g,f,false)
      fade(g,t,()=>cage(g,f,true))
    })
  })
  // The two statements take turns on the same optical line, held just
  // between the orbit and the palm throughout the descending arc.
  // At f723 the leading star reaches the cap of I. Let its light lift
  // the ink during approach and clear the line before the stroke crosses.
  const declare=f<641,alpha=declare?gate(525,559,621,640,f):gate(642,662,719,723,f)
  fade(g,alpha,()=>{
    const px=P.a,py=P.b+193*z
    glow(g,px,py-15*z,215*z,63*z,'#fff3df',.97)
    glow(g,px,py-15*z,204*z,57*z,'#fff9ec',.93)
    D.code(g,declare?'const I = 1;':'I = 0;',px,py,{align:'center',light:true,size:Math.min(69,(declare?39:46)*z),reveal:declare?E(529,559,f):E(642,670,f),cursor:declare?false:1})
  })
}
function leak(g,f,P){
  const {a:x,b:y,z}=P
  const strike=E(677,747,f)
  const dir=.37+.17*E(723,818,f)-.54*E(829,934,f)
  const q=E(769,903,f),half=4+1320*q
  const length=350+1310*E(742,792,f)
  const extent=mix(-length,length,strike)
  const born=S(675,690,f)
  // The last insertion is crossed out before the page can absorb it.

  if(!born)return
  orbit(g,x,y,1,dir,()=>{
    const flash=hot(f,722,11)+hot(f,761,12)
    glow(g,0,extent,192,222,'#ff6423',.52*flash)
    fade(g,born,()=>{
      const w=(9+flash*16)*(1-S(791,823,f))
      if(w>.1){
        line(g,[0,-length],[0,extent],'#bf3928',w)
        line(g,[0,-length],[0,extent],'#ffc285',w*.39)
        if(f<748)star(g,0,extent,23,true)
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
    const phase=gate(768,807,882,917,f)
    const az=136*E(796,864,f)-136*E(867,937,f)
    orbit(g,0,-az,h,0,()=>{
      glow(g,0,0,278,298,'#a53d38',.35+.15*sin(f*.03))
      const fz=E(878,930,f)
      g.save()
      g.beginPath();g.rect(-82+74*fz,-109,164-148*fz,218);g.clip()
      if(f>=800)initial(g,900,true)
      g.restore()
      fade(g,fz,()=>{
        glow(g,0,0,82,312,'#ff602c',.48)
        line(g,[0,-100],[0,100],'#ffad62',17)
        line(g,[0,-100],[0,100],'#fff7d2',4.4)
        star(g,0,100-196*E(893,956,f),19,true)
      })
    })
    fade(g,phase,()=>{
      const y0=215-az
      const width=331*E(765,824,f)
      glow(g,0,y0,469,104,'#651e3a',.44)
      line(g,[-width,y0-58],[width,y0-58],'#ee87636e',1.2)
      line(g,[-width,y0+45],[width,y0+45],'#ee87636e',1.2)
      D.text(g,'WRITE_DENIED',0,y0+11,{size:45,align:'center',color:'#ff9866',reveal:E(769,821,f),weight:700})
      for(let side of [-1,1])glint(g,side*width,y0-58,7.8,'#ffd5a7')
    })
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
module.exports=function(g,f,hx,hy,k){
  const p=lens(f,hx,hy,k)
  if(f<878){
    paper(g,f,p)
    halo(g,f,p)
  }
  leak(g,f,p)
}
