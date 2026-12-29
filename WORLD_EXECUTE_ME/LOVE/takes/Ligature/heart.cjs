'use strict'

// Middle reel, F2672–3547. Read the original contacts, rotor and pendant
// clocks in output frames. All paths below live on the transparent print.
const {Path2D}=require('@napi-rs/canvas')
const {S,cue,mix,clamp}=require('../../src/space5.cjs')
const {PI,sin,cos,abs,max,min}=Math
const first=2677
const white='#FFF9EF',lav='#CCBBFF',apricot='#FFA574'
const ink='#23193F',red='#BA3928',violet='#6743BA'
const src=require('./cache/glyphs.json'),paths=new Map()
function piece(ch,...ids){
  const key=ch+ids.join('-')
  if(!paths.has(key)){
    const d=src[ch].d.split('M').slice(1)
    paths.set(key,new Path2D(ids.map(i=>'M'+d[i]).join('')))
  }
  return paths.get(key)
}
function path(g,p,x,y,w,h,tint,alpha=1,weight=6,angle=0){
  if(alpha<.001||w*h===0)return
  g.save()
  g.translate(x,y)
  g.rotate(angle)
  g.scale(w/1000,h/1000)
  g.globalAlpha*=clamp(alpha)
  g.fillStyle=g.strokeStyle=tint
  g.lineJoin='round';g.lineWidth=weight
  g.fill(p)
  if(weight>0)g.stroke(p)
  g.restore()
}
function line(g,xy,tint,w,a){
  if(a<=.001)return
  g.save()
  g.globalAlpha*=clamp(a)
  g.strokeStyle=tint;g.lineWidth=w
  g.beginPath()
  for(const [x,y] of xy)g.lineTo(x,y)
  g.stroke()
  g.restore()
}
function ease(a,b,f){
  const u=clamp((f-a)/(b-a))
  return u**3*(10+u*(6*u-15))
}

// At the contact, the knife radical physically pivots about its outer
// shoulder. The final character leaves this row and enters the AC trace.
function switchOn(g,f,c,H){
  const t=f-first,on=ease(-2,17,t)
  const follow=cue(28,56,t,.28,.36),enter=S(2672,2683,f)
  const leave=S(2737,2756,f)
  const x=145+69*follow,y=290-39*follow
  const arm=.52*(1-on)
  const pivot=[x+86,y-71]
  const alpha=enter*(1-leave)
  const glow=S(2684,2694,f)*(1-S(2701,2720,f))
  const rad=piece(c.zh[0],1)
  path(g,piece(c.zh[0],0),x,y,200,200,white,alpha)
  g.save()
  g.translate(...pivot);g.rotate(arm);g.translate(-pivot[0],-pivot[1])
  path(g,rad,x,y,200,200,apricot,alpha)
  g.restore()
  const blade=[[x+87,y+43],[x+87,465],[397,566],[397,646]]
  line(g,blade,apricot,2.3,.6*glow)
  const lag=i=>S(2672+2*i,2684+2*i,f)*(1-S(2734+2*i,2750+2*i,f))
  H.zh(g,c.zh[1],x+204,y,198,{alpha:lag(1)})
  H.zh(g,c.zh.slice(2,4),x+357,y,79,{vertical:true,color:lav,alpha:lag(2)})
  const amp=S(2703,c.at,f)
  const txt=c.en.split(' ')
  H.en(g,txt.slice(0,2).join(' '),x-88,461-39*follow,71,{align:'left',alpha:lag(1),track:.5})
  H.en(g,txt[2],x+427,461-39*follow,76,{align:'left',italic:true,color:apricot,alpha:lag(3)})
  const sx=x+509
  H.zh(g,c.zh[4],sx,y-8*amp,169+7*amp,{alpha:lag(3),haze:.42,color:lav})
  const transfer=S(2731,2756,f)
  const [tx,ty,ta]=acPos(2756,2)
  const fx=mix(sx+183,tx,transfer)-76*sin(PI*transfer)
  const fy=mix(y,ty,transfer)
  H.zh(g,c.zh[5],fx,fy,mix(173,137,transfer),{alpha:S(2680,2695,f),angle:ta*transfer+.17*sin(PI*transfer),haze:.65,color:apricot})
}

