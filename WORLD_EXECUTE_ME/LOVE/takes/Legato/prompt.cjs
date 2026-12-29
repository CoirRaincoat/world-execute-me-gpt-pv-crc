'use strict'
// What looked like a letter belongs to one sentence among twenty-one.
// Lift the answer off its baseline. The four remaining input positions,
// including <bos>, open downwards into the lookup rows used by attention.
const {painter,E,S,mix,seq,W,V,L,A,B}=require('./draw.cjs')
const {tokens,target,corpus,steps}=require('../Learn/trace.json')
const {createCanvas}=require('@napi-rs/canvas')
const {sin,cos,abs,PI,atan2}=Math
const ink='#21193D',iris='#6842CB',red='#EC4C2B',face='Bodoni MT'
const inputs=steps[0].embedding, words=[...tokens,target]
const phrase=words.slice(1).join(' ')
const alternatives=corpus.filter(t=>t!==phrase)
const col=i=>260+i*360, row=i=>260+68*i
const metrics=createCanvas(2,2).getContext('2d')
metrics.font='italic 100px "'+face+'"'
const lines=alternatives.map(line=>{
  let width=0
  const letters=Array.from(line,ch=>{
    const a=metrics.measureText(ch).width/100
    width+=a
    return [ch,width-a/2]
  })
  return {letters,width}
})
function kite(d,x,y,r,c,a=1,b=1){
  d.shape([[x-r,y],[x-.22*r,y-.22*r*b],[x,y-r*b],[x+.22*r,y-.22*r*b],
           [x+r,y],[x+.22*r,y+.22*r*b],[x,y+r*b],[x-.22*r,y+.22*r*b]],c,0,a)
}
function hair(d,a,b,t,c,w=1,o=1){
  d.shape([a,[mix(a[0],b[0],t),mix(a[1],b[1],t)]],c,w,o)
}
function stroke(g,s,x,y,em,color,opacity,weight='italic bold',w=1.25){
  if(opacity<.001)return
  g.save()
  g.globalAlpha*=opacity
  g.textBaseline='middle';g.textAlign='center';g.strokeStyle=color
  g.font=weight+' '+em+'px "'+face+'"';g.lineWidth=w;g.strokeText(s,x,y)
  g.restore()
}

