'use strict'

// Inlay's current, rotor, calendar and pendant all run on the same clock.
const {Path2D}=require('@napi-rs/canvas')
const {S,cue,mix,clamp}=require('../../src/space5.cjs')
const {PI,sin,cos,abs,max,min,atan}=Math
const white='#FFF9EF',lav='#D1C3FF',apricot='#FFAC80'
const ink='#251A45',red='#BD3D2B',violet='#6743B7'
const bright={light:true},script={italic:true}
const width=(H,str,size,o={})=>H.en(null,str,0,0,size,{...o,alpha:0})
const flash=(f,at)=>S(at-8,at,f)*(1-S(at+2,at+16,f))
function run(H,str,x,size,o,draw){
  let cursor=x-width(H,str,size,o)/2
  for(const [i,ch] of [...str].entries()){
    const w=H.info(ch,o).w*size*.001
    if(ch!==' ')draw(ch,cursor+w/2,i)
    cursor+=w+(o.track||0)
  }
}
function line(g,xy,tint,w,a){
  if(a<=.001)return
  g.save()
  g.globalAlpha*=clamp(a)
  g.strokeStyle=tint
  g.lineCap=g.lineJoin='round'
  g.lineWidth=w
  g.beginPath()
  for(const [x,y] of xy)g.lineTo(x,y)
  g.stroke()
  g.restore()
}

// The same two real contours make a switch contact and the heart's pin.
let contact
function pin(g,H,ch,x,y,size,o,dx,dy,accent,sy=1){
  if(o.alpha<=.001)return
  if(!contact)contact=H.info(ch).d.split('M').slice(1).map(d=>new Path2D('M'+d))
  g.save()
  g.translate(x,y+.30*size)
  g.globalAlpha*=o.alpha
  g.scale(size*.001,size*.001)
  g.translate(-H.info(ch).w*.5,0)
  g.fillStyle=o.color
  g.fill(contact[0])
  g.translate(dx*1000/size,dy*1000/size-599)
  g.scale(1,sy)
  g.translate(0,599)
  g.fillStyle=accent
  g.fill(contact[1])
  g.restore()
}

