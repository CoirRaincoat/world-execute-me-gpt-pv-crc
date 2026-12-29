// ONE TURN BEHIND. Original silent motion study. Coordinates are in 1600 x 900.
// Draw the same frame in a browser or a headless Canvas 2D renderer.
function makePlotter(canvas, create) {
  const c=canvas.getContext('2d'), W=1600,H=900, sc=canvas.width/W
  const P=Math.PI,T=2*P, C=Math.cos,S=Math.sin,abs=Math.abs
  const ink='#fff6da',red='#ff5035',gold='#ceb078',steel='#a7c7c2'
  const clamp=x=>Math.min(1,Math.max(x,0)),lerp=(a,b,u)=>a+(b-a)*u
  const step=(a,b,t)=>clamp((t-a)/(b-a))
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  const ramp=(a,b,t)=>ease(step(a,b,t))
  const power=x=>x<.5?4*x*x*x:1-4*(1-x)**3
  let seed=18213
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function stamps(ctx,stops){
    for(let i=0;i<stops.length;i++)ctx.addColorStop(i/(stops.length-1),stops[i]);return ctx
  }
  function linear(x,y,u,v,...cols){return stamps(c.createLinearGradient(x,y,u,v),cols)}
  function save(a=1){c.save();c.globalAlpha*=clamp(a)}
  function end(){c.restore()}
  function move(x,y,angle=0,scale=1){c.translate(x,y);c.rotate(angle);c.scale(scale,scale)}
  function disk(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()
  }
  function ring(r,col,lw=1,start=0,stop=T){
    c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(0,0,r,start,stop);c.stroke()
  }
  function seg(x,y,a,b,col,w=1){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function shape(pts,col,line){
    c.beginPath();for(let i=0;i<pts.length;i+=2)i?c.lineTo(pts[i],pts[i+1]):c.moveTo(pts[i],pts[i+1])
    c.closePath();c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.lineWidth=.7;c.stroke()}
  }
  function glow(x,y,r,col,a=1){
    save(a);c.globalCompositeOperation='lighter'
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(.24,col+'55');g.addColorStop(1,col+'00');disk(x,y,r,g);end()
  }
  function label(s,x,y,sz,color,align='center',font='Consolas,monospace'){
    c.fillStyle=color;c.font=sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
  }
  function radial(x,y,r,...cols){return stamps(c.createRadialGradient(x,y,0,x,y,r),cols)}
  const grain=create(512,512), gc=grain.getContext('2d')
  const pixels=gc.createImageData(512,512)
  for(let i=0;i<pixels.data.length;i+=4){
    let v=rand()<.51?255:0;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=rand()*12
  }
  gc.putImageData(pixels,0,0)
  const dust=Array.from({length:550},()=>[rand()*1780,rand()*1000,rand()**3,rand()*T])
  function atmosphere(t){
    box(0,0,W,H,radial(695+130*S(t*.4),315,1060,'#193438','#0a1c21','#030809','#030405'))
    save(.36)
    for(let k of dust){
      const [x,y,a,b]=k
      disk(x-80+34*S(b+t*.17),y-30-17*C(b+t*.23),.3+a*1.25,a>.94?gold:'#627979')
    }
    end()
  }
  function finish(t){
    let g=c.createRadialGradient(800,455,290,800,460,935)
    g.addColorStop(0,'#00000000');g.addColorStop(.6,'#01040627');g.addColorStop(1,'#000002c9')
    box(0,0,W,H,g)
    let i=Math.floor(t*15)
    save(.77);c.translate(-(i*83%512),-(i*79%512))
    box(0,0,W+512,H+512,c.createPattern(grain,'repeat'));end()
  }
  function teeth(r,n,width,offset=0,col='#e1d9b69a',mode=0) {
    save();c.rotate(offset)
    for(let j=0;j<3;j++){
      c.beginPath()
      let d=width*[.25,.47,1][j]
      for(let i=0;i<n;i++){
        if((i%10===0?2:i%5===0?1:0)!==j)continue
        let a=i*T/n,x=C(a),y=S(a)
        c.moveTo(x*r,y*r);c.lineTo(x*(r-d),y*(r-d))
      }
      c.lineWidth=[.75,1,1.5][j]+mode;c.strokeStyle=col;c.stroke()
    }end()
  }
  function slot(r,a,size){
    save();move(C(a)*r,S(a)*r,a+.73)
    disk(0,0,size+1,'#080b0c')
    disk(0,0,size,linear(-size,-size,size,size,'#151b19','#e7cf99','#39372d','#b0a58a'))
    ring(size*.73,'#1c211e',.7);seg(-size*.69,0,size*.69,0,'#070809',1.5);end()
  }
  function dial(t,phase,alpha){
    save(alpha)
    const metal=linear(-315,-305,355,310,'#cfbb8c','#393632','#f3d8a0','#3d3832','#101b1b','#796143','#ffedb7')
    ring(464,'#101919',38);ring(445,metal,2);ring(441,'#51847c6b',.8);ring(456,metal,1)
    teeth(464,420,16,t*.035,'#a8906255')
    ring(408,'#040709',54);ring(430,metal,3);ring(424,'#6c6956',.7)
    ring(384,metal,3);ring(380,'#827a5c',1)
    save();c.rotate(-phase*T)
    teeth(418,300,18,0,'#e4cb9cbf')
    for(let i=0;i<30;i++){
      save();c.rotate(i*T/30)
      label(String(i).padStart(2,'0'),0,-393,11,i===0?ink:'#dac59c')
      if(!(i%5)) {seg(-11,-421,11,-421,ink,1.4);slot(436,-P/2,4.6)}
      end()
    }end()
    shape([-5,-431,5,-431,0,-419],ink)
    ring(370,'#aac0a44a',1);teeth(368,240,8,.4,'#d8c19373')
    for(let i=0;i<8;i++){
      const a=i*P/4
      save();c.rotate(a)
      seg(0,355,0,320,'#b8ceba53',.85)
      seg(-3,344,3,344,gold,.9);seg(-7,351,7,351,'#ddc79b66')
      end()
    }
    ring(315,'#ccd7c027',.75);ring(253,'#ccd7c023',.8)
    ring(184,'#d5d3bc22',.9);ring(46,'#c3cdc236',.8)
    for(let j=0;j<4;j++){
      save();c.rotate(P*j/2)
      seg(0,33,0,252,'#b9d2c027',.7);seg(-4,120,4,120,'#a8beb865',.8);end()
    }
    seg(-11,0,11,0,gold,.75);seg(0,-11,0,11,gold,.75);ring(5,ink,.75)
    for(let k of [-1,1]){
      save();c.scale(k,k)
      for(let j=0;j<6;j++)ring(508+9*j,'#acbcab32',.75,-.32,.32)
      ring(612,'#bbb4954b',1,-.47,.47);teeth(615,240,18,.06,'#beb69142')
      for(let i=-2;i<=2;i++){slot(501,i*.12,4)}
      end()
    }
    end()
  }
  function glass(t,a,full=true){
    save(a)
    const edge=linear(-278,-283,310,256,'#ffedc0','#385456','#83beb3','#e0f8ee','#294541','#dbad75','#a0dedd')
    disk(0,0,375,radial(-74,-107,510,'#02272c16','#1f58601e','#62abb633'))
    ring(376,edge,2.6);ring(372,edge,.7);ring(368,'#c7efe661',.55)
    let d=72*S(t*.52)
    let g=c.createLinearGradient(-370+d,-245,-26+d,40)
    g.addColorStop(0,'#bce8e100');g.addColorStop(.36,'#e5fff404');g.addColorStop(.51,'#e9fff910')
    g.addColorStop(.52,'#f4fff619');g.addColorStop(.84,'#d8fffc00')
    disk(0,0,374,g)
    if(full){ring(373,ink,1.4,-2.6+d*.004,-2.37+d*.004);ring(374,'#befff888',1.2,.15,.74)}
    end()
  }
  // A jewelled carriage and a sprung split metal nib, docked on a radial rail.
  function pen(x,y,a,r,alpha,size=1,hover=0){
    if(alpha<=0)return
    const hot=r?red:ink
    save(alpha);move(x,y,a,size)
    const m=linear(0,-18,0,18,'#172726','#f1cf98','#645e4d','#202220','#393831','#ded4a3','#081113')
    const s=linear(0,-10,0,10,'#3d5557','#d1efdf','#354947','#081011','#748885','#dbd1b1')
    const b=linear(0,-5,0,5,'#382d24','#ffefc2','#8a7048','#332b20')
    save(.63);c.translate(7+18*hover,7+15*hover);shape([0,0,70,-18,203,-26,1540,-21,1540,15,148,21,65,15],'#000405');end()
    box(112,-10,1540,20,s);box(165,-14,1525,3,'#9d906b');box(139,11,1610,2,'#544e39')
    shape([60,-10,111,-24,165,-21,182,-9,182,9,165,21,111,24,60,10],m,'#d7c295')
    box(102,-17,51,34,'#101818');box(101,-16,53,1,ink)
    for(let i=0;i<10;i++)box(106+i*5,-15,1.5,30,i%2?'#b6a371':'#716a57')
    for(let k of [-1,1]){box(60,k*9-1,90,2,'#e5d4a3')}
    box(151,-14,4,28,'#67573c')
    for(let i=0;i<3;i++)box(158+4*i,-12,1,24,'#b9a67b')
    shape([0,0,43,-9,74,-8,74,8,43,9],s,'#efe1bf')
    shape([0,0,42,-3,60,0,42,3],b);seg(0,0,44,0,'#080d0d',1)
    box(42,-11,6,22,m)
    save();c.translate(76,0)
    disk(0,0,21,'#0a1010');ring(19,m,5);ring(14,b,1.8)
    disk(0,0,11,radial(-4,-5,17,'#fffceb',hot,r?'#580a0a':'#34423d','#0c110e'))
    disk(-4,-5,2.6,'#fffdeb');glow(0,0,32,hot,.37);end()
    glow(0,0,54,hot,.55*(1-hover));glow(0,0,18,hot,1-hover)
    disk(0,0,3.4,hover>.8?'#958669':hot);disk(0,0,1.8,'#fffff4');end()
  }
  // Time is sampled once. The reader gets exactly this signal, including the snag.
  function sample(u,defect){
    let q=clamp(u)
    if(defect){
      if(q>.54&&q<.62)q=.54
      else if(q>=.62)q=.54+(q-.62)*.46/.38
    }
    return q
  }
  function radius(q,defect){
    const notch=(a,b)=>Math.max(0,1-abs(q-a)/b)
    return 277+(defect?32*notch(.397,.024)+38*notch(.466,.024)+96*notch(.555,.041):0)
  }
  function point(q,reader,defect){
    let a=(reader?.5:-.5)*P-P*q,d=radius(q,defect)
    return [d*C(a),d*S(a),a]
  }
  function lightLine(color,w=3.6,a=1){
    save(a);c.lineJoin='round';c.lineCap='round'
    c.strokeStyle=color
    for(let [mult,p] of [[6,.033],[2.5,.14],[1,.95]]){
      save(p);c.lineWidth=w*mult;c.stroke();end()
    }
    c.lineWidth=w*.29;c.strokeStyle='#fffdeb';c.stroke();end()
  }
  function trace(q,reader,defect,alpha=1,w=3.6){
    if(q<=0)return
    c.beginPath()
    for(let i=0,n=Math.ceil(270*q);i<=n;i++){
      let [x,y]=point(q*i/n,reader,defect)
      if(!i)c.moveTo(x,y);else c.lineTo(x,y)
    }
    lightLine(reader?red:ink,w,alpha)
  }
  function sideMark(x,y,angle,txt,a){
    save(a);move(x,y,angle)
    seg(-66,0,-42,0,gold,.9);seg(-54,-12,-54,12,gold,.9)
    label(txt,-28,0,15,'#c4b891','left');end()
  }
  function pair(t,base,len,defect,final=false){
    let w=(t-base)/len,r=w-1,Q=sample(w,defect),R=sample(r,defect)
    let incline=final?ramp(27.04,28.15,t):0
    let roll=defect?-.042+.042*ramp(12.5,14,t):0
    let z=final?.88+.065*ramp(21,26.7,t):defect?1.01+.11*C((t-base)*1.03):1+1.53*(1-ramp(0,3.18,t))
    let mx=800,my=450
    if(!defect&&!final){
      mx+=590*(1-ramp(.2,3.1,t));my+=545*(1-ramp(0,1.77,t))
    }
    if(defect){mx+=106*C((t-base)*1.01);my-=23*S((t-base)*.96)*(1-ramp(15.5,16.5,t))}
    save();move(mx,my,roll,z);c.scale(1-.054*incline,1)
    dial(t,w,final? .68-.45*incline:1)
    let gap=incline*26
    if(final){save();c.translate(gap,0);glass(t,.8);end()}
    save();c.translate(-gap,0);glass(t,.9)
    trace(Q,false,defect,1,4)
    let [x,y,a]=point(Q,false,defect)
    const up=final?ramp(1,1.54,w):0
    let lift=ramp(1,1.09,w)
    if(final&&w>1){
      x=-64*S(up*P);y=277-554*up;a=-P*1.5+P*up
      glow(x,y,38,ink,.47*(1-lift))
    }
    pen(x,y,a,false,final?1:1-lift,.91,lift);end()
    save();c.translate(gap,0);trace(R,true,defect,1,4.9)
    let [X,Y,A]=point(R,true,defect)
    pen(X,Y,A,true,ramp(-.02,.09,r)*(final?1:1-ramp(.95,1.04,r)),.91,final?ramp(28.5,29.08,t):0)
    end()
    if(final&&gap>2){
      seg(-gap,-277,gap,-277,'#a4bbb7aa',.8)
    }
    end()
    if(defect){
      const n=ramp(10.6,11.2,t)*(1-ramp(16,16.55,t))
      sideMark(127,149,0,'W   /   01',n*.8)
      sideMark(1346,749,0,'R   /   02',n*.8)
    }
    if(final){
      save(ramp(27.6,28.34,t));disk(800,450,237,radial(800,450,237,'#0c1e21','#0c1e21f9','#0c1e21b9','#0c1e2100'))
      const name='world.execute(me)'
      label(name,790,439,39,ink,'center','Georgia,serif')
      label(';',790+c.measureText(name).width/2+9,439,41,red,'center','Georgia,serif')
      label('M  I  L  I',800,486,15,gold);end()
    }
  }
  // Lathe-engraved interference patterns. Different layers, never a bitmap warp.
  function rose(t){
    let h=step(6,10.5,t), k=ramp(6.5,8.45,t)
    let z=.965+.195*S(h*P)+.72*h**7
    save();move(800-170*h**7,450+70*h**7,-h*.81,z)
    dial(t,(t-6)*.44,.9);glass(t,.83)
    trace(1,false,false,1-ramp(6,6.83,t),3.7)
    trace(1,true,false,1-ramp(6,6.83,t),4.6)
    for(let j=0;j<2;j++){
      const color=j?red:ink
      save();c.rotate(P*j)
      const delay=.052*j
      for(let l=0;l<43;l++){
        let g=l/42, u=clamp((h-.58*Math.sqrt(g)-delay)*3.44)
        if(!u)continue
        let phase=g*.77+1.3*h, count=520
        c.beginPath()
        for(let i=0;i<=Math.ceil(count*u);i++){
          let v=Math.min(u,i/count),p=v*T
          let a=-P/2-p+phase+.11*S(8*p-.68*h),rr=219+89*C(7*p+3.3*g+1.72*h)+g*26
          rr=lerp(277,rr,ramp(6,6.44,t))
          const tx=rr*C(a),ty=rr*S(a)
          i?c.lineTo(tx,ty):c.moveTo(tx,ty)
        }
        save((l%7===0?.88:.44)*(.8+.2*k));c.strokeStyle=color;c.lineWidth=l%7===0?1.9:.75;c.stroke();end()
      }
      for(let l=0;l<15;l++){
        save(k*.63);c.rotate(l*.05+2.4*h)
        c.strokeStyle=color;c.lineWidth=.85;c.beginPath()
        c.ellipse(0,0,128,39,P*l/15,0,T);c.stroke();end()
      }
      const v=Math.max(0,h-delay)
      const p=T*(Math.min(1,v*3.44)+Math.max(0,v-1/3.44)*1.78)
      let a=-P/2-p+1.3*h+.11*S(8*p-.68*h)
      let d=lerp(277,219+89*C(7*p+1.72*h),ramp(6,6.44,t))
      pen(d*C(a),d*S(a),a,j,ramp(6,6.21,t),.8)
      end()
    }
    glow(0,0,260,'#ffa165',.13*k);end()
  }
  // A continuous turn around the spindle. Each engraved plate has its own depth.
  function reveal(t){
    let u=step(16.5,21.5,t), rot=power(step(0,.62,u)), th=rot*1.245
    const sn=S(th),cs=C(th), zoom=1.12-.235*rot+.12*ramp(.61,1,u)
    const stride=121+9*rot
    save();move(800+105*(1-rot),450,-.23*rot,zoom)
    save();c.scale(cs,1);dial(t,(t-10.5)/3,1-rot);end()
    if(sn>.001){
      const rod=linear(0,-14,0,14,'#0a1719','#bfb082','#363423','#191d1c','#766446','#e1c691','#192125')
      box(-12*stride*sn,-14,24*stride*sn,28,rod)
      for(let k of [-1,1]){
        save();c.scale(k,k)
        box(628*sn,-29,88*sn,58,rod)
        for(let j=0;j<9;j++)box((634+j*9)*sn,-31,3*sn,62,'#141614')
        end()
      }
    }
    for(let j=-4;j<=4;j++){
      let old=j!==0&&j!==1
      let appear=old?rot*(.42-.047*abs(j)):1
      if(appear<=0)continue
      save(appear)
      let x=(j-.5)*stride*sn
      let yscale=1+.017*j*sn
      move(x,0,0,yscale)
      save();c.scale(cs,1)
      glass(t,j===0?.9:.72*rot)
      save(rot);teeth(363,180,18,t*.1,'#d1ccb766')
      ring(337,'#e9c78c48',.86);end()
      if(old){
        for(let l=0;l<7;l++) {
          ring(258+3*l,'#a8e6db7e',.65,.26+P*l/15,5.3)
        }
        ring(75,'#d5e7cb91',1.7)
      }
      if(!old){
        trace(1,j===1,true,1-.64*rot,j===1?4.9:4)
        if(rot>.04){
          let q=sample(step(17.75,21.15,t),true)
          let [xx,yy,aa]=point(q,j===1,true)
          trace(q,j===1,true,rot,5.8)
          glow(xx,yy,94,j===1?red:ink,rot)
          disk(xx,yy,9,j===1?red:ink)
          ring(84,gold,1)
          teeth(80,80,12,0,'#c0dace')
        }
      }
      if(rot>.01){
        save(rot);disk(0,0,33,'#151e1e');ring(33,gold,3)
        ring(22,'#726345',6);disk(0,0,13,old?gold:j===1?red:ink);end()
      }
      end()
      if(!old){
        save(ramp(.66,1,rot))
        const col=j===1?red:ink
        seg(0,-368,0,-342,col,2);glow(0,-365,54,col,.64)
        label(j===1?'READ':'WRITE',0,396,15,col)
        end()
      }
      end()
    }
    if(rot>.02){
      let q=sample(step(17.75,21.15,t),true),d=radius(q,true)
      const xx=d*C(-P/2-P*q)*cs-stride*sn*.5,yy=-d*C(P*q)
      save(rot);seg(xx,yy,0,0,'#fff1ba66',1.35);seg(0,0,-xx,-yy,'#ff604f9a',1.35)
      const pulse=(radius(q,true)-277)/96
      seg(-stride*sn*.5,0,stride*sn*.5,0,linear(-62,0,62,0,ink,gold,red),2+8*pulse)
      glow(0,0,58+125*pulse,red,.42+.57*pulse);end()
    }
    end()
    save(ramp(18.58,19.47,t)*(1-ramp(21.17,21.49,t)))
    seg(109,137,157,137,gold,1.2)
    label('read(turn - 1)',109,110,21,ink,'left')
    end()
  }
  function render(t){
    c.setTransform(sc,0,0,sc,0,0);c.lineJoin='round';c.lineCap='round'
    atmosphere(t)
    if(t<6)pair(t,0,3,false)
    else if(t<10.5)rose(t)
    else if(t<16.5)pair(t,10.5,3,true)
    else if(t<21.5)reveal(t)
    else pair(t,21.5,2.6,false,true)
    finish(t)
    save(1-ramp(0,.33,t)+ramp(29.05,30,t));box(0,0,W,H,'#020507');end()
    return canvas
  }
  return render
}
if(typeof module!=='undefined')module.exports=makePlotter
