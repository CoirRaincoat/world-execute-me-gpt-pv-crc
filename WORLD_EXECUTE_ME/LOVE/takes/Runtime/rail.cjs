'use strict'
// A physical depth gauge under the three simulations. The ten equal
// divisions between the anchors are 97 world units each. The receiver
// is on the other side of the glass and has a separate blue marker.
const {S,cue,clamp,mix}=require('../../src/space5.cjs')
const {glow}=require('../../src/light6.cjs')
const {PI,sin,cos,max,min,abs}=Math
const levels=[-1940,-970,0],stop=474,wall=495,port=522
const cream='#FFF6E2',hot='#FF6B3E'
function line(g,points,color,w=0){
 g.beginPath()
 for(let i=0;i<points.length;i++){
   const [x,y]=points[i]
   if(i)g.lineTo(x,y);else g.moveTo(x,y)
 }
 if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
 else{g.closePath();g.fillStyle=color;g.fill()}
}
function beam(g,a,b,c,w){line(g,[a,b],c,w)}
function dot(g,[x,y],r,c){
 g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()
}
function ramp(g,[x,y],[u,v],...colors){
 const l=g.createLinearGradient(x,y,u,v)
 colors.forEach((s,i)=>l.addColorStop(i/(colors.length-1),s))
 return l
}
function layer(g,value,fn){
 if(value<.002)return
 g.save();g.globalAlpha*=min(1,value);fn();g.restore()
}
function shine(g,p,r,c,a){
 const [x,y,s]=p
 if(x<-r*s||x>1600+r*s||y>900+r*s)return
 glow(g,x,y,r*s,c,a)
}
// These stations follow the same z interpolation as journey().
// The vertical projection discards the decorative lateral excursion.
function signals(t){
 const recoil=16*sin(PI*clamp((t-16.03)/.62))**2
 return levels.map((start,i)=>{
   const s=cue([14.57,14.79,15.01][i],[16.19,16.07,16.01][i],t,.38,.48)
   return {start,z:mix(start,stop-recoil,s),s}
 })
}
function support(g,p,z,y,u,i,t){
 const at=(x,Y,d=0)=>p(x,Y,z+d)
 const a=at(0,y),b=at(0,437)
 const light=S(12.64+i*.095,13.39+i*.095,t)*(1-S(.01,.37,u))
 const c=ramp(g,a,b,'#DEC8FF09','#D89BFD14','#FF926238')
 line(g,[at(0,y,92),at(0,y,-92),at(0,437,-28),at(0,437,28)],c)
 beam(g,a,b,'#DACDFFA1',1.25)
 const circle=(r,Y,rx=1)=>Array.from({length:49},(_,j)=>{
   const v=j*PI/24
   return at(rx*r*sin(v),Y,r*cos(v))
 })
 const base=circle(126,450,1.46),rim=circle(126,426,1.46)
 line(g,base,'#302265D7')
 line(g,[...rim.slice(0,25),...base.slice(0,25).reverse()],'#9274F5B2')
 line(g,rim,'#4C3998C7');line(g,rim,'#CBB0FFCD',1.6)
 line(g,circle(82,426,1.48),'#F9F1FF99',1.1)
 layer(g,light,()=>{
    shine(g,b,134,hot,.38)
    line(g,circle(74,426,1.46),'#FFA477CC',2.6)
    dot(g,b,7*b[2],cream)
 })
 // The one, two or three witness marks match the marks on the panes.
 for(let k=0;k<=i;k++){
    const offset=(k-i/2)*16
    beam(g,at(0,476,offset),at(0,499,offset),cream,2.3)
 }
}
module.exports=function rail(g,t,q){
 const a=S(11.46,13.14,t)*(1-S(15.44,16.75,t))
 const {p,turn}=q
 if(a<=.001||turn<.04)return
 const trajectories=signals(t)
 const f=clamp((turn-.16)/.84)
 const size=1-.59*f**3*(10+f*(6*f-15))
 const bottom=533*size+13
 const y=max(bottom,283),focus=S(14.43,15.14,t)
 const span=(x,Y,lo=-3550,hi=1640)=>[p(x,Y,lo),p(x,Y,hi)]
 const depth=(z,Y,x=0)=>p(x,Y,z)
 layer(g,a*S(.29,.54,turn),()=>{
    // The same perspective as the panels, projected onto XZ at the
    // base of the support. Clip the far edge behind the lowest sill.
    g.save()
    // Until the folded panes disengage, use their true projected
    // quadrilaterals as cutouts. Adjacent panels overlap, so apply
    // these exclusion masks separately rather than toggling parity.
    if(t<15.78){
       const pivot=.89*turn+.24*q.edge
       for(const z of levels){
         const point=(u,v)=>p((z===0?q.shift:0)+size*u*cos(pivot),size*v,z-size*u*sin(pivot))
         const [l,r]=z===0?[-1233,597]:[-597,1233]
         const outline=[point(l,-496),point(r,-496),point(r,536),point(l,536)]
         g.beginPath();g.rect(-10,-10,1620,920)
         g.moveTo(outline[0][0],outline[0][1])
         for(const [x,y] of outline.slice(1))g.lineTo(x,y)
         g.closePath();g.clip('evenodd')
       }
    }
    const [l,r]=span(0,bottom-143*S(.76,1,turn))
    const edge=x=>l[1]+(x-l[0])*(r[1]-l[1])/(r[0]-l[0]||1)
    g.beginPath();g.moveTo(-10,edge(-10));g.lineTo(1610,edge(1610))
    g.lineTo(1610,950);g.lineTo(-10,950);g.closePath();g.clip()
    const plane=[...span(-1920,555,-4250,3050),...span(3020,555,-4250,3050).reverse()]
    line(g,plane,ramp(g,p(0,491,0),p(0,865,0),'#7559DA5C','#5F41B036','#3C256F07'))
    for(const x of [-1260,-630,0,630,1260,1890,2520]){
       line(g,span(x,555,-4250,3050),x===0?'#B499FF93':'#9176D339',x===0?2:1.34)
    }
    for(const z of [...levels,wall,port]){
       const b=p(-1920,555,z),c=p(3020,555,z)
       beam(g,b,c,ramp(g,b,c,'#B7A4FF00','#B7A4FF93','#B7A4FF35'),1.7)
    }
    line(g,span(3020,555,-4250,3050),'#9C83F051',1.5)
    const upper=span(0,439),lower=span(0,513),foot=span(0,537)
    line(g,[...lower,...foot.slice().reverse()],'#1A103AA6')
    line(g,foot,'#C1A1FF66',1.35)
    const back=span(-270,439)
    line(g,[...back,...upper.slice().reverse()],'#8769D533')
    line(g,[...upper,...lower.slice().reverse()],ramp(g,depth(0,439),depth(0,513),'#7159C392','#2619529E','#7255CD66'))
    line(g,upper,'#FFF9E3CC',2.1);line(g,lower,'#B9ACF680',1.6)
    for(let n=-34;n<15;n++){
       const z=n*97
       if(abs(z-wall)<36||n%10===0)continue
       const point=depth(z,439)
       if(point[0]<-40||point[0]>1640)continue
       const length=n%5===0?44:22
       beam(g,point,depth(z,439+length),'#DCCFFFC6',n%5===0?2:1.42)
    }
    for(const [i,v] of trajectories.entries()){
       support(g,p,v.start,y,v.s,i,t)
       if(i===2)beam(g,p(q.shift,533*size,0),p(0,y,0),'#FFEADB96',1.7)
    }
    // A sliver of cold glass separates the fixed wall and port.
    for(const [z,c] of [[wall,'#DFD1FF'],[port,'#9993FF']]){
       const a=depth(z,y),b=depth(z,514)
       beam(g,a,b,c,2.8)
       shine(g,b,116,'#8978FF',.74)
    }
    const up=depth(port,y)
    line(g,[up,depth(port+15,y+26),depth(port-15,y+26)],'#E2EEFF')
    const far=depth(-2670,y)
    beam(g,depth(wall,y),far,'#FAE9FF74',1.55)
    dot(g,far,2.3,'#F5E5FFCE')
    beam(g,depth(port,y),depth(1280,y),'#CECBFF64',1.45)
    shine(g,up,77,'#AFA5FF',.73)
    dot(g,up,3.2,cream)
    // Each pulse has a flat shadow on the top guide plus a cast on the
    // physical gauge. The height of the guide never follows the zoom.
    for(const v of trajectories){
       const foot=depth(v.z,y),base=depth(v.z,439)
       const width=foot[2]
       const tail=depth(max(v.start,v.z-450),y)
       if(v.s>.005)beam(g,tail,foot,ramp(g,tail,foot,'#F8713500','#FF9C65','#FFF5DB'),2.9*width)
       shine(g,base,135,hot,.41*focus)
       shine(g,foot,88,hot,.61+.28*focus)
       line(g,[depth(v.z-12,y+17),foot,depth(v.z+12,y+17)],'#FF9663')
       dot(g,foot,4.7*width+1,cream)
    }
    g.restore()
 })
}

