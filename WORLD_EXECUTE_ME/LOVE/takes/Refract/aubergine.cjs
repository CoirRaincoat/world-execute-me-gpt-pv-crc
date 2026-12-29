'use strict'

// The reflected wires curl into a fruit. Its surface rolls the seed rows into
// view. Emptying them makes the one current that writes 0x40 in the receiver.
const {sin,cos,PI,hypot,atan2,sqrt,acos,abs,min,max,pow} = Math
const sat = t => max(0,min(1,t))
const lerp = (a,b,t) => a+(b-a)*t
function smooth(a,b,f){
  const u=sat((f-a)/(b-a))
  return u*u*(3-2*u)
}
function sample(n,fn,a=0,b=1){
  const ps=[]
  for(let i=0;i<=n;i++) ps.push(fn(lerp(a,b,i/n)))
  return ps
}
function curve(g,ps,color,w=0,alpha=1){
  if(alpha<.002 || ps.length<2)return
  const a=g.globalAlpha
  g.globalAlpha=a*sat(alpha)
  g.beginPath()
  g.moveTo(...ps[0])
  for(let i=1;i<ps.length;i++)g.lineTo(...ps[i])
  if(w){
    g.strokeStyle=color
    g.lineWidth=w
    g.stroke()
  }else{
    g.closePath()
    g.fillStyle=color
    g.fill()
  }
  g.globalAlpha=a
}
function gradient(g,a,b,...cs){
  const p=g.createLinearGradient(...a,...b)
  cs.forEach((c,i)=>p.addColorStop(i/(cs.length-1),c))
  return p
}
function haze(g,[x,y],w,h,c,a){
  if(a<.001 || w<.01 || h<.01)return
  g.save()
  g.translate(x,y)
  g.scale(w,h)
  g.globalAlpha*=sat(a)
  const p=g.createRadialGradient(0,0,0,0,0,1)
  p.addColorStop(0,c)
  p.addColorStop(1,c+'00')
  g.fillStyle=p
  g.fillRect(-1,-1,2,2)
  g.restore()
}
function seed(g,[x,y],angle,size,c,a){
  if(a<.002 || size<=0)return
  const old=g.globalAlpha
  g.globalAlpha=old*sat(a)
  g.fillStyle=c
  g.beginPath()
  g.ellipse(x,y,size,size*.42,angle,0,2*PI)
  g.fill()
  g.globalAlpha=old
}
function angle([x,y],[X,Y]){
  return atan2(Y-y,X-x)
}

// Swept circular sections in a tilted frame. u runs from the foot to the
// calyx. Solving eye dot surfaceNormal = 0 gives the two moving silhouettes,
// so even the small glyphs disappear behind the skin as it turns.
function fruit(f,h){
  const rise=smooth(19,69,f), swing=smooth(46,156,f), recoil=smooth(155,200,f)
  const fly=pow(sat((f-190)/57),2.35)
  const x=725+217*swing+107*recoil+1000*fly
  const y=h+24-223*rise+6*swing-29*recoil-425*fly
  const yaw=-.96+.43*rise+.9*swing-.15*recoil+.68*fly
  const roll=-.09-.53*rise+.18*swing-.085*recoil-.27*fly
  const scale=.85+.09*rise+.155*swing-.19*recoil+.54*fly
  const spin=-1.38+1.32*swing+.24*recoil+1.36*fly
  const C=cos(roll),S=sin(roll),c=cos(yaw),s=sin(yaw)
  const D=1350,L=590
  function project(t,n,z){
    const k=scale*D/(D+s*t-c*z)
    const X=t*c+s*z
    return [x+k*(C*X-S*n), y+k*(S*X+C*n)]
  }
  const section=u=>{
    const t=L*(u-.5)
    const q=sqrt(max(.000001,4*u*(1-u)))
    const wide=193-206*u+127*u*u*u
    const r=q*wide
    const n=82*sin(PI*u)
    const dn=82*PI*cos(PI*u)
    const dr=(2-4*u)/q*wide+q*(-206+381*u*u)
    const B=dn/L*(D*s+t)-n,A=D*c,E=dr/L*(D*s+t)-r
    const theta=atan2(B,A),edge=acos(max(-1,min(1,-E/hypot(A,B))))
    const pt=(a,k=1)=>project(t,n+r*k*sin(a),r*k*cos(a))
    return {theta,edge,pt}
  }
  const point=(u,a,k=1)=>section(u).pt(a+spin,k)
  const limb=(u,b)=>{
    const r=section(u)
    return r.pt(r.theta+r.edge*b)
  }
  return {x,y,scale,spin,section,point,project,limb}
}

