'use strict'
// All coordinates are local to the opening in the paper. The rejected
// value is the origin of both the diagnostic and the change of type.
const {S,E,gate,fade,glow,line}=require('../Refract/paint.cjs')
const {initial,hot}=require('../ParallaxHand/base.cjs')
const D=require('../Runtime/type.cjs')
const {abs,sign,max,min}=Math
const command='> I = 0;',error='[! WRITE_DENIED !]'
const size=47,pitch=D.width('0',size)
const cell=(str,i)=>(i+.5-str.length*.5)*pitch
const rejected=cell(command,command.indexOf('0'))
const fault=824
const strike=x=>fault+abs(x-rejected)/21
const clear=x=>910-abs(x)/13

// The illuminated stem remains aligned with the original pen. The scan
// moves up from the invalid argument, exchanging one row at a time.
const type=[
  '+#####+',
  ' \\###/ ',
  '  |#|  ',
  '  |#|  ',
  '  |#|  ',
  '  |#|  ',
  '  |#|  ',
  ' /###\\ ',
  '+#####+'
]
function letter(g,f,fz){
  const scan=112-224*S(fault+3,fault+26,f)
  const restore=S(899,916,f)
  // As the cells collapse, only the central stroke should return. It
  // matches the width of the original cursor by the end of this shot.
  const narrow=min(E(882,904,f),E(878,930,926))
  const radius=82-74*max(fz,narrow)
  g.save()
  g.beginPath();g.rect(-radius,-109,radius*2,218);g.clip()
  if(scan<109&&restore<1){
    const cut=max(scan,-109)
    g.save()
    g.beginPath();g.rect(-82,cut,164,109-cut);g.clip()
    fade(g,.07+.93*restore,()=>initial(g,900,true))
    g.restore()
    g.beginPath();g.rect(-82,-109,164,109+cut);g.clip()
  }
  initial(g,900,true)
  g.restore()
  if(scan>=109||restore>=1)return

  const pulse=gate(fault+3,fault+10,fault+23,fault+27,f)
  glow(g,0,scan,146,32,'#ff6527',.76*pulse)
  fade(g,pulse,()=>line(g,[-72,scan],[72,scan],'#ffe6a5',2))
  g.save()
  g.font='700 36px "'+D.family+'"'
  g.textAlign='center';g.textBaseline='alphabetic'
  for(let j=0;j<type.length;j++){
    const y=(j-4)*24
    const ink=S(-13,12,y-scan)*(1-restore)
    if(ink<=0)continue
    const kick=hot(y,scan,23)
    for(let i=0;i<type[j].length;i++){
      const c=type[j][i]
      if(c===' ')continue
      const col=i-3
      const pull=E(882+4*(3-abs(col)),904+3*(3-abs(col)),f)
      const x=col*(21*(1-pull)+6*kick)
      const alpha=ink*(1-pull)*(col===0?1:1-fz*.4)
      fade(g,alpha,()=>{
        g.fillStyle=c==='#'?'#fff2c7':c==='|'?'#ff9e63':'#ff8050'
        g.fillText(c,x,y+12)
      })
    }
  }
  g.restore()
}

function write(g,f,az,h){
  if(f<788||f>=918)return
  const y=215-az
  fade(g,gate(788,802,906,918,f),()=>{
    g.translate(0,y)
    const impact=hot(f,fault,5)
    const recoil=E(908,918,f)
    const meet=-215+(100-196*E(893,956,f))*h
    glow(g,0,0,400,134,'#1b0f36',.84)
    glow(g,0,0,334,83,'#8f2738',.20+.18*impact)
    glow(g,rejected,5,92,94,'#ff4915',.86*impact)
    g.font='700 '+size+'px "'+D.family+'"'
    g.textAlign='center';g.textBaseline='alphabetic'

    // Keep the attempted assignment in the same cells as the verdict.
    for(let i=0;i<command.length;i++){
      const x=cell(command,i),c=command[i],t=f-strike(x)
      if(c===' '||t>=2)continue
      const bad=x===rejected
      fade(g,S(788+i*2,792+i*2,f)*(1-S(-2,2,t)),()=>{
        g.fillStyle=bad?'#ff8052':c==='>'?'#c3a1ff':'#fff3d8'
        g.fillText(c,x,15-5*impact*bad)
      })
    }
    fade(g,gate(804,812,fault-1,fault+4,f),()=>{
      g.fillStyle='#ff8255'
      g.fillText('^',rejected,67-16*impact)
    })

    // A pulse runs along the two rows of dashes. Every replaced cell
    // has the same arrival time as the pulse at its own x coordinate.
    const edge=9*pitch
    for(let i=-12;i<=12;i++){
      const x=i*edge/12
      const t=f-strike(x),back=f-clear(x)
      const ink=S(-1,2,t)*(1-S(-2,1,back))
      if(ink<=0)continue
      const head=hot(t,2,3)+hot(back,-2,2)
      const end=abs(i)===12
      const gap=49*(1-recoil)+7*head
      fade(g,ink,()=>{
        g.font='700 29px "'+D.family+'"'
        g.fillStyle=head>.48?'#ffdfab':end?'#ff9b60':'#ed7754'
        for(const side of [-1,1])g.fillText(end?'+':'-',x,side*gap+10)
      })
    }
    for(let i=0;i<error.length;i++){
      const x=cell(error,i),c=error[i],t=f-strike(x),back=f-clear(x)
      if(c===' '||t<0||back>2)continue
      const spark=hot(t,2,3)+hot(back,-2,2)
      fade(g,S(0,3,t)*(1-S(-2,2,back)),()=>{
        g.fillStyle=spark>.53?'#fff2bf':c==='!'||c==='['||c===']'?'#ff7049':'#ffb081'
        g.fillText(c,x+sign(x-rejected)*3*spark,15)
      })
    }
    // The last two cells travel back to the foot of the I. The star
    // already moving up the stem takes over before they disappear.
    fade(g,gate(890,895,915,918,f),()=>{
      const d=min(edge,max(0,(911-f)*13))
      const rise=meet*recoil
      for(const side of [-1,1]){
        glow(g,d*side,rise,67,45,'#ff5d26',.6)
        line(g,[side*d,rise-20],[side*d,rise+20],'#ffb073',4)
      }
    })
  })
}
module.exports={letter,write}
