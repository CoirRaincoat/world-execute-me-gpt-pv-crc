'use strict'
// Feedback narrows the aperture. On the last adjustment the ray is
// imaged on the pendant itself. Every extracted row removes one return.
const {createCanvas}=require('@napi-rs/canvas')
const {K,W,V,L,R,D,N,PI,T,S,E,kick,lerp,mix,cue,set,clamp,sample,rand,grad,field,fade,path,clip,dot,star,bloom,sky,gleam,portrait,opts,solo,nova,dancer,iris}=require('./duet11.cjs').tools
const {sin,cos,hypot,exp,sqrt,min,max,abs,pow,floor,atan2}=Math
// The blades are crystal quarter-wave plates hinged on a moving rim.
// Their free ends move from a flat rosette to an enclosure around the star.
function stop(g,b){
 const show=E(.02,1.62,b),fan=cue(.08,3.83,b),cup=E(2.65,6.54,b),turn=cue(6.35,9.97,b)
 const edge=E(10.09,13.77,b),close=cue(13.7,17.59,b)
 const hit=kick(b,2)+kick(b,4)+kick(b,6)+kick(b,8)+kick(b,12)+kick(b,15)+kick(b,16)
 const az=.125*b+.91*turn+.93*edge,el=1.46-1.19*cup-.69*turn+.82*edge
 const roll=-.18*sin(.27*b)+.72*cup-1.05*turn+.51*edge
 const cam=[800+166*sin(PI*cup)-276*sin(PI*turn)*.82+131*sin(PI*close),450-82*sin(PI*edge)]
 const d=2430-382*fan-571*turn+707*edge-1214*close
 const {p}=set(g,{az,el,roll,d,focal:1640,cx:cam[0],cy:cam[1]})
 const theta=-az+.186*b+1.77*cup-.85*edge
 const polar=(r,a,y)=>p(r*cos(a),y,r*sin(a))
 const cold=polar(611-104*edge+843*close,theta+.47+turn*PI,-259+151*sin(.7*b))
 const center=p(0,0,0)
 const layers=[]
 fade(g,show,()=>{
    sky(g,b)
    const arc=(r,y,a,q,amp=0)=>sample(98,t=>polar(r,t,y+amp*cos(2*t+b*.49)),a,q)
    // The position of the receiver is measured on a family of
    // confocal rails. Its track stays outside the closing glass.
    for(let j=0;j<15;j++){
       const a=theta+j*.013+turn*.42
       const h=(j-7)*13+201
       const v=arc(524+5*j,h,a,a+1.83*PI,28*edge)
       path(g,v,j%7?'#9576EC6D':L,j%7?1.25:2.34)
       if(j%2===0)star(g,v[0],5.6)
    }
    for(let j=0;j<48;j++){
       const r=636+(j%4===0?48:18)
       const a=theta+j*T/48
       path(g,[polar(620,a,302),polar(r,a,302)],j%4?V:W,j%4?1.53:2.8)
    }
    
    for(let j=0;j<3;j++){
       const span=.17+.087*j
       const v=sample(49,u=>{
         const [x,y]=lerp(center,cold,u)
         return [x+108*cos(b*.7)*sin(PI*u)*span,y+107*sin(PI*u)*sin(b*.7+2.1*j)*span]
       })
       fade(g,S(2.21,4.31,b)*(1-S(12.03,14.09,b)),()=>{
          path(g,v,j?'#ECDAFF99':'#FFAE8B',j?1.49:2.32)
          const a=((b-2.2)*.5+j*.23)%1
          if(a>=0)star(g,v[floor(a*49)],7.4,W)
       })
    }
    for(let j=0;j<12;j++){
       const a=j*T/12+theta
       const k=E(.26+j*.11,1.64+j*.14,b)
       if(k<.001)continue
    
       for(const sign of [-1,1]){
          const shut=cue(2.42+.1*j,7.45+.06*j,b)
          const seal=cue(9.46+.156*((j*5)%12),13.81+.089*((j*5)%12),b)
          // Parametric lamella. End points share the same closing
          // radius. Opposite plates are wound with opposite handedness.
          const surf=(u,v)=>{
             const angle=a+v*.22*sin(PI*(u*.87+.04))+.56*u*(1-shut)+sign*.38*u*shut+.4*seal*u
             const flat=mix(179,596,u)
             const closed=344*cos(1.385*u)+71*sin(PI*u)
             const dist=mix(flat,closed,shut)*(1-.39*seal)+24*k*sin(PI*u)
             const height=sign*(13+shut*374*sin(u*1.47)+38*sin(PI*u)*(1-shut))*(1-.32*seal)
             return polar(k*dist,angle,height)
          }
          const P=surf(.55,0)
          layers.push([P[3],()=>{
             const outer=sample(21,u=>surf(u,-1))
             const inner=sample(21,u=>surf(1-u,1))
             const col=grad(g,outer[0],outer[21],sign<0?'#3E2687AF':'#211D48E1',j%3===0?'#BAA1FFC4':'#8567ED8E','#F2E6FF72','#6047CABF')
             path(g,outer.concat(inner),col)
             path(g,outer,W,1.96)
             path(g,inner,'#D2B4FFCA',2.16)
             path(g,sample(19,u=>surf(u,.51)),'#FCEEFFB8',1.24)
             if(j%3===0)path(g,sample(19,u=>surf(u,.2)),L,1.45)
             for(let i=1;i<=6;i++){
                const u=.17+.1*i
                path(g,[surf(u,-1),surf(u,i===3?.36:-.68)],'#F7F1FFA2',1.32)
             }
             const tip=surf(.958,0)
             dot(g,tip,2.6+1.62*hit,j%3?W:R)
             if(j%3===0)gleam(g,tip,.48+.21*hit,.71)
          }])
       }
    }
    layers.push([center[3],()=>{
       bloom(g,center,268,268,R,.38+.34*hit)
       nova(g,...center.slice(0,2),33*center[2],true)
    }])
    layers.sort((a,b)=>b[0]-a[0])
    for(const [,draw] of layers)draw()
    fade(g,S(1.38,3.37,b)*(1-S(13.42,16.95,b)),()=>{
       nova(g,cold[0],cold[1],min(39,24*cold[2]),false)
    })
 })
 const flare=S(15.27,17.68,b)
 fade(g,flare,()=>field(g,W))
 nova(g,center[0],center[1],mix(24,35*center[2],show)*(1+hit*.19)*(1-.59*cup+.57*close),true)
 bloom(g,center,561,12,R,.18*cup+.53*hit)
}
// The horizontal projections sample the same frame of the dancer. It is
// important that body motion remains continuous when a row is discarded.
const stage=createCanvas(1920,1080),act=stage.getContext('2d')
function figure(b){
 const pull=E(17.58,21.77,b),retreat=cue(22.18,25.18,b)
 const breakaway=cue(25.03,31.89,b),fall=E(31.62,37.58,b)
 const lean=.26+.68*cue(19.21,24.41,b)-.29*breakaway+.15*fall
 const o=opts(b+5,lean,true,1)
 const angle=.062-.14*pull+.16*retreat+.049*sin(PI*breakaway)-.335*fall
 const sc=(4.36*pow(1.37/4.36,pull)-.79*retreat)*(1+.42*breakaway-.19*fall)
 const x=800+252*pull-173*retreat+61*breakaway-91*fall,y=450-82*pull-141*retreat+51*breakaway+262*fall
 act.save();act.setTransform(1.2,0,0,1.2,0,0);act.lineJoin=act.lineCap='round'
 act.clearRect(-6,-6,1612,912)
 act.translate(x,y);act.rotate(angle);act.scale(sc,sc)
 dancer(act,o,b,3.02+E(21.03,25.43,b)+.15*breakaway)
 act.restore()
 return {x,y,angle,sc,o}
}
function plane(g,b){
 const pull=E(17.58,21.77,b),rise=cue(22.01,25.1,b),spin=cue(25.73,31.97,b)
 const tilt=E(31.32,36.87,b),gone=E(33.58,39.63,b),night=E(33.14,37.87,b)
 const hit=kick(b,20)+kick(b,22)+kick(b,24)+kick(b,26)+kick(b,30)+kick(b,32)
 const {x,y,sc,angle,o}=figure(b)
 const base=grad(g,[0,0],[0,900],W,'#F5EEFF','#DED7FF')
 field(g,base)
 fade(g,night,()=>{field(g,K);sky(g,b)})
 const pivot=[x,y],size=199+98*rise+62*spin
 fade(g,pull*(1-.69*tilt),()=>{
    bloom(g,[800,447],937,676,V,.19)
    const drape=(u,j)=>{
       const a=1.01*PI*u+.04*j+.038*b
       const x=775+cos(a)*(745+11*j),y=513+sin(a)*(367+.72*j)+23*j
       return [x,y]
    }
    for(let j=0;j<25;j++){
       const route=sample(114,u=>drape(u,j),0,2)
       path(g,route,j%6?'#8D75DE50':V,j%6?1.23:1.81)
    }
    const world=set(g,{az:-.27-.45*spin,el:.16+.12*spin,roll:-.24+.33*spin,d:2050,cy:520})
    for(let i=0;i<34;i++){
       const h=i*94-1810
       path(g,[world.p(h,-2190,-652),world.p(h,1870,-652)],i%4?'#886AF829':'#674DB79F',i%4?1.2:1.82)
    }
    for(let j=0;j<3;j++){
       const a=.12*b+j*2.09
       const r=size+14*j
       const point=t=>[x+r*cos(t),y+r*sin(t)]
       path(g,sample(72,point,a,a+1.86),tilt>.78?L:D,2.02)
       star(g,point(a),8+4*hit,tilt>.78?L:D)
    }
    for(let j=0;j<54;j++){
       const a=T*j/54+.57*spin+.09*b,r=size+47
       path(g,[[x+r*cos(a),y+r*sin(a)],[x+(r+(j%6?9:26))*cos(a),y+(r+(j%6?9:26))*sin(a)]],j%6?V:D,j%6?1.5:3)
    }
    const floorZ=811-25*sin(PI*spin)+14*hit
    for(let j=0;j<12;j++){
       const c=j%3?'#7A51E894':V
       g.beginPath();g.ellipse(x-65,floorZ,156+j*32,15+j*5,0,0,T)
       g.strokeStyle=c;g.lineWidth=j%3?1.34:1.98;g.stroke()
    }
 })
 const lock=E(32.04,35.48,b)
 const axis=[mix(281+90*spin,800,lock),mix(447+101*sin(.61*b)*pull,450,lock)]
 fade(g,pull*(1-gone),()=>{
    for(let j=-1;j<=1;j++){
       
       const v=sample(58,u=>{
          const p=lerp(axis,pivot,u)
          return [p[0],p[1]+(62*j+41*sin(b*.41))*sin(u*PI)]
       })
       path(g,v,j?V:K,j?1.4:2.7)
       star(g,v[36],9,j?V:K)
    }
 })
 // Segmented optical memory. Every other stave slips in the opposite
 // direction. A thin near facet remains where the image was taken away.
 const count=18
 const line=50
 if(b<25.01)g.drawImage(stage,0,0,1600,900)
 else for(let j=0;j<count;j++){
   const order=[10,15,8,1,12,3,17,6,0,14,9,4,13,16,7,2,11,5][j]
   const sign=j%2===0?-1:1
   const delay=25.58+order*.54
   const u=cue(delay,delay+2.52,b)
   const k=E(delay-.57,delay+.46,b)
   const yy=line*j
   const dx=sign*1537*u,dy=(j-9)*37*u
   const w=1-.93*sin(PI*u*.68)
   const level=1-S(.57,1,u)
   fade(g,level,()=>{
      g.translate(x+dx,yy+25+dy);g.rotate(sign*u*(.071+.036*abs(j-8)))
      g.scale(w,1+u*.54)
      fade(g,k,()=>{
        const color=grad(g,[-630,0],[650,0],'#7155CA00',W+'9F','#9B7AFA7A','#8F6CF9C1','#5940CA00')
        g.fillStyle=color;g.fillRect(-610,-25,1240,50)
        path(g,[[-575,-25],[521,-25]],'#9272FFC7',1.7)
        path(g,[[-521,25],[575,25]],'#FFFFFFB7',2.3)
      })
      g.drawImage(stage,0,j*60,1920,60,-x,-25,1600,50)
      if(k>0){
        const a=sign*mix(-456,538,S(delay-.52,delay+1.51,b))
        gleam(g,[a,-25],k,.8)
      }
   })
   fade(g,u*(1-gone),()=>path(g,[[x-123-sign*113,yy],[x+51+sign*278,yy]],'#8F6BFFAB',1.65))
 }
 const energy=E(32.5,38.17,b)
 if(b<38.23)nova(g,x,y,16*sc*(1-.77*energy),true)
 fade(g,pull,()=>nova(g,axis[0],axis[1],26,false))
 bloom(g,pivot,220,13,R,.29*(1-energy))
}