// Both languages occupy the conductor. A sinusoid passes through the
// centres of the ideographs. Tightening the helix drives every slope to 0.
function acPos(f,i){
  const t=f-first, turn=cue(133,166,t,.37,.29)
  const phase=1.8*S(56,110,t)+1.38*S(109,159,t)
  const x=[126,266,423,755,895,1052,1342,1452,1578][i]
  const k=(x-280)*PI/568+phase-2.25
  const amp=87*(1-turn)
  return [x,775+amp*sin(k),.36*(1-turn)*cos(k)]
}
function ac(g,f,c,H){
  const t=f-first,turn=cue(133,166,t,.37,.29)
  const off=1-S(2867,2881,f), [a,b]=c.at
  const appear=[2756,2757,2756,2786,2793,2798,2822,2826,2830]
  const phase=1.8*S(56,110,t)+1.38*S(109,159,t)
  const c1=cos(phase),d=1-turn
  const xend=172+1643*S(2756,2844,f)
  const motion=[[],[]]
  for(let i=0;i<=170;i++){
    const x=75+(xend-75)*i/170
    const k=(x-280)*PI/568+phase-2.25
    for(let n=0;n<2;n++){
      motion[n].push([x,775+d*87*sin(k)+(n?1:-1)*(d*12+1.5)])
    }
  }
  for(const wave of motion)line(g,wave,turn>.72?apricot:lav,1.9,off*.63*S(2756,2765,f))
  for(const [i,ch] of [...c.zh].entries()){
    const ready=i===2?1:S(appear[i],appear[i]+10,f)
    if(ready<=0)continue
    const [x,y,r]=acPos(f,i)
    const prim=i===1||i===2,sec=i===4||i===5
    const pulse=S((prim?a:b)-8,prim?a:b,f)*(1-S((prim?a:b)+2,(prim?a:b)+16,f))
    const sz=prim||sec?137+11*pulse:i>=7?101:i===6?56:81
    const color=i===2?apricot:prim?lav:sec?apricot:white
    H.zh(g,ch,x,y+23*(1-ready),sz,{angle:r,alpha:ready*off,haze:.84,color})
  }
  const words=c.en.split(' ')
  for(const [i,x,at] of [[0,346,2756],[1,976,2792],[2,1521,2824]]){
    const s=words.slice(2*i,2*i+2).join(' ')
    const y=976+d*22*c1
    const k=S(at,at+11,f)
    H.en(g,s,x,y,i===2?61:69,{alpha:k*off,color:i===1?apricot:white,italic:i<2,haze:.74,track:1.1})
  }
}

// Original 24-tooth gimbal, including the slight overshoot at each stop.
function stop(a,b,f){
  const q=clamp((f-a)/(b-a))
  return q*q*(3-2*q)+.055*sin(PI*q)**2*sin((q-.36)*2*PI)
}
function rotor(f){
  const t=f-first
  return PI*(stop(309,353,t)-stop(365,406,t))
}
function blind(g,f,c,H){
  const open=S(2893,2906,f),blink=S(2904,2933,f)*(1-S(2943,2965,f))
  const release=S(2958,2976,f)
  const left=1-S(2961,2976,f)
  const intro=1-ease(234,305,f-first)
  const [firstWord,...tail]=c.en.split(' ')
  const x=238+48*(1-intro), y=220+54*blink
  const theta=-.18*(1-open)
  const ox=1920-x
  const k=S(2895,2909,f)*left
  const lid=piece(c.zh[5],4,5,6,7)
  const face=piece(c.zh[5],0,1,2,3)
  const scale=186
  // The two horizontal dividers in 目 close along the lens axis. A pair
  // of shallower eyelid arcs follow the same aperture above the cameo.
  const reach=348*S(2899,2922,f)*(1-S(2945,2968,f))
  for(const side of [-1,1]){
    const slit=[]
    for(let i=0;i<=64;i++){
      const u=i/32-1
      slit.push([960+u*reach,540+side*(1-u*u)*(224-194*blink)])
    }
    line(g,slit,violet,2.1,blink*.74)
  }
  H.zh(g,c.zh.slice(0,2),x,y,168,{light:true,color:ink,angle:theta,alpha:open*left})
  H.zh(g,c.zh.slice(2,4),x+28,y+148,83,{light:true,color:violet,alpha:k})
  H.zh(g,c.zh[4],ox-97,y,175,{light:true,alpha:k})
  path(g,lid,ox+91,y,scale,scale*(1-.44*blink),red,k)
  path(g,face,ox+91,y,scale,scale,red,k)
  H.en(g,firstWord,x,737-72*release,92,{italic:true,light:true,color:red,alpha:k})
  H.en(g,tail.join(' '),ox,737-72*release,72,{light:true,color:ink,alpha:k})
}

