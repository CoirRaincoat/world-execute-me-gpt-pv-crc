'use strict'

// The physical switch takes the long stroke of 电. The stem folds into 阝,
// then the three output pins lift the long horizontal of 子. At the paper
// aperture the same line becomes the upper stroke of the next 开.
const {time}=require('../Legato/cadence.cjs')
const {phase}=require('../Phrase/timing.cjs')
const {sin,cos,PI,max,min}=Math
const W='#FFF9ED',V='#CDC2FF',H='#FFB480',D='#291B4A',B='#653DC2',A='#B73B28'
const clamp=x=>max(0,min(1,x))
const S=(a,b,f)=>{const t=clamp((f-a)/(b-a));return t*t*(3-2*t)}
const E=(a,b,f)=>{const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const L=(x,y,t)=>x+(y-x)*t
const cast=(a,b,t)=>a.map((x,i)=>L(x,b[i],t))
function at(g,x,y,r,alpha,fn){
  if(alpha<.001)return
  g.save();g.globalAlpha*=clamp(alpha);g.translate(x,y);g.rotate(r)
  fn()
  g.restore()
}
function clip(g,l,t,r,b,fn){
  if(l>=r||t>=b)return
  g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();fn();g.restore()
}
function stroke(g,p,color,width,a=1){
  if(a<.001)return
  g.save();g.globalAlpha*=clamp(a)
  g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round'
  g.beginPath();g.moveTo(...p[0])
  for(const pt of p.slice(1)){
    if(pt.length===4)g.quadraticCurveTo(...pt)
    else if(pt.length===6)g.bezierCurveTo(...pt)
    else g.lineTo(...pt)
  }
  g.stroke();g.restore()
}
function hue(a,b,f){
  const h=v=>v[0]==='#'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):v.match(/\d+/g).map(Number)
  return 'rgb('+cast(h(a),h(b),f).map(Math.round).join(',')+')'
}
function circle(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
}
function phrase(c,i,j){return c.en.split(' ').slice(i,j).join(' ')}