// The 20 alternatives make five pairs of elliptical arcs.
// Letter spacing uses distance along each projected tangent.
function field(g,d,f){
  const enter=E(304,339,f),pick=E(346,389,f),exit=E(395,493,f)
  if(enter<=0||exit>=1)return
  // Open two halves of the typesetting guide from the foot of I.
  // Their end points now register with the first pair of sample rows.
  if(f<347){
    const a=selected(f)[1],open=E(310,333,f)
    const o=E(309,319,f)*(1-E(326,347,f))
    const b=a.y+107*a.em/182
    const span=65*E(307,318,f)+623*open
    for(const sign of [-1,1]){
       const p=seq(46,u=>[a.x+sign*span*u,b-63*sign*u*open-105*u*u*open])
       d.shape(p,iris,1.8,.67*o)
       d.shape(p.map(([x,y])=>[x,y+7]),iris,1,.37*o)
       kite(d,...p.at(-1),7,sign<0?ink:red,o)
    }
  }
  g.save()
  g.translate(800+46*sin(PI*pick)-68*exit,450)
  g.rotate(-.18*enter+.141*pick+.066*exit)
  const bloom=1-enter
  const s=1+.205*pick+.12*exit
  const plane=(j,sign,u,v=0)=>{
    const a=(684+145*j)*s, b=(173+78*j+52*pick)*s
    return [(a+v)*sin(u)-12*j,(b+v)*cos(u)*sign-13*j*sin(u)]
  }
  d.alpha(enter*(1-exit),()=>{
    d.glow([450,-294],492,L,.21)
    d.glow([-540,245],490,'#FBAF8E',.17)
    for(let k=0;k<28;k++){
      const u=PI*(k/14+.5)+.19*f/60
      const p=(j)=>plane(j,1,u)
      d.shape(seq(16,t=>p(-.72+5*t)),B,.85,.125*(1-exit))
      if(k%2===0)kite(d,...p(.28),4,B,.5)
    }
    for(let j=4;j>=0;j--)for(let sign of [-1,1]){
      const rise=E(308+j*2.4,332+j*2.4,f)
      const curve=(u,v=0)=>plane(j,sign,u,v)
      const sweep=(offset=0)=>seq(124,t=>curve(mix(-PI/2,PI/2,t),offset))
      const strength=rise*(1-.61*pick)*(.92-.07*j)
      d.alpha(strength,()=>{
        const accent=(j===1&&sign>0)||(j===2&&sign<0)
        const tone=accent?iris:ink
        d.shape(sweep(-34).concat(sweep(30).reverse()),accent?V:L,0,accent?.053:.046)
        for(let v of [-36,29,33])d.shape(sweep(v),tone,v===29?1.35:.78,v===29?.35:.18)
        for(let k=0;k<2;k++){
          const n=j*4+(sign>0?2:0)+k
          const {letters,width}=lines[n]
          const movement=(j%2?1:-1)*sign
          const center=(k?1:-1)*(.502-.029*j)+movement*(.68*bloom+.11*(1-pick)-.04*pick-.32*exit)+.025*sin(n*2)
          const em=(53+6*j)*(.94+.16*pick)
          let u=center
          // Solve for the start and then march each glyph along the ellipse.
          const length=(u)=>{
            const a=curve(u-.001),b=curve(u+.001)
            return Math.hypot(b[0]-a[0],b[1]-a[1])*500
          }
          for(let r=0;r<10;r++)u-=em*width/(20*length(u))
          const z=u
          let previous=0
          for(const [ch,x] of letters){
            const du=em*(x-previous)
            u+=du/length(u+.5*du/length(u))
            previous=x
            if(ch===' ')continue
            const [X,Y]=curve(u),[sx,sy]=curve(u+.0001)
            d.mark(ch,[X,Y],em,tone,.8*S(1.34,1.02,abs(u)),atan2(sy-Y,sx-X),face,'italic')
          }
          for(const angle of [z-.043,u+.064]){
            const q=curve(angle)
            kite(d,...q,angle<z?6:4,accent?red:iris,.84,1.25)
          }
        }
      })
    }
  })
  g.restore()
}
function selected(f){
  const fan=E(323,350,f),focus=E(347,381,f),hold=E(376,410,f)
  const split=E(440,488,f),down=E(402,437,f),lift=E(486,538,f)
  const xI=800-225*fan-307*focus-26*hold
  const Y=450+16*fan-29*focus+11*hold+48*down
  const poses=[null]
  for(let i=1;i<=4;i++){
    const delta=[0,0,230,608,990][i]
    const rise=E(331+i*2,354+i*2,f)
    const x=xI+delta*(.516+.484*focus)
    const arc=(i-1)/3
    const y=Y-arc*(50*(1-focus)+58*(1-hold))+sin(PI*arc)*43*(1-focus)
    const tilt=(-.103*fan+.103*hold)-(arc-.5)*.38*(1-focus)*(i===1?0:1)
    const em=mix(i===1?182-38*fan:90*rise,184,focus)+11*hold
    const t=i===4?0:E(441+2*i,484+2*i,f)
    poses.push({
      x:mix(x,col(i),t),y:mix(mix(y,456,t)-41*sin(PI*t)*(2-i),124,lift),
      em:mix(mix(em,146,t),94,lift),tilt:tilt*(1-t),
      opacity:i===1?1:rise,weight:i===4?'italic bold':'bold'
    })
  }
  poses[0]={x:mix(174,col(0),E(451,483,f)),y:mix(456+45*(1-split),124,lift),
    em:mix(mix(57,101,E(452,480,f)),77,lift),tilt:-.15*(1-split),opacity:E(452,476,f),weight:'bold'}
  return poses
}