// The released c becomes the open end of AC with no break at F2756.
function live(f,x){
  const t=f-2677
  const phase=1.8*S(56,110,t)+1.38*S(109,159,t)
  const a=56*(1-cue(133,166,t,.37,.29))
  const k=(x-280)*PI/568+phase-2.25
  return [872+a*sin(k),atan(a*PI/568*cos(k))]
}
const acX=473
function switchOn(g,f,c,H){
  const [sw,my,current]=c.en.split(' ')
  const pull=cue(2705,2733,f,.28,.36)
  const x=69+75*pull,y=193-31*pull
  const top=201+15*pull,sz=221+16*pull
  const contact=S(2674,2694,f)
  const into=cue(2730,2756,f,.3,.48)
  const off=1-S(2734,2753,f)
  const tw=width(H,sw,top)
  run(H,sw,x+tw/2,top,{},(ch,cx,i)=>{
    const alpha=S(2672+i,2680+i,f)*off
    const o={alpha,color:white}
    if(i===2){
      const angle=1.03*(1-contact)
      const dx=-98*sin(angle),dy=98*(cos(angle)-1)
      line(g,[[cx-.1,y-.168*top],[cx+dx,y-.30*top+dy]],apricot,6,alpha*(1-contact))
      pin(g,H,ch,cx,y,top,o,dx,dy,apricot)
    }else H.en(g,ch,cx,y,top,o)
  })
  H.en(g,my,x+tw+33,y+17,136,{align:'left',color:lav,alpha:S(2678,2691,f)*off})
  const cy=y+217
  const w=width(H,current,sz,script)
  const pulse=flash(f,c.at)
  const tx=x+w+2,ty=cy-.155*sz
  const span=118*S(2697,2714,f)*(1-S(2730,2745,f))
  line(g,[[tx-9,ty],[tx+span,ty],[tx+span+24,ty+24]],apricot,5,span/98)
  run(H,current,x+w/2,sz,script,(ch,cx,i)=>{
    const ready=S(2688+i*2,2699+i*2,f)
    if(i===0){
      const [endY,endA]=live(2756,acX)
      const px=mix(cx,acX,into)-87*sin(PI*into),py=mix(cy,endY,into)
      const a=into*endA+.28*sin(into*PI)
      const cap=S(2747,2756,f)
      H.haze(g,px,py,152,135,false,.7*into)
      H.en(g,ch,px,py,mix(sz,229,into),{...script,color:apricot,angle:a,alpha:ready*(1-cap)})
      if(cap)H.en(g,ch.toUpperCase(),px,py,229,{...script,color:apricot,angle:a,alpha:cap})
    }else{
      const kick=flash(f-i*1.25,c.at-4)
      H.en(g,ch,cx,cy+23*(1-ready)-10*kick,sz+5*pulse,{...script,color:apricot,alpha:ready*off})
    }
  })
}
function ac(g,f,c,H){
  const [to,a,again,d,and,then]=c.en.split(' ')
  const turn=cue(2810,2843,f,.37,.29),off=1-S(2867,2882,f)
  H.haze(g,acX,live(f,acX)[0],395,155,false,.87*off)
  H.haze(g,145,live(f,145)[0],221,121,false,.92*S(2756,2766,f)*off)
  H.haze(g,1011,live(f,1011)[0]+38,399,151,false,.69*off*S(2791,2812,f))
  const wire=cue(2756,2845,f,.23,.28)
  const right=acX+(1820-acX)*wire,left=acX-(acX-74)*S(2756,2774,f)
  for(const side of [-1,1]){
    const path=[]
    for(let j=0;j<=160;j++){
      const x=mix(left,right,j/160)
      path.push([x,live(f,x)[0]+105+side*(3+9*(1-turn))])
    }
    line(g,path,side<0?apricot:lav,2+turn,.8*off*S(2756,2764,f))
  }
  function letters(str,x,sz,start,color,style,hit,carry=false){
    const advance=width(H,str,sz,style)
    run(H,str,x+advance/2,sz,style,(ch,cx,i)=>{
      const ready=carry&&i===1?1:S(start+i*2,start+11+i*2,f)
      const [y,angle]=live(f,cx)
      const pulse=hit?flash(f,hit):0
      const base=sz<170?15:0
      H.en(g,ch,cx,y+base+27*(1-ready)-9*pulse,sz+8*pulse,
        {...style,alpha:off*ready,angle,color})
    })
  }
  const pos=acX-width(H,a[0],229,script)-width(H,a[1],229,script)/2
  letters(to,pos-182,137,2756,white,{})
  letters(a,pos,229,2756,apricot,script,c.at[0],true)
  letters(again,703,137,2790,white,{})
  letters(d,867,229,2799,lav,script,c.at[1])
  letters(and+' '+then,1314,136,2825,white,{track:1.5})
}

// The small counter of the o closes on the same axis as the iris.
function blind(g,f,c,H){
  const [blind,my,vision]=c.en.split(' ')
  const blink=S(2904,2933,f)*(1-S(2943,2965,f))
  const release=S(2957,2976,f)
  const alpha=S(c.at-1,2905,f)*(1-S(2961,2976,f))
  const x=284+7*blink,y=198+31*blink
  H.en(g,blind,x,y,195,{...bright,...script,color:red,angle:-.18*(1-S(2893,2907,f)),alpha,haze:.48})
  H.en(g,my,x+43,y+138-8*release,121,{...bright,alpha:S(2896,2909,f)*alpha})
  const size=181,cx=1645-23*blink,cy=765-72*blink
  const k=S(2898,2912,f)*alpha
  H.haze(g,cx,cy,334,166,true,.7*k)
  run(H,vision,cx,size,{},(ch,xx,i)=>{
    if(i!==4){
      H.en(g,ch,xx,cy,size,{...bright,alpha:k,color:ink})
      return
    }
    const axis=cy+.065*size
    g.save()
    g.translate(xx,axis)
    g.scale(1,1-.56*blink)
    H.en(g,ch,0,-.065*size,size,{...bright,color:violet,alpha:k})
    g.restore()
    const spread=43+25*blink
    for(const side of [-1,1]){
      const lid=[]
      for(let j=-20;j<=20;j++){
        const t=j/20
        lid.push([xx+t*spread,axis+side*(1-t*t)*(44-24*blink)])
      }
      line(g,lid,violet,3.8,blink*k)
    }
  })
}