function power(g,f,c,T){
  const hit=E(11,19,f),rise=E(21,53,f),arc=E(46,86,f),drop=E(86,109,f)
  const alpha=S(5,12,f),carry=E(94,109,f)
  // Coordinates of the moving slot in Legato/beam.swoop.
  const roll=-.26*(1-hit),contact=[1145.7132,572.0151]
  const plug=h=>[contact[0]+sin(roll)*h,contact[1]-cos(roll)*h]
  const sz=220-36*rise-23*arc
  const home=plug(299)
  // Offset the stem by the actual advance of the vertical in 中宋.
  const pen=[L(home[0]+.078*sz*cos(roll),991,rise)+65*arc,
    L(home[1]+.078*sz*sin(roll),198,rise)-52*arc,sz,roll+.18*arc]
  const [cx,cy,z,a]=cast(pen,[619,859,173,-.05],drop)
  const center=[cx-354*sin(drop*PI),cy-61*sin(drop*PI)]
  const discharge=1-E(19,44,f)
  const pull=1-E(16,22,f)
  const bridge=L(.38*z,299-148*pull,discharge)
  const wire=1-carry
  const tone=hue(V,H,S(12,20,f))
  const q=1-S(86,99,f)
  const run=E(7,23,f)
  // The wings of the word fan out over the turning lens.
  for(const i of [0,1,3]){
    const ready=S(6+2*i,15+2*i,f)
    const pos=[[ -411,9,121],[-267,9,121], [0,0,0],[259,4,178]][i]
    const dest=[[-548,237,124,-.78],[-323,68,130,-.38],[0,0,0,0],[245,105,165,.65]][i]
    const [dx,dy,s,r]=cast([...pos,0],dest,arc)
    const x=pen[0]+dx*cos(roll)-dy*sin(roll)
    const y=pen[1]+dx*sin(roll)+dy*cos(roll)
    at(g,L(x,center[0],1-q),L(y,center[1],1-q),r+roll,ready*q,()=>{
      g.scale(ready*(.35+.65*q),1)
      T.zh(g,c.zh[i],0,0,s,{haze:.47,color:i===3?hue(W,H,S(48,58,f)):W})
    })
  }
  at(g,...center,a,alpha,()=>{
    // The bottom 28% is redrawn as a variable-length hook. The conductor
    // is already seated when the centre of the contact goes high at F19.
    const x=-.078*z
    T.haze(g,0,0,z*.95,z*.89,false,.48*wire)
    at(g,x,0,0,wire,()=>{
      g.scale(max(.003,wire),1)
      clip(g,-z,-z,.376*z,.281*z,()=>T.zh(g,c.zh[2],-x,0,z,{color:tone}))
      stroke(g,[[0,.26*z],[0,.34*z],[0,.404*z,.09*z,.404*z],
        [.31*z,.404*z],[.414*z,.404*z,.414*z,.16*z]],tone,z*.071)
    })
    const top=L(.265*z,-.42*z,carry)
    const base=L(bridge,.435*z,carry)
    const b=L(x,-.381*z,carry)
    stroke(g,[[b,top],[b,base]],tone,.089*z)
    if(f<32){
      const v=(top+base)/2
      stroke(g,[[b,v],[b,base]],H,38,.12*run)
      stroke(g,[[b,top],[b,base]],W,3.5,.88*run)
    }
  })
  const ey=L(128,167,arc)
  at(g,pen[0],pen[1],roll,q*alpha,()=>{
    T.en(g,phrase(c,0,3),-306-3*arc,ey+100*arc,60,{angle:-.49*arc,maxW:375,haze:.52})
    T.en(g,phrase(c,3),256-122*arc,ey+49*arc,59,
      {angle:.35*arc,maxW:354,italic:true,color:hue(W,H,S(49,59,f)),haze:.58})
  })
}
function guard(g,f,c,T){
  const charge=E(113,145,f)*(1-E(150,182,f)),rest=S(176,212,f)
  const land=E(114,138,f),reveal=E(109,123,f)
  const away=E(213,233,f)
  const x=619+55*land-22*rest,y=859-18*land-47*charge+30*rest
  const a=L(-.05,0,land)-.146*charge,z=173+15*rest
  at(g,x,y,a,1,()=>{
    const warm=hue(H,W,S(117,158,f))
    const flash=hue(V,H,S(175,187,f))
    T.haze(g,-176,8,742,208,false,.50*reveal*(1-away))
    for(let i=0;i<4;i++){
      const p=S(109+i*2,120+i*2,f)
      at(g,-511+i*106,-39+42*(1-p)+62*away,0,p*(1-away),()=>{
        g.scale(1,1-away*.95)
        T.zh(g,c.zh[i],0,0,94,{color:W})
      })
    }
    const stem=-.381*z
    at(g,0,0,0,1-away,()=>{
      stroke(g,[[stem,-.412*z],[stem,.433*z]],warm,.081*z,1-S(115,121,f))
      clip(g,stem-.12*z,-z,stem+1.02*z*reveal,z,()=>{
        T.zh(g,c.zh[4],0,0,z,{color:hue(warm,flash,S(138,173,f)),alpha:S(109,114,f)})
      })
      const bar=S(115,141,f)*(1-S(161,180,f))
      const b=-.246*z
      stroke(g,[[.315*z,b],[.315*z+178*bar,b],[.315*z+261*bar,b-84*bar],
        [.315*z+360*bar,b-84*bar]],H,5.2,bar)
      const fold=E(116,138,f)
      at(g,z*1.09,-93*(1-fold),0,fold,()=>{
        clip(g,-z,-z,z,.52*z*fold,()=>T.zh(g,c.zh[5],0,0,z,{color:flash,haze:.25}))
      })
    })
    T.en(g,phrase(c,0,4),-351,53,52,{maxW:427,alpha:reveal*(1-away)})
    T.en(g,phrase(c,4),108,132,58,{italic:true,color:flash,alpha:S(116,128,f)*(1-away),haze:.42})
  })
  if(f>209)pin(g,f,false)
}

