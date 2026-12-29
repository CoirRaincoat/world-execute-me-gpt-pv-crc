'use strict'
// RUNTIME B. The contact feeds the carrier, the phase wheel and then a pair
// of year selectors. Keep the pendant's original optical axis into reel C.
const {glyph}=require('./glyph.cjs')
const {glow}=require('../../src/light6.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {cue,S}=require('../../src/space5.cjs')
const coil=require('./bcurrent.cjs'),vision=require('./bvision.cjs'),years=require('./byears.cjs')
const dragon=require('../../src/dragon.cjs')
const {PI,cos,sin,abs,pow}=Math
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const col=[W,L,V,K]
const clamp=x=>Math.min(1,Math.max(0,x)), mix=(x,y,t)=>x+(y-x)*t
function ease(a,b,f){const t=clamp((f-a)/(b-a));return t*t*t*(10+t*(6*t-15))}

function fill(g,c){g.fillStyle=c;g.fillRect(0,0,1600,900)}
function line(g,x1,y1,x2,y2,c,w=4){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function circle(g,x,y,r,c){
  g.beginPath();g.arc(x,y,Math.max(0,r),0,2*PI)
  if(c){g.fillStyle=c;g.fill()}
}
function cubic(a,b,c,d,t){return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t*t*t*d}

// The switch is anchored to the wire, even as the camera tracks the pulse.
function current(g,f){
  if(f<37)fill(g,K)
  else coil(g,f)
  const pan=cue(28,56,f,.28,.36),x=1679*pan,y=686-152*pan
  const on=ease(-2,17,f),a=.52*(1-on),end=331-1176*ease(17,56,f)
  g.save();g.translate(x,y)
  if(f<37)line(g,-2000,0,331,0,W,5)
  g.save();g.globalAlpha=S(0,9,f)
  line(g,555,0,1210,0,W,5);line(g,555,0,555-224*cos(a),-224*sin(a),R,13)
  nova(g,555,0,19,false)
  g.restore()
  // The receiver dims during contact. The outgoing light leaves the wire.
  g.save();g.globalAlpha=1-.90*S(13,17,f)*(1-S(19,25,f))
  nova(g,331,0,19,false)
  g.restore()
  if(f>15&&f<37){
     line(g,end,0,331,0,R,6+14*pan)
     g.save();g.globalAlpha=S(15,17,f);nova(g,end,0,18,true);g.restore()
  }
  // The thread from the preceding reel opens a window over the shoulder.
  if(f<26){
    const z=S(0,26,f)
    g.beginPath();g.rect(0,-695*z,1600,915*z);g.clip()
  }
  g.translate(1160,425-y);g.scale(1.36,1.36);g.translate(-920,-428)
  dragon(g,f/88,col,ctx=>{
    line(ctx,921,523,921,534,K,4)
    nova(ctx,921,552,20,false)
  })
  g.restore()
}

// Inset facets only become visible on the close shot, across the match cut.
function facets(g,f){
 const strength=cue(747,758,f)*(1-cue(792,836,f))
 if(strength<=0)return
 g.save()
 g.globalAlpha=strength
 const at=[0,9],corners=[0,.063,.14,.205,.28,.37,.50,.64,.81,1]
 const color=['#FF9263','#FF6940','#FFAF7A','#FF8B58','#EE4622','#FF632E','#D72825','#E43522','#FF612D']
 for(let s of [-1,1]){
   for(let i=0;i<9;i++){
     const a=half(corners[i]),b=half(corners[i+1])
     g.beginPath();g.moveTo(0,9);g.lineTo(s*a[0]*.985,9+(a[1]-9)*.985);g.lineTo(s*b[0]*.985,9+(b[1]-9)*.985)
     g.fillStyle=color[s===1?(i+6)%9:i];g.closePath();g.fill()
   }
 }
 g.beginPath();g.moveTo(0,-66);g.lineTo(161,-78);g.lineTo(143,30)
 g.lineTo(0,159);g.lineTo(-143,30);g.lineTo(-161,-78);g.closePath()
 const q=g.createLinearGradient(0,-82,0,159);q.addColorStop(0,'#FA4614');q.addColorStop(1,'#FF7945')
 g.fillStyle=q;g.fill();g.clip()
 const pass=(f-757)*17-400
 g.fillStyle='#FFFFFA60';g.transform(1,0,-.52,1,pass,0);g.fillRect(-49,-250,45,500);g.fillRect(3,-250,11,500)
 g.restore()
}

// Follow the two ends of the timeline as they draw one shared figure.
// The same silhouette is mounted on the ear chain in the pullback.
function half(t){
  let a,b,c,d
  if(t<=.5){
    a=[0,-101];b=[117,-310];c=[350,-152];d=[225,38]
    t*=2
  }else{
    a=[225,38];b=[164,132];c=[55,179];d=[0,240]
    t=2*t-1
  }
  return [cubic(a[0],b[0],c[0],d[0],t),cubic(a[1],b[1],c[1],d[1],t)]
}
const route=Array.from({length:241},(_,i)=>half(i/240))
function jewel(g){
 g.beginPath();g.moveTo(0,-101)
 for(let i=1;i<=240;i++)g.lineTo(-route[i][0],route[i][1])
 for(let i=239;i>=0;i--)g.lineTo(route[i][0],route[i][1])
 g.closePath();g.fillStyle=R;g.fill()
}
// Two opposing filaments turn to reveal the empty centre between them.
// The tips meet on the sung stress. All fibres follow the pendant rim.
function join(g,f,anchors){
 if(!anchors)fill(g,W)
 const open=S(646,696,f),form=cue(674,733,f,.48,.43)
 const twist=(1-form)*PI*1.27
 const sweep=S(683,735,f),drawn=S(648,698,f)
 const frost=S(737,758,f),locked=S(743,758,f)
 g.save();g.translate(800,450)
 // The two residues from the calendar travel on intersecting rays.
 // The half profiles build up between them. As the paired rays coincide
 // the glass condenses around their common edge.
 const dial=S(648,677,f)*(1-S(709,752,f))
 const pivot=(1-form)*.34*sin(PI*(f-648)/70)
 if(dial>0){
   g.save()
   g.rotate(pivot)
   glow(g,-240,50,590,'#FF9966',.15*dial)
   glow(g,240,50,590,'#9375FF',.16*dial)
   for(const side of [-1,1]){
      const x0=side*mix(276,132,form)
      const radius=mix(39,194,S(650,684,f))-65*form
      const cold=side===1
      const color=cold?'#5A469E':'#E56342'
      const sweep=cold?PI:0
      for(let j=0;j<4;j++){
         const q=radius+j*24
         const a=PI*(.27+.64*S(649+j*4,686+j*4,f))
         g.beginPath();g.arc(x0,-38*form,q,sweep-a,sweep+a)
         g.globalAlpha=(j===0?.55:.32-j*.056)*dial
         g.strokeStyle=color;g.lineWidth=j===0?2:1.4;g.stroke()
      }
      g.globalAlpha=dial*.62
      line(g,side*816,-38*form,x0,-38*form,color,1.36)
      for(let j=0;j<10;j++){
         const x=x0+side*(12+21*j)
         if(j>0)line(g,x,-38*form-3,x,-38*form+(j%3===0?10:4),color,1.22)
      }
   }
   g.restore()
 }
 for(const s of [-1,1]){
    const a=anchors?anchors[s===-1?1:0]:[800+276*s,450,1]
    const X=a[0]-800,Y=a[1]-450
    function cord(u,l){
       const [hx,hy]=half(u)
       const theta=PI*(u-.5)+twist*(.88*u+.14)
       const rad=(68+61*sin(u*PI))*open
       const beam=sin(PI*u)
       const cross=(1-frost)*l*beam*(74-33*form)
       const z=sin(theta*1.5+l*2)*rad*(1-form)*1.27+cross*.44
       const h=1/(1-z/1210)
       const x=mix(X+s*(cos(theta)*rad*1.55+beam*39)*open,hx*s,form)
       const y=mix(Y+rad*(1.46*sin(theta)+.41*s*sin(PI*u+twist)),hy,form)
       return [(x+s*cross*cos(theta-.75))*h,(y+cross*sin(theta*1.43))*h,h]
    }
    // A ruled surface connects adjacent fringes of the same fibre.
    if(form>.04&&locked<1){
      g.save()
      g.globalAlpha=.165*form*(1-locked)
      g.beginPath()
      for(let j=0;j<=96;j++){
         const [x,y]=cord(j/96,-1)
         j?g.lineTo(x,y):g.moveTo(x,y)
      }
      for(let j=96;j>=0;j--){
         const [x,y]=cord(j/96,1);g.lineTo(x,y)
      }
      const tinge=g.createLinearGradient(0,-185,0,205)
      tinge.addColorStop(0,s===1?L:'#FF936D')
      tinge.addColorStop(.38,s===1?V:R)
      tinge.addColorStop(1,s===1?L:'#FFBB9A')
      g.closePath();g.fillStyle=tinge;g.fill();g.restore()
    }
    const count=12
    for(let j=0;j<count;j++){
       const alpha=(j/(count-1)-.5)*2
       const tip=1-.10*Math.abs(alpha)*(1-drawn)
       const range=drawn*tip
       g.beginPath()
       for(let i=0;i<=96;i++){
         const v=cord(i/96*range,alpha);g.lineTo(v[0],v[1])
       }
       g.globalAlpha=(.31+.43*(j%5===0))*open*(1-locked)
       g.strokeStyle=s===-1?(j%2?'#FF8548':R):(j%3?V:K)
       g.lineWidth=j%5===0?2.8:1.4;g.stroke()
       if(j%4===0)for(let i=0;i<12;i++){
          const t=((i/12+(f-640)*.004+j*.11)%1)*range
          const [x,y,d]=cord(t,alpha)
          circle(g,x,y,(i%4===0?4:2.2)*d,g.strokeStyle)
       }
    }
    g.globalAlpha=1
    // Each argument is a moving braid attached to a parametric fibre. The
    // leading bracket reaches the bottom point just as the setting forms.
    const chars=s<0?'join(me,':'you);'
    const near=S(654,691,f)*(1-S(732,749,f))
    for(let j=0;j<chars.length;j++){
      const lag=(j+1)*.052
      const u=sweep-lag+.26*(1-form)
      if(u<0||u>drawn)continue
      const [x,y,d]=cord(u,1.42),[x1,y1]=cord(u+.002,1.42)
      const mask=near*S(0,.063,u)*S(0,.05,drawn-u)
      const tilt=Math.atan2(y1-y,x1-x)
      glyph(g,chars[s===1?j:chars.length-1-j],x,y,28*d,s===1?'#5734AE':'#D54621',mask,tilt+(s===1?PI:0))
    }
    const q=cord(sweep,0)
    const rr=19*mix(a[2],1,form)*(1-S(734,746,f))
    if(rr>.3){
      // The cool veil dissolves into the warm one at the cusp.
      const cool=s===1
      g.save()
      if(cool)g.globalAlpha=1-S(725,733,f)
      nova(g,q[0],q[1],rr*(cool?1.42:1),!cool)
      g.restore()
    }
 }
 if(f>=731&&f<755){
    const flash=S(731,737,f)*(1-S(737,755,f))
    glow(g,0,236,151,R,flash*.56)
    glow(g,0,236,56,'#FFC095',flash*.82)
 }
 if(frost>0){
   // The colour slides from the bottom along the fibres, condensing into glass.
   g.save();g.globalAlpha=S(737,752,f);jewel(g);facets(g,f);g.restore()
 }
 g.restore()
}
function home(g,f){
  fill(g,K)
  const near=ease(758,796,f),far=ease(813,863,f)
  const scale=9.1*pow(3.8/9.1,near)*pow(1.36/3.8,far)
  const sx=mix(800,1148,far),sy=450+59*near+111*far
  // Same pendulum transform as the reference drawing. Use its actual
  // attachment point as a moving camera pivot on the first pullback.
  const beat=8+(f-758)/86
  const angle=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
  const ax=920+cos(angle)-154*sin(angle),ay=398+sin(angle)+154*cos(angle)
  g.save()
  g.translate(sx,sy);g.scale(scale,scale);g.translate(-mix(ax,921,far),-mix(ay,552,far))
  dragon(g,beat,col,ctx=>{
    line(ctx,921,523,921,544,K,4)
    ctx.save();ctx.translate(921,552);ctx.scale(1/9.1,1/9.1)
    // A continuous dark rim gives the pendant a legible edge against hair.
    jewel(ctx);ctx.strokeStyle=K;ctx.lineWidth=30;ctx.stroke();jewel(ctx);facets(ctx,f)
    ctx.restore()
  })
  g.restore()
  // Match cut out of the paper field, holding the pendant in exactly the
  // same screen position. The emerging chain reveals what the heart is.
  if(f<778){
    const q=ease(758,778,f)
    g.save();g.translate(sx,sy)
    g.beginPath();g.rect(-2500,-2500,5000,5000)
    g.arc(0,0,1120*q,0,2*PI);g.fillStyle=W;g.fill('evenodd')
    g.rotate(angle);g.scale(scale/9.1,scale/9.1);jewel(g);facets(g,f)
    g.restore()
  }
}

function scene(g,f){
 if(f<56)current(g,f)
 else if(f<192)coil(g,f)
 else if(f<222){coil(g,f);vision(g,f)}
 else if(f<428)vision(g,f)
 else if(f<648)years(g,f)
 else if(f<758)join(g,f,f<676?years(g,f):null)
 else home(g,f)
}
const {pin}=require('../../src/blossom7.cjs')
module.exports=function middle(g,f){dragon.withPin(g,pin,()=>scene(g,f))}



