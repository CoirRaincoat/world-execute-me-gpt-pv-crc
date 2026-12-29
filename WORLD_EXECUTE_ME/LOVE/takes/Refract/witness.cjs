'use strict'
const {Path2D,createCanvas}=require('@napi-rs/canvas')
const {cos,sin,abs,pow,sqrt,exp,max,min}=Math
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('./paint.cjs')
const cat=require('./purr.cjs')
const dragon=require('../../src/dragon.cjs')
const art=require('../../src/blossom7.cjs')
const sky=require('./sky.cjs')
const {memory,lane}=require('./memory.cjs')
const type=require('../Runtime/type.cjs')
const drop=new Path2D('M0 -12 C-28 -48 -56 -4 0 30 C56 -4 28 -48 0 -12Z')
function heart(g,x,y,w,k){
 g.save();g.translate(x,y);g.scale(w,w)
 glow(g,0,0,136,110,'#ff6849',.22+.32*k)
 g.fillStyle=grad(g,0,-29,0,31,'#ff9a69','#ff6139','#cf3036')
 g.fill(drop);g.strokeStyle='#ffbe87';g.lineWidth=1.9;g.stroke(drop)
 path(g,[[0,-11],[9,1],[0,29],[-11,-3]],'#ff8755')
 path(g,[[0,-10],[12,2],[25,-16],[16,-24]],'#ffad80')
 glow(g,-10,-12,21,16,W,.4)
 if(k>.005)star(g,0,-1,14*k,true)
 g.restore()
}
const matte=createCanvas(1920,1080),m=matte.getContext('2d')
const hero=createCanvas(1920,1080),c=hero.getContext('2d')
function wipe(canvas,ctx,f,incoming){
 // Refraction front traveling from the returning wave. Both masks are
 // composited once per character, avoiding a stack of ghost contours.
 const u=E(649,695,f),x=-245+2180*u
 const spine=x-(incoming?96:0)
 const w=135+40*sin(PI*u)
 const stops=incoming?['#fff','#fff0']:['#fff0','#fff']
 ctx.save()
 ctx.globalCompositeOperation='destination-in'
 ctx.fillStyle=grad(ctx,spine-w,470,spine+w,412,...stops)
 ctx.fillRect(0,0,1600,900);ctx.restore()
}
function showCat(g,f,e){
 if(f>=690)return
 if(f<650)return cat(g,f,e)
 m.setTransform(1.2,0,0,1.2,0,0)
 m.clearRect(0,0,1600,900)
 cat(m,f,e);wipe(matte,m,f,false);g.drawImage(matte,0,0,1600,900)
}
function silhouette(g,f,e){
 const lift=S(674,752,f)
 const approach=E(754,806,f)
 const mag=.746-.141*lift+.118*approach
 const b=5.34+(f-674)*.023
 const t=b*PI/4
 const swing=.09*sin(t)+.09*.26*sin(2*t)
 const angle=-.05*lift+.03*approach
 const ax=1000+67*lift-57*approach,ay=421-34*lift-16*approach
 const x=920+cos(swing)-163*sin(swing),y=398+sin(swing)+163*cos(swing)
 c.setTransform(1.2,0,0,1.2,0,0)
 c.clearRect(0,0,1600,900)
 c.save();c.translate(ax,ay);c.rotate(angle);c.scale(mag,mag);c.translate(-x,-y)
 const palette=['#16132e','#2b2056','#433779','#0f0d21']
 dragon.withPin(c,()=>fade(c,.55+.25*gate(708,731,733,760,f),()=>art.pin(c)),()=>{
  dragon(c,b,palette,ctx=>{
    line(ctx,[921,523],[921,540],L,3)
    dot(ctx,921,528,5,5,'#ffb991',2)
  })
 })
 // Continue the two back locks beyond their original end tangents.
 c.save()
 c.globalCompositeOperation='destination-over'
 c.translate(940,302);c.rotate(.025*sin(t+.35)+.0065*sin(2*t+.7));c.translate(-940,-302)
 c.fillStyle=palette[2]
 c.fill(new Path2D('M1626 638 Q1677 611 1704 612 C1820 623 1848 758 2067 686 Q1960 791 1766 713 Q1864 826 2030 787 L2060 1029 L1620 993 Z'))
 c.fillStyle=palette[3]
 c.fill(new Path2D('M1694 556 Q1772 576 1836 640 Q1782 584 1694 577Z'))
 c.restore()
 c.restore()
 const {h}=e
 c.save()
 c.globalCompositeOperation='destination-in'
 c.fillStyle=grad(c,0,h-26,0,h+8,'#fff','#fff0');c.fillRect(0,0,1600,900)
 // The transparent end of the mask already removes everything below the surface.
 c.restore()
 if(f<692)wipe(hero,c,f,true)
 g.drawImage(hero,0,0,1600,900)
 // Shallow reflected image, sampled after the travelling aperture.
 fade(g,.52,()=>{
   for(let i=0;i<28;i++){
     let u=i/28
     const ix=(4+u*34)*sin(37*u+.052*f)+u*13*cos(.06*f+42*u)
     const Y=h+(u**1.56)*130
     const height=130*((u+1/28)**1.56-u**1.56)
     fade(g,(1-u)**2,()=>{
       const src=h-36-u**1.56*169,step=height*1.1
       g.drawImage(hero,0,(src-step)*1.2,1920,step*1.2,ix,Y,1600,height+.4)
     })
   }
 })
 glow(g,822,h,600,31,'#eda6ff',.25)
 line(g,[425,h+1],[1435,h+1],grad(g,425,h,1435,h,'#ffe3db00','#ffe3df','#f9f1ff00'),2.1)
 const hot=gate(676,687,692,721,f)+gate(746,759,763,790,f)
 fade(g,S(661,676,f),()=>heart(g,ax,ay,mag/.746,hot))
 for(let i=0;i<18;i++){
  const x=ax+28*sin(i*971+f*.037),Y=h+4+pow(i/17,2)*61
  fade(g,.44*(1-i/21)*S(670,688,f),()=>line(g,[x-12,Y],[x+7,Y],A,1.8))
 }
}
function echo(g,f,e){
 const {h,star:[sx,sy]}=e
 fade(g,1-S(767,802,f),()=>sky.observer(g,f,e))
 showCat(g,f,e)
 if(f>=654)silhouette(g,f,e)
 // Two nested scales of the same disturbance: warm pulse to the left;
 // reflected blue wave travels back over the surface and reads the word.
 if(f>=636){
   fade(g,gate(637,649,657,676,f),()=>{
     for(let i=0;i<3;i++){
       const u=S(636+4*i,665+4*i,f)
       const r=27+256*u,ry=8+104*u
       dot(g,318,590,r,ry,i?'#ffc8ab92':'#fff6df',i?1.8:2.7,2.71,4.85)
     }
     const u=E(636,666,f)
     star(g,mix(318,sx,u),mix(590,sy,u)-12*sin(PI*u),11,true)
   })
   const energy=gate(658,667,673,692,f)
   glow(g,sx,sy,412,51,'#e2dcff',energy)
   glow(g,sx,sy,150,210,'#d8c9ff',energy*.9)
   fade(g,gate(658,666,737,783,f),()=>{
     for(let i=0;i<6;i++){
       const u=clamp((f-659-5*i)/87)
       if(u<=0)continue
       const r=19+1933*pow(u,1.28)
       fade(g,(1-u)*(.94-.087*i),()=>{
        dot(g,sx,h+2,r,r*.165,'#cbc1ff',2.7,0,PI)
        dot(g,sx,h+2,r+10,r*.165+6,'#bda5ff89',1.4,0,PI)
        const x=sx+r
        glow(g,x,h,166,12,'#d2bdff',.9)
       })
     }
   })
   fade(g,gate(654,667,679,691,f),()=>{
     const x=-245+2180*E(649,695,f)
     line(g,[x-180,-160],[x+92,790],grad(g,x,7,x,720,'#e5deff00','#faf3ffce','#b09eff00'),2.3)
     for(let j=0;j<25;j++){
       const yy=rand(j+81)*565,xx=x+.219*(yy-462)+sin(j*765)*75
       const r=1.3+rand(11*j)*2.9
       dot(g,xx,yy,r,r,W)
       if(j%5===0)glow(g,xx,yy,47,18,'#bbaaff',.76)
     }
   })
   fade(g,gate(717,732,755,782,f),()=>{
    const u=E(717,748,f)
    const x=mix(sx,310,u)-113*sin(PI*u),y=mix(sy,690,u)
    const q=t=>[mix(sx,310,t)-113*sin(PI*t),mix(sy,690,t)]
    path(g,seq(44,(_,j)=>q(j*u)),L,1.9);star(g,x,y,16*(1-S(740,755,f)),false)
   })
 }
}
function letter(g,f,e){
 const day=E(772,826,f),settle=E(826,892,f),spin=E(778,831,f)
 const cx=800,cy=701-151*E(746,794,f)-131*spin-13*settle
 const r=day*1152
 const color='#2b1a45'
 if(r>.1){
   dot(g,cx,cy,r,r,grad(g,610,76,951,840,'#fcf7eb','#fffaf3','#eee8ff'))
   for(let i=0;i<3;i++){
     dot(g,cx,cy,r+i*11+7,r+i*11+7,i===1?'#ffc0a6':W,i===1?2:1.4)
   }
   fade(g,gate(771,808,825,846,f),()=>glow(g,cx,cy,r+68,r+68,'#ffead0',.64))
 }
 const k=E(799,846,f)
 const angle=PI*.5*spin
 const scale=1-.068*settle
 const rad=200+163*E(785,844,f)-14*settle
 const turn=(f-780)*.007
 const read=E(788,823,f)
 fade(g,read*.83,()=>{
   for(let j=0;j<4;j++){
     const a=turn+1.9*j
     dot(g,cx,cy,rad+14*j,rad+14*j,j===1?'#7254ca8b':'#6a60a545',j===1?1.8:1,a,a+4.3+j*.43)
   }
   for(let j=0;j<96;j++){
     const a=turn+.49*PI+T*j/96
     const p=j%12===0,w=rad+21
     line(g,[cx+w*cos(a),cy+w*sin(a)],[cx+(w+(p?15:6))*cos(a),cy+(w+(p?15:6))*sin(a)],p?'#8c6de8':'#a58dd788',1.3)
   }
   for(let j=-1;j<=1;j+=2){
     const x=cx+j*(rad+9)
     line(g,[cx+j*139,cy],[cx+j*867,cy],'#7560cd56',1.6)
     dot(g,x,cy,5,5,j===1?V:R)
   }
 })
 const alpha=1-E(836,853,f)
 const n=memory(f)
 for(let i=0;i<8;i++){
   const bit=n>>(7-i)&1,idx=lane.indexOf(i)
   const dx=(i-3.5-.5*spin)*mix(121,62,spin)
   let x=cx+dx*cos(angle),y=cy+dx*sin(angle)
   const target=cy+(i-4)*37*scale
   y=mix(y,target,k);x=mix(x,cx,k)
   const isDark=Math.hypot(x-cx,y-cy)+22<r
   const a=(bit?1:1-S(774,811,f))*alpha
   fade(g,a*S(773,783,f),()=>{
     g.translate(x,y);g.rotate(angle)
     const c=bit?(isDark?'#c84223':'#ffab66'):(isDark?'#754ab8':L)
     if(!isDark&&x>350&&x<940){
       g.strokeStyle='#39235e';g.lineWidth=3.5
       g.font='600 56px "Consolas"';g.textAlign='center';g.textBaseline='middle'
       g.strokeText(''+bit,0,0)
     }
     glow(g,0,0,95,82,bit?R:V,.29*(1-k))
     fade(g,1-k,()=>text(g,''+bit,0,0,56,c))
   })
   if(bit){
     const form=E(799,839,f)
     const width=mix(1,idx===1?42:9,form)*scale
     const h=(idx===1?113:64)*form*scale
     fade(g,form*alpha,()=>{
        g.lineCap='butt'
        if(idx===1)line(g,[x,y-h],[x,y+h],color,width)
        else line(g,[x-h,y],[x+h,y],color,width)
     })
   }
 }
 // The three lit bits of 0x49 become the same face used in the opening.
 fade(g,E(830,850,f),()=>{
   const size=340*scale
   g.font='700 '+size+'px "Bodoni MT"';g.textBaseline='alphabetic';g.textAlign='center'
   const met=g.measureText('I')
   const h=(met.actualBoundingBoxAscent-met.actualBoundingBoxDescent)/2
   g.fillStyle='#241633';g.fillText('I',cx,cy+h)
 })
 fade(g,E(819,852,f),()=>{
   const u=E(820,878,f)
   const x=cx+rad+75+151*u
   const y=cy
   line(g,[cx+142,y],[x,y],grad(g,cx+142,y,x,y,'#b7a8ff','#755bf6'),2)
   star(g,x,y,22,false)
   text(g,'you',x,y-61,45,'#493097','Consolas',700)
   const a=PI-.29+.47*settle
   star(g,cx+rad*cos(a),cy+rad*sin(a),15,true)
 })
 fade(g,S(819,842,f),()=>{
   const y=cy+226
   type.code(g,'chr(you.byte)',cx,y,{size:40,align:'center',light:true,reveal:S(819,839,f)})
   const val=n.toString(2).padStart(8,'0')
   for(let i=0;i<8;i++)text(g,val[i],cx+(i-3.5)*32,y+47,28,val[i]==='1'?'#d04124':'#9586bd')
 })
}
module.exports={echo,letter}
