'use strict'
// All angles are measured in the brass carrier, before the perspective divide.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {cos,sin,abs,sqrt,min,max}=Math
const lattice=require('./lattice.cjs')
const ink='#271e4f', violet='#7352bf',brass='#c27b38',wine='#bf471f',lilac='#c6aeef'
const stars=seq(210,i=>[rand(11*i+15),rand(7*i-79),rand(81*i-519),rand(9*i-841)])
const to=(g,x,y,s,ang,fn)=>{g.save();g.translate(x,y);g.rotate(ang);g.scale(s,s);fn();g.restore()}
function glint(g,x,y,r,c){
 path(g,[[x-r,y],[x-r*.16,y-.16*r],[x,y-r*1.34],[x+.16*r,y-.16*r],[x+r,y],[x+.16*r,y+.16*r],[x,y+1.34*r],[x-.16*r,y+.16*r]],c)
}
function arc(g,fn,lo,hi,n,color,size){
 const ps=seq(n+1,j=>fn(j/n*(hi-lo)+lo));path(g,ps,color,size)
}
function phase(f){
 // One index step per recorded bit. Secondary rings keep the camera moving
 // while the reading head settles and the observer can read the new word.
 return .0033*f+.58*E(31,92,f)+.97*E(174,252,f)+.7*E(382,463,f)+.6*E(549,628,f)
}
function environment(f){
 const theta=phase(f)
 const h=501-17*gate(46,76,149,205,f)-6*gate(482,558,586,645,f)
 const sx=1143+56*gate(62,102,145,211,f)-44*E(198,271,f)-864*E(415,447,f)-62*E(443,506,f)
 const sy=414-32*E(76,200,f)+16*sin(theta*.9)*(1-S(389,423,f))+84*E(416,452,f)
 const view=.048*sin(theta*1.5)+.077*gate(160,220,249,328,f)-.072*gate(355,405,433,474,f)
 const ports=seq(8,(i)=>{
   const a=(i-3.5)*.252+view
   return [800+710*sin(a),586+145*cos(a),.97+.1*cos(a),a]
 })
 return {star:[sx,sy],h,theta,ports,port:ports[f<217?1:f<435?4:7].slice(0,2),view}
}
function paper(g,f,e){
 const z=1+.23*(1-S(5,97,f))+.1*gate(420,582,636,724,f),t=e.theta
 g.fillStyle=grad(g,-180,0,1680,950,'#e2d9f2','#fff9ed','#faf5eb','#fdf9ef','#eee5ed');g.fillRect(-100,-100,1800,1100)
 glow(g,840,340,910,623,'#fffdf5',.93)
 const x=795+141*cos(t*.7),y=414+64*sin(t*.86)
 fade(g,1-.56*S(636,692,f),()=>{
   to(g,x,y,z,-.12+.045*t,()=>{
     for(let i=-9;i<10;i++){
       const step=i*128
       line(g,[step,-1140],[step,1140],'#644e9920',.86)
       line(g,[-1300,step],[1300,step],'#644e991a',.84)
     }
     for(let j=0;j<18;j++){
       const a=T*j/18
       line(g,[185*sin(a),185*cos(a)],[1190*sin(a),1190*cos(a)],'#5843961e',1.1)
     }
     for(const r of [320,496,564,585,682,697,710,902,909]){
        dot(g,0,0,r,r,'#6648a532',1.3)
     }
     for(let j=0;j<240;j++){
       const a=j*T/240,r=j%10===0?31:j%5===0?16:6
       line(g,[683*cos(a),683*sin(a)],[(683+r)*cos(a),(683+r)*sin(a)],j%10?'#7953a644':'#ac784c93',1.1)
       if(!(j%10))to(g,738*cos(a),738*sin(a),1,a+PI/2,()=>text(g,(j*1.5)+'°',0,0,20,'#56368b78','Consolas',400))
     }
     // Faint ephemeris plotted on the paper, with the same tilt as the armillary.
     for(let j=0;j<6;j++){
       dot(g,0,0,1100,240+j*13,'#8769ab33',1.14,-.25,T,-.41)
     }
   })
   let prev=null
   for(let j=0;j<stars.length;j++){
     const [a,b,c,d]=stars[j]
     const X=x+(a-.5)*2200*z,Y=y+(b-.5)*1290*z
     if(X<-30||X>1630||Y<-22||Y>910)continue
     if(prev&&Math.hypot(prev[0]-X,prev[1]-Y)<219)line(g,prev,[X,Y],'#5e40a52f',1)
     if(c>.92){
       glint(g,X,Y,6.5+5*d,d>.5?'#c68952c7':'#5d4a99a5')
       if(d>.6)dot(g,X,Y,15,15,'#a786623e',1.2)
     }else dot(g,X,Y,.84+c*1.8,.84+c*1.8,'#4c3b7b63')
     prev=[X,Y]
   }
 })
}
function vertical(g,f,e){
 const {theta:t}=e
 // An inclined rim rotates about the specimen. It is anchored at both ends
 // to the azimuth scale. The marks turn with the hoop, not with the paper.
 const prog=E(21,106,f),q=E(485,587,f)
 const tilt=.08+.30*cos(.93*t)-.34*gate(164,237,312,387,f)
 const yaw=.1+.77*sin(.7*t+1)
 const r=545+176*q+130*(1-prog),x=800+132*sin(t*.73),y=347+62*q
 const proj=(a,w=0)=>{
   const d=r+w,xx=cos(a)*d,yy=sin(a)*d,z=xx*sin(yaw)
   const u=xx*cos(yaw),p=1930/(1930+z)
   return [x+p*(u*cos(tilt)-yy*sin(tilt)),y+p*(u*sin(tilt)+yy*cos(tilt))]
 }
 g.save()
 g.beginPath();g.rect(-55,-25,1710,580);g.clip()
 const gold=grad(g,0,0,1500,314,'#843e2f','#edbe82','#b68a59','#ffa458','#705795')
 for(const [w,col,width] of [[-32,'#85629f80',1.35],[-17,'#7956c63e',2.0],[0,'#685091b3',2],[8,'#fbedd5',12],[11,gold,4.1],[17,'#745486bd',1.8],[41,'#885daf62',1]]){
    arc(g,a=>proj(a,w),-PI,PI,164,col,width)
 }
 lattice.band(g,f,e,proj)
 for(let i=0;i<192;i++){
    const a=i*T/192+t*.4,off=i%16===0
    const p=proj(a,1),q=proj(a,off?-37:i%4===0?-20:-9)
    if(p[1]>579||p[1]<-75)continue
    line(g,p,q,off?brass:'#49367791',off?2.8:1)
    if(off){
      const X=proj(a,12)
      dot(g,...X,8,8,ink)
      dot(g,...X,4.8,4.8,'#feb361')
      glint(g,...X,3,W)
    }
 }
 // Counter-rotating brass eccentric. The colored by-pass runs through
 // the active support of the frame rather than hovering on screen.
 for(let j=0;j<2;j++){
   const a=-.21*t+PI*j+.44
   const z=proj(a,3)
   dot(g,...z,58,58,'#af7a52a3',1.15)
   dot(g,...z,37,37,'#ededf6')
   dot(g,...z,37,37,'#563885',3)
   dot(g,...z,27,27,'#543e94',1.3)
   to(g,...z,1,a,()=>{
      for(let k=0;k<8;k++){
       let b=k/8*T
       line(g,[14*cos(b),14*sin(b)],[27*cos(b),27*sin(b)],brass,1.4)
      }
      glint(g,0,0,19,ink)
   })
 }
 g.restore()
}
function carrier(g,f,e){
 const t=e.theta
 const pitch=.154+.10*(1-S(23,106,f))+.039*gate(144,206,218,277,f)+.044*gate(507,575,612,659,f)
 const r=747+21*sin(t)*gate(32,108,147,211,f)+237*gate(478,582,630,694,f)
 const v=r*pitch,x=800,y=555
 const body=grad(g,70,0,1520,0,'#392565','#7463a6','#2c204b','#49366b','#8b6ec6','#2a1f54')
 const brassG=grad(g,20,0,1610,0,'#4c2971','#da8850','#faddb4','#b57832','#fff0c3','#d08c55','#65528b')
 glow(g,x,664,1050,205,'#614592',.30)
 dot(g,x,y+49,r+7,v+4,'#181430')
 dot(g,x,y+43,r+5,v+4,brassG)
 dot(g,x,y+38,r+7,v+4,body)
 dot(g,x,y+18,r+2,v+6,brassG)
 dot(g,x,y+13,r+5,v+4,body)
 dot(g,x,y,r,v,grad(g,x,y-v,x,y+v,'#b49de1','#f4eeff','#fffaf2','#cdb7ed'))
 dot(g,x,y,r-12,v-3,ink,3.1)
 for(let j=0;j<6;j++){
    const scale=1-[32,47,92,121,256,357][j]/r
    dot(g,x,y,r*scale,v*scale,j%2?'#77589db8':'#6b5796b0',j%2?1.45:2.2)
 }
 for(let i=0;i<144;i++){
   const a=i*T/144+.51*t,b=i%12===0,u=cos(a),w=sin(a)
   let rx=r-(b?100:i%3?42:64)
   line(g,[x+(r-12)*u,y+(v-2)*w],[x+rx*u,y+rx*pitch*w],b?ink:'#896bab',b?3:1.3)
   if(b){
     let xx=x+(r-73)*u,yy=y+(v-12)*w
     dot(g,xx,yy,13,6.3,ink)
     dot(g,xx,yy,8,3,'#fead67')
   }
 }
 // A projected nomogram spirals underneath the selected item.
 for(let j=0;j<8;j++){
   arc(g,u=>{
     const a=t+j*T/8+u*1.08
     return [x+(148+u*(r-286))*cos(a),y+(148+u*(r-286))*pitch*sin(a)]
   },0,1,28,'#795da985',1.33)
 }
 lattice.platter(g,f,e,x,y,r,pitch)
 fade(g,gate(54,100,147,199,f),()=>{
   glow(g,823+68*sin(t),546,364,55,'#7756b9',.43)
   dot(g,850,551,180,16,'#7255a047')
 })
}
function rig(g,f,e){
 const a=S(39,78,f)*(1-S(640,683,f))
 lattice.vault(g,f,e)
 if(a<.001)return
 fade(g,a,()=>{
   fade(g,.91-.37*gate(222,267,386,426,f),()=>vertical(g,f,e))
   const flare=E(38,86,f)
   g.save()
   g.translate(800,555+64*(1-flare));g.scale(.52+.48*flare,.16+.84*flare)
   g.translate(-800,-555);carrier(g,f,e)
   g.restore()
 })
}
function witness(g,f,e){
 if(f<78||f>=640)return
 fade(g,S(78,101,f),()=>{
   const [x,y]=e.star
   const b=gate(287,315,360,404,f)
   const s=20+4*cos(f*.049)+b*4
   dot(g,x,y,29,29,'#7353c661',1.3)
   star(g,x,y,s,false)
   fade(g,gate(251,281,383,404,f),()=>{
      text(g,'you',x-6,y-51,38,'#5933ac','Consolas',700)
   })
   glow(g,x,558,92,14,'#8657ed',.45)
 })
}
module.exports={ink,violet,brass,wine,to,arc,glint,environment,paper,rig,witness}