// The three active elements of 01001001 sit 396 output pixels apart.
function pin(g,f,light){
  const q=S(209,232,f),level=S(236,258,f),release=E(254,270,f)
  const y=858-19*level+6*release
  const color=light?A:H
  for(let i=0;i<3;i++){
    const x=630+i*396
    const h=S(211+(2-i)*5,226+(2-i)*5,f)*(1-release)
    const to=L(806,y,h)
    stroke(g,[[x,787],[x,to]],color,5,h)
    at(g,x,to,0,h,()=>circle(g,0,0,5.8,color))
  }
  stroke(g,[[1422,y],[1422-q*792,y]],color,5.3,q*(1-S(232,241,f)))
}
function pieces(g,f,c,T){
  const t=time(phase(f)),R=1308*(.77*S(269,308,t)+.23*E(269,308,t))
  const cy=1.2*(590-140*S(266,296,t))
  const peel=E(282,302,f),turn=E(295,325,f)
  const release=E(254,270,f)
  const sidestep=E(255,276,f)*(1-E(282,298,f))
  const railY=858-19*S(236,258,f)+6*release
  const raise=E(248,268,f)
  function draw(light){
    const ink=light?D:W,accent=light?A:H
    pin(g,f,light)
    for(let i=0;i<5;i++){
      const land=S(232+i*1.8,244+i*1.8,f),out=E(298-i*1.6,316-i*.9,f)
      const x=[495,635,773,908,1200+208*sidestep][i]
      const y=920-9*raise-(1-land)*43-82*peel
      at(g,x+(i-2)*27*peel,y-126*out,(2-i)*.12*out,land*(1-out),()=>{
        g.scale(1,land*(1-.82*out))
        T.zh(g,c.zh[i],0,0,i===4?143:98,{light,color:i===4?accent:ink})
      })
    }
    const x=L(1422+189*sidestep,492,turn)+317*sin(turn*PI),y=L(railY+4+69*release-77*peel,129,turn)
    const s=L(151,110,turn),b=-.0255*s
    const ready=S(232,246,f),out=E(298,316,f)
    at(g,x,y,0,1,()=>{
      // The long crossbar grows off the 1 pins while the hook is printing.
      const span=726*(1-E(248,260,f))+.44*s+160*turn
      stroke(g,[[-span,b],[.418*s+126*turn,b]],accent,.034*s)
      at(g,0,b,0,ready*(1-out),()=>{
        g.scale(1,max(.001,ready*(1-out)))
        T.zh(g,c.zh[5],0,-b,s,{light,color:accent})
      })
    })
    const en=S(233,245,f)*(1-S(299,314,f))
    T.en(g,phrase(c,0,3),694,1000-12*raise-82*peel,57,{light,alpha:en,maxW:493})
    T.en(g,phrase(c,3),1287+192*sidestep,1014-9*raise-82*peel,60,{light,alpha:en,italic:true,color:accent})
  }
  if(!R)return draw(false)
  if(R>1180)return draw(true)
  for(const light of [false,true]){
    g.save();g.beginPath()
    if(!light)g.rect(0,0,1920,1080)
    g.moveTo(960+R,cy);g.arc(960,cy,R,0,PI*2);g.clip('evenodd')
    draw(light);g.restore()
  }
}

function page(g,f,c,T){
  const press=E(316,344,f),level=E(345,380,f),turn=E(295,325,f)
  const row=press*(1-level),fade=E(411,427,f)
  const x=708-72*level,y=165+118*row
  const action=S(345,370,f)
  const q=S(316,327,f)
  const last=E(426,450,f), tuck=E(397,424,f)
  const [x0,y0]=[L(1422,492,turn)+317*sin(turn*PI),L(841,129,turn)-3]
  at(g,x,y,-.155*row,q*(1-fade),()=>{
    T.haze(g,0,14,912,209,true,.38+.59*row)
    for(let i=0;i<5;i++){
      const u=S(315+1.7*i,326+1.7*i,f)
      T.zh(g,c.zh[i],-514+99*i-49*tuck,(-7+(i-2)**2*4*row)-26*(1-u),88,
        {light:true,alpha:u,color:i>=3?hue(D,B,action):D})
    }
    T.en(g,phrase(c,0,3),-314-49*tuck,86,54,{maxW:470,light:true,haze:.26})
    T.en(g,phrase(c,3),286-120*tuck,111,58,{maxW:569,light:true,color:A,italic:true,haze:.28})
  })
  for(let i=0;i<4;i++){
    const u=E(316+i*2,337+i*2,f)
    const dest=89+i*151
    const center=L(749+153*i,x+dest,u),v=L(y0,y-12+row*(24*(dest/500)**2-.155*dest),u)
    const dx=L(center-(105+19*i)*tuck,312+432*i,last)
    const dy=L(v,178,last)-57*tuck*(1-E(438,450,f))
    at(g,dx,dy,-.16*row,u,()=>{
      g.scale(1-.12*tuck,max(.006,u*(1-.94*last))*(1-.12*tuck))
      T.zh(g,c.zh[i+5],0,0,143,{color:i<2?hue(B,A,action):D,light:true,haze:.45})
    })
  }
  const line=1-E(317,324,f)
  stroke(g,[[x0-208*line,y0],[x0+172*line,y0]],A,4.2,line)
}

