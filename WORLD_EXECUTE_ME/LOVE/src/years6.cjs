// A floating annular board. The rig orbits the centre and dives through
// its open hub. The board has its own heave and two independent tilts.
const {PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}=require('./space5.cjs')
const {seed,glow}=require('./light6.cjs')
const {sin,cos,abs,floor,hypot,max,min}=Math
const cameo=require('./vision6.cjs')
module.exports=function years(g,f){
 g.fillStyle=W;g.fillRect(0,0,1600,900)
 const take=cue(428,481,f,.45,.50),slide=cue(428,468,f,.32,.41)
 if(f<468){
   const left=-1305*slide
   g.save();g.translate(left,0);cameo(g,428);g.restore()
   g.fillStyle=W;g.fillRect(1178+left,424,46,51)
   g.fillStyle=K;g.fillRect(1177+left,448,1600,4)
   if(f>451){g.save();g.globalAlpha=S(451,467,f);g.fillStyle=W;g.fillRect(0,445,1600,10);g.restore()}
 }
 const rise=cue(494,553,f,.42,.45),crank=cue(565,610,f,.32,.44)
 const dive=cue(622,679,f,.52,.39),release=cue(624,662,f,.38,.58)
 const pivot=cue(437,544,f,.44,.53),slot=T/24
 const swing=mix(1.04,-.22,pivot)+.37*crank
 const elev=.49+.08*sin(.04*f-1)+.57*rise+.09*crank
 const az=swing*(1-dive),el=-mix(elev,PI/2,dive)
 const d=mix(3590-80*sin((f-472)*.039),1870+147*crank,rise)*(1-.79*dive)
 const travel=1.5+3.4*(1-rise)-3*crank,theta=travel*slot
 const follow=rise*(1-S(624,660,f))
 const cx=800+1670*(1-take)+(133*cos(.041*(f-480))-145*crank)*(1-dive)
 const cy=421-53*(1-rise)+72*rise-57*crank+14*dive
 const P=set(g,{az,el,d,focal:1360+325*rise+112*dive,
   at:[0,0,-940*follow],cx,cy,roll:.115*cos(.043*(f-472))*(1-dive)+.13*sin(dive*PI)})
 const {p,strip,path,sample,dot,grad}=P
 const tick=(f-451)/60, bob=60*cos(2*tick+.3)
 const tilt=.106*sin(tick*2.4+.24),lean=.10*cos(1.7*tick)
 const spin=mix(1.53+.65*(1-pivot),theta-.27+.62*crank,rise)+.035*sin(1.8*tick)
 const pos=k=>k*slot-spin
 function point(a,r,h){
   let x=r*sin(a),z=-r*cos(a)
   let u=x*cos(tilt)-h*sin(tilt),v=x*sin(tilt)+h*cos(tilt)
   return p(u, v*cos(lean)-z*sin(lean)+bob,z*cos(lean)+v*sin(lean))
 }
 const arc=(a,b,r,h,n=18)=>sample(n,t=>point(t,r,h),a,b)
 const ell=(r,h)=>arc(-PI,PI,r,h,192)
 const rim=(r,h,col,w)=>path(ell(r,h),col,w)
 const near=cue(465,528,f)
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
 if(f>435&&f<673){
    // The lower halo is a separate reference plane. Its shadow never
    // floats with the keys, so the air beneath them stays visible.
    const space=1-S(491,543,f)
    if(space>0){
     const shadow=sample(132,a=>p(950*sin(a)-100,554,-950*cos(a)),0,T)
     g.save();g.globalAlpha=.025*space
     for(let j=1;j<=15;j++)path(shadow,'#9887CE',12*j)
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
    // Concave annular shadows and stacked races. Narrow radial gaps
    // between keys expose the lower moving polylines.
    strip(ell(1248,145),ell(777,145),D)
    strip(ell(1248,146),ell(1248,96),grad([270,0],[1270,240],[N,V,D,K,D,V,N]))
    strip(ell(777,145),ell(777,96),N)
    strip(ell(1248,96),ell(777,96),K)
    rim(1211,95,V,4);rim(798,95,L,3)
    const keys=[]
    for(let i=-12;i<12;i++){
       const k=i+.5,a=pos(k),bc=k<0
       const active=clamp(1-abs(k-travel)),stay=clamp(1-abs(k-1.5))*crank
       const lev=sin(4*a+2.55*tick)*30+17*cos(3*a-2.87*tick)
       const lift=mix(1,.41,rise)
       const h=lev*lift-95*active*active-23*stay
       keys.push({a,k,h,bc,active,z:point(a,985,h)[3]})
    }
    keys.sort((a,b)=>b.z-a.z)
    for(const {a,k,h,bc,active} of keys){
       const l=a-slot*.477,u=a+slot*.477, depth=h+65
       const x=arc(l,u,1197,h),y=arc(l,u,760,h),a1=arc(l,u,1197,depth),a2=arc(l,u,760,depth)
       const color=bc?'#573CAF':K,top=bc?L:W
       const side1=bc?'#382972':'#8461EF',side2=bc?'#6544C3':'#AB96F0'
       strip([x[0],y[0]],[a1[0],a2[0]],side1);strip([x[18],y[18]],[a1[18],a2[18]],side2)
       strip(a1,x,side2);strip(a2,y,side1)
       strip(x,y,bc?grad(x[9],y[9],['#D9CDFF','#B7A2FB']):grad(x[9],y[9],['#FFFEF3','#F1EAF4']))
       path(x,bc?K:W,1.65);path(y,K,1.45)
       path(arc(l+.023,u-.023,862,h),color,2.1)
       label(String(Math.ceil(abs(k))).padStart(2,'0'),a,978,h,142,'Georgia',color)
       label(bc?'B C':'A D',a,811,h,42,'Consolas',color)
       disk(a,1113,h,24,color)
       if(bc)disk(a+.009,1119,h,20,'#CFC0FE')
       else for(let j=0;j<12;j++){
          const dx=cos(j*T/12),dr=sin(j*T/12)
          path([point(a+dx*31/1113,1113+dr*31,h),point(a+dx*43/1113,1113+dr*43,h)],color,3)
       }
       if(active){
          g.save();g.globalAlpha=active;path(arc(l+.004,u-.004,1190,h),R,8);g.restore()
       }
    }
    // A suspended outline echoes the gyroscope briefly, then leaves frame.
    rim(1310,8,V,2.3);rim(1328,24,L,1.8);rim(682,30,V,3)
    for(let j=0;j<72;j++){
       const a=j*T/72-spin+slot*.5
       dot(point(a,1310,8),j%3===0?9:4,j%3===0?K:V)
    }
 }
 const rx=mix(1199,846,slide)
 const catchUp=S(454,489,f)
 const anchors=[]
 for(const dir of [1,-1]){
    if(dir===1&&f<566)continue
    const a=pos(dir===1?1.5:travel),q=point(a,1221,-98)
    const end=800+dir*276
    const x=mix(mix(rx,q[0],catchUp),end,release),y=mix(mix(450,q[1],catchUp),450,release)-sin(release*PI)*66*dir
    const m=mix(mix(1,clamp(q[2]*1.28),catchUp),1,release)
    anchors.push([x,y,m])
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
     if(dir===1)dot([x,y,1],m*25+4,W)
     seed(g,x,y,19*m,dir===1?K:R)
    }
 }
 return anchors
}