// Follow the two half-turns of the original gimbal. At the meridians
// letters follow the rim without inverting their reading direction.
function stop(a,b,f){
  const q=clamp((f-a)/(b-a))
  return q*q*(3-2*q)+.055*sin(PI*q)**2*sin((q-.36)*2*PI)
}
function dizzy(g,f,c,H){
  const turn=PI*(stop(2986,3030,f)-stop(3042,3083,f))
  const v=cos(turn),u=sin(turn),out=1-S(3099,3114,f)
  const en=c.en.split(', ')
  for(let n=0;n<2;n++){
    const [so,dizzy]=en[n].split(' ')
    const side=n?1:-1,hot=n?violet:red
    const ramp=n?3024:2976
    const alpha=S(ramp,ramp+11,f)*out
    if(!alpha)continue
    const cx=960+side*683*v
    // The upper signal passes fastest over the top at F3007 and F3061.
    // Follow the inside lip of the ring there, clear of its moving core.
    const inset=side<0?(f<3030?168:100)*S(.54,.94,u):0
    const cy=540+side*(227+202*u)+inset
    const sz=134+20*u,small=111+19*u
    const word=dizzy+','
    const w1=width(H,so,small),w2=width(H,word,sz,script)
    const start=cx-(w1+w2+23)*.5
    const slope=-.18*v*u
    const curl=-side*u*.00045
    const pos=xx=>cy+slope*(xx-cx)+curl*(xx-cx)**2
    const tangent=xx=>atan(slope+2*curl*(xx-cx))
    const normal=flash(f,c.at[n])
    const upper=start+w1/2
    H.haze(g,cx,cy,395,120,true,.72*alpha)
    H.en(g,so,upper,pos(upper)+4,small,{...bright,color:ink,angle:tangent(upper),alpha})
    run(H,word,start+w1+23+w2/2,sz,script,(ch,x,i)=>{
      const z=i===2||i===3
      const turnZ=z?(i===2?1:-1)*(.17*normal+.22*sin(2*turn)):0
      const y=pos(x)
      const a=S(ramp+2+i,ramp+12+i,f)*out
      H.en(g,ch,x,y,sz,{...bright,...script,color:hot,angle:tangent(x)+turnZ,alpha:a})
      if(z){
        const dy=side>0?-1:1
        const len=18+18*u
        const theta=tangent(x)+turnZ
        const r=(dy>0?.40:.345)*sz
        line(g,[[x-dy*r*sin(theta),y+dy*r*cos(theta)],
          [x-dy*(r+len)*sin(theta),y+dy*(r+len)*cos(theta)]],hot,3.4,a*.76)
      }
    })
  }
  const arrive=S(3072,3085,f)
  H.en(g,en[2],1657,283-49*(1-arrive),185,{...bright,...script,color:red,angle:.32*(1-arrive),alpha:arrive*out})
}

// The dial tips towards the viewer and the two banks become the upper lip.
function travel(g,f,c,H){
  const [we,can,travel]=c.en.split(' ')
  const pull=cue(3115,3155,f,.4,.48),tilt=cue(3144,3177,f,.3,.52)
  const out=S(3180,3199,f)
  for(const side of [-1,1]){
    const left=side<0
    const alpha=S(left?3114:3118,left?3126:3132,f)*(1-out)
    const avoid=left?S(3132,3147,f)*(1-S(3163,3176,f)):0
    const retreat=1-S(3134,3154,f)
    const x=960+side*(701-58*pull)+side*113*avoid-(left?0:19*retreat)
    const y=380-129*pull-118*tilt-29*out+(left?56*avoid:-215*retreat*(1-pull*.54))
    const str=left?we+' '+can:travel
    const sz=left?141-38*avoid:171+8*flash(f,c.at)-21*retreat
    const style=left?bright:{...bright,...script}
    const slope=side*(.29-.155*tilt)
    run(H,str,x,sz,style,(ch,xx,i)=>{
      const dx=xx-x
      const arch=dx*dx*.00036
      const lift=left?0:16*flash(f,c.at-6+i*2)
      H.en(g,ch,xx,y+slope*dx+arch-lift,sz,{...style,color:left?ink:red,
        angle:atan(slope+.00072*dx),alpha})
    })
  }
}

