'use strict'
// The clockwork nave. A disc on the spindle, seen end-on, is also a station arch.
const PI=Math.PI,TAU=PI*2,C=Math.cos,S=Math.sin,lim=x=>Math.max(0,Math.min(1,x))
const ramp=(a,b,x)=>{const u=lim((x-a)/(b-a));return u*u*(3-2*u)}
const W='#fff5d8',R='#ff4a32',G='#e4c78c',A='#9acbc7'
let atlas
function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function pen(c,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function arc(c,x,y,r,col,w=1,a=0,b=TAU){
  c.beginPath();c.arc(x,y,r,a,b);pen(c,col,w)
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function line(c,x,y,x1,y1,col,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);pen(c,col,w)
}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function glow(c,x,y,r,col,alpha=1){
  if(r<.1||alpha<=0)return
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(.22,col+'5e');g.addColorStop(1,col+'00')
  c.save();c.globalAlpha*=lim(alpha);c.globalCompositeOperation='lighter';dot(c,x,y,r,g);c.restore()
}
function ticks(c,r,n,sz,a,b,col,w=1){
  c.beginPath()
  for(let j=0;j<n;j++){
    let q=a+(b-a)*j/n,d=r-sz*(j%10===0?1:j%5===0?.65:.34)
    c.moveTo(r*C(q),r*S(q));c.lineTo(d*C(q),d*S(q))
  }
  pen(c,col,w)
}
function archSprite(makeCanvas){
  if(atlas)return atlas
  // A single engraved plate. 3D view scales it by f/z, just like the windows
  // printed on the paper in the previous sequence.
  const im=makeCanvas(1440,1152), c=im.getContext('2d')
  c.scale(1.5,1.5);c.translate(480,408)
  const brass=stops(c.createLinearGradient(-390,0,390,0),['#664a2e','#d5ba83','#f7dfae','#8a6637','#ebce93','#5d462a'])
  for(let k of [-1,1]){
    c.save();c.scale(k,1)
    c.beginPath();c.moveTo(0,-369);c.arc(0,0,369,-PI/2,0);c.lineTo(369,354);c.lineTo(287,354)
    c.lineTo(287,0);c.arc(0,0,287,0,-PI/2,true);c.closePath()
    c.fillStyle=stops(c.createLinearGradient(0,-390,0,360),['#253232','#081314','#112425','#040d0f']);c.fill()
    const steel=stops(c.createLinearGradient(284,0,367,0),['#030e10','#50908b','#0b191c','#162827','#735635','#162523','#041115'])
    box(c,286,-8,82,369,steel)
    for(let i=287;i<372;i+=9)line(c,i,0,i,355,i===287?W:'#c5a37388',1.25)
    for(let y of [-14,13,278,296,325]){
      box(c,274,y,108,16,'#091415');box(c,273,y,110,3,brass)
      box(c,277,y+6,101,1,'#a07c40');box(c,273,y+13,110,2,brass)
    }
    for(let j=0;j<7;j++)dot(c,286+j*14,6,2,G)
    for(let j=0;j<4;j++){
      let x=323,y=55+j*60
      c.beginPath();c.moveTo(x,y-24);c.lineTo(x-12,y);c.lineTo(x,y+24);c.lineTo(x+12,y);c.closePath();c.fillStyle='#0c1518';c.fill();pen(c,brass,1.8)
      dot(c,x,y,3,G)
    }
    for(let i=0;i<20;i++){
      c.save();c.rotate(-PI*(i+.5)/40);arc(c,330,0,11,brass,1.3);dot(c,330,0,2.6,brass)
      line(c,315,0,304,0,G,1);line(c,346,0,365,0,'#e6c994a0',1.4);c.restore()
    }
    for(let i=0;i<7;i++){
      c.save();c.rotate(-(i+.5)*PI/14);c.beginPath();c.moveTo(289,-51);c.bezierCurveTo(289,-15,269,-15,269,0)
      c.bezierCurveTo(269,15,289,15,289,51);pen(c,brass,2.3);dot(c,269,0,4,G);c.restore()
    }
    c.restore()
  }
  for(let r of [285,290,295,311,314,345,350,363,369])arc(c,0,0,r,brass,r===285?4:r===350?3:1.25,PI,TAU)
  ticks(c,310,180,14,-PI,0,'#eece99bc')
  for(let s of [-1,1]){
    c.save();c.scale(s,1)
    line(c,223,-216,223,-107,G,1.3);line(c,226,-209,226,-120,G,1)
    for(let z of [5,15,24]){box(c,224-z,-106+z,z*2,3,G)}
    box(c,212,-80,24,44,'#261b11');box(c,215,-79,18,42,W)
    for(let x of [216,224,232])line(c,x,-80,x,-37,'#74562e',1.4)
    box(c,210,-38,28,3,G);dot(c,224,-30,3.7,G);glow(c,224,-58,79,'#ffab46',.46)
    c.restore()
  }
  // Hanging dial at the apex, set into the keystone.
  dot(c,0,-267,53,'#0a1212');arc(c,0,-267,51,G,3.3);arc(c,0,-267,46,G,1.4)
  c.translate(0,-267);ticks(c,42,60,10,0,TAU,W,1.45);line(c,0,0,-20,-15,W,2.6);line(c,0,0,25,-22,R,2.7)
  dot(c,0,0,3.3,G)
  atlas=im;return im
}

function corridor(c,t,makeCanvas){
  c.save()
  const u=lim(t/7.60+.11*S(PI*lim(t/7.60))),v=lim((t-7.60)/3.464),w=lim((t-11.064)/5.532),l=lim((t-16.596)/5.304)
  const damp=ramp(.39,.9,l), time=t/.461
  const vign=stops(c.createRadialGradient(800,389,40,790,440,920),
    ['#163437','#0d2327','#071418','#03080c'])
  box(c,0,0,1600,900,vign)
  c.translate(800,450);c.lineCap='round';c.lineJoin='round'
  function light(x,y,col,r=5,amp=1){
    glow(c,x,y,r*14,col,.38*amp);glow(c,x,y,r*4,col,.92*amp);dot(c,x,y,r,col);dot(c,x,y,r*.43,W)
  }
  // Copper rod gradient is perpendicular to the projected endpoints.
  function rod(p,q,h,j){
    const [x,y]=p,[X,Y]=q,a=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y)
    c.save();c.translate(x,y);c.rotate(a)
    c.beginPath();c.moveTo(0,-h);c.lineTo(L,-j);c.lineTo(L,j);c.lineTo(0,h);c.closePath()
    const metal=stops(c.createLinearGradient(0,-h,0,h),['#120b07','#bc9c70','#ffe2ac','#836138','#302313','#171410','#785936','#a39063','#0d1614'])
    c.fillStyle=metal;c.fill()
    for(let y0 of [-1,-.61,.62,1])line(c,0,h*y0,L,j*y0,'#ffe4ae88',1)
    c.restore()
  }
  const notch=q=>32*Math.max(0,1-Math.abs(q-.397)/.024)+38*Math.max(0,1-Math.abs(q-.466)/.024)+96*Math.max(0,1-Math.abs(q-.555)/.041)
  if(t<7.60){
    // Start almost orthographic, sweep in and bank toward the axis.
    const k=ramp(0,1,u),a=1.245-.86*k,d=5800*Math.pow(695/5800,k),f=d*(1+.32*k)
    const z0=670*u*u,sy=S(a),cy=C(a)
    c.rotate(-.23+.39*k)
    function proj(x,y,z){
      const s=f/Math.max(18,d+cy*(z-z0)-sy*x)
      return [(x*cy+(z-z0)*sy)*s,(y-104*k)*s+87*k,s]
    }
    function plot(z,r,lo,hi,n,stroke,width,fill=false){
      c.beginPath()
      for(let j=0;j<=n;j++){
        const q=lo+(hi-lo)*j/n,rad=typeof r==='number'?r:r(j/n)
        const p=proj(rad*C(q),rad*S(q),z)
        if(j)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])
      }
      if(fill){c.fillStyle=fill;c.fill()}
      pen(c,stroke,width)
    }
    const first=Math.max(-8,Math.ceil((z0+(382*sy-d)/cy)/130+.5))
    for(let j=18;j>=first;j--){
      const z=(j-.5)*130,p=proj(0,0,z),q=proj(0,0,z+130)
      const active=j===0||j===1
      if(p[0]>1240||p[0]<-1650)continue
      const co=j%2===0?W:R,birth=ramp(j-.5,j+1.2,1.14+15*u*u)
      const hi=j<0?0:active?1:birth*(1-ramp(1.1,5,1+15*u*u-j))
      c.save()
      c.globalAlpha=lim((active?1:.42+.48*hi)*ramp(0,175,d+cy*(z-z0)-375*sy))
      rod(p,q,13*p[2],13*q[2])
      const glass=stops(c.createLinearGradient(p[0]-118*p[2],-320,p[0]+224*p[2],268),
        ['#3d8f9213','#53797713','#b7e8e738','#427b7b0a','#a4b9c219'])
      plot(z,375,0,TAU,122,'#a7d3c9b3',1.7,glass)
      plot(z,368,0,TAU,120,'#b9d1bd7f',.8)
      plot(z,373,-2.2+u*.72,-1.53+u*.72,24,'#e4eecbe1',2.2)
      plot(z,375,.72+u,.95+u,12,'#fde0a9c5',1.3)
      for(let r of [82,263,269,321,347])plot(z,r,0,TAU,94,'#bed3c060',.85)
      c.beginPath()
      for(let n=0;n<120;n++){
        const th=n*PI/60+t*.44+j*.04,X=C(th),Y=S(th),rr=n%5===0?343:354
        let s=proj(363*X,363*Y,z),e=proj(rr*X,rr*Y,z)
        c.moveTo(s[0],s[1]);c.lineTo(e[0],e[1])
      }
      pen(c,'#ffe0ae90',1.14)
      if(hi>.001){
        const a0=(j%2?.5:-.5)*PI-.65*t*k,bl=active?1:ramp(j+.58,j+1.8,1.14+u*u*15)
        if(bl>.001){
          plot(z,q=>277+notch(q*bl),a0,a0-PI*bl,128,co+'3e',8*hi)
          plot(z,q=>277+notch(q*bl),a0,a0-PI*bl,128,co,3.25*hi)
          const b=proj((277+notch(bl))*C(a0-PI*bl),(277+notch(bl))*S(a0-PI*bl),z)
          light(...b.slice(0,2),co,5*hi*b[2])
        }
      }
      plot(z,33,0,TAU,44,G,1.9,'#132121');plot(z,23,0,TAU,32,'#9c794a',4)
      plot(z,12,0,TAU,30,G,1,hi>.45?co:'#877045')
      if(hi>.45)glow(c,p[0],p[1],71,co,.41)
      c.restore()
    }
    const near=(first-.5)*130
    const edge=proj(0,0,near),tail=proj(0,0,near-3500)
    rod(edge,tail,13*edge[2],Math.min(290,13*tail[2]))
    if(t>3.6){
      // Four individual transfers down the shared spindle.
      for(let j=0;j<4;j++){
        const g=(t-3.66-.93*j)/.91
        if(g<0||g>1)continue
        const q=proj(0,0,z0+130*(g*3-2.5))
        c.save();c.globalAlpha=S(PI*g);light(q[0],q[1],j%2?R:W,7+.5*j);c.restore()
      }
    }
  }else if(t<16.596){
    const church=t>=11.064
    const p=church?w:v,f=church?662:503
    const z0=church?2740*w+600*w*w:2160*v+436*v*v
    const yaw=church?-.033*S(w*PI):.134*C(v*PI)
    const cx=church?-80*C(w*PI):136*S(1.4+v*4.29)
    const cy=church?257-150*w:91+100*S(v*PI)
    const shiftX=f*yaw,shiftY=church?158-71*w:11
    c.rotate(church?-.041*S(w*PI*2):.16-1.22*S(v*PI)*S(PI*.55*v+.23))
    function at(x,y,z){
      let s=f/Math.max(20,z-z0)
      return [(x-cx)*s+shiftX,(y-cy)*s+shiftY,s]
    }
    function beam(x,y,X,Y,col,size){
      const p=at(x,y,z0+35),q=at(X,Y,z0+4200)
      line(c,p[0],p[1],q[0],q[1],col,size)
    }
    glow(c,shiftX,shiftY,392,church?'#edbb75':'#64d2dd',.47)
    if(church){
      const floor=at(-500,349,z0+4700)[1]
      box(c,-1300,floor-52,2600,1200,stops(c.createLinearGradient(0,floor-52,0,495),['#56463100','#392d20','#131e21','#071416','#030b0f']))
    }
    for(let j=0;j<(church?29:14);j++){
      const a=church?PI+j*PI/28:j*PI/7,r=j%2===0?305:359
      beam(r*C(a),r*S(a),r*C(a),r*S(a),j%2===0?'#c0dbc644':'#ffc88a58',j%3===0?3:1)
    }
    if(church){
      for(let x of [-265,-212,-178,-121,-115,-86,-48,0,48,86,115,121,178,212,265]){
        beam(x,349,x,349,Math.abs(x)===115?'#ffe4a9c0':'#bc9c7550',Math.abs(x)===115?4:1.55)
      }
    }
    const interval=church?264:174,count=church?12:16,first=Math.floor(z0/interval)+1
    if(!church){
      const tip=at(0,0,z0+35),end=at(0,0,z0+3900)
      rod(tip,end,11*tip[2],11*end[2])
    }
    for(let j=first+count;j>=first;j--){
      const z=j*interval,D=z-z0,[x,y,s]=at(0,0,z)
      if(D<43)continue
      const alpha=ramp(43,185,D)*(1-ramp(count*interval*.61,count*interval,D))
      const col=j%2?R:W
      c.save();c.globalAlpha=alpha
      if(church){
        c.drawImage(archSprite(makeCanvas),x-480*s,y-408*s,960*s,768*s)
        for(let k=0;k<5;k++){
          const a=at(-270,349,z+k*interval/5),b=at(270,349,z+k*interval/5)
          line(c,a[0],a[1],b[0],b[1],k?'#ccb98b35':'#ffe5b5a1',k?.75:1.9)
        }
        for(let q of [-1,1]){
          const A0=at(q*224,-57,z),A1=at(q*224,346,z)
          glow(c,A0[0],A0[1],108*s,'#ffc377',.2)
          glow(c,A1[0],A1[1],40*s,'#ffc377',.13)
        }
      }else{
        const q=at(0,0,z+interval)
        rod([x,y],q,11*s,11*q[2])
        c.translate(x,y);c.scale(s,s)
        arc(c,0,0,364,'#babda588',1.4);arc(c,0,0,369,'#b8d8d1',1.15)
        arc(c,0,0,299,'#d5eae54b',7);arc(c,0,0,314,'#8abab47b',1.8)
        const a=j*.32-t*.79
        ticks(c,351,120,25,a,a+TAU,'#e2d3a99e',1.35)
        for(let i=0;i<7;i++){
          const b=a+i*TAU/7
          line(c,32*C(b),32*S(b),345*C(b),345*S(b),'#f1e6b93d',.73)
          arc(c,0,0,363,col,3.3,b,b+.18)
        }
        c.beginPath()
        for(let n=0;n<=132;n++){
          const b=n/132,a0=a-b*PI,r=267+notch(b)
          c.lineTo(C(a0)*r,S(a0)*r)
        }
        pen(c,col+'29',9);pen(c,col,1.9)
        dot(c,0,0,31,'#071717');arc(c,0,0,31,G,3);arc(c,0,0,26,G,1)
        ticks(c,24,48,6,0,TAU,G)
        dot(c,0,0,12,col);glow(c,0,0,72,col,.34)
      }
      c.restore()
    }
    // Two traces carry the latent one-turn delay through the nave.
    for(let k=0;k<2;k++){
      const color=k?R:W,lead=church?452+82*S(w*PI*2+k*.3):366+90*S(v*3+k)
      let head
      c.beginPath()
      for(let j=96;j>=0;j--){
        const d=lead+j*13.8
        const phase=(d*.0034+time*.28-k*.48)
        const x=church?((k?1:-1)*103+67*S(phase)):215*C(phase+k*PI)
        const y=church?302-231*ramp(.39,.94,w)+11*S(phase*2):215*S(phase+k*PI)
        const r=at(x,y,z0+d)
        c.lineTo(r[0],r[1]);if(!j)head=r
      }
      pen(c,color+'1e',14);pen(c,color+'60',5);pen(c,color,2)
      light(head[0],head[1],color,6*head[2])
    }
    for(let i=0;i<335;i++){
      const z=((i*107.231-z0)%2360+2360)%2360
      if(z<110)continue
      const r=134+117*C(i*1.75),a=i*87.43+t*.052,rp=at(r*C(a),r*S(a),z0+z)
      if(Math.abs(rp[0])<930&&Math.abs(rp[1])<650){
        dot(c,rp[0],rp[1],.38+.36*rp[2],i%4?'#ffda969a':'#fffce2')
      }
    }
  }else{
    // Coaxial collapse: concentric rows of window tracery interlock, then fall away.
    const k=ramp(0,.69,l),roll=(1-(1-k)**2)*1.46
    const radius=292-100*damp
    const y=66*(1-ramp(0,.34,l))
    c.translate(0,y);c.rotate(roll)
    for(let j=0;j<20;j++){
      const h=j/19, size=radius*(.2+h*2.54)
      const r=size*(1-damp)+radius*damp
      const color=j%2?R:W
      c.save();c.rotate(j*.174+S(roll)*h*1.95)
      c.globalAlpha=(1-ramp(.29+h*.22,.61+h*.24,l))*(.33+.49*h)
      if(c.globalAlpha<.002){c.restore();continue}
      arc(c,0,0,r,A+'70',1.8);arc(c,0,0,r+5,G+'67',.9)
      ticks(c,r,120,22,0,TAU,'#e1d1a67e',1.4)
      const n=8
      for(let m=0;m<n;m++){
        c.rotate(TAU/n)
        arc(c,0,0,r-12,color,2.3,0,.28)
        c.beginPath();c.moveTo(r*C(.395),-r*S(.395))
        c.bezierCurveTo(r*.82,-r*.18,r*.61,-r*.16,r*.58,0)
        c.bezierCurveTo(r*.61,r*.16,r*.82,r*.18,r*C(.395),r*S(.395))
        pen(c,color+'c8',1.4)
        dot(c,r*.58,0,2.55,color)
      }
      c.restore()
    }
    const rem=ramp(.22,.67,l)
    c.save();c.globalAlpha=rem
    for(let r of [radius-5,radius,radius+8])arc(c,0,0,r,W+'43',1.05)
    arc(c,0,0,radius,W+'31',13);arc(c,0,0,radius,W,2.78)
    c.restore()
    for(let j=0;j<2;j++){
      const a=PI*j-4.2+5.89*k+.35*damp,r=radius+(1-damp)*((j?32:-72)+132*S(k*TAU))
      const co=j?R:W
      c.save();c.globalAlpha=1-ramp(.49,.94,l)
      arc(c,0,0,r,co,4.6,a-2.38*(1-damp),a)
      light(C(a)*r,S(a)*r,co,9,1)
      c.restore()
    }
  }
  c.restore()
}
module.exports=corridor