function crown(g,m){
  const {point:p,project,spin}=m
  // A bent stem with a highlight on the inner edge and a small cut end.
  const stalk=(q,d)=>{
    const a=atan2(-76+62*cos(PI*q),90)
    const w=d*(20-8*q)
    return project(272+90*q-w*sin(a),20-76*q+20*sin(PI*q)+w*cos(a),8+18*q)
  }
  const path=sample(27,q=>stalk(q,-1)).concat(sample(27,q=>stalk(q,1),1,0))
  const paint=gradient(g,stalk(.2,-1),stalk(.4,1),'#b29af1','#5e4695','#261e48')
  curve(g,path,paint)
  curve(g,path.concat([path[0]]),'#dcd1ff',1.8,.78)
  curve(g,sample(26,q=>stalk(q,-.61),.15,.96),'#dad4ff',1.8,.62)
  for(const i of [-2,2,-1,1,0]){
    const a=i*1.18+.06,front=cos(a+spin)
    if(front<-.68)continue
    g.save()
    g.globalAlpha*=smooth(-.68,-.16,front)
    const leaf=(q,side)=>{
      const u=lerp(.999,i===0?.681:.744+abs(i)*.013,q)
      const width=pow(max(0,sin(PI*pow(q,.72))),1.55)*.99+.17*(1-q)
      const b=a+side*width+.18*sin(PI*q)-q*.14
      return p(u,b,1.1+.16*q*q-.06*sin(q*PI))
    }
    const leafPath=sample(24,q=>leaf(q,1)).concat(sample(24,q=>leaf(q,-1),1,0))
    const paint=gradient(g,leaf(.1,0),leaf(1,0),'#22183b','#4e408a','#2c2257')
    curve(g,leafPath,paint)
    curve(g,leafPath,'#d4c1ff',1.7,.86)
    curve(g,sample(22,q=>leaf(q,0),.04,.92),'#e2caff',1.5,.7)
    curve(g,sample(22,q=>leaf(q,-.82),.17,.8),'#bcb0ff',2,.67)
    g.restore()
  }
}

