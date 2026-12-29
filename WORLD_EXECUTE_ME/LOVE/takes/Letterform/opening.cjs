'use strict'

// One moving contact, from the descender of power to the target underline.
// All coordinates are in the final 1920 x 1080 plate, all times in frames.
const {time}=require('../Legato/cadence.cjs')
const {phase}=require('../Phrase/timing.cjs')
const {PI,sin,cos,atan,max,min,abs}=Math
const W='#FFF9EF',V='#D1C5FF',H='#FFB787',D='#291B4A',B='#633EC0',A='#B13922'
const italic={italic:true}
const unit=t=>max(0,min(1,t))
const S=(a,b,f)=>{const t=unit((f-a)/(b-a));return t*t*(3-2*t)}
const E=(a,b,f)=>{const t=unit((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const L=(x,y,t)=>x+(y-x)*t
const mix=(a,b,t)=>a.map((x,i)=>L(x,b[i],t))
function hue(a,b,f){
  const h=v=>v[0]==='#'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):v.match(/\d+/g).map(Number)
  return 'rgb('+mix(h(a),h(b),f).map(Math.round).join(',')+')'
}
function at(g,x,y,a,alpha,fn){
  if(alpha<.001)return
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=unit(alpha)
  fn();g.restore()
}
function clip(g,l,t,r,b,fn){
  if(l>=r||t>=b)return
  g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();fn();g.restore()
}
function trace(g,p,color,width,a=1){
  if(a<.001)return
  g.save();g.globalAlpha*=unit(a);g.lineJoin='round'
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(...p[0])
  for(const pt of p.slice(1)){
    if(pt.length===4)g.quadraticCurveTo(...pt)
    else g.lineTo(...pt)
  }
  g.stroke();g.restore()
}
function ball(g,x,y,r,color,a=1){
  if(r<.001||a<.001)return
  g.save();g.globalAlpha*=unit(a);g.fillStyle=color
  g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();g.restore()
}
function words(c,i,j){return c.en.split(' ').slice(i,j).join(' ')}
function width(T,str,size,style){
  return [...str].reduce((x,ch)=>x+T.info(ch,style).w*size*.001,0)
}
function run(T,str,size,style,fn){
  let x=0
  for(const [i,ch] of [...str].entries()){
    const w=width(T,ch,size,style)
    if(ch!==' ')fn(ch,i,x,w)
    x+=w
  }
}
// Draw on a real baseline. The tittle is a separate contact at 241, -674
// in the local Georgia italic em. Avoid painting a second dot on top.
function put(g,T,str,x,y,size,o={}){
  T.en(g,str,x,y-.30*size,size,{...o,align:'left'})
}
function stem(g,T,x,y,size,o){
  clip(g,x-size,y-.55*size,x+size,y+.45*size,()=>put(g,T,'i',x,y,size,{...italic,...o}))
}
function power(g,f,c,T){
  const contact=[1145.7132,572.0151],roll=-.26*(1-E(11,19,f))
  const lift=E(21,53,f),turn=E(47,86,f),fall=E(86,109,f)
  const live=1-E(19,39,f),press=E(10,19,f)
  const x=L(contact[0]+sin(roll)*271,975,lift)+78*turn
  const y=L(contact[1]-cos(roll)*271,222,lift)-59*turn
  const size=150+lift-5*turn
  const color=hue(V,H,S(11,20,f))
  const main=words(c,3),lead=words(c,0,3)
  const fade=1-E(86,99,f)
  // The stationary stem stays tangent to the rotating slot. Each wing
  // runs a different distance along the arc as the camera changes axis.
  at(g,x,y,roll+.086*turn,fade,()=>{
    for(const hot of [false,true]){
      const str=hot?main:lead,s=hot?size:135-9*turn
      const shift=hot?-.072*s:-width(T,str,s)-58
      const ink=hot?hue(W,H,S(c.at-11,c.at+4,f)):W
      const bend=.00051*turn
      const midpoint=shift+width(T,str,s,hot?italic:{})/2
      at(g,midpoint,bend*midpoint*midpoint,atan(2*bend*midpoint),1,()=>{
        T.haze(g,0,-s*.21,555,186,false,.66*S(5,17,f))
      })
      run(T,str,s,hot?italic:{},(ch,i,b,w)=>{
        if(hot&&!i)return
        const dx=b+shift+w/2
        const load=S(5+abs(dx)/88,13+abs(dx)/88,f)
        const u=dx*(.67+.33*fade)
        at(g,u,bend*u*u+24*(1-load),atan(2*bend*u),load,()=>{
          g.scale(max(.02,load*fade),1)
          put(g,T,ch,-w/2,0,s,{italic:hot,color:ink})
        })
      })
    }
  })
  const kick=E(91,109,f)
  const px=L(x,316,kick)-254*sin(PI*kick),py=L(y,962,fall)+118*sin(PI*fall)
  const s=L(size,164,fall)
  at(g,px,py,(roll+.086*turn)*(1-fall),S(5,11,f),()=>{
    T.haze(g,0,-s*.19,s,s,false,.44)
    // Pull the foot of p away from its bowl, keeping both serifs.
    const cut=.108*s
    const ext=(271-cut-75*(1-press)-.10*s-18*press)*live
    const draw=dy=>put(g,T,main[0],-.072*s,dy,s,{...italic,color,edge:dy===0||ext<20})
    clip(g,-s,-s,s,cut+.3,()=>draw(0))
    if(ext>0){
      trace(g,[[0,cut-1],[0,cut+ext+1]],color,.098*s)
      trace(g,[[0,cut],[0,cut+ext]],W,3,press*.86)
    }
    clip(g,-s,cut+ext-.3,s,2*s+ext,()=>draw(ext))
  })
}
function guard(g,f,c,T){
  const charge=E(113,143,f)*(1-E(149,183,f))
  const settle=E(174,208,f),fall=E(208,227,f)
  const s=164+9*settle,head=words(c,0,4),hot=words(c,4)
  const x=316-89*charge+5*settle,y=962-22*charge-24*settle
  const capture=S(122,147,f)*(1-E(162,185,f))
  const ignite=S(c.at-10,c.at+5,f)
  const ink=hue(hue(H,V,S(125,161,f)),H,ignite)
  at(g,x,y,-.059*charge,1,()=>{
    const q=S(109,120,f)*(1-fall)
    T.haze(g,142,-88,743,219,false,.66*q)
    const size=101+3*settle-3*charge
    run(T,head,size,{},(ch,i,b,w)=>{
      const load=S(109+i*.51,118+i*.51,f)
      const u=E(205+(head.length-i)*.36,217+(head.length-i)*.36,f)
      at(g,-222+b+69*charge,-153+29*(1-load)+42*u,0,load*(1-u),()=>{
        g.scale(1,max(.003,1-u))
        put(g,T,ch,0,0,size,{color:W})
      })
    })
    const pins=[]
    run(T,hot,s,italic,(ch,i,b,w)=>{
      const load=i?S(108+i,120+i,f):1
      const tuck=E(208+(hot.length-i)*.8,222+(hot.length-i)*.75,f)
      const dx=b-.072*s
      if(ch==='t')pins.push(dx+.195*s)
      at(g,dx,31*(1-load)-.455*s*tuck,0,load*(1-tuck),()=>{
        g.scale(1,max(.003,load*(1-tuck)))
        put(g,T,ch,0,0,s,{...italic,color:ink})
      })
    })
    // Bridge the two actual cross strokes during the plate's gate pulse.
    const a=pins[0],b=pins[1],h=-.455*s
    const runOut=(1-E(163,177,f))
    const r=E(121,145,f),headX=L(a,b,r)
    trace(g,[[a,h],[headX,h]],H,s*.043,capture*.88)
    const u=E(141,161,f)
    trace(g,[[b,h],[b+109*u,h],[b+165*u,h-56*u],[b+243*u,h-56*u]],H,4,u*runOut)
    ball(g,headX,h,7,H,capture)
    const tick=E(207,223,f)
    trace(g,[[a,h],[a+tick*(b-a),h]],ink,6,tick*(1-E(222,231,f)))
  })
  if(f>=209)pin(g,f,H)
}
function pin(g,f,color){
  const q=S(209,232,f),level=S(236,258,f),release=E(254,270,f)
  const y=858-19*level+6*release
  for(let i=0;i<3;i++){
    const x=630+i*396
    const h=S(211+(2-i)*5,226+(2-i)*5,f)*(1-release)
    const tip=L(806,y,h)
    trace(g,[[x,787],[x,tip]],color,4.6,h)
    if(i!==2)ball(g,x,tip,5.8,color,h)
    else if(f<232)ball(g,x,tip,5.8,color,h)
  }
  trace(g,[[1422,y],[1422-q*792,y]],color,5,q*(1-E(241,262,f)))
}
function flight(f){
  // Every point is measured in plate pixels. The outgoing i takes the
  // path to the right of the white iris, clear of the I in its centre.
  const turn=E(295,328,f),sidestep=E(259,280,f)*(1-E(287,295,f))
  return [L(1422+8*sidestep,1331,turn)+206*sin(turn*PI),
          L(858-19*S(236,258,f)+6*E(254,270,f)-39*E(286,299,f),134,turn),
          L(L(5.8,12.4,E(232,246,f)),8.7,turn)]
}
function pieces(g,f,c,T){
  const t=time(phase(f)),R=1308*(.77*S(269,308,t)+.23*E(269,308,t))
  const cy=1.2*(590-140*S(266,296,t))
  const [dx,dy,r]=flight(f)
  const s=196,head=words(c,0,3),hot=words(c,3)
  const tip=(width(T,hot[0],s,italic)+s*.241)
  const x=1422+8*E(259,280,f)*(1-E(287,295,f))-tip
  const y=858-19*S(236,258,f)+6*E(254,270,f)-39*E(286,299,f)+.674*s
  function draw(light){
    const ink=light?D:W,accent=light?A:H
    pin(g,f,accent)
    const lay=(str,size,left,mark)=>{
      run(T,str,size,mark?italic:{},(ch,i,b,w)=>{
        const land=S(232+(mark?4:0)+i*.78,244+(mark?4:0)+i*.78,f)
        const away=E(296+(mark?3:0)+i*.59,310+i*.43,f)
        const px=left+b+w/2
        at(g,px+(px-960)*.054*away,y-62*(1-land)-79*away,0,land*(1-away),()=>{
          g.scale(1,max(.008,land*(1-.93*away)))
          if(ch==='i')stem(g,T,-w/2,0,size,{light,color:accent})
          else put(g,T,ch,-w/2,0,size,{light,italic:mark,color:mark?accent:ink})
        })
      })
    }
    lay(head,149,x-width(T,head,149)-58,false)
    lay(hot,s,x,true)
    ball(g,dx,dy,r,accent)
  }
  if(R<=0)return draw(false)
  if(R>1180)return draw(true)
  for(const light of [false,true]){
    g.save();g.beginPath()
    if(!light)g.rect(0,0,1920,1080)
    g.moveTo(960+R,cy);g.arc(960,cy,R,0,PI*2);g.clip('evenodd')
    draw(light);g.restore()
  }
}
function page(g,f,c,T){
  const press=E(316,348,f),level=E(355,380,f),lean=press*(1-level),first=E(341,359,f)
  const lead=words(c,0,3),hot=words(c,3)
  const fade=E(407,425,f),split=E(421,451,f)
  const tint=hue(B,A,E(343,c.at+3,f))
  const angle=-.145*lean
  const x=L(798,176,level),y=202+63*lean+54*level-44*E(390,417,f)
  const main=131,head=99
  const dx=100-11*level,dy=L(221+146*lean,129,first)-19*E(389,413,f)
  const col=[285,668,1040,1544]
  at(g,dx,dy,angle*(1-first),S(316,328,f)*(1-fade),()=>{
    T.haze(g,299,-27,552,142,true,.84)
    run(T,lead,head,{},(ch,i,b,w)=>{
      const u=S(315+i*.62,325+i*.62,f)
      at(g,b,-34*(1-u),0,u,()=>{
        g.scale(1,max(.01,u))
        put(g,T,ch,0,0,head,{light:true})
      })
    })
  })
  const ready=S(316,330,f),flat=E(427,449,f)
  at(g,x,y,angle,ready*(1-flat),()=>{
    T.haze(g,width(T,hot,main,italic)/2,-34,739,173,true,.82)
  })
  run(T,hot,main,italic,(ch,i,b,w)=>{
    const u=E(315+i*.57,331+i*.35,f)
    const group=i<2?0:i<6?1:i<10?2:3
    const word=group<2?0:1
    const mid=[.554,1.941,3.6,5.29][group]*main
    const dst=col[group]+(b+w/2-mid)*.71
    const left=x+(b+w/2)*cos(angle),top=y+(b+w/2)*sin(angle)
    const px=L(left,dst,split),py=L(top,group===3?100:177,group===3?E(417,443,f):split)
    const ink=word?D:tint
    const a=angle*(1-split)
    at(g,px,py,a,u*(1-flat*.35),()=>{
      g.scale(1-.20*split,max(.01,u*(1-.95*flat)))
      if(ch==='i')stem(g,T,-w/2,0,main,{color:ink,light:true})
      else put(g,T,ch,-w/2,0,main,{...italic,color:ink,light:true})
    })
    if(ch==='i'){
      const [sx,sy,r]=flight(f)
      const v=E(322,338,f),bx=-w/2+.241*main,by=-.674*main*(1-flat)
      const tx=px+cos(a)*bx-sin(a)*by,ty=py+sin(a)*bx+cos(a)*by
      ball(g,L(sx,tx,v),L(sy,ty,v),r*(1-flat),hue(A,ink,v))
    }
  })
}
function parameters(g,f,c,T){
  const night=phase(f)>=532,light=!night
  const join=E(524,565,f),dismiss=E(557,583,f)
  const ink=light?D:W,accent=light?A:H,cool=light?B:V
  const groups=[words(c,0,2),words(c,2,3),words(c,3,4),words(c,4)]
  if(night&&f<553){
    const shade=g.createLinearGradient(0,681,0,1080)
    shade.addColorStop(0,'#120D2400');shade.addColorStop(.72,'#120D24BC');shade.addColorStop(1,'#120D24DB')
    g.save();g.globalAlpha*=1-S(533,558,f);g.fillStyle=shade;g.fillRect(0,681,1920,399);g.restore()
  }
  for(const [i,str] of groups.entries()){
    const show=E(449+1.85*i,462+1.65*i,f)
    const flip=S(467+i*.95,482+i*.95,f)
    const cut=E(480,488,f)*(1-E(491,500,f))
    const x=L([285,668,1040,1544][i],[711,956,1180,1585][i],join)
    const size=L([154,151,147,109][i],[119,118,108,92][i],join)
    const y=flip<.5?i===3?L(100,177,show):177:
      L(987+21*cut,926,join)+33*E(551,582,f)
    const fold=(.05+.95*show)*(.04+.96*abs(1-2*flip))
    const total=width(T,str,size,{italic:i>=2})
    const mark=i<2?0:S(c.at[i-2]-10,c.at[i-2]+6,f)
    const hueNow=i<2?ink:hue(cool,accent,mark)
    // Always follow the outside of the brackets. The moving digits and
    // warm cursor are left in the clear between the folded headers.
    const travel=E(466+i,487+i,f),open=sin(PI*travel)
    const edgeY=L(177,975,travel)
    if(open>.005){
      for(const side of [-1,1]){
        const showEdge=i===3&&side>0?open*(1-S(410,550,edgeY)):open
        const px=312+432*i+side*164
        trace(g,[[px,edgeY-76*open],[px,edgeY+76*open]],hueNow,2.7,showEdge)
        ball(g,px,edgeY,4*showEdge,hueNow)
      }
    }
    at(g,x,y,0,1,()=>{
      if(night)T.haze(g,0,-32,total*.74+65,159,false,.86*(1-dismiss)*S(519,546,f))
      run(T,str,size,{italic:i>=2},(ch,j,b,w)=>{
        const key=i===3&&ch==='t'
        const leave=key?E(565,590,f):dismiss
        const px=b-total/2
        const py=key?0:-66*leave
        const flat=key?E(570,587,f):leave
        const dx=key?L(px,960-x-.195*size,leave):px
        const dy=key?L(py,1017-y+.455*size,leave):py
        at(g,dx+w/2,dy-size*.455,0,key?1:1-leave,()=>{
          g.scale(1,fold*max(.01,1-flat))
          const opt={italic:i>=2,light}
          const load=S(450+2*i+j*.91,470+2*i+j*.64,f)
          if(load<1)put(g,T,ch,-w/2,.455*size,size,{...opt,outline:true,lineWidth:2.6,color:cool})
          const limit=size*(.74-load*1.07)
          clip(g,-size,limit,size,size,()=>{
            put(g,T,ch,-w/2,.455*size,size,{...opt,color:hueNow})
          })
        })
      })
    })
  }
  if(f>=569)crossbar(g,f,T)
}
function crossbar(g,f,T){
  const fly=E(565,590,f),up=E(581,598,f)
  const word=words(require('./cues.json').find(c=>c.id==='o5'),4)
  const start=1585+width(T,word.split('t')[0],92,italic)+.195*92-width(T,word,92,italic)/2
  const x=L(start,960,fly)
  const y=L(926+33*E(551,582,f)-.455*92,1017,fly)
  const left=x-12-17*up,right=x+17+11*up
  const a=S(569,581,f)*(1-E(594,602,f))
  const wing=sin(PI*E(575,601,f))
  trace(g,[[left-152*wing,y],[right+226*wing,y]],H,4.4,a)
}

// The bowl is conserved from the penultimate letter of Initialization to
// world, then to the same position from the end of simulation.
function orb(f){
  const up=E(649,676,f),pan=E(697,745,f),fold=E(742,770,f)
  const lift=E(627,650,f),s=150+3*lift
  const x=940-54*lift+5.006*s
  const y=1017-231*lift-.07*lift*5.006*s
  return [L(L(x,1538-431*pan,up),730,fold)+72*sin(up*PI),
          L(L(y,212-16*pan,up),289,fold),
          L(L(s,180-29*pan,up),151,fold)]
}
function init(g,f,c,T){
  if(f<602)crossbar(g,f,T)
  const lift=E(627,650,f),s=150+3*lift
  const x=940-54*lift,y=1017-231*lift,rot=-.07*lift
  const [ox,oy,os]=orb(f)
  const colour=hue(H,V,E(655,687,f))
  at(g,x,y,rot,1,()=>{
    const opacity=S(587,603,f)*(1-E(640,659,f))
    T.haze(g,435,-46,599,188,false,.80*opacity)
    run(T,c.en,s,italic,(ch,i,b,w)=>{
      if(ch==='o')return
      const u=E(587+i*.77,598+i*.77,f)
      const close=E(640+i*.9,655+i*.9,f)
      const dot=E(c.at-6+i*.86,c.at+8+i*.86,f)
      const color=i?W:H
      at(g,b+w/2+37*close,-.24*s*close,0,u*(1-close),()=>{
        g.scale(1,max(.002,u*(1-close)))
        if(ch==='i'){
          stem(g,T,-w/2,0,s,{color})
          ball(g,-w/2+.241*s,-s*(.419+.255*dot),.064*s*dot,H)
        }else put(g,T,ch,-w/2,0,s,{...italic,color})
      })
    })
  })
  const appear=E(596,607,f)
  at(g,ox,oy,rot*(1-E(649,676,f)),appear,()=>{
    g.scale(1,max(.001,appear))
    put(g,T,c.en.at(-2),-.26855*os,0,os,{...italic,color:colour})
  })
}
function world(g,f,c,T){
  const [x,y,s]=orb(f)
  const turn=E(697,745,f)
  const head=words(c,0,3),hot=words(c,3)
  const ink=hue(V,H,S(c.at-10,c.at+5,f))
  const mid=x-(width(T,hot.slice(0,hot.indexOf('o')),s,italic)+.26855*s)
  const lead=131-15*turn
  const base=mid-width(T,head,lead)-54
  const visibility=S(670,683,f)*(1-E(736,756,f))
  T.haze(g,base+634,y-.27*s,935,199,false,.72*visibility)
  // The o is already in place. Set the remaining letters around it in
  // order of their distance from the contact, then close it like a lens.
  for(const mark of [false,true]){
    const size=mark?s:lead,str=mark?hot:head
    const left=mark?mid:base
    run(T,str,size,mark?italic:{},(ch,i,b,w)=>{
      const key=mark&&ch==='o'
      const d=left+b+w/2-x
      const start=668+abs(d)*.009
      const place=key?1:E(start,start+13,f)
      const leave=key?0:E(744-abs(d)*.006,758-abs(d)*.004,f)
      const u=key?1:place*(1-leave)
      const px=key?x:left+b+w/2
      const py=y+(mark?0:-6)+sin(PI*place)*23*(d<0?1:-1)
      at(g,px,py,0,u,()=>{
        g.scale(max(.008,u),1)
        put(g,T,ch,-w/2,0,size,{italic:mark,color:mark?ink:W})
      })
    })
  }
}
function simulation(g,f,c,T){
  const [ox,oy,s]=orb(f)
  const lead=words(c,0,4),hot=words(c,4)
  const x=730-width(T,hot.slice(0,-2),s,italic)-.26855*s
  const y=289
  const fade=E(849,873,f)
  const color=hue(V,H,S(c.at-16,c.at+5,f))
  const rise=E(759,778,f)
  T.haze(g,481,170,636,246,false,.79*rise*(1-fade))
  run(T,lead,102,{},(ch,i,b,w)=>{
    const load=E(759+i*.46,771+i*.46,f)
    at(g,88+b+w/2,136-23*(1-load),0,load*(1-fade),()=>{
      g.scale(1,max(.001,load*(1-fade)))
      put(g,T,ch,-w/2,0,102)
    })
  })
  let joint=0
  run(T,hot,s,italic,(ch,i,b,w)=>{
    const key=ch==='o',carry=ch==='l'
    const load=key?1:S(760+abs(8-i)*.74,771+abs(8-i)*.9,f)
    const close=key?1:E(761+abs(8-i)*.56,779+abs(8-i)*.65,f)
    const away=carry?E(870,885,f):E(850+abs(4-i)*1.61,866+abs(4-i)*1.59,f)
    const px=key?ox:x+b+w/2,py=key?oy:y
    if(carry)joint=px-w/2+.098*s
    const pulse=sin(PI*E(799+(9-i)*2,829+(9-i)*2,f))
    // Pass the optimizer's reverse sweep through the letter counters.
    at(g,px,py,0,load*(1-away),()=>{
      g.translate(0,-s*.24);g.scale(max(.005,1-away),1);g.translate(0,s*.24)
      if(close<1||pulse>.001){
        const spread=(1-close)*18+12*pulse
        for(const sign of [-1,1]){
          put(g,T,ch,-w/2+sign*spread,-sign*.43*spread,s,
            {...italic,outline:true,lineWidth:2.1,alpha:.68*(1-close)+.48*pulse,color:sign<0?H:V})
        }
      }
      const ink=key?hue(H,color,E(760,781,f)):color
      put(g,T,ch,-w/2,0,s,{...italic,color:ink,alpha:close})
      if(pulse>.004)put(g,T,ch,-w/2,0,s,{...italic,color:W,alpha:.66*pulse,edge:false})
    })
  })
  if(f<867||f>=891)return
  // Track the moving left endpoint of the target rule in the camera push.
  const keys=[[1129,366],[1077,374],[1003,379],[910,394],[804,410],[690,436]]
  const p=max(0,(f-875)/3),k=min(4,Math.floor(p))
  const [tx,ty]=mix(keys[k],keys[k+1],p-k)
  const tilt=E(870,880,f),slide=E(873,882,f),follow=E(885,891,f)
  const top=joint+.139*s*(1-tilt)
  const heel=L(y-6,ty-7,slide)
  const tail=L(joint,tx,follow),head=L(top,tail,E(879,885,f))
  const high=L(y-.713*s,heel,E(879,885,f))
  const q=S(867,876,f)*(1-S(884,891,f))
  const ink=hue(H,'#B39AFF',slide)
  trace(g,[[head,high],[tail,heel],[L(tail,tx+26,slide),L(heel,ty,slide)]],ink,L(.092*s,8,slide),q)
}

const scenes={o1:power,o2:guard,o3:pieces,o4:page,o5:parameters,o6:init,o7:world,o8:simulation}
module.exports=function opening(g,f,c,T){
  g.save()
  scenes[c.id](g,f,c,T)
  g.restore()
}