// The first strip of dates slides left to free the next reading. Each
// letter of the second strip flips upright about the calendar's radius.
function dates(g,f,c,H){
  const [first,second,and]=c.en.split(', ')
  const slide=cue(3232,3256,f,.4,.49)
  const off=1-S(3303,3320,f)
  const x=mix(1524,1234,slide)-650*S(3252,3278,f)
  const y=141-57*slide
  function strip(str,x,y,size,style,start,flip,bend,tilt){
    run(H,str,x,size,style,(ch,xx,i)=>{
      const u=S(start+i*1.6,start+12+i*1.6,f)
      const dx=xx-x,yy=y+bend*dx*dx+tilt*dx
      if(!u)return
      g.save()
      g.translate(xx,yy)
      g.rotate(atan(2*bend*dx+tilt))
      if(flip){
        const z=sin(PI*u/2)
        g.scale(1,max(.018,z))
        line(g,[[-size*.27,0],[size*.27,0]],style.color,2.4,off*(1-u))
      }
      H.en(g,ch,0,0,size,{...bright,...style,alpha:u*off})
      g.restore()
    })
  }
  const fs=167-21*slide
  const head=first+','
  strip(head,x,y,fs,{...script,color:red},3197,false,.00027*(1-slide),.115*(1-slide))
  const x2=x+478
  strip(second+',',x2,92,147,{...script,color:violet},3250,true,.00007,-.018)
  strip(and,x2+361,92,119,{color:ink},3267,true,0,.04)
}

// The two halves close on i, whose dot rises to meet the converging
// signals at (960,828). A thin sliver of paper separates stem and tip.
function unite(g,f,c,H){
  const [we,can,unite]=c.en.split(' ')
  const form=cue(3351,3410,f,.48,.43),leave=S(3409,3421,f)
  const alpha=S(3335,3348,f)*(1-leave)
  const span=703-110*form,y=311-40*form
  H.en(g,we,960-span,y,218,{...bright,color:red,alpha,haze:.55})
  H.en(g,can,960+span,y,213,{...bright,color:violet,alpha:S(3340,3353,f)*(1-leave),haze:.55})
  const open=1-cue(3356,c.at,f,.38,.5)
  const seat=S(3392,3409,f)
  const size=214,cy=940
  const centre=960-width(H,unite.slice(0,2),size)-width(H,unite[2],size)*.5+width(H,unite,size)*.5
  run(H,unite,centre,size,{},(ch,x,i)=>{
    const a=S(3351+i,3365+i,f)*(1-leave)
    const side=Math.sign(i-2)
    const dx=side*(384+17*abs(i-2))*open
    const yy=cy-52*open*(side?1:0)
    const color=side<0?red:side>0?violet:ink
    if(!side){
      pin(g,H,ch,x,yy,size,{alpha:a,color},0,-31*seat,red,1-.5*seat)
    }else H.en(g,ch,x+dx,yy,size,{...bright,color,alpha:a,angle:.12*side*open})
  })
}

// Extend only the portions of p and y below the baseline. The bowls stay
// legible while the two descenders sink under the weight of the pendant.
function drop(g,H,ch,x,y,size,o,amount){
  g.save()
  g.translate(x,y+size*.3)
  for(const lower of [false,true]){
    g.save()
    g.beginPath()
    g.rect(-size,lower?0:-size,2*size,size)
    g.clip()
    if(lower)g.scale(1,1+amount)
    H.en(g,ch,0,-size*.3,size,o)
    g.restore()
  }
  g.restore()
}
function deep(g,f,c,H){
  const en=c.en.split(', ')
  const near=S(3435,3473,f),far=S(3490,3528,f)
  for(let n=0;n<2;n++){
    const at=c.at[n]
    const enter=S(at-13,at+2,f)
    const off=1-S(n?3511:3495,n?3524:3504,f)
    const alpha=enter*off
    if(!alpha)continue
    const [so,word]=en[n].split(' ')
    const side=n?1:-1
    const x=960+side*(641-42*near+(n?43+33*far:50*far))
    const y=218+94*n-14*near+(n?231:-133)*far
    const tone=n?'#552DAB':red
    const sz=(n?149:167)-17*far
    const fall=S(at-10,at+7,f)
    const cy=y+178-71*(1-fall)
    H.en(g,so,x,y,n?133:143,{...bright,color:ink,alpha,haze:.84})
    H.haze(g,x,cy,sz*2.35,sz*1.21,true,.93*alpha)
    run(H,word+(n?'':','),x,sz,script,(ch,xx,i)=>{
      const beat=flash(f,at+5+i*1.5)
      const yy=cy-5*beat
      const o={...bright,...script,alpha,color:tone}
      if(i===3||i===5)drop(g,H,ch,xx,yy,sz,o,1.34*beat)
      else H.en(g,ch,xx,yy,sz,o)
    })
  }
}

const scenes={h1:switchOn,h2:ac,h3:blind,h4:dizzy,h5:travel,h6:dates,h7:unite,h8:deep}
module.exports=function heart(g,f,c,H){scenes[c.id](g,f,c,H)}