function drawShell(g,m,f){
  const {section,point:p,limb,spin}=m
  const load=smooth(30,64,f),empty=smooth(141,183,f)
  const body=t=>.5-.5*cos(t*PI)
  const edge=(q,side)=>limb(body(q),side)
  const left=sample(85,q=>edge(q,-1))
  const right=sample(85,q=>edge(q,1),1,0)
  const outline=left.concat(right,[left[0]])
  const fill=gradient(g,limb(.33,-1),limb(.33,1),'#9371ef','#5733b0','#372267','#1b133b')
  curve(g,outline,fill,0,load*(.98-.6*empty))
  curve(g,outline,'#cfc0ff',2.6,load*(.93-.58*empty))
  const band=(b1,b2,start,end,tint,alpha)=>{
    const form=sample(48,t=>edge(t,b1),start,end)
    const other=sample(48,t=>edge(t,lerp(b1,b2,sin(PI*(t-start)/(end-start)))),end,start)
    curve(g,form.concat(other),tint,0,alpha*load)
  }
  band(-1,-.54,.04,.91,'#c4b4ff',.28*(1-empty))
  band(-.73,-.64,.1,.52,'#ffeaff',.62*(1-empty))
  band(.96,.77,.11,.79,'#9174ec',.5)
  band(.85,.81,.19,.71,'#ffd5ea',.54)
  // The only exterior lines before the silhouette closes are an extension
  // of the narrow reflected channels on the sea.
  for(let i=-4;i<=4;i++){
    const s=smooth(18+abs(i)*1.3,58+abs(i)*2,f)
    const path=sample(57,q=>{
      const u=body(q)
      const [a,b]=limb(u,i/4)
      return [lerp(m.x-465+u*794,a,s),lerp(m.y+74+8*i+12*sin(q*PI*2),b,s)]
    })
    curve(g,path,i===0?'#ffaf80':'#f2eeff',i===0?3.8:2.1,smooth(.002,.23,s)*(1-.82*load))
    // Mirrored channels pass their pulses to the same generatrices that
    // will carry the rows of characters when the object rolls upright.
    const show=smooth(20,35,f)*(1-smooth(54,83,f))
    if(show>.001){
      const trip=smooth(19+abs(i)*1.6,63+abs(i)*1.8,f)
      const q=lerp(i<0?0:1,.52,trip)
      const k=Math.floor(q*56), b=path[k], d=path[k+1]
      const a=[lerp(b[0],d[0],q*56-k),lerp(b[1],d[1],q*56-k)]
      haze(g,a,78,22,i===0?'#ff6f2e':'#ba9aff',show*.77)
      seed(g,a,angle(b,d),i===0?13:7,i===0?'#ffd794':'#fffdf5',show)
    }
  }

  g.save()
  g.globalAlpha*=load*(1-.72*empty)
  // Read the rows from the calyx down to the foot. Drained columns go dark
  // just behind the crest on the central vein.
  g.font='bold 20px "Consolas", monospace'
  g.textAlign='center'
  g.textBaseline='middle'
  const letters=['0','1','{','}','0','+','@','1','[',']',';','0','1']
  for(let col=0;col<26;col++){
    const u=.058+col*.031
    const r=section(u)
    const phase=.12*sin(6*u+.8)
    const consumed=smooth(119+(1-u)*41,135+(1-u)*41,f)
    for(let i=-14;i<=14;i++){
      const b=i*.177+phase
      const a=b+spin
      const facing=r.edge-abs(a-r.theta)
      if(facing<.035 || abs(b)<.13 || (abs(b)<.86 && (col+3*i)%4===0))continue
      const pt=r.pt(a)
      const x=p(u+.001,b),y=r.pt(a+.001)
      const dx=x[0]-pt[0],dy=x[1]-pt[1],len=hypot(dx,dy)
      const fade=smooth(.035,.43,facing)
      const fadeRow=smooth(1.25,.76,abs(b))
      g.save()
      g.globalAlpha*=fade*(.34+.52*fadeRow)*(1-consumed*.73)
      g.transform(dx/len*m.scale,dy/len*m.scale,(y[0]-pt[0])*8,(y[1]-pt[1])*8,...pt)
      g.fillStyle=(col+i)%3===0?'#ffdfdd':'#f4ebff'
      g.fillText(letters[(col*3+i*7+130)%letters.length],0,0)
      g.restore()
    }
  }
  g.restore()
  g.save()
  g.globalAlpha*=load*(1-.68*empty)
  crown(g,m)
  g.restore()
}

function channels(g,m,f){
  const {point:p}=m
  const open=smooth(92,116,f)
  if(open<=0)return
  const axis=u=>p(u,.064*sin(6*u))
  const foot=axis(.012)
  const harvest=smooth(114,154,f)
  const spent=smooth(156,178,f)
  const gold=gradient(g,foot,axis(.72),'#ff7550','#ffb078','#fff2c3')
  for(let j=0;j<8;j++){
    const u=.13+.07*j
    const t0=109+(7-j)*3
    const a=smooth(t0,t0+16,f)
    const fade=1-smooth(t0+13,t0+24,f)
    for(const sign of [-1,1]){
      const end=u+.064+.012*sign
      const tip=sign*(.75+.04*sin(j))-.86*min(0,m.spin)*(sign<0?1:0)
      const vein=t=>p(lerp(end,u,t*t),lerp(tip,.064*sin(6*u),t))
      curve(g,sample(20,vein),'#311759',5.2,open*fade*.7)
      curve(g,sample(20,vein),gold,2.5,open*fade)
      const origin=vein(0)
      seed(g,origin,angle(origin,vein(.1)),8.5,'#ffd498',open*(1-a))
      if(a>0 && a<1){
        curve(g,sample(16,vein,max(0,a-.28),a),'#fff3ce',3.5)
        seed(g,vein(a),angle(vein(a),vein(a+.02)),7,'#fffddd',1)
      }
    }
  }
  const trunk=sample(48,axis,.012,.677)
  curve(g,trunk,'#251042',8,open*(1-spent)*.9)
  curve(g,trunk,gold,3,open*(1-spent))
  if(harvest>0 && harvest<1){
    const b=lerp(.672,.012,harvest)
    const stream=sample(36,axis,b,min(.677,b+.22))
    curve(g,stream,'#ff703a',13,.51)
    curve(g,stream,'#fff0b6',4.7)
    haze(g,axis(b),67,67,'#ff7949',.71)
    seed(g,axis(b),angle(axis(b),axis(b+.03)),11,'#fffde0',1)
  }
  haze(g,foot,84,59,'#ff673e',smooth(136,155,f)*(1-spent)*.86)
}