// Taking the last word out leaves a literal gap on the original baseline.
function extraction(g,d,f,base){
  const lift=E(404,437,f),fly=E(452,490,f),ease=E(409,433,f)
  if(fly>=1||!base.opacity)return
  const x=base.x+93*sin(PI*lift)-56*lift+198*fly
  const y=base.y-301*lift-138*fly
  const a=base.tilt+.22*sin(PI*lift)-.4*fly
  const em=(base.em-48*lift)*(1-.95*fly)
  const tail=E(410,428,f)*(1-fly)
  if(lift>0){
    const ghost=1-E(433,459,f)
    const anchor=[base.x+155,base.y+116]
    const tip=[x+.92*em,y+em*.61]
    const path=(t,r=1)=>[mix(anchor[0],tip[0],t)+129*sin(PI*t)*tail*r,mix(anchor[1],tip[1],t)]
    d.alpha((1-fly)*lift,()=>{
      d.glow([x,y],310,L,.35)
      d.shape(seq(60,t=>path(t)),V,1.9,.67*ghost)
      for(let n=0;n<4;n++)d.shape(seq(60,t=>path(t,1.08+.08*n)),B,1,.24*ghost)
      for(let j=1;j<=8;j++){
        const q=path(j/10)
        kite(d,...q,j%2?3:6,iris,.85*ghost)
      }
      stroke(g,target,base.x,base.y,base.em,iris,.57*ghost,'italic bold',1.75)
      hair(d,[base.x-146,anchor[1]],[base.x+161,anchor[1]],1,V,2,.58*ghost)
      for(let n of [-1,1])kite(d,base.x+155*n,anchor[1],7,iris,.72*ghost)
      const tx=x-.84*em-23
      d.mark('target =',[tx,y+8],39*(1-.95*fly),iris,E(417,433,f),0,undefined,600,'right')
      hair(d,[tx+12,y+em*.61],tip,ease,V,2,.74)
      kite(d,...tip,8,iris,ease)
    })
  }
  d.mark(target,[x,y],em,iris,base.opacity*(1-fly),a,face,'italic bold')
}
function lettering(g,d,f,p,vectorsOnly,skipTarget=false){
  const split=E(440,489,f),lift=E(486,538,f)
  const open=E(341,371,f)*(1-E(429,472,f))
  if(open){
    const a=p[1],b=p[4]
    const guideline=(k,t)=>[mix(a.x-160,b.x+274,t),mix(a.y,b.y,t)+k*112]
    for(let k of [-1,1]){
      d.shape(seq(40,t=>guideline(k,t)),B,1.15,.26*open)
      for(let j of [0,1]){
        let [x,y]=guideline(k,j)
        kite(d,x,y,9,iris,.78*open)
        d.shape([[x,y-29],[x,y+29]],iris,.9,.4*open)
      }
    }
    const q=.62*open*(1-E(401,417,f))
    d.mark('“',[a.x-113,a.y+10],188,V,q,a.tilt,face,'italic')
    d.mark('”',[b.x+212,b.y+9],188,V,q,b.tilt,face,'italic')
  }
  if(!skipTarget)extraction(g,d,f,p[4])
  const list=E(464,483,f)*(1-E(494,521,f))
  for(let i=0;i<4;i++){
    const {x,y,em,tilt,weight,opacity}=p[i]
    if(!vectorsOnly)d.mark(words[i],[x,y],em,i?ink:iris,opacity,tilt,face,weight)
    if(i<3)d.mark(',',[mix(x,p[i+1].x,[.62,.39,.464][i]),(y+p[i+1].y)/2-3],102,V,list,0,face,'italic')
    if(i===0||i===3)d.mark(i?']':'[',[x+(i?185:-185),y-4],140,B,list,0,undefined,300)
    if(!split)continue
    const w=halfWidth(i,lift)
    const h=y+em*.41+38
    d.shape([[x-w*split,h],[x+w*split,h]],i?B:V,2.3,split*(1-.68*lift))
    for(let m of [-1,1])kite(d,x+w*m*split,h,5,iris,split)
  }
}
const halfWidth=(i,lift)=>mix([147,92,128,148][i],114,lift)
function signal(f,p){
  const a=p[1],b=p[4]
  const sweep=E(347,405,f),drop=E(410,464,f),split=E(440,489,f)
  const rail=E(462,491,f)*(1-E(494,546,f))
  const lookup=mix(mix(a.x,b.x,sweep),p[3].x,drop)+149*rail
  // The input edge is stationary until its words open into the array.
  // Follow their spread directly, without doubling back under the sentence.
  const edge=mix(1053,col(3)+149,E(439,492,f))
  const x=mix(lookup,edge,E(360,388,f)*(1-S(491,493,f)))
  const y=mix(mix(a.y+107*a.em/182,b.y+116,sweep),p[3].y+p[3].em*.41+38,split)
  return [x,mix(y,812,E(488,555,f))+143*E(486,538,f)*(1-E(507,555,f))]
}

