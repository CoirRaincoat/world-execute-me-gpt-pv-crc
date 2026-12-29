// V8. Ear pendant sends the spark to the headpiece; the knot opens in 3D.
// LOVE / induction. The same six strands are followed continuously from
// the pendant through the long spiral and the six-lobed tightening knot.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dragon=require('./dragon.cjs')
const art=require('./blossom7.cjs')
const {hero}=require('./filament7.cjs')
const {PI,cos,sin,sqrt,pow,min,max,hypot,exp,floor}=Math,T=PI*2
const K='#13121E',W='#FAF7EF',V='#8663EE',L='#C4B5FF',R='#FF5429'
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const fract=x=>x-floor(x), wave=x=>.5+.5*cos(x)
function S(a,b,f){const u=clamp((f-a)/(b-a));return u*u*(3-2*u)}
function E(a,b,f){const u=clamp((f-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
function kick(t,n,d=.55){return S(-.13,.025,t-n)*(1-S(0,d,t-n))}
function draw(g,p,c,w=0){
 if(p.length<2)return
 g.beginPath();g.moveTo(p[0][0],p[0][1])
 for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 else {g.closePath();g.fillStyle=c;g.fill()}
}
function fade(g,a,fn){
 if(a<.001)return
 const opacity=g.globalAlpha
 g.globalAlpha=opacity*min(1,a);fn();g.globalAlpha=opacity
}
function sample(n,fn){const p=[];for(let i=0;i<=n;i++)p.push(fn(i/n,i));return p}
function disk(g,x,y,r,c){
 if(r<=0)return
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,T);g.fill()
}
const jewel=new Path2D('M0 -101 C117 -310 350 -152 225 38 C164 132 55 179 0 240 C-55 179 -164 132 -225 38 C-350 -152 -117 -310 0 -101 Z')
function pendant(g,colour=R){
 g.fillStyle=K;g.fillRect(919,523,4,21)
 g.save();g.translate(921,552);g.scale(1/9.1,1/9.1)
 g.lineWidth=30;g.strokeStyle=K;g.stroke(jewel);g.fillStyle=colour;g.fill(jewel)
 g.restore()
}
function sprite(color){
 const c=createCanvas(256,256),g=c.getContext('2d')
 const l=g.createRadialGradient(128,128,0,128,128,128)
 for(const [k,a] of [[0,'ff'],[.1,'cb'],[.23,'83'],[.48,'3a'],[.74,'10'],[1,'00']])l.addColorStop(k,color+a)
 g.fillStyle=l;g.fillRect(0,0,256,256)
 return c
}
const lilac=sprite(V),flame=sprite(R),silver=sprite('#DFD8FF')
function glow(g,c,x,y,w,h,a){
 if(a<=0||w<=0||h<=0)return
 fade(g,a,()=>g.drawImage(c,x-w,y-h,2*w,2*h))
}
// Low-discrepancy seeds are material coordinates. No frame ever reseeds.
const randoms=sample(950,(_,i)=>[
 fract(.618033989*i+.2),fract(.754877666*i+.31),fract(.569840291*i+.17),
 fract(.438447187*i+.4),fract(.141421356*i+.7)])
function points(g,p,c){
 if(!p.length)return
 g.beginPath()
 for(let i=0;i<p.length;i++){
   const [x,y,r]=p[i]
   if(r<.35||x<-1160||x>1160||y<-810||y>810)continue
   g.moveTo(x+r,y);g.arc(x,y,r,0,T)
 }
 g.fillStyle=c;g.fill()
}
// Match the final portrait of the preceding shot. The spark rises along
// the chain, while the camera dollies into the stationary hair ornament.
function lift(g,t){
 const beat=8+(128+t*360/13)/86
 const a=.09*(sin(beat*PI/4)+.26*sin(beat*PI/2))
 const base=1.36,X=1148+(art.X-921)*base,Y=620+(art.Y-552)*base
 const pan=E(.04,1.53,t),push=base*pow(hero/(base*art.radius),pan)
 const cx=mix(X,800,pan),cy=mix(Y,450,pan),vanish=E(.50,1.47,t)
 g.save();g.translate(cx,cy);g.scale(push,push);g.translate(-art.X,-art.Y)
 if(vanish<1){
   dragon(g,beat,[W,L,V,K],pendant)
   fade(g,vanish,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,4800,3500)})
 }
 fade(g,1-E(1.29,1.67,t),()=>art.pin(g))
 const progress=S(.045,.95,t)
 const loc=u=>{
    const v=mix(154,-43,u)
    return [920+(cos(a)-v*sin(a))*(1-S(.63,1,u)),398+sin(a)+v*cos(a)]
 }
 const [x,y]=loc(progress)
 const amount=S(0,.22,t)*(1-S(.76,1.18,t))
 if(amount>0){
   const comet=sample(30,u=>loc(max(0,progress-.29*u)))
   fade(g,amount,()=>{
     draw(g,comet,R,3.9);draw(g,comet.slice(0,10),'#FFF4D9',1.8)
     glow(g,flame,x,y,53,53,.85);disk(g,x,y,5,R);disk(g,x,y,2.6,W)
   })
 }
 g.restore()
 return [cx,cy]
}
const machine=require('./simulations8.cjs')