function river(g,m,f,h,port){
  if(f<=128||f>=217)return
  const [x,y]=m.point(.012,.064*sin(.072))
  const [X,Y]=port
  const start=smooth(128,155,f)
  const head=sat((f-154)/40)
  const tail=smooth(184,217,f)
  const water=t=>{
    const b=1-t
    const q=3*b*b*t,r=3*b*t*t
    return [b*b*b*x+q*(x-176)+r*(X+220)+t*t*t*X,
      b*b*b*y+q*(h+208)+r*(Y-191)+t*t*t*Y]
  }
  const path=(t,side,liquid=false)=>{
    const [a,b]=water(t)
    const dir=angle(water(t-.004),water(t+.004))
    const front=liquid ? 1-.92*smooth(head-.12,head+.01,t) : 1
    const w=front*side*(6+25*sin(t*PI))*(1-.83*smooth(.73,1,t))*smooth(tail-.08,tail+.19,t)
    return [a-w*sin(dir),b+w*cos(dir)]
  }
  const fade=1-smooth(194,217,f)
  const t1=lerp(0,.98,start)
  for(let k=-2;k<=2;k++){
    curve(g,sample(52,t=>path(t,k*.51),tail,t1),'#ffb894',1.6,start*fade*.56)
  }
  if(f<154)return
  const flow=gradient(g,[x,y],[X,Y],'#ff935f','#ff582f','#ffb880')
  const channel=(lo,hi,tint,a)=>{
    const top=sample(47,t=>path(t,lo,true),tail,head)
    const bottom=sample(47,t=>path(t,hi,true),head,tail)
    curve(g,top.concat(bottom),tint,0,a*fade)
  }
  const [a,b]=water(head)
  haze(g,[a,b+23],168,21,'#ff885b',.47*fade*smooth(h-7,h+52,b))
  channel(-1,1,flow,.91)
  channel(-.48,-.11,'#ffeab8',.97)
  channel(.53,.62,'#fffbd5',.81)
  for(let i=0;i<7;i++){
    const v=head-.076*i
    if(v<tail+.062)break
    const points=sample(9,t=>path(t,.83*sin(i*9),true),v-.06,v)
    curve(g,points,'#fff1ca',1.9,fade)
  }
  if(f<=194){
    const pt=water(head)
    haze(g,pt,79,79,'#ff421d',.72)
    haze(g,pt,37,32,'#ff633f',1)
    haze(g,pt,17,17,'#fffacc',1)
    haze(g,pt,63,3,'#fff8d0',.87)
    seed(g,pt,0,10,'#fffde8',1)
    seed(g,pt,PI/2,9,'#fffde8',1)
  }
}

module.exports=function(g,f,env){
  if(f<18||f>=247)return
  const m=fruit(f,env.h)
  g.save()
  g.lineJoin='round'
  g.lineCap='round'
  g.globalAlpha*=smooth(18,36,f)*(1-smooth(219,247,f))
  const contact=smooth(34,74,f)*(1-smooth(153,214,f))
  const [x]=m.point(.24,.05)
  const h=env.h
  haze(g,[x,h+64],272,68,'#8764df',contact*.56)
  for(let k=0;k<13;k++){
    const x0=x+127*sin(7*k+f*.018)
    const y=h+38+5*k+2*sin(3*k+f*.05)
    const r=18+34*pow(cos(9*k),2)
    curve(g,[[x0-r,y],[x0+r,y]],'#c5aff9',1.65,.41*contact)
  }
  drawShell(g,m,f)
  channels(g,m,f)
  river(g,m,f,h,env.port)
  g.restore()
}