// Signed amplitudes are measured from the same zero on all four strands.
// The folds and the printed digits both use the unrounded embedding value.
function vectors(g,d,f,p){
  if(f<467)return
  const tall=E(486,538,f)
  for(let j=0;j<8;j++){
    const a=E(517+j*3,540+j*3,f)
    d.shape([[-50,row(j)],[1650,row(j)]],B,.8,.13*a)
  }
  for(let i=0;i<4;i++){
    const xc=p[i].x,axis=xc-72
    const start=p[i].y+p[i].em*.41+38
    const height=124+p[i].em*.41+38
    const knots=[]
    const extend=E(492+i*2,547+i*2,f)
    const bottom=start+(776-height)*extend
    hair(d,[axis,start],[axis,bottom],1,ink,1.5,.57*extend)
    for(let edge of [-1,1]){
      const x=xc+edge*144
      d.shape([[x-12*edge,start+12],[x,start+12],[x,bottom],[x-12*edge,bottom]],iris,2.2,.53*extend)
    }
    const flow=E(492+1.8*i,540+1.8*i,f)
    for(let j=0;j<8;j++){
      const reveal=E(467+i*2+j,483+i*2+j,f)
      const number=inputs[i][j]
      // Eight teeth begin on the underline. Turn the same set of amplitudes
      // from short parallel strokes into a single connected vertical profile.
      const fold=(1-flow)*reveal
      const y=start+(row(j)-height)*extend+(14+104*abs(number))*fold
      const root=xc+halfWidth(i,tall)*(j-3.5)/4
      const x0=mix(root,axis,flow)
      const x=x0+number*70*flow
      const q=[x,y]
      knots.push({q,x0,y,root,number,positive:number>=0})
      const silk=sin(PI*extend)
      const shade=number>=0?V:A
      const string=seq(24,t=>[mix(root,x,t)+37*sin(PI*t)*silk*number,mix(start,y,t)])
      d.shape(string,shade,1.5+5.4*fold,.75*silk+.83*fold)
      kite(d,root,start,6.5,shade,fold)
      kite(d,x,y,7.7,shade,fold)
    }
    for(let j=0;j<7;j++){
      const [a,b]=knots.slice(j,j+2)
      if(!flow)continue
      const sign=a.positive===b.positive
      const opacity=flow
      const color=a.positive?V:A
      const x0=a.x0,x1=b.x0
      if(sign){
        d.shape([a.q,b.q,[x1,b.y],[x0,a.y]],color,0,.34*opacity)
      }else{
        const t=abs(a.number)/(abs(a.number)+abs(b.number))
        const zero=[mix(x0,x1,t),mix(a.y,b.y,t)]
        d.shape([a.q,zero,[x0,a.y]],color,0,.41*opacity)
        d.shape([b.q,zero,[x1,b.y]],b.positive?V:A,0,.41*opacity)
      }
      for(let n=1;n<=3;n++){
        d.shape([[mix(x0,a.q[0],n/4),a.y],[mix(x1,b.q[0],n/4),b.y]],ink,.82,.3*opacity)
      }
      d.shape([a.q,b.q],ink,1.7,.7*opacity)
    }
    for(let j=0;j<8;j++){
      const {q,y,positive,x0,number}=knots[j]
      if(flow<.001)continue
      const tone=positive?iris:red
      const value=(positive?'+':'−')+abs(number).toFixed(4)
      const origin=[x0,y]
      const mass=abs(number)
      d.shape([q,origin],tone,4.4,.93*flow)
      d.shape([[axis-64,y],[axis+80,y]],tone,.9,.25*flow)
      d.ball(origin,2.4,ink,flow)
      d.ball(q,8+4*mass,W,flow)
      kite(d,...q,(8.5+6*mass)*flow,tone,flow,1.1)
      const show=S(521+2.5*j+2*i,535+2.5*j+2*i,f)
      d.mark(value,[xc+69,y],27,positive?'#5133A9':'#B43423',show,0,undefined,600)
    }
  }
}

module.exports=function prompt(g,f,options){
  const d=painter(g)
  d.bg(W)
  const p=selected(f)
  field(g,d,f)
  if(f>=480&&f<493)require('./training-space.cjs')(g,f,require('./flight.cjs').camera(f))
  vectors(g,d,f,p)
  lettering(g,d,f,p,options?.vectorsOnly)
  if(options?.vectorsOnly)return
  const q=signal(f,p)
  if(f>347&&f<486){
    const op=E(347,371,f)*(1-E(436,486,f))
    const [x,y]=q
    const z=p[1]
    const end=[z.x-46,z.y+.588*z.em]
    d.shape([end,q],A,3.1,.72*op)
    d.shape([end,[x-6,y+4]],A,1,.48*op)
    kite(d,...end,8,red,.86*op)
  }
  if(!options?.omitSignal)d.star(q,18+4*sin(PI*E(378,436,f)),true)
}
module.exports.layers={field,selected,lettering,signal,kite,hair,stroke,vectors}