function dizzy(g,f,c,H){
  const turn=rotor(f)
  const u=abs(sin(turn)),v=cos(turn)
  const enter=S(2976,2988,f)
  const out=S(3098,3114,f)
  const parts=c.zh.split('，')
  const en=c.en.split(', ')
  const rx=742,ry=408
  const centre=(side,a)=>[960+side*rx*cos(a),540+side*ry*sin(a)]
  for(const side of [-1,1]){
    const n=side<0?0:1
    const hot=n?violet:red
    const k=n?S(3024,3041,f):enter
    if(!k)continue
    const power=S(c.at[n]-5,c.at[n]+5,f)*(1-S(c.at[n]+6,c.at[n]+22,f))
    const alpha=k*(1-out)
    const slot=turn+(side>0?0:PI)
    const edge=[]
    for(let j=-42;j<=42;j++)edge.push(centre(1,slot+j*.018))
    line(g,edge,hot,2.1,.66*alpha)
    // Opposed banks ride the rotor. While crossing the top/bottom
    // meridian, the glyph order lays over from a column into a row.
    for(let j=0;j<4;j++){
      const mass=(j-1.5)
      const edge=abs(mass)-.5
      const norm=Math.hypot(u*u,v*v)
      const along=u*u/norm,down=v*v/norm
      // With the original call printed just above the left axle, curve
      // the lower bank out around its right edge before changing rows.
      const left=S(.05,.79,-side*v)
      const bend=side>0?305-52*j:0
      const skirt=side>0?123*S(.05,.54,v)*sin(PI*along):0
      let x=960+side*(rx+17*power)*v-side*69*edge*v**5+mass*168*along
              +left*sin(PI*along)*bend+skirt
      const span=[-285,-152,106,248][j]
      const travel=side<0?S(.17,.88,u):S(.46,.92,u)
      let y=540+side*(ry-194*down)*sin(turn)*travel+span*down
      if(side<0&&j===2&&x<472){
        x+=(476-x)*(1-S(32,130,abs(y-484)))
      }
      const radius=Math.hypot(x-960,y-540)
      if(radius<348){
        x=960+(x-960)*348/radius
        y=540+(y-540)*348/radius
      }
      const outer=S(381,661,abs(x-960))
      y=mix(y,clamp((y-237)/590)*590+237,outer)
      const tick=[x+side*85*v,y+side*84*sin(turn)]
      const q=S((n?3024:2976)+j*1.8,(n?3038:2988)+j*1.8,f)
      const size=(edge?133:112)*(1-.23*u)
      const tint=(j%2===1?hot:ink)
      line(g,[tick,[x+side*111*v,y+side*110*sin(turn)]],tint,3.4,alpha*.91)
      H.zh(g,parts[n][j],x,y,size,{light:true,color:tint,alpha:q*(1-out),haze:.74,angle:.13*side*sin(2*turn)})
    }
    const x=side<0?231:1689
    const y=side<0?963:108
    H.en(g,en[n]+',',x,y,71,{light:true,italic:true,haze:.77,color:hot,alpha,maxW:349})
  }
  const finish=S(3076,3084,f)*(1-out)
  H.zh(g,parts[2],1612,962,87,{light:true,alpha:finish,color:red})
  H.en(g,en[2],1723,963,65,{light:true,italic:true,alpha:finish})
}

