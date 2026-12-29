'use strict'
// The lens tracks one sentence. Other members of the batch continue to
// project their own embeddings, attend, and open the corresponding gates.
// A batch at the far edge reaches the same camera later, at a larger scale.
// Remove it at the lens plane, never by cutting a line in open air.
const {createCanvas}=require('@napi-rs/canvas')
const {painter,E,S,mix,seq,W,T}=require('./draw.cjs')
const {sin,cos,abs,max,min,PI,atan2,sqrt}=Math
const {corpus,vocab,steps}=require('../Learn/trace.json')
const dim=steps[0].E
// Data from ../Learn/train.py, before any optimizer update. Regenerate with
// f = forward(initialize(SEED), X)
// head = f['heads'][:,:,-1,:].round(6); gate = f['swiglu'][:,-1,:].round(4).
const head=[[[0.407192,0.051161,0.539826,0.001822],[0.341601,0.057315,0.418494,0.18259]],[[0.852636,0.029011,0.016738,0.101615],[0.001624,0.61542,0.358076,0.02488]],[[0.086652,0.560129,0.237931,0.115288],[0.11216,0.784134,0.037054,0.066652]],[[0.841723,0.067859,0.034058,0.05636],[0.003408,0.878291,0.02202,0.096281]],[[0.67667,0.054552,0.223469,0.045308],[0.0034,0.87619,0.02436,0.096051]],[[0.716201,0.027781,0.124161,0.131857],[0.008775,0.464162,0.083869,0.443193]],[[0.610464,0.005362,0.367044,0.017129],[0.136707,0.169209,0.332932,0.361152]],[[0.630476,0.079214,0.287489,0.00282],[0.363329,0.06096,0.381508,0.194204]],[[0.808601,0.017423,0.0756,0.098376],[0.249145,0.30179,0.3216,0.127464]],[[0.029857,0.533148,0.42148,0.015516],[0.618429,0.018854,0.271663,0.091054]],[[0.11208,0.43105,0.307752,0.149118],[0.455218,0.123875,0.150389,0.270518]],[[0.426821,0.005422,0.565848,0.001909],[0.242166,0.331717,0.296676,0.129441]],[[0.836055,0.047893,0.016412,0.099639],[0.002965,0.2977,0.653901,0.045434]],[[0.123656,0.475573,0.236251,0.164521],[0.365556,0.099476,0.317734,0.217235]],[[0.695026,0.028906,0.229531,0.046537],[0.024253,0.116807,0.173769,0.685171]],[[0.558483,0.090056,0.33579,0.015671],[0.094578,0.425235,0.230332,0.249855]],[[0.678811,0.008623,0.309529,0.003037],[0.252887,0.346403,0.26554,0.135171]],[[0.4881,0.406882,0.045635,0.059383],[0.137079,0.615848,0.176943,0.07013]],[[0.06354,0.00646,0.89698,0.03302],[0.523202,0.169933,0.229832,0.077033]],[[0.11428,0.439514,0.29416,0.152046],[0.524092,0.142617,0.021845,0.311446]],[[0.829133,0.034483,0.080867,0.055517],[0.026199,0.12618,0.107474,0.740148]]]
const gate=[[0.1507,0.3108,-0.2547,0.0022,-0.3002,1.1038,-0.3837,0.1877,-0.629,0.1451,-1.029,0.3632,0.2028,0.3608,0.0265,-0.0658],[0.0013,0.2335,-0.1002,0.2363,-0.339,0.014,-0.298,0.0685,-2.1585,-0.0282,-0.6644,0.5861,-0.1291,0.3673,-0.2902,-0.5006],[0.0286,0.0281,-0.0939,0.4913,-0.1387,0.2682,0.1441,0.0021,-2.4887,-0.0111,-0.0479,-1.4797,0.1132,-1.3743,-0.0139,-0.1147],[0.2201,0.1188,-0.0566,0.2444,-0.2208,-0.0235,0.0756,0.0619,-3.2431,-0.0035,-0.2725,0.0632,-0.0907,0.1909,-0.0638,-0.7038],[0.3167,0.081,-0.0001,0.33,-0.1217,0.0072,0.1264,0.0424,-3.4397,-0.0616,-0.1193,-0.4621,-0.1226,0.1493,-0.0744,-0.7829],[0.2314,0.1007,0.0605,0.3227,-0.1437,0.0041,-0.1564,0.0332,-3.4076,-0.0495,-0.2146,-0.4031,-0.0589,0.3204,-0.0576,-1.2506],[0.2297,0.0083,0.2892,0.1842,0.2113,0.2073,-0.2547,0.0035,-2.6712,-0.0273,0.1645,-0.6677,0.1748,0.6109,0.0742,-1.0797],[0.0982,0.1658,0.0168,0.0263,-0.0747,0.4221,-0.4464,0.1477,-1.0767,0.2196,-0.1769,0.4637,0.2928,0.5809,0.0642,-0.3731],[-0.0084,0.1327,0.008,-0.1641,-0.0644,-0.0035,-0.2734,0.056,-0.9717,0.0133,-0.4687,0.3774,1.0307,0.5671,0.3426,-0.2365],[-1.5155,0.6155,-0.9212,-0.1,-0.0653,0.0864,0.1856,-0.0236,0.9443,-0.0642,-0.2574,-1.0886,0.1415,0.162,-0.0252,-0.8868],[0.2636,0.2646,2.1891,0.2049,0.9088,0.7811,-0.1093,0.1457,0.3685,-0.3402,-1.6981,-0.051,-0.0123,0.1786,0.3922,0.0582],[0.1311,0.3381,-0.3268,0.0499,-0.326,1.6753,-0.3881,0.1939,-0.1428,0.2184,-1.2688,0.2907,0.1832,0.3833,-0.0204,0.0015],[0.0468,0.2393,-0.1635,0.1048,-0.3316,0.5448,-0.4023,-0.0653,-0.5332,0.005,-0.6863,0.4545,-0.3051,0.1635,-0.6494,-0.0037],[-0.4547,-0.0005,1.4967,-1.0877,-0.0569,-0.5619,0.1129,0.038,-0.0018,-0.3235,-0.1231,-0.0409,-0.0085,0.3498,0.4564,0.0612],[0.101,0.0481,0.1393,0.3721,0.0445,0.0408,-0.124,0.0461,-2.7523,-0.1072,0.0664,-0.4648,-0.3254,0.0809,-0.1756,-0.8875],[0.0788,0.0732,0.164,0.1917,0.0871,-0.0688,-0.3582,0.0259,-1.9372,-0.0135,0.1319,0.2018,0.2935,0.8149,-0.0428,-0.5076],[0.1256,0.2473,-0.1388,0.0889,-0.2337,1.2455,-0.4994,0.1777,-0.3948,0.2877,-0.598,0.3561,0.2625,0.5902,0.0049,-0.1418],[-0.0193,0.2707,-0.3032,0.0577,-0.2987,0.781,-0.1128,0.0945,0.423,-0.1137,-1.6043,0.1189,0.977,0.4337,0.2468,0.0831],[0.0011,-0.1259,0.4313,0.4529,0.537,0.1965,-0.0605,0.0703,0.1623,0.8945,-0.4576,0.1505,-0.064,-0.0238,0.0621,0.0568],[0.1928,0.1419,2.0276,0.2144,0.6233,-0.0407,0.0111,0.1073,0.2915,-0.2749,-1.2176,-0.0188,0.0113,0.2117,0.5137,0.1042],[0.0091,0.1533,-0.0493,0.2775,-0.1906,-0.0505,-0.1143,0.0921,-2.729,-0.0653,-0.2782,0.4379,-0.2766,0.1102,-0.2855,-0.6049]]
const snapshots=corpus.map((sentence,n)=>{
  const parts=['<bos>',...sentence.split(' ').slice(0,3)]
  const embedding=parts.map(t=>dim[vocab.indexOf(t)])
  return {sentence,embedding,head:head[n],gate:gate[n],n}
})
const atlas=createCanvas(1920,1080),ctx=atlas.getContext('2d')
const ink='#58409D',lav='#BDA9FF',ember='#FF945D'
const tones=['#654AB3','#D95129']
const mix3=(u,v,x)=>u.map((c,j)=>mix(c,v[j],x))
const opts=[2,3,3,2]
const ranks=[]
let ix=1
for(let j=0;j<opts.length;j++){
  const count=opts[j]
  for(let s of [-1,1])for(let k=0;k<count;k++){
    const cc=k-(count-1)/2
    ranks.push({
      sheet:snapshots[ix++],
      o:[cc*[1340,1860,2460,3740][j]+s*137+j*236,
        s*([814,1215,1930,1330][j]-162*cc*cc)-j*59+s*(k%2)*127,
        [1320,3850,6770,10060][j]-abs(cc)*173+190*s+120*(k%2)],
      s,j,stretch:[.88,1,1.56,1.81][j],slant:cc*.087+s*.062
    })
  }
}
module.exports=function background(g,f,cam,tokens=[]){
 if(f<480||f>=744)return
 const {map,bank,z}=cam
 const e=(a,b)=>E(a,b,f),fade=e(539,586),attention=e(553,605),fold=e(636,684)
 // Let the derivative plots follow the closing fins out. Keep the red
 // signal alone against the stars until it draws the candidate baseline.
 const proof=e(480,504)*(1-e(688,719))
 const {ball,glow,shape,mark,alpha}=painter(ctx)
 const d=ctx
 d.resetTransform()
 d.clearRect(0,0,1920,1080)
 d.scale(1.2,1.2)
 d.lineCap='round';d.lineJoin='round'
 // Luminous components on indigo, and copperplate on the warm surface.
 const blend=(a,b,u=fade)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,'0')).join('')
 const colors=[blend(tones[0],lav),blend(tones[1],ember)]
 const hue=side=>colors[+side]
 const edge=blend(ink,W),vellum=blend(ink,'#C2B2FF')
 function unit(U){
   const {o,s,sheet:jdata,stretch,slant}=U
   const {sentence,embedding,head,gate,n}=jdata
   const center=map(o)
   const [X,Y,k,D]=center
   const r=stretch*k
   if(D<410||X+1130*r<0||X-1130*r>1600||Y+676*r<0||Y-676*r>900)return
   const bend=slant+.1*sin(.7+n)-s*.061*attention
   const ca=cos(bend),sa=sin(bend)
   const point=(x,y,dz=0)=>map([o[0]+(x*ca-y*sa)*stretch,o[1]+(x*sa+y*ca)*stretch,o[2]+stretch*(dz+x*slant*.41+y*.22*s)])
   const opacity=S(410,920,D)*(.21+.79*S(.09,.69,r))
   const color=vellum
   const curve=(fn,c,w,a,q=24)=>shape(seq(q,fn),c,w,a)
   const tag=(v,p,sz,c,a)=>mark(v,p,min(97,sz*p[2]*stretch),c,a,bend+bank,'Bodoni MT','italic bold')
   const halo=(p,v,c,a)=>{ball(p,v,c,a);if(v>2.8)glow(p,v*6,c,a*.55)}
   // They assemble a fraction of a beat after each other and settle
   // in depth. Their identities and actual angles remain consistent.
   const phase=E(480+n%5*1.8,498+n%5*2,f)
   const att=E(554+.43*n,604+.2*n,f)
   const petals=E(642+n*.64,679+n*.51,f)
   const track=(x)=>138*(1-x*x/540000)+30*cos(n)*x/720
   // The rest of the batch is now the far bank. Hold its contour below
   // the selected sentence's derivation as the two attention heads open.
   const background=(s<0?.73:.46)*(1-.36*att-.21*petals)
   alpha(opacity*phase*background,()=>{
     // Cradle of eight signed values per context position.
     if(att<1)alpha(1-att,()=>{
       const link=(t,k=0)=>point(t,track(t)*s+k,52)
       for(let lift of [0,-8])curve(t=>link((t-.5)*1240,lift),color,lift?1.1:2.1,.79)
       const letters=point(0,-179*s,0)
       tag(sentence,letters,74,color,.84)
       for(let i=0;i<4;i++){
          let prev,base
          for(let m=0;m<8;m++){
            const v=embedding[i][m]
            const color=hue(v<0),x=(i-1.5)*302+(m-3.5)*33
            const p=link(x),h=link(x,-v*229*phase)
            if(prev)shape([base,p,h,prev],color,0,.26)
            shape([h,p],color,1.2+4*r,.9)
            if(prev)shape([prev,h],color,1.35,.77)
            halo(h,max(.48,4.1*r),color,.74)
            prev=h;base=p
          }
       }
     })
     if(att>.001)alpha(att,()=>{
       const mate=(h)=>[mix((h-.5)*531,0,petals),mix((h-.5)*s*119,0,petals)]
       const phi=s*.32+attention*.46+fold*.72
       if(petals<.99)alpha(1-petals,()=>{
         for(let h=0;h<2;h++){
           const [x,y]=mate(h),c=hue(h)
           const orb=(a,v,dz=0)=>point(x+v*cos(a),y+v*sin(a),dz)
           const total=head[h]
           const wheel=(v,a,b,w,op)=>curve(t=>orb(mix(a,b,t),v),c,w,op,39)
           wheel(216,0,T,1.3,.8)
           wheel(191,0,T,1.3,.72)
           wheel(158,0,T,1.1,.79)
           const arc=phi+2*h+n*1.27
           let th=arc
           for(let i=0;i<4;i++){
             const a=total[i],td=th+a*T
             const gap=min(a*1.5,.042)
             const mid=(th+td)/2
             const band=(p)=>orb(p,175)
             const tone=i%2===0?c:edge
             curve(t=>band(mix(th+gap,td-gap,t)),tone,max(.6,r*19),i%2===0?.94:.72,15)
             const src=point((i-1.5)*338,(h-.5)*482*s,8)
             const dest=orb(mid,51)
             const braid=(t,m)=>{const p=mix3(src,dest,t),w=sin(t*PI)*r
               return [p[0]+w*(83*cos(mid)+m),p[1]+w*(98*sin(mid)+m)]}
             const v=sqrt(a)
             curve(t=>braid(t,0),c,1.3+v*3*r,.85)
             if(r>.17)curve(t=>braid(t,v*42),c,1.3,.37*S(.17,.35,r))
             const pulse=(n*.512+i*.12+h*.315+f*.013)%1
             halo(braid(pulse,0),max(.84,4.1*r),edge,.82*sin(pulse*PI))
             halo(src,4*r,c,.75)
             th=td
           }
           const focus=point(x,y)
           halo(focus,8*r,c,.9)
           glow(focus,131*r,c,.48)
         }
       })
       if(petals>.01)alpha(petals,()=>{
          const rot=.32*fold+n*.896
          const orb=(a,r,z=0)=>point(cos(a)*r,sin(a)*r,z)
          for(let j=0;j<16;j++){
             const val=gate[j],c=hue(val<0),a=T*j/16+rot
             const high=237+119*min(1.58,abs(val))
             const p=orb(a,205)
             shape([p,orb(a-.119,255,37),orb(a+.22,high,-70)],c,0,.87)
             curve(t=>orb(a+1.4*t,205*(1-t),88*t),c,max(1,2.5*r),.83,17)
             halo(p,max(.79,r*5),edge,.7)
          }
          curve(t=>orb(T*t,395),color,1.4,.64,45)
          halo(point(0,0),11*r,color,.9)
       })
     })
   })
 }
 for(let i=ranks.length-1;i>=0;i--)unit(ranks[i])
 // Air between the phrases. Adjacent examples share a row of the batch,
 // but retain independent token values throughout the pass.
 for(let i=0;i<ranks.length;i++){
   const {s,j,o,stretch}=ranks[i]
   const next=ranks[i+1]
   if(!next||next.s!==s||next.j!==j)continue
   const phase=.61*s+j*.24
   const D=map(o)[3]
   if(D<520)continue
   const a=S(530,1380,D)*(.35+.65*S(0,1,map(o)[2]))*.28
   for(let n=0;n<2;n++){
     const wave=u=>{
       let base=mix3(o,next.o,u)
       base[1]+=s*stretch*(105+sin(PI*u)*245+n*29)
       base[2]+=173*sin(PI*u)
       return map(base)
     }
     shape(seq(27,wave),hue(n),1.3,a)
   }
 }
 // Keep dark etched lines until the paper has turned fully violet. Their
 // contrast swaps polarity on the beat, ahead of the softmax apertures.
 const mathematicalInk=e(566,575)
 const tint=(a,b)=>blend(a,b,mathematicalInk)
 const pair=[tint('#523699','#CFBEFF'),tint('#B93D25','#FF9A68')]
 require('./derivation.cjs')(d,f,cam,{edge:tint('#322059',W),hue:i=>pair[i],vellum:tint('#453176','#DCCFFF')})
 // Project the data that lies just outside the main camera lane onto
 // slender tilted sections. The near face rapidly sweeps across a corner;
 // the far faces of the same layout are still in flight.
 const cuts=[330,1380,2320,3350,4750,6100,7560,8780,9840]
 function folio(index){
   const origin=cuts[index],side=index%2===0?1:-1,dx=origin-z
   if(dx<235||dx>2840)return
   const runner=S(320,710,dx)*(1-S(1740,2730,dx))
   const lift=E(511,540,f)*(1-E(693,729,f))
   const n=index+1+(index%2===0?8:0)
   const item=snapshots[n]
   const p0=E(3550,6750,origin)
   const offset=E(502,698,f)
   const rx=1120-160*fold
   const ry=518-22*fold
   const swing=index%3===0?1:-1
   const ang=.16*swing-.1*side
   const wCenter=mix(-51,745,p0)+67*cos(index)
   const hCenter=mix(6,-170,p0)+39*sin(index)
   function at(u,r=0){
     // Local tangent coordinate runs from the far margin to the near lip.
     const t=side*(u-.5)*3.86+.19*swing
     const x=(rx+r)*sin(t)
     const y=(ry+r)*cos(t)*side
     const cx=wCenter+x*cos(ang)-y*sin(ang)
     const cy=hCenter+x*sin(ang)+y*cos(ang)
     return map([cx,cy,origin+.17*swing*x-.16*side*y])
   }
   const color=hue(index%2),secondary=hue(1-index%2)
   const depth=S(460,1150,dx)
   alpha(runner*lift*(.65-.40*depth),()=>{
     const slab=(a,b,r)=>seq(63,t=>at(mix(a,b,t),r))
     const boundary=slab(.05,.95,5)
     shape(boundary.concat(slab(.95,.05,71)),color,0,.26)
     shape(boundary,color,2,.98)
     shape(slab(.05,.95,-8),edge,1.5,.72)
     shape(slab(.05,.95,72),color,1.3,.68)
     shape(slab(.16,.69,91),secondary,1.6,.67)
     for(let m=0;m<106;m++){
       const a=m/106
       const x=.05+.9*a
       const p=at(x,-8),q=at(x,m%8===0?-46:m%2===0?-26:-20)
       shape([p,q],color,m%8===0?2.16:1.03,.85)
     }
     // Each fascia carries the eight amplitudes of one neighbouring token,
     // then the four normalized scores on each of that word's two heads.
     for(let i=0;i<8;i++){
       const x=.15+i*.1
       const x1=x+.11*(offset-.5)
       const point=at(x1,42),next=at(x1+.01,42)
       if(point[0]<-180||point[0]>1770||point[1]<-50||point[1]>950)continue
       const t=atan2(next[1]-point[1],next[0]-point[0])
       const d=point[2]
       const v=origin<3000?item.embedding[3][i]:origin<7000?item.head[i>>2][i%4]:item.gate[i*2]
       const label=(v<0?'-':'+')+abs(v).toFixed(3)
       const width=min(57,36*d)
       mark(label,point,width,v>0?edge:secondary,.94,t+(side<0?PI:0),undefined,500)
       const p=at(x1+.049,30)
       ball(p,min(8,d*3.1),color,.84)
     }
   })
 }
 for(let i=cuts.length-1;i>=0;i--)folio(i)
 // Leave a moving pocket of contrast for the lens's actual destination.
 d.save();d.globalCompositeOperation='destination-out'
 for(const [i,{nameP:[x,y,k],sz,nameAlpha}] of tokens.entries()){
   if(nameAlpha<=.001)continue
   const u=sz*min(k,3.25)
   d.save()
   d.translate(x,y);d.rotate(bank)
   d.scale(u*[1.97,.89,1.58,1.7][i],u*1.04)
   const m=d.createRadialGradient(0,0,0,0,0,1)
   m.addColorStop(0,'#FFFFFFFF');m.addColorStop(.53,'#FFFFFFCC');m.addColorStop(1,'#FFFFFF00')
   d.fillStyle=m;d.globalAlpha=nameAlpha;d.fillRect(-1,-1,2,2)
   d.restore()
 }
 const target=map([745,-189,5450])
 const cx=mix(807,min(1140,max(490,target[0])),e(576,625)*(1-e(652,678)))
 const cy=mix(432,min(638,max(226,target[1])),e(576,625)*(1-e(652,678)))
 d.translate(cx,cy);d.scale(1,.67)
 const m=d.createRadialGradient(0,0,38,0,0,590)
 m.addColorStop(0,'#FFFFFFF8');m.addColorStop(.48,'#FFFFFFAF');m.addColorStop(.85,'#FFFFFF26');m.addColorStop(1,'#FFFFFF00')
 d.fillStyle=m;d.fillRect(-630,-630,1260,1260);d.restore()
 g.save();g.globalAlpha*=proof*(.58+fade*.08+.14*e(566,584)*(1-e(590,610)))
 g.drawImage(atlas,0,0,1600,900);g.restore()
}

