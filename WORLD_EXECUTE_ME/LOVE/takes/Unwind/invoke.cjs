'use strict'
const {T,S,E,gate,rand,fade,grad,line,path,glow,star,dot,mix,clamp}=require('../Refract/paint.cjs')
const {mask,pitch,size,font,advance,baseline}=require('./mask.cjs')
const {max,min,sin,cos,abs,exp,PI,sqrt}=Math
const pulse=(v,t,d)=>exp(-(((v-t)/d)**2))
const string='world.execute(me);',a=78
// Keep the exit pupil fixed on the argument until the origin of the
// call is visible. The camera translates, not the title.
const loc=i=>(i-14.5)*a
function lens(f){
 const away=.924*E(696,798,f)+.076*E(731,868,f)
 const slide=E(720,807,f),lean=gate(696,747,747,819,f)
 const hit=E(857,899,f),v=E(882,929,f)
 const dist=1160*(a/advance+(1-a/advance)*away+.063*hit+.09*v)
 const aim=6*a*slide-8*v
 const yaw=lean*.29-.053*S(788,859,f)+.053*v
 const tilt=.157*lean-.068*S(757,853,f)+.054*hit
 const roll=-.091*lean+.022*S(763,845,f)-.027*hit
 const u=sin(yaw),c=cos(yaw),s=sin(tilt),t=cos(tilt),r=sin(roll),h=cos(roll)
 const P=(x,y,z=0)=>{
   x+=aim
   const X=x*c-z*u,Z=z*c+x*u,Y=y*t-Z*s,D=max(30,dist+Z*t+y*s),k=1160/D
   return [800+(X*h-Y*r)*k,430+(X*r+Y*h)*k,k]
 }
 return P
}
function basis(g,P,x,y,z){
 const b=P(x,y,z),r=P(x+1,y,z),d=P(x,y+1,z)
 g.transform(r[0]-b[0],r[1]-b[1],d[0]-b[0],d[1]-b[1],b[0],b[1])
}
const bytes=[...string].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0'))
// Eighteen etched optical channels. At "Execution" the aperture of
// each letter clocks its own eight data lines into both image planes.
function loom(g,P,f){
 const wind=S(702,794,f),out=S(844,925,f)
 const spread=E(829,890,f)
 const sweep=-2.25+21.25*E(849,899,f)
 const release=E(885,907,f)
 const T=(x,y,z)=>P(x,y,z).slice(0,2)
 const m=P(0,0),e=P(-6*a,0)
 glow(g,m[0],m[1],690,415,'#ff5338',.16+.21*release)
 glow(g,e[0],e[1],985,318,'#582baf',.29)
 // Far datalines are seen foreshortened. Reflections stretch toward us
 // while the source plate and its punched headers travel away.
 for(let side of [-1,1]){
   const at=(x,z,bend=0)=>T(x,side*(134+.08*z+bend),z)
   for(let i=-10;i<27;i++){
     const x=loc(i+.5),d=abs(i-sweep)
     const hit=pulse(i,sweep,1.57),hot=hit*.86
     const gold=(i===14||i===13||i===15)
     const ink=gold?'#ff8955':'#a290fc'
     const pos=at(x,0)
     if(i<-1||i>17){
        if(pos[0]<-1100||pos[0]>2470)continue
     }
     const intensity=(.15+.19*(i%3===0)+hot*.55)*(.55+.45*wind)
     const front=at(x,-219),end=at(x,1515)
     fade(g,intensity,()=>{
       line(g,end,front,grad(g,...end,...front,ink+'00',ink+'6d',ink+'dc',ink+'16'),1.25+hot)
     })
     if(i>=0&&i<18){
       const x=loc(i)
       const level=8+18*rand(i)+12*E(815,863,f)
       const power=pulse(i,sweep,1.22)
       const bright=S(i-1.1,i+.1,sweep)
       const tone=(i===14||i===15)?'#ff8959':i<5?'#ac99ff':'#ffe3b8'
       const lo=126+12*rand(i)+.4*(1-wind)*40
       // The binary strokes actually encode the character in this column.
       for(let b=0;b<8;b++){
          const bit=bytes[i][b]==='1'
          const w=x+(b-3.5)*7.6
          const z=46+78*rand(50+i*4+b)
          const h=(95+410*rand(i*17+b+43))*(.64+.36*wind)
          const bend=side*(b-3.5)*.46
          const p=T(w,side*lo,z),q=T(w,side*(lo+18),z+61)
          const tip=T(w+bend*6,side*(lo+18+h),z+190)
          const cool=bit?(gold?'#f88b5b':'#a38afa'):'#7560b4'
          const strength=(bit?.27:.09)+.24*bright+.34*power
          fade(g,strength,()=>{
             const fill=grad(g,...p,...tip,cool+'00',bit&&bright>.1?tone:cool,cool+'08')
             path(g,[p,q,tip],fill,bit?1.33+1.78*power:.74)
             if(bit){
                line(g,q,T(w,side*(lo+28+level),z+65),tone,2.25)
                if(b%2===0)dot(g,...q,1.8,1.8,tone)
             }
          })
          if(bit&&power>.005)fade(g,power,()=>{
             const p1=T(w,side*(lo+22),z+61)
             const tp=T(w+bend*5,side*(lo+55+h*.9),z+160)
             line(g,p1,tp,grad(g,...p1,...tp,'#fff6dc','#ffac6e','#ff773800'),2.1)
          })
          // Only high data lines transmit the execution edge. It reaches
          // the latch at "me" and propagates back along the conductors.
          const ms=f-883-abs(i-14.5)*.77-2.9*rand(i*32+b)
          if(bit&&ms>0){
            const reach=clamp(ms/20),gain=gate(0,5,14,36,ms)
            const head=lo+reach*(218+b*12+h*.66)
            const far=T(w+bend*8*reach,side*head,z+reach*110)
            const t=.29+.34*gain
            fade(g,t,()=>{
              const g1=grad(g,...p,...far,tone+'33',tone,tone+'38')
              line(g,p,far,g1,1.5+.95*gain)
              line(g,p,far,g1,5.5*gain+.1)
              if(reach<.99)dot(g,far[0],far[1],1.8,4,'#fff8e7')
            })
          }
       }
       const fire=f-883-abs(i-14.5)*.77
       if(fire>0){
        const bright=gate(0,7,14,31,fire)
        const [A,B]=P(x,side*(lo+40+fire*6),55)
        glow(g,A,B,130,222,i<6?'#ad8eff':'#ff8a44',.32*bright)
       }
       if(power>.002){
         const [X,Y]=P(x,side*lo,24)
         glow(g,X,Y,111,208,'#ff804b',power*.44)
       }
       const d=P(x,side*lo,60)
       if(d[0]<-300||d[0]>1900)continue
       // Write address row along the rim only once. Lower slots are
       // filled by the same electronic shutter that traverses the call.
       fade(g,(side<0?.43:.21)+.42*power,()=>{
          basis(g,P,x,side*lo,60)
          g.fillStyle=tone;g.font='bold 11px Consolas';g.textAlign='center';g.textBaseline='middle'
          if(side<0)g.fillText(bytes[i],0,0)
          else{
            for(let j=0;j<8;j++)g.fillRect((j-3.5)*7-1.6,-1.5,3.2,bytes[i][j]==='1'?6:1.4)
          }
       })
     }
   }
   // Out-of-focus code planes near the lens. They leave clear space
   // across the actual call and drift outward on the pull-back.
   for(let j=0;j<7;j++){
      const depth=-20-j*92
      const l=side*(141+j*32+28*wind)
      const p=T(-1660,l,depth),q=T(746,l,depth)
      fade(g,(.32-.035*j)*(1-.38*release),()=>{
       line(g,p,q,grad(g,...p,...q,'#bc8bff00','#978eff60','#fcaf8487','#fcaf8400'),j===0?1.7:.72)
      })
   }
 }
}
function mesh(g,P,f){
 const dark=S(680,718,f),clear=S(699,727,f)
 const p=P(0,0)
 fade(g,1-clear,()=>{
   glow(g,p[0],p[1],544,233,'#ff9b5d',.115)
   for(let r=0;r<19;r++)for(let c=0;c<45;c++)if(mask[r][c]){
     const lag=(c*.26+rand(91*r+c)*6)
     const u=S(675+lag,697+lag,f),v=S(686+lag,708+lag,f)
     const [x,y,k]=P((c-22)*pitch*a/advance,(r-9)*pitch*a/advance,0)
     const w=k*(13+3.35*u)*a/advance
     fade(g,S(672,683,f)*(1-v),()=>{
       g.fillStyle=u<.55?'#fff1c1':'#ffda96'
       g.fillRect(x-w/2,y-w/2,w,w)
     })
   }
 })
}
function letters(g,P,f){
 const wave=-1+20*E(849,899,f)
 const order=[...string].map((_,i)=>i).sort((a,b)=>abs(b-14.5)-abs(a-14.5))
 for(const i of order){
    const ch=string[i],arg=(i===14||i===15),paren=i===13||i===16
    const side=i<14.5?-1:1
    const st=paren?691:i===17?712:716+max(0,12-i)*2
    const opacity=arg?E(681,706,f):E(st,st+(paren?27:29),f)
    if(opacity<=0)continue
    const land=arg?0:1-E(st-8,st+44,f)
    const x=loc(i)+side*(paren?26:0)*land
    const y=arg?0:(paren?0:(i%2?.55:-.55)*16*land)
    const flash=pulse(i,wave,1.35),lit=S(i-.94,i+.35,wave)
    const z=(paren?-85:149+13*(13-i))*land-14*flash
    const [cx,cy,k]=P(x,y,z)
    if(cx<-260||cx>1860)continue
    const gold=arg?S(691,750,f):0
    const hue=arg?'#ff5031':paren?'#ffaf69':i<=4?'#9177ef':'#f4b368'
    const shine=arg?.69:paren?.24:.13
    glow(g,cx,cy,97*k,115*k,hue,(shine+flash*.57)*opacity)
    // The extrusion is cast in true depth. Both cut curves and letters
    // use the same font and the argument uses the perforation master.
    const stamp=(z0,fill,stroke=0)=>{
       g.save();basis(g,P,x,y,z0)
       g.scale(a/advance,a/advance)
       g.font=font;g.textAlign='center';g.textBaseline='alphabetic'
       const base=baseline
       if(stroke){g.strokeStyle=fill;g.lineWidth=stroke;g.strokeText(ch,0,base)}
       else{g.fillStyle=fill;g.fillText(ch,0,base)}
       g.restore()
    }
    fade(g,opacity,()=>{
       const solid=arg?S(693,723,f):S(st,st+19,f)
       fade(g,solid,()=>{
         stamp(z+31,'#140e2d',7)
         for(let j=14;j>0;j-=2)stamp(z+2*j,arg?'#aa302a':paren?'#ae654a':i<=4?'#5739a5':'#604683')
         stamp(z+2,arg?'#ff8462':'#ddbeff',4)
       })
       const top=arg?mixcol([255,249,205],[255,117,70],gold):i<=4?'#bcb1ff':(paren||i===5||i===17)?'#ffc682':'#fff4dd'
       const low=arg?mixcol([255,227,167],[255,63,54],gold):i<=4?'#8e75ff':paren?'#ff7e5c':'#e0cafb'
       const fill=grad(g,cx,cy-45*k,cx,cy+43*k,top,top,low)
       stamp(z,fill)
       fade(g,min(1,flash+.55*lit),()=>stamp(z,arg?'#fff0be':i===5||paren?'#fffce4':'#fffcef'))
       if(flash>.04)glow(g,cx,cy,158*k,84*k,'#ff9960',flash*.45)
    })
 }
}
function mixcol(a,b,t){return 'rgb('+a.map((v,j)=>Math.round(mix(v,b[j],t))).join(',')+')'}
function execute(g,P,f){
 const call=S(789,833,f),sweep=E(849,899,f)
 const index=-.83+18.62*sweep,x=loc(index),y=0,z=-18
 const [u,v,k]=P(x,y,z)
 const strike=pulse(f,884,4.3),spark=pulse(f,858,6)
 fade(g,call,()=>{
   const head=P(x,-56,z),foot=P(x,56,z)
   const edge=1+1.13*spark+.98*strike
   glow(g,u,v,54*edge,187,'#ff551e',.49)
   const tail=P(loc(-.83+18.62*E(856,906,f)),54,-18)
   if(sweep>0)line(g,tail.slice(0,2),foot.slice(0,2),grad(g,...tail.slice(0,2),...foot.slice(0,2),'#ff502800','#ff7941','#fff6be'),3.3)
   line(g,head.slice(0,2),foot.slice(0,2),'#ff7255',9*k)
   line(g,head.slice(0,2),foot.slice(0,2),'#fff3b2',3*k)
   star(g,u,v,(14+spark*9+strike*18)*k,true)
 })
}
module.exports=function invoke(g,f){
  const P=lens(f)
  fade(g,E(690,766,f),()=>loom(g,P,f))
  if(f<728)mesh(g,P,f)
  letters(g,P,f)
  if(f>789)execute(g,P,f)
}
