// The line catches the edge of a calendar wheel. Angular coordinates
// measure years, with the boundary between -1/2 and +1/2 (no year zero).
const {PI,T,K,W,L,V,R,D,N,S,cue,mix,clamp,set}=require('./space5.cjs')
const {sin,cos,abs}=Math
const cameo=require('./vision5.cjs')
module.exports=function years(g,f){
 g.fillStyle=W;g.fillRect(0,0,1600,900)
 const take=cue(428,473,f,.38,.45)
 if(f<473){
    g.fillStyle=K;g.fillRect(0,448,1600,4)
    const left=-1305*take
    g.save()
    g.translate(left,0);cameo(g,428);g.restore()
    g.fillStyle=W;g.fillRect(1178+left,427,43,46)
    g.fillStyle=K;g.fillRect(1177+left,448,46,4)
    g.fillStyle=R;g.beginPath();g.arc(1199-399*take,450,19,0,T);g.fill()
    return
 }
 const entry=cue(473,523,f,.34,.45),rise=cue(515,553,f,.45,.34)
 const crank=cue(569,609,f,.30,.26),leave=cue(635,679,f,.3,.35)
 const open=cue(473,518,f)*(1-cue(638,674,f))
 const yaw=-.51*entry+.26*rise+.53*crank-.28*leave
 const pitch=-(.55*entry+.68*rise)*(1-leave)
 const dist=1770+354*rise+400*leave
 const R0=959, pitchY=T/24
 const travel=1.5+4*(1-entry)-crank*3
 const target=travel+1.5*leave
 const {p,strip,path,sample,dot,marble,grad}=set(g,{az:yaw,el:pitch,d:dist,focal:1800,roll:-.085*Math.sin(PI*rise)+.064*sin(PI*crank)})
 const plane=(a,r,h=0)=>p(r*sin(a),h,R0-r*cos(a))
 const orbit=(r,h,a,b,n=124)=>sample(n,u=>plane(u,r,h),a,b)
 const pos=(k)=>(k-target)*pitchY
 const ink=grad([0,30],[1600,620],[K,N,'#372C56',K])
 function arc(r1,r2,h,colour,a=-1.7,b=1.7){
   strip(orbit(r1,h,a,b),orbit(r2,h,a,b),colour)
 }
 function edge(r,y1,y2,c,a=-1.7,b=1.7){
   strip(orbit(r,y1,a,b),orbit(r,y2,a,b),c)
 }
 function rim(r,h,c,w=2,a=-1.7,b=1.7){path(orbit(r,h,a,b),c,w)}
 function mark(a,r,h,r2,c,w=2){path([plane(a,r,h),plane(a,r2,h)],c,w)}
 function text(s,a,r,h,size,font,color){
   // Local surface frame. Each glyph lies in the plane of its numbered key.
   const q=plane(a,r,h),x=plane(a+1/r,r,h),y=plane(a,r-1,h)
   if(q[0]<-240||q[0]>1840)return
   g.save();g.transform(x[0]-q[0],x[1]-q[1],y[0]-q[0],y[1]-q[1],q[0],q[1])
   g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
   g.font=size+'px '+font
   g.fillText(s,0,0);g.restore()
 }
 function disk(a,r,h,size,color){
    const ary=sample(40,t=>plane(a+Math.atan2(size*cos(t),r+size*sin(t)),Math.hypot(r+size*sin(t),size*cos(t)),h),0,T)
    g.beginPath();for(const q of ary)g.lineTo(q[0],q[1]);g.closePath();g.fillStyle=color;g.fill()
 }
 const black=plane(pos(1.5),1235,-73),red=plane(pos(travel),1235,-73)
 const finish=cue(648,681,f)
 const rpos=[mix(red[0],524,finish),mix(red[1],450,finish),mix(red[2],1,finish)]
 const bpos=[mix(black[0],1076,finish),mix(black[1],450,finish),mix(black[2],1,finish)]
 if(finish>0){g.save();g.globalAlpha=finish;path([[0,450],[1600,450]],K,4.5);g.restore()}
 if(open>0){
   g.save()
   g.beginPath();g.rect(0,450-open*470,1600,940*open);g.clip()
   // Stepped inner/outer lathe cuts on a stout circular table.
   arc(715,1370,48,ink)
   edge(1370,48,-28,V);arc(735,1370,-28,ink)
   arc(1290,1345,-30,D)
   rim(1360,-29,L,4);rim(1350,-29,V,3)
   rim(1235,-32,L,4);rim(1206,-32,V,2)
   rim(1400,-32,K,2)
   for(let j=-150;j<=150;j++){
     const a=j*pitchY/16-target*pitchY
     if(abs(a)>1.64)continue
     mark(a,1286,-32,1286-(j%16===0?45:j%4===0?28:13),L,j%4?1.7:3)
   }
   // Broad coloured keys rise on the first syllable, then stop at the
   // same brass registration notch when the direction of time switches.
   const pages=[]
   for(let i=-14;i<=16;i++){
     const k=i+.5,a=pos(k)
     if(abs(a)>1.49)continue
     const live=clamp(1-abs(k-travel))
     const h=-65-56*live*live
     const bc=k<0, main=bc?L:W,colour=bc?D:K
     const front=a-pitchY*.487,last=a+pitchY*.487
     pages.push({k,a,live,h,bc,main,colour,front,last,z:plane(a,938,h)[3]})
   }
   pages.sort((a,b)=>b.z-a.z)
   for(const obj of pages){
      const {k,a,live,h,bc,main,colour,front,last}=obj
      const fa=orbit(1188,h,front,last,15),fb=orbit(759,h,front,last,15)
      const ba=orbit(1188,-25,front,last,15),bb=orbit(759,-25,front,last,15)
      strip([fa[0],fb[0]],[ba[0],bb[0]],V)
      strip([fa[15],fb[15]],[ba[15],bb[15]],D)
      strip(bb,fb,bc?D:V);strip(fa,fb,main)
      path(fa,bc?K:W,2);path(fb,K,1.65)
      // Embossed date and a little sun / crescent at the opposite edge.
      const year=String(Math.ceil(abs(k))).padStart(2,'0')
      text(year,a,982,h,142,'Georgia',colour)
      path(orbit(871,h,front+.032,last-.032,12),colour,2)
      text(bc?'B C':'A D',a,812,h,43,'Consolas',colour)
      disk(a,1117,h,24,colour)
      if(bc)disk(a+.009,1123,h,20,main)
      else for(let b=0;b<12;b++){
        const dx=cos(b*T/12),dy=sin(b*T/12)
        path([plane(a+dx*31/1117,1117+dy*31,h),plane(a+dx*41/1117,1117+dy*41,h)],colour,2.8)
      }
      if(live>.01){
        g.save();g.globalAlpha=live
        path(orbit(1186,h,front,last,15),R,7);g.restore()
      }
   }
   arc(615,732,-24,L);rim(730,-26,K,3);rim(700,-26,W,4)
   arc(587,671,-23,K);rim(661,-24,V,3);rim(582,-24,K,3)
   edge(582,-25,55,D)
   for(let i=-12;i<=16;i++){
      const a=pos(i)
      if(abs(a)>1.55)continue
      disk(a,630,-27,14,L);disk(a,630,-27,7,N)
   }
   g.restore()
 }
 if(f<485){g.save();g.globalAlpha=1-S(473,485,f);path([[0,450],[1600,450]],K,4);g.restore()}
 rpos[1]=mix(450,rpos[1],entry)
 if(f>=565){dot(bpos,26,W);dot(bpos,20,K)}
 dot(rpos,24,W);dot(rpos,19,R)
}