module.exports = function heart(g,f,c,H){
  switch(c.id){
    case 'h1':return switchOn(g,f,c,H)
    case 'h2':return ac(g,f,c,H)
    case 'h3':return blind(g,f,c,H)
    case 'h4':return dizzy(g,f,c,H)
    case 'h5':return travel(g,f,c,H)
    case 'h6':return dates(g,f,c,H)
    case 'h7':return unite(g,f,c,H)
    case 'h8':return deep(g,f,c,H)
  }
}


// Two of the rotor's sectors carry through to the opening in the year
// wheel. Once the wheel tilts edge-on, the type lies along its upper lip.
function travel(g,f,c,H){
  const open=S(3114,3126,f),recede=cue(3115,3155,f,.4,.48)
  const tilt=cue(3144,3177,f,.3,.52)
  const dive=S(3182,3199,f)
  const en=c.en.split(' ')
  const alpha=open*(1-dive)
  for(const side of [-1,1]){
    const left=side<0
    const avoid=left?S(3137,3150,f)*(1-S(3161,3173,f)):0
    const x=960+side*(706-66*recede)-107*avoid
    const y=345-94*recede-121*tilt
    const q=left?c.zh.slice(0,4):c.zh.slice(4)
    const size=left?112-20*tilt-20*avoid:180-33*tilt
    const count=q.length
    const color=left?ink:red
    for(const [i,ch] of [...q].entries()){
      const a=side>0?recede:recede*.76+.24
      const u=(i-(count-1)/2)
      const xx=x+(size+14-9*avoid)*u*sin(PI*a*.5)
      const yy=y+(size+26)*u*cos(PI*a*.5)+u*u*9
      H.zh(g,ch,xx,yy,size,{light:true,alpha,color,haze:.45})
    }
    const yy=y+(left?335:279)*(1-recede)+recede*(134-14*tilt)
    H.en(g,left?en.slice(0,2).join(' '):en[2],x,yy,69,{light:true,alpha,color:left?ink:violet,italic:!left,haze:.58})
  }
}

function dates(g,f,c,H){
  const swap=cue(3234,3266,f,.43,.46), rise=S(3199,3211,f),off=1-S(3301,3315,f)
  const zh=c.zh.split('，'),en=c.en.split(', ')
  const x=1519-544*swap+57*sin(PI*swap)
  const lift=sin(PI*swap)
  const y=103-18*lift-14*swap
  for(let i=0;i<5;i++){
    const u=i-2
    const xx=x+u*120
    const yy=y+u*u*(8-4*swap)+6*u*(1-swap)
    const hook=cue(3236+2*i,3262+2*i,f,.32,.5)
    const z=cos(PI*hook)
    const n=hook>.5?1:0
    const col=i<=1?ink:n?violet:red
    const k=S(3199+1.5*i,3209+1.5*i,f)*off
    const r=i<=1?81:118
    g.save()
    g.translate(xx,yy);g.rotate(u*(.118-.05*swap)+.049*(1-swap))
    g.scale(1,max(.01,abs(z)))
    H.zh(g,zh[n][i],0,0,r,{light:true,alpha:k,color:col,haze:.44})
    g.restore()
    const spot=sin(PI*hook)
    line(g,[[xx-48,yy],[xx+48,yy]],col,2.6,k*spot)
  }
  for(let n=0;n<2;n++){
    const vis=n?S(3257,3267,f):1-S(3239,3251,f)
    const str=n?en.slice(1).join(', '):en[0]+','
    H.en(g,str,x,y+114,68,{light:true,color:n?violet:red,haze:.66,alpha:rise*off*vis,italic:true})
  }
}