// The header of each column is folded through the page at the instant
// its token is unpacked. Its lower half reappears at the column's foot.
function parameters(g,f,c,T){
  const night=phase(f)>=532
  const light=!night
  const collect=E(523,565,f),dismiss=E(559,582,f)
  const ink=light?D:W,accent=light?A:H,secondary=light?B:V
  const groups=[phrase(c,0,2),phrase(c,2,3),phrase(c,3,4),phrase(c,4)]
  // A single feathered shade follows the columns through the switch to
  // dark ink. Individual glows would make each column look boxed in.
  if(night && f<552){
    const tint=g.createLinearGradient(0,636,0,1052)
    tint.addColorStop(0,'#120D2400');tint.addColorStop(.72,'#120D24B7');tint.addColorStop(1,'#120D24DB')
    g.save();g.globalAlpha*=1-S(524,552,f);g.fillStyle=tint;g.fillRect(0,636,1920,444);g.restore()
  }
  for(let i=0;i<4;i++){
    const load=E(449+1.75*i,461+1.75*i,f)
    const exposure=i===3?S(454,464,f):1
    const split=S(467+i*1.4,483+i*1.4,f)
    const mark=i<2?0:S(486+(i-2)*41,503+(i-2)*41,f)
    const tint=i<2?ink:hue(secondary,accent,mark)
    const cut=i===3?sin(PI*S(482,497,f)):0
    const x=L(312+i*432,[909,1133,1353,1636][i],collect)+109*cut
    const s=L(L(142,106,split),i<2?82:115,collect)
    const y=L(L(932,860,collect),907,S(554,582,f))+23*cut
    const half=s*.544+10*(1-collect)
    const top=178
    const phaseY=split<.5?top: y
    // The four vertical packets follow the original column brackets,
    // passing between numeric values instead of covering them up.
    const run=E(467+i,488+i,f)
    const wire=sin(PI*run)
    const tip=L(top,y,run)
    if(wire>.005){
      for(const dir of [-1,1]){
        const edge=x+dir*153
        stroke(g,[[edge,tip-86*wire],[edge,tip+96*wire]],tint,2.6,wire)
        circle(g,edge,tip,4.7*wire,tint)
      }
    }
    const turn=.06+.94*Math.abs(2*split-1)
    const fold=load*turn
    const show=(1-dismiss)
    const exit=E(564,589,f)
    at(g,x,phaseY,0,exposure,()=>{
      if(night)T.haze(g,0,28,325,208,false,.77*show*S(524,550,f))
      for(let j=0;j<2;j++){
        const n=2*i+j
        const ending=n===7
        const base=(j*2-1)*half*(.7+.3*load)
        const px=ending?L(base,1050-x,exit):base
        const py=ending?L(0,965-phaseY,exit):-64*dismiss
        const size=ending?L(s,152,exit):s
        const align=ending?1:show
        const flat=ending?1-S(575,587,f):show
        at(g,px,py,0,align,()=>{
          g.scale(1,(.057+fold*.943)*max(.01,flat))
          // A liquid interface moves through the glyph outline. The
          // changing number under a letter colours the type it fills.
          const charge=S(450+3*i+j*2,473+2*i+j*2,f)
          if(charge<1)T.zh(g,c.zh[n],0,0,size,{light,color:secondary,outline:true,lineWidth:2.9})
          const level=size*(.53-charge*1.06)
          clip(g,-size,level,size,size,()=>{
            T.zh(g,c.zh[n],0,0,size,{light,color:tint,haze:night?.21:0})
          })
        })
      }
      const sy=L(116,81,split)-6*cut
      T.en(g,groups[i],0,sy-8*collect,59,{light,alpha:load*turn*show,
        italic:i>=2,color:tint,haze:night?.29:0,maxW:L(369,[205,205,203,310][i],collect)-76*cut})
    })
  }
  if(f>569)flip(g,f,T)
}
// Ink from the 4th column drains into a single horizontal. Both glyphs
// have a cross stroke at -0.215 em on the left; preserve its screen path.
function flip(g,f,T){
  const u=E(564,589,f),fan=E(575,600,f)
  const x=L(1698.56,1050,u),s=L(115,152,u)
  const y=L(L(860,907,S(554,582,f)),965,u)
  const w=sin(PI*fan)
  const h=S(571,584,f)*(1-S(592,600,f))
  const dy=-.215*s*(1-S(575,587,f))-.215*s*S(587,598,f)
  stroke(g,[[x-.45*s-w*180,y+dy],[x+.08*s+w*353,y+dy]],H,5.4,h)
}
function init(g,f,c,T){
  const print=S(587,600,f),rise=.25*E(630,645,f)+.75*E(644,662,f),leave=E(645,670,f)
  const x=1050+211*rise,y=965-539*rise
  const a=-.12*rise,scale=152+21*rise
  if(f<600)flip(g,f,T)
  at(g,x,y,a,1,()=>{
    for(let i=0;i<3;i++){
      const p=E(587+i*2,599+i*3,f)
      const end=E(647+i*3,661+i*4,f)
      const pos=i*1.113*scale
      at(g,pos,0,0,1-end,()=>{
        g.scale(1,max(.001,p*(1-end)))
        T.zh(g,c.zh[i],0,0,scale,{haze:.52,color:i===0?H:W})
      })
    }
    T.en(g,c.en,616-419*E(640,651,f),min(1018-y,-2+142*E(631,642,f)),59,{alpha:print*(1-leave),
      maxW:343,color:V,italic:true,haze:.72})
  })
  if(f>644)scaffold(g,f)
}
// Hold the vertical of 化 while the other strokes fold back, then grow
// the two uprights and the long horizontal of 世 from the same junction.
function lattice(f){
  const lift=E(646,683,f),near=E(699,747,f)
  const x=1517-725*near,y=167+14*near
  return [L(1642,x,lift),L(390,y,lift),L(173,152,near)]
}
function scaffold(g,f){
  const [x,y,z]=lattice(f)
  const a=S(654,664,f)*(1-S(679,698,f))
  const cross=S(651,680,f),h=y-.105*z
  const seed=x+z*(.1-.148*cross)
  stroke(g,[[seed,y-.445*z],[seed,y+.28*z]],H,.088*z,a)
  stroke(g,[[seed-.417*z*cross,h],[seed+.511*z*cross,h]],H,.035*z,a)
}
function world(g,f,c,T){
  const [x,y,s]=lattice(f)
  const depart=E(740,762,f)
  const blue=hue(V,H,S(710,725,f))
  const act=E(670,687,f)
  const base=-.105*s
  scaffold(g,f)
  at(g,x,y,0,1,()=>{
    const width=E(670,689,f)
    const top=hue(H,V,S(679,706,f))
    const stick=-.43*s-width*638
    stroke(g,[[-.35*s,base],[stick,base]],top,4.4,act)
    for(let i=0;i<5;i++){
      const v=S(670+i*1.5,681+i*1.5,f),fold=E(742,757,f)
      at(g,-653+i*78,base-61,0,v*(1-fold),()=>{
        g.scale(1,max(.01,v*(1-fold)))
        T.zh(g,c.zh[i],0,0,75,{haze:.42})
      })
    }
    for(let i=0;i<3;i++){
      const v=S(669+i*2,683+i*2,f),fold=E(744,760,f)
      at(g,(i-1)*1.07*s,base,0,1-fold,()=>{
        g.scale(1,max(.001,v*(1-fold)))
        T.zh(g,c.zh[i+5],0,-base,s,{color:blue,haze:.49})
      })
    }
    T.en(g,phrase(c,0,3),-488,39,57,{alpha:act*(1-depart),maxW:369,haze:.49})
    T.en(g,phrase(c,3),0,117,60,{italic:true,color:blue,alpha:act*(1-depart),maxW:412,haze:.6})
  })
}
function simulation(g,f,c,T){
  const advance=E(760,795,f),run=E(775,845,f)
  const retract=E(848,886,f)
  const x=713-42*advance+3*run,y=159+8*advance-30*run
  const s=164+12*run
  const chroma=hue(V,H,S(816,835,f))
  at(g,x,y,0,1,()=>{
    // The open end of the crossbar swings up into the 10 o'clock
    // position of 模, then passes through the two upper strokes.
    const lead=E(760,785,f),b=L(6,-.321*s,lead)
    const l=L(-624,-.117*s,lead),r=L(26,.402*s,lead)
    stroke(g,[[l,b],[r,b]],V,4.4,1-S(779,789,f))
    for(let i=0;i<5;i++){
      const reveal=E(760+i*2,772+i*2,f)
      at(g,-552+i*94,-38,0,(1-retract)*reveal,()=>{
        g.scale(1,reveal*(1-.77*retract))
        T.zh(g,c.zh[i],0,0,86,{haze:.48})
      })
    }
    const q=S(761,774,f)
    T.en(g,phrase(c,0,4),-361,55,54,{maxW:445,haze:.57,alpha:q*(1-retract)})
    T.en(g,phrase(c,4),41,136,61,
      {maxW:347,italic:true,alpha:q*(1-E(850,873,f)),color:chroma,haze:.72})
    // During back propagation, planes on either side of the stem
    // converge on the orange reading. Pull the shared stem into the
    // tip of the underline beneath the model's target as the lens zooms.
    for(let i=0;i<2;i++){
      const solid=E(765-i*4,789-i*4,f)
      const phase=E(809-i*7,841-i*7,f)
      const echo=sin(phase*PI)
      const u=E(860+i*5,890+i*3,f)
      const mid=(i?.244:.268)*s
      at(g,i*s*1.122,0,0,(1-u)*S(760,770,f),()=>{
        const ch=c.zh[i+5]
        T.haze(g,0,0,s,s*.99,false,.48*solid)
        for(let k=0;k<2;k++){
          const sign=2*k-1
          at(g,sign*24*(1-solid)-mid*u,-sign*45*(1-solid),0,1,()=>{
            g.translate(-mid,0);g.scale(max(.005,1-u),1);g.translate(mid,0)
            clip(g,k?-mid:-s,-s,k?s:-mid,s,()=>{
              T.zh(g,ch,0,0,s,{outline:true,color:V,alpha:1-solid})
              T.zh(g,ch,0,0,s,{color:chroma,alpha:solid})
              if(echo>.01){
                T.zh(g,ch,15*echo,6*echo,s,{outline:true,color:H,alpha:.46*echo})
                clip(g,(.5-phase)*s,-s,s,s,()=>T.zh(g,ch,0,0,s,{color:W,alpha:.77*echo}))
              }
            })
          })
        }
      })
    }
  })
  if(f>=871&&f<891){
    // Screen positions of the left end of the underline, sampled after
    // the camera move in the Inlay print. Keep clear of the target label.
    const keys=[[1129,366],[1077,374],[1003,379],[910,394],[804,410],[690,436]]
    const t=max(0,(f-875)/3),k=min(4,Math.floor(t))
    const [tx,ty]=cast(keys[k],keys[k+1],t-k)
    const slide=E(872,882,f),follow=E(885,891,f)
    const seed=x+(1.122-.244-.244*E(865,893,f))*s
    const sx=L(seed,524-79*E(880,886,f),slide)
    const heel=L(y+.33*s,ty-7,slide)
    const px=L(sx,tx,follow),py=L(y-.37*s,heel,E(879,885,f))
    const length=E(875,882,f)
    const end=L(sx,tx+26,length)
    const ink=hue(H,'#B39AFF',length)
    const a=S(871,879,f)*(1-S(884,891,f))
    stroke(g,[[px,py],[px,heel],[end,L(heel,ty,length)]],
      ink,L(.077*s,8,length),a)
  }
}
const scenes={o1:power,o2:guard,o3:pieces,o4:page,o5:parameters,o6:init,o7:world,o8:simulation}
module.exports=function opening(g,f,c,T){
  g.save()
  scenes[c.id](g,f,c,T)
  g.restore()
}
