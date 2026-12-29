'use strict'
// A sentence is cast from separate movable sorts. The impression left
// by the missing sort forms the hold-out slot for the next training step.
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
  const enter=E(323,349,f),pick=E(346,389,f),exit=E(395,493,f)
  if(enter<=0||exit>=1)return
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
      const rise=E(324+j*1.7,346+j*1.6,f)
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
const halfWidth=(i,lift)=>mix([147,92,128,148][i],114,lift)
function signal(f,p){
  const a=p[1],b=p[4]
  const sweep=E(347,405,f),drop=E(410,464,f),split=E(440,489,f)
  const rail=E(462,491,f)*(1-E(494,546,f))
  const x=mix(mix(a.x,b.x,sweep),p[3].x,drop)+149*rail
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
const original=require('./prompt.cjs')
module.exports=function typeblock(g,f,options){
 if(f<=323||f>=476||options?.vectorsOnly)return original(g,f,options)
 const d=painter(g)
 d.bg(W)
 const e=(a,b)=>E(a,b,f),u=(a,b)=>S(a,b,f)
 const reveal=e(323,346),close=e(348,399),release=e(419,458)
 const drop=e(404,439)
 const p=selected(f)
 const yaw=.39*reveal-.47*close+.08*release, pitch=.53*reveal-.31*close-.22*release
 const roll=-.167*reveal+.138*close+.029*release
 const cam=(x,y,z)=>{
   const X=x*cos(yaw)+z*sin(yaw),D=z*cos(yaw)-x*sin(yaw)
   const Y=y*cos(pitch)-D*sin(pitch),Z=y*sin(pitch)+D*cos(pitch)
   const k=2320/(2320-Z)
   return [800+k*(X*cos(roll)-Y*sin(roll)),450+k*(Y*cos(roll)+X*sin(roll)),Z]
 }
 const at=(x,y,z)=>cam(x-800,y-450,z)
 const centers=[0,231,466,831,1224],widths=[0,153,308,406,365]
 const y0=450+42*drop
 // The prior sentence field winds back into the embedding lookup.
 d.alpha(e(411,456),()=>field(g,d,f))
 const grid=reveal*(1-e(415,462))
 d.alpha(grid,()=>{
    const c=at(800,y0,-167)
    d.glow(c,960,L,.32)
    for(let sign of [-1,1]){
      const q=sign*165+y0
      for(let i=0;i<8;i++){
         const Y=q+sign*(i*137)
         d.shape([at(-880,Y,-167),at(2680,Y,-167)],B,i?.9:2.6,i?.19:.59)
         for(let k=0;k<72;k++){
            const X=k*34-320
            d.shape([at(X,Y,-167),at(X,Y+sign*(k%5?8:21),-167)],B,1.1,i?.15:.42)
         }
      }
      for(let i=-2;i<8;i++){
        const X=-126+i*381
        d.shape([at(X,q,-167),at(X,q+sign*1070,-167)],B,1.15,.23)
        kite(d,...at(X,q,-167).slice(0,2),6,iris,.68)
      }
    }
    const bed=[at(145,y0-137,-167),at(1427,y0-137,-167),at(1427,y0+137,-167),at(145,y0+137,-167)]
    d.shape(bed,'#907CB7',0,.2)
    d.shape(bed,B,1.7,.52,true)
    for(let i=1;i<=4;i++){
       const x=centers[i],w=widths[i]*.5
       for(let h of [-1,1]){
          const y=y0+h*124
          d.shape([at(x-w,y,-167),at(x-w,y-h*27,-167)],B,2,.73)
          d.shape([at(x-w,y,-167),at(x-w+42,y,-167)],B,2,.73)
       }
    }
 })
 const frames=[]
 for(let i=1;i<=4;i++){
   const t=i-1,goal=i===4
   const z=p[i],W0=widths[i],w=W0/2,h=115
   const join=e([0,323,333,344,353][i],[0,361,374,386,397][i])
   const air=1-join
   const op=i===1?1:e([0,0,333,347,357][i],[0,0,354,365,377][i])
   const peel=goal?drop:0
   const remove=goal?e(452,490):0
   const lift=remove
   const shift=goal?e(435,467):e(429,452)
   const x=mix(centers[i]+[0,569,165,274,295][i]*air+peel*30+157*lift,goal?z.x-56+198*lift:z.x,shift)
   const y=mix(y0+[0,0,-682,298,-610][i]*air-296*peel-213*lift,goal?z.y-301-138*lift:z.y,shift)
   const depth=air*[0,0,-596,167,-480][i]+(goal?224:0)*sin(PI*peel)+128*peel*(1-shift)
   const rx=[0,0,1.41,-.92,.90][i]*air-.32*sin(PI*peel)
   const ry=[0,0,-.49,.68,-.84][i]*air+.29*sin(PI*peel)
   const twist=[0,0,.54,-.34,.68][i]*air+.15*sin(PI*peel)-.4*lift
   const point=(a,b,c=0)=>{
      const U=a*cos(ry)+c*sin(ry),D=c*cos(ry)-a*sin(ry)
      const V=b*cos(rx)-D*sin(rx),Z=b*sin(rx)+D*cos(rx)
      return at(x+U*cos(twist)-V*sin(twist),y+V*cos(twist)+U*sin(twist),Z+depth)
   }
   const sx=goal?1-.95*lift:1
   const pts=[[-w,-h],[w,-h],[w,h],[-w,h]]
   const faceAt=(o)=>pts.map(([a,b])=>point(a*sx,b*sx,o))
   const top=faceAt(0),under=faceAt(-135)
   const center=point(0,0)
   const paint=(pos,fn)=>{
     const a=pos(0,0),l=pos(-w,0),r=pos(w,0),m=pos(0,-h),n=pos(0,h)
     g.save()
     g.transform((r[0]-l[0])/W0,(r[1]-l[1])/W0,(n[0]-m[0])/(2*h),(n[1]-m[1])/(2*h),a[0],a[1])
     fn()
     g.restore()
   }
   const shell=op*reveal*(1-(goal?e(430,457):e(422,450)))
   frames.push({point,center,i,render(){
     d.alpha(shell,()=>{
       const tint=goal?'#6941CB':'#FFFCF2',rim=goal?'#E6D7FF':B
       const shadow=pts.map(([a,b])=>at(x+a+18,y+b+30,-163))
       d.shape(shadow,ink,0,.12*join)
       const front=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])
       if(!front(...top))d.shape(under,iris,0,1)
       for(let k=0;k<4;k++){
         const n=(k+1)%4
         const poly=[top[n],top[k],under[k],under[n]]
         if(!front(...poly))continue
         const tone=d.grad(...top[k].slice(0,2),...under[k].slice(0,2),goal?'#A277FF':'#C5AFE6',goal?'#432282':'#8465C6',ink)
         d.shape(poly,tone,0,1)
         d.shape(poly,ink,1.7,.96,true)
         for(let off of [-11,-104,-112]){
            const l=faceAt(off)
            d.shape([l[k],l[n]],L,1.5,.77)
         }
         if(k===2){
           const s=(a,b)=>point(a*sx,h*sx,b)
           for(let bit=0;bit<8;bit++){
              const on=(i>>(7-bit))&1
              const a=(bit-3.5)*13
              d.shape([s(a,-31),s(a,-86)],on?'#FFF9E8':'#372075',on?8:5,.94)
           }
         }
       }
       if(!front(...top))return
       d.shape(top,tint,0,.997)
       d.shape(top,ink,2.2,.92,true)
       const inset=pts.map(([a,b])=>point(a*(1-15/w)*sx,b*(1-15/h)*sx))
       d.shape(inset,rim,1.5,.48,true)
       for(const b of [-1,1])for(const a of [-1,1]){
          const q=point(a*(w-15)*sx,b*(h-15)*sx)
          d.ball(q,3.9,rim,.89)
       }
     })
     const highlight=goal?1-e(430,449):0
     if(!((top[1][0]-top[0][0])*(top[2][1]-top[1][1])>(top[1][1]-top[0][1])*(top[2][0]-top[1][0])))return
     paint(point,()=>{
       const em=goal?(166-19*drop)*sx:mix(182-21*reveal,z.em,shift)
       d.mark(words[i],[0,-4*shell],em,goal?iris:ink,op*(1-remove)*(1-highlight),0,face,z.weight)
       if(goal)d.mark(words[i],[0,-4*shell],em,W,op*(1-remove)*highlight,0,face,z.weight)
     })
   }})
 }
 const ghost=e(403,422)*(1-e(435,461))
 d.alpha(ghost,()=>{
   const c=centers[4]
   const slot=[at(c-180,y0-115,-26),at(c+180,y0-115,-26),at(c+180,y0+115,-26),at(c-180,y0+115,-26)]
   d.shape(slot,'#CEC0ED',0,.65)
   d.shape(slot,iris,2,.8,true)
   const P=at(c,y0,-26)
   stroke(g,'you',P[0],P[1],168,iris,1,'italic bold',2.5)
 })
 frames.slice().sort((a,b)=>a.center[2]-b.center[2]).forEach(v=>v.render())
 const tip=frames[3].point(-188*(1-.7*e(452,490)),0)
 const small=1-.95*e(452,490)
 d.mark('target =',[tip[0]-38+85*(1-small),tip[1]+6],37*small,iris,e(414,433)*small,0,undefined,600,'right')
 const q=signal(f,p)
 const step=e(338,398)*3
 const index=Math.min(2,Math.floor(step)),v=step-index
 const pts=frames.map((h,i)=>h.point(0,107))
 const Q=pts[index].map((a,j)=>mix(a,pts[index+1][j],v))
 const fallback=e(398,411)
 const light=[mix(Q[0],q[0],fallback),mix(Q[1],q[1],fallback)]
 const held=e(365,400)*(1-e(428,457))
 d.shape([pts[0],light],red,2.2,.79*held)
 d.star(light,18+7*sin(PI*e(378,436)),true)
 if(f>=441){
   vectors(g,d,f,p)
   const list=e(464,483)
   const sp=e(440,489)
   for(let i=0;i<4;i++){
      const {x,y,em,tilt,opacity}=p[i]
      if(!i)d.mark(words[i],[x,y],em,iris,opacity,tilt,face,'bold')
      if(i<3)d.mark(',',[mix(x,p[i+1].x,[.62,.39,.464][i]),(y+p[i+1].y)/2-3],102,V,list,0,face,'italic')
      if(i===0||i===3)d.mark(i?']':'[',[x+(i?185:-185),y-4],140,B,list,0,undefined,300)
      const w=halfWidth(i,0)
      const h=y+em*.41+38
      d.shape([[x-w*sp,h],[x+w*sp,h]],i?B:V,2.3,sp)
      for(let m of [-1,1])kite(d,x+w*m*sp,h,5,iris,sp)
   }
 }
}