// The point of the original heart lands at (960,828). The last horizontal
// stroke is cast from the actual outline of 一, in two opposing colours.
function strokeOne(g,H,ch,f){
  const join=cue(3390,3409,f,.37,.46)
  const unfold=S(3416,3438,f)
  const form=cue(674,733,f-first,.48,.43)
  const x=724-119*form-18
  const compact=1-join
  const y=747+42*form+68*join-146*unfold
  const a=S(3354,3368,f)*(1-S(3424,3439,f))
  // Read the last character in its column before its left tip unfolds
  // toward the opposing red stroke. Their two leading ends meet below
  // the drawing at the exact frame at which the points meet.
  const tip=x-99
  for(const side of [-1,1]){
    const opacity=side<0?S(3387,3397,f):1
    const stop=tip*compact+278*unfold
    const w=x+99-stop+48*unfold
    g.save()
    g.translate(960+side*stop,y)
    g.rotate(-side*1.08*unfold)
    if(side>0){
      path(g,H.glyph(ch),w/2,0,w/.919,276-59*join,violet,a,8)
    }else{
      line(g,[[-w,10],[-4,10],[2,10]],red,9.6,opacity*a)
    }
    g.restore()
  }
}
function unite(g,f,c,H){
  const enter=S(3335,3347,f),leave=S(3407,3421,f)
  const form=cue(674,733,f-first,.48,.43)
  const words=c.en.split(' ')
  for(const side of [-1,1]){
    const left=side===-1
    const color=left?red:violet
    const str=left?c.zh.slice(0,4):c.zh.slice(4,7)
    const x=960+side*(724-119*form)
    for(const [i,ch] of [...str].entries()){
      const angle=(i-(left?1.5:1))*.26
      const size=left?129:i===0?204:128
      const heading=left?193+167*i:211+169*i+max(0,min(1,i))*40
      const y=heading+42*form
      const xx=x-145*side*(1-cos(angle))*3.7
      const alpha=S((left?3335:3343)+i*2,(left?3347:3355)+i*2,f)*(1-leave)
      H.zh(g,ch,xx,y,size,{light:true,color:(left?i<2:i===0)?color:ink,alpha,haze:.62})
    }
    H.en(g,left?words.slice(0,2).join(' '):words[2],x,938,76,{light:true,color,alpha:enter*(1-leave),italic:!left})
  }
  strokeOne(g,H,c.zh.at(-1),f)
}

// Let each reading clear its own hair edge before the next phrase.
function deep(g,f,c,H){
  const zh=c.zh.split('，'),en=c.en.split(', ')
  const near=ease(3435,3473,f),far=ease(3490,3540,f)
  if(f<3440)strokeOne(g,H,'一',f)
  function draw(light){
    for(let n=0;n<2;n++){
      const side=n===0?-1:1
      const visible=S(c.at[n]-13,c.at[n]+2,f)*(1-S(n?3514:3496,n?3528:3508,f))
      if(!visible)continue
      const x=960+side*(681-86*near+(n?15:100)*far)
      const fall=S(c.at[n]-13,c.at[n]+7,f)
      const y=251+75*n-(n?55:132)*far-19*near
      const color=light?n?violet:red:n?lav:apricot
      const opts={light,alpha:visible,haze:.87}
      const s=zh[n]
      H.zh(g,s.slice(0,2),x,y,116,{...opts})
      const sz=227-40*far
      const sink=3+151*(1-fall)
      const yy=y+213+sink-20*far
      if(fall<1){
        H.haze(g,x,yy,sz*1.2,sz,light,visible*.44)
        const dy=(1-fall)*167
        path(g,piece(s[2],0,4,5),x,yy-dy,sz,sz,color,visible)
        path(g,piece(s[2],1,2,3,6),x,yy,sz,sz,color,visible)
      }else H.zh(g,s[2],x,yy,sz,{...opts,color})
      const stable=S(c.at[n]-4,c.at[n]+4,f)*(n?1:1-S(3507,3516,f))
      H.en(g,en[n]+(n===0?',':''),x,y+401-37*far,68,{...opts,alpha:visible*stable,italic:true,maxW:409})
    }
  }
  draw(true)
}