// The extracted rows no longer carry the portrait. They try once more
// to meet in perspective; the focal point stays behind when they turn.
function empty(g,b){
 const swing=cue(36.55,40.26,b),open=cue(40.09,44.59,b)
 const hit=kick(b,38)+kick(b,40)+kick(b,42)+kick(b,44)
 const {p}=set(g,{az:-.069-.73*swing+.88*open,el:.09-.31*open,roll:-.035+.152*swing-.64*open,d:2171-633*swing+911*open,focal:1660})
 const ref=p(0,0,0)
 const vv=[]
 for(let j=0;j<18;j++){
   const sign=j%2?1:-1
   const q=j/17
   const i=j-8.5
   const grow=E(35.48+q*1.26,38.31+q*.73,b)
   const slide=E(39.79+q*1.19,43.69+q*1.19,b)
   const y=i*(50+5*swing+158*slide)
   const x=((6.7*i*i+35)*sign)*swing+slide*sign*1712
   const z=i*106*swing
   const w=580*grow,h=19*grow
   const a=.69*(swing-open)+.12*i*slide,ra=.11*i*open+.42*slide
   function at(u,v,d=0){
      return p(x+u*cos(a)-d*sin(a),y+v*cos(ra)-u*sin(ra),z+u*sin(a)+d*cos(a)+v*sin(ra))
   }
   vv.push([z,()=>{
      const tl=at(-w,-h),tr=at(w,-h),br=at(w,h),bl=at(-w,h)
      const tint=grad(g,tl,br,'#9472FE31','#8663EE6D','#C3B5FF54','#41297773','#6850C94F')
      path(g,[tl,tr,br,bl],tint)
      path(g,[tr,at(w,-h,9),at(w,h,9),br],L)
      path(g,[bl,br,at(w,h,9),at(-w,h,9)],'#6441B8')
      path(g,[tl,tr],'#DFD6FF',1.9)
      const marker=at(w*sign*sin(2.2*b-j*.28),-h)
      gleam(g,marker,.62*grow,.73)
      if(j%3===1)for(let n=0;n<33;n++){
         const m=mix(-w,w,n/32)
         path(g,[at(m,h),at(m,h*(n%4?.68:-.1))],n%4?L:W,1.6)
      }
   }])
 }
 vv.sort((a,b)=>a[0]-b[0])
 fade(g,1-S(43.39,45.73,b),()=>sky(g,b))
 for(const [z,draw] of vv)draw()
 bloom(g,ref,283+87*hit,15,L,.56*hit)
 nova(g,800,450,24+8*hit,false)
}
module.exports=function loss(g,f,n){
 const b=f*13/360
 g.save();field(g,K)
 if(b>=46){nova(g,800,450,24,false);g.restore();return}
 if(b<18.03)stop(g,b)
 if(b>16.4&&b<38.68){
   // Match the new pendant to the old emitting point through a white flare.
   fade(g,E(16.5,18,b),()=>plane(g,b))
 }
 if(b>=35.48){
   const u=E(35.48,38.49,b)
   fade(g,u,()=>{field(g,K);empty(g,b)})
 }
 g.restore()
}