// The three simulated landscapes used these same glass plates. The last
// two pulls reveal that their creator is also one of the projected layers.
const step=.365,dx=-335
const halfWidth=319,halfHeight=180
function fold(g,t){
 const a=halfWidth,b=halfHeight
 const border=[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]]
 draw(g,border,'#A895FF',3.8)
 draw(g,[[-a,-b],[a,-b],[a,b]],'#F4F2FF',2.1)
 draw(g,[[-a,b],[a,b],[a+8,b+6],[-a+8,b+6]],'#624CB6')
 draw(g,[[a,-b],[a+8,-b+6],[a+8,b+6],[a,b]],'#A390FF')
 g.save();g.beginPath();g.rect(-a,-b,a*2,b*2);g.clip()
 const x=330*sin(t*.71)
 g.transform(1,0,-.34,1,x,0)
 g.fillStyle='#DAC9FF12';g.fillRect(-90,-b,124,b*2)
 g.fillStyle='#F0EAFF15';g.fillRect(46,-b,11,b*2)
 g.restore()
}
function recurse(g,t){
 const a=E(23.67,26.07,t),b=E(26.14,28.16,t),c=E(28.33,30.79,t)
 const mounted=1.31*art.radius/hero
 const r=pow(mounted,a-1),depth=2-b-c,scale=pow(step,-depth)*r
 const centre=dx*(1-pow(step,depth))/(1-step)
 const offset=(1-a/r)*pow(step,2)
 const bx=9.3+.55*t,drop=E(24.82,26.05,t),home=S(25.81,26.04,t)
 const px=1170+1.31*(art.X-921),py=569+1.31*(art.Y-552)
 g.save();g.translate(800,450)
 g.rotate(-.18*sin(PI*a)+.22*sin(PI*b)-.19*sin(PI*c))
 g.scale(scale,scale)
 g.translate(-centre-(px-800)*offset,-(py-450)*offset)
 function layer(n){
   const visible=[S(.26,.86,a),S(.012,.37,b),S(.012,.37,c)][n]
   g.save()
   if(visible>0){
     glow(g,lilac,280,10,648,580,.28)
     const dust=[]
     for(let k=0;k<67;k++){
       const [u,v,w]=randoms[330*n+k]
       dust.push([1600*(u-.5),872*(v-.5)+28*cos(t+w*T),w*3.33])
     }
     points(g,dust,'#E2D9FF96')
     if(n){
       for(let j=0;j<5;j++){
         const line=sample(61,u=>[
           dx+u*(px-800-dx),
           (py-450)*u+sin(PI*u)*((j-2)*42+32*sin(u*9+j*1.3-t*2.54))
         ])
         draw(g,line,j===2?'#FF5E31B9':'#A698FF98',j===2?3:1.5)
       }
     }
     g.save();g.translate(370,119);g.scale(1.31,1.31);g.translate(-921,-552)
     dragon(g,bx+n*.28,n===1?[L,'#AD90FF',V,K]:[W,L,V,K],ctx=>{
         if(n||home>=1)pendant(ctx)
         else {pendant(ctx,W);fade(ctx,home,()=>pendant(ctx))}
     })
     g.restore()
     fade(g,1-visible,()=>{g.fillStyle=K;g.fillRect(-1800,-1300,3600,2600)})
   }
   if(n===0){
     g.save();g.translate(px-800,py-450);g.scale(mounted,mounted)
     // The white receiver stays in front of all recursive pictures.
     if(a<1)art.paint(g,0,0,hero)
     g.restore()
     if(home<1){
       const alpha=.09*(sin(bx*PI/4)+.26*sin(bx*PI/2))
       function along(d){
          const v=mix(-43,154,d)
          const x=(cos(alpha)-v*sin(alpha))*S(0,.44,d)
          return [px-800+1.31*x,py-450+1.31*(43+v*cos(alpha)+sin(alpha)*d)]
       }
       const [xx,yy]=along(drop),k=1-S(25.97,26.04,t)
       fade(g,k,()=>{
         const tail=sample(21,u=>along(max(0,drop-u*.34)))
         if(drop>0){
           draw(g,tail,'#FF431F93',6.8);draw(g,tail.slice(0,11),W,2.3)
         }
         machine.ball(g,xx,yy,mix(mounted*20,12,drop))
       })
     }
   }else{
     g.save();g.translate(dx,0)
     if(visible>0){
        const dark=g.createRadialGradient(0,0,185,0,0,384)
        dark.addColorStop(0,K);dark.addColorStop(.58,K);dark.addColorStop(1,'#13121E00')
        disk(g,0,0,384,dark)
     }
     g.save()
     g.beginPath();g.rect(-halfWidth,-halfHeight,halfWidth*2,halfHeight*2);g.clip()
     g.scale(step,step);layer(n-1);g.restore()
     fade(g,visible,()=>fold(g,t+.47*n))
     g.restore()
   }
   const flare=kick(t,26+2.04*n,.79)+kick(t,31,.85)
   const xx=370-18*.09*10*(sin((bx+n*.28)*PI/4)+.26*sin((bx+n*.28)*PI/2))
   glow(g,flame,xx,119,99+68*flare,99+68*flare,.51*visible*(n?1:home))
   glow(g,flame,xx,119,215,12,flare*visible*.66)
   g.restore()
 }
 layer(2);g.restore()
 const tx=253-174*E(23.74,25.26,t),ty=424+26*a
 draw(g,[[-35,ty+.005*(35+tx)],[tx,ty]],W,4)
 glow(g,lilac,tx,ty,73,73,.25)
 disk(g,tx,ty,21,W);disk(g,tx,ty,14.4,L);disk(g,tx,ty,13.23,K)
}
function sequence(g,f){
 const t=f*13/360
 g.save();g.lineJoin='round';g.lineCap='round'
 g.fillStyle=K;g.fillRect(0,0,1600,900)
 if(t<23.67){
   const [x,y]=t<1.9?lift(g,t):[800,450]
   g.translate(x,y)
   fade(g,S(1.12,1.44,t),()=>machine(g,t))
 }else recurse(g,t)
 g.restore()
}
module.exports=function loop8(g,f){dragon.withPin(g,art.pin,()=>sequence(g,f))}
