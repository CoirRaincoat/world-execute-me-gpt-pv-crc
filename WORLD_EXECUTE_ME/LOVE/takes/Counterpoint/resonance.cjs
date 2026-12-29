'use strict'
// Eight conducting strings share two pins. The outgoing pulse and its
// reflection add in 3D; each returning thread can carry just one bit.
// At first the returning waves look like a single tangled skein. Orbiting
// through the listening axis reveals a heart made of empty space. Once the
// upper pin stops answering, follow its first lost thread into the register.
const { PI,T,L,A,W,V,R,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star }=require('../Refract/paint.cjs')
const { glyph }=require('../Rush/glyph.cjs')
const seam=require('./seam.cjs')
const { sin,cos,min,max,sqrt,exp,atan2,hypot,floor,abs }=Math
const ink='#18102e',lav='#b899ff',wheat='#ffbf94',pearl='#fff9e7'
const order=[0,7,1,6,2,5,3,4]
const release=[526,582,637,693,748,803,814,823]
const pins=['#ff6336','#8968ff']
const Gauss=x=>exp(-x*x)
const punch=(f,k,tail=24)=>gate(k-6,k+1,k+3,k+tail,f)
function camera(f){
  // Track the orange impulse, swing through the resonator, and let
  // the projected heart settle into view before the reverse movement.
  const warm=gate(37,91,96,151,f)
  const through=gate(82,157,170,246,f)
  const swing=gate(145,264,272,372,f)
  const breathe=gate(165,238,256,338,f)
  // Pass the axis slowly instead of parking on it. The front and rear
  // lines trade places in projection on the far side of the arc.
  const face=gate(264,348,372,491,f)
  const orbit=gate(318,518,538,775,f)
  const follow=gate(461,545,554,700,f)
  const pan=gate(562,727,746,853,f)
  const fall=gate(678,710,714,765,f)
  const z=1+.23*warm+.50*through+.17*swing-.35*breathe+.16*face+.105*follow+.065*pan
  const yaw=.56*warm-.54*through+1.06*swing-.61*orbit+.18*pan-.16*gate(396,509,516,641,f)
  const pitch=-.21*warm+.25*through-.23*swing+.14*orbit+.084*face-.12*pan+.051*fall
  const roll=-.18*warm+.25*through+.15*swing-.068*orbit+.096*follow+.034*pan-.052*fall
  const y0=450+18*warm+20*through-12*swing+16*breathe+16*face+16*orbit+15*follow-39*fall
  const x0=800+64*warm-49*through+85*swing-66*orbit+176*follow-42*pan
  const cr=cos(roll),sr=sin(roll),ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch)
  function p(x,y,h){
    let xx=x*ca+h*sa,zh=h*ca-x*sa,yy=y*cp-zh*sp
    let depth=zh*cp+y*sp
    let s=z*1610/max(410,1610-depth)
    return [x0+(xx*cr-yy*sr)*s,y0+(xx*sr+yy*cr)*s,s,depth]
  }
  return {p,yaw,pitch,z,roll}
}
function poly(g,p,c,w){
  if(!p.length)return
  g.beginPath();g.moveTo(p[0][0],p[0][1])
  for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
  g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function paper(g,p,c){
  if(!p.length)return
  g.beginPath();g.moveTo(p[0][0],p[0][1])
  for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
  g.closePath();g.fillStyle=c;g.fill()
}
function at(ps,u){
  let t=clamp(u)*(ps.length-1),i=min(floor(t),ps.length-2),a=ps[i],b=ps[i+1]
  return [mix(a[0],b[0],t-i),mix(a[1],b[1],t-i),mix(a[2],b[2],t-i)]
}
function ring(g,x,y,r,c,a){
  if(a<.001)return
  fade(g,a,()=>{
    glow(g,x,y,r*1.16,r*1.16,c,.41)
    dot(g,x,y,r,r,c,1.8)
    dot(g,x,y,r+8,r+8,c+'75',1)
    for(let j=0;j<24;j++){
      const q=T*j/24,t=j%3?5:15
      line(g,[x+r*cos(q),y+r*sin(q)],[x+(r+t)*cos(q),y+(r+t)*sin(q)],c,1.2)
    }
  })
}
// The upper and lower curves use the pendant's actual two cubic spans.
// The two end pins are shared by all threads, even at extreme foreshortening.
function heart(u){
  const t=u<.47?u/.47:(u-.47)/.53
  const a=1-t,x=a*a*a,y=3*a*a*t,z=3*t*t*a,w=t*t*t
  return u<.47?[55*y+164*z+225*w,240*x+179*y+132*z+38*w]:
    [225*x+350*y+117*z,38*x-152*y-310*z-101*w]
}
function strand(f,j,u){
  const b=sin(PI*u),l=j-3.5
  const s=j<4?-1:1,deck=j<4?j:7-j
  const peel=E(457,825,f),lock=E(242,350,f)
  const turn=E(156,312,f)
  const launch=gate(23,27,31,52,f)
  const spread=gate(28,85,172,289,f)
  const echo=gate(99,158,213,301,f)
  const twistGate=gate(170,231,266,329,f)
  const a=T*(j/8+.52*u+f*.00176+(.56*u-.04)*twistGate)
  const r=b*(70*spread+102*echo+211*twistGate)
  const twist=r*sin(a)
  const phase=sin(PI*u*2-.048*f)
  const dx=864*(u-.5)
  const impulse=96*Gauss((u-(f-27)/126)/.15)-111*Gauss((1-u-(f-82)/97)/.18)
  const dy=-84*(u-.5)+b*(16*l*(1-.81*spread)+36*gate(-36,22,26,34,f)-76*launch
      +impulse+74*phase*echo)+twist
  const theta=-1.448*turn
  let x=dx*cos(theta)-dy*sin(theta),y=dx*sin(theta)+dy*cos(theta)
  let z=r*cos(a)
  const [xx,yy]=heart(u)
  const shake=gate(282,340,388,494,f)
  const flare=22*punch(f,360,43)+11*punch(f,415,26)
  const pulse=sin(7*u+.046*f+1.3*deck)
  const base=1.42-.09*deck
  const dephase=(1+1.5*peel)*(deck-1.5)
  const side=xx*base+(pulse*7*shake+flare-9*dephase)*b
  x=mix(x,s*side,lock)
  y=mix(y,yy*1.33-36+deck*14.9*b+b*pulse*12*shake,lock)
  z=mix(z,((1.5-deck)*72+sin(u*T*1.5+f*.027)*32)*b,lock)
  // As the register fills to the left the active pair yields ground.
  x=x*(1-.61*peel)+470*peel
  y=y*(1-.46*peel)
  z*=1-.52*peel
  const open=gate(450,520,772,838,f)
  x+=s*(10+49*peel)*u*u*open
  y+=33*open*b*sin(PI*u+.031*f-.5*deck)
  if(f>=475){
    // Elastic kick travels down the strings that still have tension.
    let ripple=0
    for(let k=0;k<6;k++){
      const age=f-release[k]
      if(age>-38&&age<76)ripple+=Gauss((u*34+age-34)/10)
    }
    ripple*=open*b
    x+=34*ripple*s
    y-=28*ripple
  }
  return [x,y,z]
}
function data(g,f,o){
  const open=gate(35,112,691,855,f)
  if(open<.001)return
  const {p}=o
  fade(g,open,()=>{
    // A far diffraction scale and three engraving passes. All of them
    // share the origin but have a different radius and physical depth.
    for(let k=0;k<3;k++){
      const radius=[940,884,824][k],depth=[-840,-701,-566][k]
      const phase=[-.0017,.0013,-.0007][k]*f+.33*k
      const arc=(t,r=radius)=>p(r*cos(t),r*sin(t),depth)
      poly(g,seq(121,i=>arc(T*i/120)),['#d09fff48','#c3c4fc41','#f8cbb34d'][k],k===1?2.6:1.25)
      const n=[96,96,144][k]
      for(let i=0;i<n;i++){
        const angle=phase+i*T/n
        const long=i%6===0
        const width=long?24:7
        const s=arc(angle)
        if(s[0]<-80||s[0]>1680||s[1]<-80||s[1]>980)continue
        poly(g,[s,arc(angle,radius+width)],long?'#d1bde39f':'#e7ddfe48',long?2:1.2)
        if(long&&k===2){
          const [x,y,z]=arc(angle,radius-36)
          g.save();g.translate(x,y);g.rotate(angle+PI/2+o.roll)
          text(g,'0x'+(i*73%256).toString(16).padStart(2,'0'),0,0,21*z,'#d5cffe7c')
          g.restore()
        }
      }
    }
    // Two arcs on opposite sides of the focal plane. The camera looks
    // through these leads; crossing the near one reveals the parallax.
    for(const s of [-1,1]){
      const arc=u=>p(s*(917+119*sin(u*2.08+f*.006)),u*1450,187+351*cos(u*2.97))
      const q=seq(109,i=>arc(i/54-1))
      poly(g,q,s<0?'#ff957851':'#ac8eff69',2.5)
      for(let i=-24;i<=24;i++){
        const t=(i+.7*sin(f*.016))/25
        const a=arc(t),b=arc(t+.003)
        if(a[0]<-190||a[0]>1790||a[1]<-50||a[1]>950)continue
        const alpha=.25*(1-S(1.5,2.55,a[2]))
        fade(g,alpha,()=>{
          g.save();g.translate(a[0],a[1]);g.rotate(atan2(b[1]-a[1],b[0]-a[0])-PI/2)
          const k=(i+56)%8
          text(g,((73>>k)&1)+'',0,0,23*a[2],s<0?wheat:L)
          text(g,(s>0?'rx':'tx')+'['+k+']',s*75*a[2],0,18*a[2],s<0?wheat:L)
          g.restore()
        })
      }
    }
  })
}
// Each slot inherits one string in scan order. A tilted glass edge
// appears first. The released wire settles inside its thickness.
function glass(g,o,f,j){
  const lag=f-release[j],open=E(-1,39,lag)
  if(open<=.001)return
  const [x,y,z]=o.p((j-3.5)*144,0,0)
  const force=sin(PI*open)
  const gain=S(0,26,lag)
  fade(g,gain,()=>{
    g.save();g.translate(x,y)
    g.rotate(o.roll+force*(j%2?.07:-.08))
    g.transform(z*(.05+.95*open)*cos(o.yaw),0,.022*force,z*(1+.09*force),0,0)
    seam.pane(g,j,f-886)
    const ring=gate(2,17,26,45,lag)
    if(ring>.001)fade(g,ring,()=>line(g,[-54,-180],[54,-180],j===7?'#ffbd7a':'#b9a4ff',1.5+1.6*ring))
    glow(g,0,-170,180,77,j===7?'#ef6241':'#9f87ff',.57*ring)
    glow(g,0,90-251*S(5,38,lag),119,30,'#fff4f3',.58*ring)
    g.restore()
  })
}
function string(g,f,id,p,contact,order,lines){
  const lag=f-release[id]
  const appear=gate(19,31,-1+release[id],release[id]+34,f)
  if(appear<=.002)return
  const deck=order<4?order:7-order
  const c0='#ff6845',c1='#aaa0ff'
  const focus=gate(131,201,471,579,f)
  const sleeve=gate(282,347,454,629,f)
  const nearest=order%3===1?wheat:'#c7b8fa'
  const outer=deck===0
  const last=f>=481
  const rise=gate(-20,-6,11,30,lag)
  const amp=.27+.41*(1-deck/4)+.26*rise
  const col=grad(g,...p[0].slice(0,2),...p[p.length-1].slice(0,2),c0,
    '#ffb178','#ffe4db','#bdacff',c1)
  fade(g,appear,()=>{
    const weight=1.4+focus+1.7*rise+1.6*sleeve*(outer?1:.2)
    fade(g,.09*(focus+rise),()=>poly(g,p,col,weight*6))
    fade(g,.09*(focus+rise),()=>poly(g,p,col,weight*2.67))
    fade(g,amp,()=>poly(g,p,col,weight))
    // Bits float just off the wire and turn with its projected tangent.
    const n=40
    for(let k=2;k<n-1;k++){
      const u=(k+.3*sin(f*.023+order))/n
      const [x,y,a]=at(p,u)
      if(x<0||x>1600||y<-12||y>912)continue
      const [x1,y1]=at(p,u+.005),rot=atan2(y1-y,x1-x)
      const angle=rot
      const energy=max(0,1-abs(u-contact)*6)
      const size=(11+6.4*focus+3.6*rise+4*energy)*min(1.36,a)
      const gap=5+sleeve*5
      // When an edge turns away, its letters can fall directly behind
      // the next edge. Fade only the occluded row, keeping its wire.
      let alpha=.76*sin(PI*u)**.56
      if(sleeve>.01&&deck>0){
        const adj=at(lines[order<4?order-1:order+1],u)
        const gapAcross=abs((x-adj[0])*sin(angle)-(y-adj[1])*cos(angle))
        alpha*=1-.96*sleeve*(1-rise)*(1-S(.32*size,1.08*size,gapAcross))
      }
      alpha*=1-.52*sleeve*(1-S(.09,.23,u))
      const bit='01001001'[id]
      const c=energy>.31?pearl:f<60?nearest:u<.5?wheat:'#d3cbff'
      glyph(g,bit,x+gap*sin(angle),y-gap*cos(angle),size,c,alpha,angle)
    }
    if(!last||rise>.007){
      const t=id===0&&last?.66*(1-clamp((lag+8)/27)):clamp(last?1-S(-16,22,lag):contact)
      const a=.6*gate(28,54,271,314,f)+rise
      if(a<.002)return
      const [x,y,z]=at(p,t)
      const hot=t<.6||(id===0&&last)
      const width=(9+14*a)*z
      glow(g,x,y,width*1.8,width*1.8,hot?R:V,a*.79)
      glow(g,x,y,width*.7,width*.7,'#ffe1b3',a*.96)
      dot(g,x,y,1+3*a,1+3*a,W)
      fade(g,.85*a,()=>{
        for(let i=0;i<7;i++){
          const u=t-.012*i
          poly(g,[at(p,u),at(p,u-.012)],pearl,3.5-i*.43)
        }
      })
    }
  })
}
function hand(g,f,o,h){
  const on=gate(20,29,h?816:792,h?849:817,f)
  if(on<.001)return
  const pin=o.p(...strand(f,0,h?0:1))
  const c=h?wheat:'#bfa8ff',hue=h?R:V
  const loss=release.reduce((v,k)=>v+punch(f,k,21),0)
  const ring0=gate(18,35,135,246,f)
  const force=gate(39,86,181,262,f)
  const pulse=(h?punch(f,27,34)+punch(f,249,31):punch(f,82,31)+punch(f,304,33))+.8*punch(f,415,34)
  const slip=E(468,821,f)
  if(!h&&slip){
    // Each missed reply pulls the receiver farther away. A bent note
    // drags it below pitch once; only the last reply is lost in transit.
    const miss=release.slice(0,6).reduce((v,k)=>v+E(k-10,k+15,f),0)/6
    const fall=gate(678,703,708,743,f)
    const vanish=E(786,822,f)
    const distance=.66*slip+.34*miss
    pin[0]=mix(pin[0],1428,distance)+85*vanish
    pin[1]=mix(pin[1],110,distance)+101*fall-152*vanish
    pin[2]*=1-.28*slip-.4*vanish
  }
  if(h){
    const u=E(809,846,f)
    const q=o.p(504,0,0)
    pin[0]=mix(pin[0],q[0],u)+32*sin(u*PI)
    pin[1]=mix(pin[1],q[1],u)
  }
  const [x,y,s]=pin
  fade(g,on,()=>{
    glow(g,x,y,199*s,156*s,hue,.28+pulse*.19)
    if(ring0>.001)fade(g,ring0,()=>{
      g.save();g.translate(x,y);g.rotate(o.roll-.09+(h?1:-1)*.42*force)
      for(let j=0;j<3;j++){
        let r=(68+39*j)*s*(1+.31*force+.21*pulse)
        const thin=.36+.18*force
        dot(g,0,0,r*thin,r,c+'bb',1.35)
        if(j===1)dot(g,0,0,r*thin+5,r+9,c+'62',1.1)
        const a=j-1+f*.017*(h?1:-1)
        dot(g,0,0,r*thin,r,c,2.4,a,a+.82)
        glow(g,r*thin*cos(a),r*sin(a),17,17,c,.7)
      }
      for(let k=-6;k<=6;k++)line(g,[6*k-12,24*k],[6*k-5,24*k],c+'90',1.3)
      // Printed on the pin, the address lights from the outer groove
      // inwards. The camera crosses the two pins in opposite directions.
      const arm=gate(h?32:72,h?50:90,133,206,f)
      fade(g,arm,()=>{
        const str=h?'tx(0x49)':'rx(0x49)'
        const radius=(161*s)*(1+.25*force+.08*pulse)
        const sign=h?-1:1
        for(let i=0;i<str.length;i++){
          const angle=sign*(i-3.5)*.113+.03*sin(f*.06)
          const x=sign*radius*.57*cos(angle),y=radius*sin(angle)
          glyph(g,str[i],x,y,min(24,20*s),i>2&&i<7?c:pearl,.94,sign*(PI/2+angle*.57))
        }
        dot(g,0,0,107*s,197*s,c+'94',1.15,h?2.14:-1,h?4.14:1)
      })
      g.restore()
    })
    if(!h&&f>467){
      const end=o.p(...strand(f,5,1))
      const t=gate(467,501,765,799,f)
      const fall=gate(678,702,712,743,f)
      const points=seq(49,i=>[mix(end[0],x,i/48)+24*sin(i*PI/48),mix(end[1],y,i/48)+(60*fall-27)*sin(i*PI/48)])
      fade(g,t,()=>{
        g.save();g.setLineDash([4,7+8*slip]);poly(g,points,c,1.65);g.restore()
        ring(g,x,y,48+72*loss,c,.65*(1-.84*loss))
        for(const k of release.slice(0,6)){
          const age=(f-k+12)/26
          if(age<=0||age>=1)continue
          const a=points[floor(age*48)],b=points[max(0,floor(age*48)-8)]
          poly(g,[a,b],grad(g,b[0],b[1],a[0],a[1],'#b9a7ff00','#efeeff'),2.7)
          glow(g,a[0],a[1],31,32,V,.8)
          dot(g,a[0],a[1],4,4,pearl)
        }
      })
    }
    star(g,x,y,(h?25:23)*s*(1+.39*pulse),h)
  })
}

// Each lobe is a narrow, folded band with light only between the four
// wires that actually make it. The middle of the heart stays transparent.
// Near the listening axis the front and back rims read like a single line.
function ribbons(g,f,threads){
  const show=gate(268,338,448,509,f)
  if(show<.002)return
  const crest=punch(f,360,39)+.55*punch(f,414,32)
  for(const side of [-1,1]){
    const bank=seq(4,j=>threads[side<0?j:7-j])
    const a=bank[0],b=bank[3]
    const tone=(...colors)=>grad(g,...a[0].slice(0,2),...at(a,.77).slice(0,2),...colors)
    const silk=tone('#ff6d34b3','#fe76566e','#e684a346','#a699ff66','#e8dafa47')
    const edge=tone('#ffbc7a','#ff9576','#f9bbcb','#bba2ff','#fcf2ff')
    fade(g,show,()=>{
      for(let j=0;j<3;j++){
        const gain=[.91,.34,.53][j]+.15*crest
        fade(g,gain,()=>paper(g,[...bank[j],...bank[j+1].slice().reverse()],silk))
      }
      // The bright edge is always attached to one of the two real rims.
      // Bloom from a passing pulse briefly throws light onto the next wire.
      fade(g,.094+.08*crest,()=>poly(g,a,edge,24))
      fade(g,.21+.09*crest,()=>poly(g,a,edge,10))
      fade(g,.94,()=>poly(g,a,edge,3.3))
      fade(g,.065+.065*crest,()=>poly(g,b,edge,16))
      fade(g,.62,()=>poly(g,b,edge,2.2))
    })
  }
}

// Two reflected waves run in opposite directions along both lobes. At
// the downbeat they cross at the same material point, then trade pins.
// The illuminated edge moves with the strings, even during the dolly.
function responses(g,f,threads){
  const show=gate(301,324,409,432,f)
  if(show<.002)return
  const t=clamp((f-303)/114)
  const crest=punch(f,360,35)
  for(const side of [-1,1]){
    const bank=seq(4,j=>threads[side<0?j:7-j])
    const point=(u,v)=>{
      const j=min(2,floor(v))
      const a=at(bank[j],u),b=at(bank[j+1],u)
      return [mix(a[0],b[0],v-j),mix(a[1],b[1],v-j),mix(a[2],b[2],v-j)]
    }
    for(const hot of [true,false]){
      const u=hot?t:1-t,dir=hot?1:-1
      const c=hot?'#ff774e':'#948aff',core=hot?'#ffdda2':'#ebe9ff'
      const lane=q=>1.44-1.39*cos(PI*clamp(q))
      const trail=seq(29,i=>{
        const q=u-dir*.27*(1-i/28)
        return point(q,lane(q))
      })
      const [x,y,z]=trail.at(-1)
      const brush=grad(g,...trail[0].slice(0,2),x,y,c+'00',c+'60',core)
      fade(g,show,()=>{
        glow(g,x,y,119*z,97*z,c,.57)
        glow(g,x,y,41*z,41*z,core,.88)
        fade(g,.27,()=>poly(g,trail,brush,15*z))
        poly(g,trail,brush,4*z)
        dot(g,x,y,4*z,4*z,pearl)
      })
    }
    if(crest>.01){
      const [x,y,z]=point(.5,1.44)
      glow(g,x,y,149*z,6*z,'#ffdec0',crest*.88)
      glow(g,x,y,77*z,74*z,'#fcd4b9',crest*.49)
    }
  }
}

// Diffraction rings are centred on the actual contact point of the two
// pulses. They flare out at increasing depth, then turn into harmonics
// behind the common note. This plane tilts with the listening axis.
function resonator(g,o,f){
  const hear=gate(79,134,257,331,f),seal=gate(264,352,440,533,f)
  const intensity=hear+.76*seal
  if(intensity<.003)return
  const swell=E(107,212,f)
  const base=mix(74,0,seal)
  for(let n=0;n<5;n++){
    const shift=n*.065
    const t=E(108+n*9,238+n*9,f)
    if(t<.001)continue
    const a=hear*(1-shift)+seal
    const r=(91+351*t-32*n)*(1-seal)+(405+13*n)*seal
    const wave=18*Math.sin(.027*f+n*.52)*hear
    const angle=f*(.006-.0012*n)+n*T/5
    const at=q=>{
      const rho=r+wave*sin(5*q+n)
      const x=rho*cos(q),y=rho*sin(q)
      const c=1.22*(1-seal)*(1-.58*swell)
      return o.p(base+x*cos(c),y,-240-86*n-x*sin(c))
    }
    fade(g,a*(n===0?.54:.3),()=>{
      const curve=seq(101,k=>at(T*k/100))
      poly(g,curve,n%2?'#dcabdb':'#a791f5',n===0?2:1.2)
      for(const s of [0,PI]){
        const rod=seq(26,i=>at(angle+s+.8*i/25))
        poly(g,rod,s===0?wheat:L,3.7)
        const head=rod.at(-1)
        dot(g,head[0],head[1],4,4,pearl)
        glow(g,head[0],head[1],44,44,s===0?R:V,1)
      }
    })
  }
  const split=gate(122,168,235,284,f)
  if(split>0){
    for(const dir of [-1,1]){
      const rail=u=>{
        const q=mix(-716,716,u)
        return o.p(q,dir*(272+79*sin(u*PI)),-430+dir*22+112*cos(u*T))
      }
      fade(g,.56*split,()=>{
        const a=seq(81,i=>rail(i/80))
        poly(g,a,dir<0?'#baadff80':'#ffc1957e',1.4)
        for(let i=0;i<72;i++){
          const u=i/72,p=rail(u)
          line(g,[p[0],p[1]],[p[0],p[1]+(i%4?6:14)*dir],dir<0?L:wheat,1.35)
          if(i%8===0){
            const q=rail(u+.01)
            g.save();g.translate(p[0],p[1]+dir*32);g.rotate(atan2(q[1]-p[1],q[0]-p[0]))
            text(g,'0.'+i.toString().padStart(2,'0'),0,0,16*p[2],dir<0?L:wheat)
            g.restore()
          }
        }
      })
    }
  }
}
function nudge(i){return rand(i*168.44+9.3)}
// A single broken half-wave follows the activated column, then fades
// from both ends. The fourth and sixth breaks lose synchronisation.
// Both pulses meet the pins. Only one returns. Lead the eye from
// the top of the heart to the specific strand which will detach first.
function aftertone(g,f,q){
  const strength=gate(409,432,506,518,f)
  if(!strength)return
  const t=E(412,521,f)
  const phase=1-.34*t
  const trail=seq(29,i=>at(q,phase+.21*(1-i/28)*sin(PI*.85*t)))
  const [x,y,z]=trail.at(-1)
  const lit=grad(g,...trail[0].slice(0,2),x,y,'#ff885100','#ff885195','#ffefbe')
  fade(g,strength,()=>{
    fade(g,.25,()=>poly(g,trail,lit,12*z))
    poly(g,trail,lit,3.6*z)
    glow(g,x,y,88*z,78*z,'#ff6735',.48)
    glow(g,x,y,34*z,34*z,'#ffb373',.86)
    dot(g,x,y,4.4*z,4.4*z,pearl)
  })
}
function dropout(g,f,o,lines){
  aftertone(g,f,lines[order[0]])
  for(let j=0;j<6;j++){
    const age=f-release[j]
    if(age < -14||age>42)continue
    const weak=gate(-14,-3,3,28,age)
    const stress=j===5
    const q=lines[order[j]],v=clamp((age+8)/27)
    const [x,y,z]=at(q,(1-v)*(j===0?.66:1))
    const p=o.p((j-3.5)*144,0,0)
    const color=j%2===0?wheat:'#c7c4ff'
    fade(g,weak,()=>{
      // The severed contacts flick apart perpendicular to the string.
      glow(g,x,y,83*z,69*z,j%2===0?R:V,.85)
      glow(g,x,y,150*z,4*z,'#fff4d5',1)
      for(let k=0;k<12;k++){
        const a=clamp(v*1.2-.25*nudge(16*j+k)),theta=T*nudge(k+31)
        const r=(38+92*nudge(k))*a
        const pos=at(q,1-.43*nudge(j+2*k))
        const X=pos[0]+r*cos(theta),Y=pos[1]+r*sin(theta)
        glyph(g,'/>;:01'[k%6],X,Y,15,color,sin(PI*a)*.81,theta*.36)
      }
      const fizzle=gate(-6,0,5,16,age)
      if(stress&&fizzle>0){
        for(let k=0;k<7;k++){
          const a0=abs(sin(k+f*.52))
          const pos=at(q,.15+.11*k)
          const length=(31+122*nudge(k))*fizzle
          const c=k%3===1?'#9596f0':'#ffc0ad'
          const xx=pos[0]+(a0-.5)*65
          const yy=pos[1]
          line(g,[xx-length,yy],[xx+length,yy],c,1+2.2*a0)
          glyph(g,k%2?'/':'_',xx+length+13,yy,24,c,fizzle)
        }
      }
    })
    const land=gate(14,22,26,42,age)
    if(land>.001){
      ring(g,p[0],p[1],29+(1-land)*40,color,.57*land)
      glow(g,p[0],p[1],79,76,color,.44*land)
    }
  }
}

function resonance(g,f){
  if(f<29)return seam.strings(g,f)
  if(f>=865)return seam.slots(g,f-886)
  const cam=camera(f)
  const prologue=1-S(29,37,f)
  seam.voids(g,mix(f,f-886,S(510,848,f)))
  data(g,f,cam)
  resonator(g,cam,f)
  // The echoes that leave the instrument rotate into the depth of the
  // same glass plates that the next operator reads. Their scan order is
  // spatial, while the paired notes are interleaved.
  const lines=[]
  for(let j=0;j<8;j++){
    const lag=f-release[j]
    const id=order[j],dest=(j-3.5)*144
    const bend=E(-17,22,lag)
    const q=seq(91,i=>{
      const t=i/90
      let [x,y,z]=strand(f,id,t)
      if(bend>0){
        const u=E(-18+7*(1-t),20+7*(1-t),lag)
        x=mix(x,dest,u)-109*sin(PI*u)*sin(PI*t)
        y=mix(y,170-340*t,u)-59*sin(PI*u)*t
        z=mix(z,0,u)+206*sin(PI*u)*sin(PI*t)
        if(j===3){
          // The fourth voice bends low before being written into glass.
          const drop=gate(-12,7,10,27,lag)
          y+=drop*(86+58*sin(t*PI))
          x+=36*drop*cos(t*PI)
        }
      }
      return cam.p(x,y,z)
    })
    lines[id]=q
  }
  ribbons(g,f,lines)
  for(let j=0;j<8;j++)glass(g,cam,f,j)
  const right=gate(82,90,168,194,f)
  for(let j=0;j<8;j++){
    const id=order[j],q=lines[id]
    const t=clamp((f-27-j*1.7)/126)
    const contact=mix(t,.5+.42*sin(f*.038+j*.59),S(164,224,f))
    string(g,f,j,q,contact,id,lines)
    if(right){
      const u=clamp(1-(f-82-j*1.2)/97)
      const [x,y,z]=at(q,u)
      glow(g,x,y,57*z,57*z,V,.78*right)
      glow(g,x,y,18*z,18*z,'#d5e2ff',.86*right)
      dot(g,x,y,4*z,4*z,pearl)
    }
  }
  responses(g,f,lines)
  dropout(g,f,cam,lines)
  hand(g,f,cam,true)
  hand(g,f,cam,false)
  if(prologue>0)fade(g,prologue,()=>seam.strings(g,f))
}
module.exports=resonance
