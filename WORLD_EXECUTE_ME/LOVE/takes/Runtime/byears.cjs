'use strict'
const code=require('./type.cjs')
// A floating annular board. The rig orbits the centre and dives through
// its open hub. The board has its own heave and two independent tilts.
const {PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}=require('../../src/space5.cjs')
const {glow}=require('../../src/light6.cjs')
const {nova}=require('../../src/nebula10.cjs')
const {sin,cos,abs,floor,hypot,max,min}=Math
const cameo=require('./bvision.cjs')
module.exports=function years(g,f){
 g.fillStyle=W;g.fillRect(0,0,1600,900)
 const take=cue(428,476,f,.51,.48)
 const slide=cue(429,477,f,.56,.50)
 const rise=cue(494,553,f,.42,.45),crank=cue(565,610,f,.32,.44)
 const dive=cue(622,679,f,.52,.39),release=cue(624,662,f,.38,.58)
 const pivot=cue(437,544,f,.44,.53),slot=T/24
 // Azimuth orbits in world space. The projected index remains on the rim
 // as the lens flies over the near face, then aims at its opposite key.
 const cross=cue(472,536,f,.45,.4),swoop=cue(479,514,f,.30,.54)
 const lock=cue(511,555,f,.48,.51)
 const T0=1.5+3.4*(1-rise),travel=T0-3*crank
 const az=take*(1-dive)*(1.08-1.36*pivot+.44*crank)
 const elev=.30-.089*sin(PI*swoop)+.90*cross+.04*crank
 const el=-mix(PI/2,mix(elev,PI/2,dive),take)
 const d=mix(7000,2950-1190*swoop-133*cross+241*crank,take)*(1-.785*dive)
 const follow=(1-S(624,662,f))*(-205*sin(PI*swoop)+1204*cross)
 const cx=800+take*(179*cos(.038*(f-468))-74*crank)*(1-dive)
 const cy=mix(450,386+12*cross+12*crank+103*sin(PI*swoop)+109*sin(PI*cross),take)
 const P=set(g,{az,el,d,focal:mix(2120,1320+361*cross+72*dive,take),
   at:[follow*sin(az),0,-follow*cos(az)],cx,cy,roll:take*(.109*cos(.048*(f-472))-.17*sin(PI*swoop))*(1-dive)+.13*sin(dive*PI)})
 const {p,strip,path,sample,dot,grad}=P
 const tick=(f-451)/60, bob=take*(40*cos(2*tick+.3)-41*sin(PI*swoop))
 const tilt=take*.073*sin(tick*2.4+.24),lean=take*.056*cos(1.7*tick)
 const offset=mix(PI/2,-.73+1.03*swoop-.13*lock,slide)+.11*sin(PI*cross)
 const spin=(T0-1.5*crank)*slot-az-offset+.204*crank
 const pos=k=>k*slot-spin
 function point(a,r,h){
   let x=r*sin(a),z=-r*cos(a)
   let u=x*cos(tilt)-h*sin(tilt),v=x*sin(tilt)+h*cos(tilt)
   return p(u, v*cos(lean)-z*sin(lean)+bob,z*cos(lean)+v*sin(lean))
 }
 const arc=(a,b,r,h,n=18)=>sample(n,t=>point(t,r,h),a,b)
 const ell=(r,h)=>arc(-PI,PI,r,h,192)
 const rim=(r,h,col,w)=>path(ell(r,h),col,w)
 const awake=S(566,580,f)*(1-S(624,639,f))
 // Each face carries its own two coordinates. The plane of the digits
 // follows the face, rather than always looking straight at the lens.
 function label(text,a,r,h,size,font,color){
   const q=point(a,r,h),x=point(a+1/r,r,h),y=point(a,r-1,h)
   if(q[0]<-310||q[0]>1910||q[1]<-250||q[1]>1150||q[3]<150)return
   g.save();g.transform(x[0]-q[0],x[1]-q[1],y[0]-q[0],y[1]-q[1],q[0],q[1])
   g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
   g.font=size+'px '+font;g.fillText(text,0,0);g.restore()
 }
 function disk(a,r,h,sz,c){
   const ring=sample(24,t=>point(a+Math.atan2(sz*cos(t),r+sz*sin(t)),hypot(r+sz*sin(t),sz*cos(t)),h),0,T)
   g.beginPath();for(const q of ring)g.lineTo(q[0],q[1]);g.closePath()
   g.fillStyle=c;g.fill()
 }
 // The last crossing of the small train becomes a date wheel. Its
 // open hub is still occupied by the portrait as the keys unfold.
 const fill=cue(428,451,f,.41,.37)
 const spaceLight=(1-S(602,656,f))*S(429,478,f)
 glow(g,cx-90,cy+143,975,V,.119*spaceLight)
 glow(g,cx+369,cy-54,550,'#FFBB95',.13*spaceLight)
 if(f<464)cameo(g,f)
 if(f>428&&f<673){
    g.save()
    const contact=cue(430,458,f)
    g.globalAlpha=contact
    // The lower halo is a separate reference plane. Its shadow never
    // floats with the keys, so the air beneath them stays visible.
    const space=S(433,463,f)*(1-S(495,514,f))
    if(space>0){
     // A stationary plate and its calibrated scale sit well below the
     // wheel. The shadow casts to their plane, independently of the heave.
     g.save()
     const ground=(a,r,H=539)=>p(r*sin(a),H,-r*cos(a))
     for(let j=0;j<11;j++){
       const penumbra=r=>sample(144,a=>p(r*sin(a)-80,539,-r*cos(a)+65),0,T)
       g.globalAlpha=.052*space*contact
       strip(penumbra(1190+23*j),penumbra(824-22*j),'#7860B6')
     }
     for(let j=0;j<2;j++){
       const r=1750+j*590
       g.globalAlpha=(.43-.16*j)*space*contact
       path(sample(184,a=>ground(a,r),0,T),'#8567CC',2)
       for(let k=0;k<96;k++){
         const a=k*T/96
         path([ground(a,r-14),ground(a,r+(k%4?22:60))],'#8665B7',k%4?1.8:3)
         if(k%8===0){
           const q=ground(a,r,539),b=ground(a,r,-315)
           path([q,b],grad(q,b,['#8D7FC1','#8D7FC100']),1.7)
           dot(q,12,'#6751A4')
         }
       }
     }
     // Fixed far rail, with 24 spaced uprights. The extra rail height
     // lets it remain visible while the nearest lip travels below frame.
     g.globalAlpha=.38*space
     const rail=(a,h)=>ground(a,3120,h)
     for(let h of [-480,-438])path(sample(136,a=>rail(a,h),az-1.54,az+1.54),V,1.4)
     for(let k=-7;k<=15;k++){
       const a=k*T/24
       if(cos(a-az)<.09)continue
       path([rail(a,539),rail(a,-480)],'#9788BF',1.65)
       dot(rail(a,-480),13,'#5D4897')
     }
     g.restore()
    }
    for(let j=0;j<3;j++){
      const wave=sample(184,a=>point(a,1050+72*j,195+32*j+41*cos(3*a+tick*2+j)),0,T)
      path(wave,j===1?V:L,1.65)
      for(let i=0;i<13;i++){
        const a=T*i/13+tick*.32+j
        dot(point(a,1050+72*j,195+32*j+41*cos(3*a+tick*2+j)),j===1?7:4,j===1?V:L)
      }
    }
    // The lower scale reflects its relief under the floating carriage.
    g.save()
    g.globalAlpha*=.36*(1-S(604,647,f))
    for(let j=0;j<3;j++){
      const echo=sample(145,a=>p((1200+93*j)*sin(a),550,-(1200+93*j)*cos(a)),0,T)
      path(echo,j===0?'#6A579D':'#9985C9',1.5)
    }
    g.restore()
    // Concave annular shadows and stacked races. Narrow radial gaps
    // between keys expose the lower moving polylines.
    strip(ell(1248,145),ell(777,145),D)
    strip(ell(1248,146),ell(1248,96),grad([270,0],[1270,240],[N,V,D,K,D,V,N]))
    strip(ell(777,145),ell(777,96),N)
    strip(ell(1248,96),ell(777,96),K)
    rim(1211,95,V,4);rim(798,95,L,3)
    rim(1232,95,'#B79AFF',1.96)
    for(let i=0;i<144;i++){
       const r=i%6===0?1203:i%3===0?1213:1221
       const a=i*T/144-spin
       path([point(a,r,94),point(a,1232,94)],i%6===0?W:L,i%6===0?2.5:1.2)
    }
    const keys=[]
    for(let i=-12;i<12;i++){
       const k=i+.5,a=pos(k),bc=k<0
       const active=clamp(1-abs(k-travel)),stay=clamp(1-abs(k-1.5))*awake
       const lev=sin(4*a+2.55*tick)*30+17*cos(3*a-2.87*tick)
       const lift=mix(1,.41,rise)
       const h=lev*lift-95*active*active-49*stay
       keys.push({a,k,h,bc,active,stay,z:point(a,985,h)[3]})
    }
    keys.sort((a,b)=>b.z-a.z)
    for(const {a,k,h,bc,active,stay} of keys){
       // One marker steers a radial closing wave. New keys slide in
       // from the outside guide, retaining their angular positions.
       const lag=abs(Math.atan2(sin((k-4.9)*slot),cos((k-4.9)*slot)))*6.9
       const extent=cue(429+lag,450+lag,f,.36,.6)
       if(extent<.001)continue
       const l=a-slot*.477,u=a+slot*.477, depth=h+65*extent
       const inR=1197-437*extent
       g.save();g.globalAlpha=S(.06,.38,extent)
       const x=arc(l,u,1197,h),y=arc(l,u,inR,h),a1=arc(l,u,1197,depth),a2=arc(l,u,inR,depth)
       const color=bc?'#573CAF':K,top=bc?L:W
       const side1=bc?'#382972':'#8461EF',side2=bc?'#6544C3':'#AB96F0'
       strip([x[0],y[0]],[a1[0],a2[0]],side1);strip([x[18],y[18]],[a1[18],a2[18]],side2)
       strip(a1,x,side2);strip(a2,y,grad(y[9],a2[9],[side2,side1,bc?N:D]))
       strip(x,y,bc?grad(x[9],y[9],['#D9CDFF','#B7A2FB']):grad(x[9],y[9],['#FFFEF3','#F1EAF4']))
       path(x,bc?K:W,1.65);path(y,K,1.45)
       const title=S(.72,1,extent)
       g.globalAlpha=title
       // The hairline bevel on either side catches the travel of the bead.
       path(arc(l+.004,u-.004,782,h),bc?'#EBE5FF':'#B3A6C7',1.1)
       path(arc(l+.023,u-.023,862,h),color,2.1)
       label(String(Math.ceil(abs(k))).padStart(2,'0'),a,978,h,142,'Georgia',color)
       label(bc?'B C':'A D',a,811,h,42,'Consolas',color)
       disk(a,1113,h,24,color)
       if(bc)disk(a+.009,1119,h,20,'#CFC0FE')
       else for(let j=0;j<12;j++){
          const dx=cos(j*T/12),dr=sin(j*T/12)
          path([point(a+dx*31/1113,1113+dr*31,h),point(a+dx*43/1113,1113+dr*43,h)],color,3)
       }
       if(stay>.002){
          g.save();g.globalAlpha=stay*.69*title
          strip(arc(l,u,1195,h),arc(l,u,1030,h),grad(x[9],point(a,1030,h),['#725DFF','#ACCFFF00']))
          g.restore()
          g.save();g.globalAlpha=stay;path(arc(l+.004,u-.004,1190,h),V,8);g.restore()
       }
       if(active&&extent>.9){
          g.save();g.globalAlpha=active*.48*title
          strip(arc(l,u,1195,h),arc(l,u,1063,h),grad(x[9],point(a,1063,h),['#FFA277','#FFD3A700']))
          g.restore()
          g.save();g.globalAlpha=active;path(arc(l+.004,u-.004,1190,h),R,8);g.restore()
       }
       g.restore()
    }
    g.globalAlpha=fill
    // A suspended outline echoes the gyroscope briefly, then leaves frame.
    rim(1310,8,V,2.3);rim(1328,24,L,1.8);rim(682,30,V,3);rim(694,44,L,1.3)
    for(let j=0;j<72;j++){
       const a=j*T/72-spin+slot*.5
       dot(point(a,1310,8),j%3===0?9:4,j%3===0?K:V)
    }
    g.restore()
 }
 // A moving reading head is indexed in the very same coordinate system
 // as the printed key. Show the shortest arc between the two dates.
 const compare=S(569,588,f)*(1-S(625,648,f))
 if(compare>0){
   g.save()
   g.globalAlpha=.88*compare
   const top=-102,h=1338
   const left=pos(travel),right=pos(1.5)
   const A=point(left,h,top),B=point(right,h,top)
   path(arc(left,right,h,top,90),grad(A,B,[R,'#754CB6',V]),3.4)
   const ruler=grad(A,B,[R,V])
   for(let j=0;j<=18;j++){
      const a=pos(1.5-j/6)
      if(a<left)break
      const major=j%6===0
      path([point(a,h-7,top),point(a,h+(major?25:7),top)],ruler,major?3.6:1.45)
   }
   for(const a of [left,right])path([point(a,1230,-98),point(a,h+26,top)],a===left?R:V,2.4)
   g.restore()
 }
 const anchors=[]
 for(const dir of [1,-1]){
    if(dir===1&&f<566)continue
    const a=pos(dir===1?1.5:travel),q=point(a,1310-89*fill,-98*fill)
    const end=800+dir*276
    const x=mix(q[0],end,release),y=mix(q[1],450,release)-sin(release*PI)*66*dir
    const m=mix(mix(1,clamp(q[2]*1.66),S(445,485,f)),1,release)
    anchors.push([x,y,m])
    const fade=(dir===1?S(566,582,f):S(454,474,f))*(1-S(626,636,f))
    const id=dir===1?1.5:travel,tile=floor(id)+.5
    const codeName=(dir===1?'you':'me')+'.at('+(tile<0?'BC':'AD')+'['+Math.ceil(abs(tile))+']);'
    const split=cue(542,573,f)
    const sz=39,X=x+dir*(73-29*split),Y=y-95-104*split
    if(fade>.002){
       g.save()
       const L=code.width(codeName,sz)
       const left=min(1545-L,max(55,X-(dir===1?0:L)))
       const t=dir===1?left:left+L
       const base=max(86,Y)
       g.globalAlpha=.76*fade
       path([[t,base+12],[t+dir*-24,base+12],[x,y-27]],dir===1?V:R,2)
       g.restore()
       code.code(g,codeName,left,base,{alpha:fade,light:true,size:sz,reveal:dir===1?cue(566,587,f):cue(451,474,f)})
    }
    if(release>0&&release<1){
      g.save()
      for(let j=0;j<7;j++){
        g.beginPath()
        g.moveTo(q[0],q[1])
        g.quadraticCurveTo((q[0]+x)*.5+dir*(j-3)*23,(q[1]+y)*.5+dir*(j-5)*21,x,y)
        g.globalAlpha=.44*sin(release*PI)
        g.lineWidth=j===3?3:1.35;g.strokeStyle=dir===1?V:R;g.stroke()
      }
      g.restore()
    }
    if(f<648){
     if(dir===1){
       const grow=S(566,577,f)
       g.save()
       g.globalAlpha=grow
       nova(g,x,y,27*m,false)
       g.restore()
     }else{
       const trail=(1-S(613,647,f))*S(430,457,f)
       if(trail>0){
          g.save();g.globalAlpha=.85*trail
          const sweep=.55*(1-take)-.27*S(461,533,f)+.52*S(560,576,f)
          const tip=arc(a,a+sweep,1310-89*fill,-98*fill)
          path(tip,grad(q,tip[tip.length-1],[R,'#FF935D82','#F673C000']),4.5*m)
          g.restore()
       }
       nova(g,x,y,19*m,true)
     }
    }
 }
 return anchors
}

