'use strict'
// The same red point survives both edits and carries the camera back
// out of a nest of live calls. World z grows into the picture.
const {S,E,gate,rand,fade,glow,line,star,clamp,mix,T}=require('../Refract/paint.cjs')
const {family}=require('../Runtime/type.cjs')
const {sin,cos,abs,max,min,exp,PI}=Math
const peak=(f,t,w)=>exp(-(((f-t)/w)**2))
const cream='#fff8d0', amber='#ffd592', flame='#ff8655', lilac='#c1a6ff'
const font='700 48px "'+family+'"'
function point(f){
 const a=E(54,92,f), b=E(91,139,f), c=E(132,190,f)
 const d=E(204,245,f),e=E(242,302,f),h=E(300,364,f)
 return [800-49*a+133*b-84*c+218*d-338*e+120*h,
    430-30*a-9*b+34*c+76*d-126*e+55*h+7*peak(f,99,3)]
}
function camera(f){
 const [u,v]=point(f)
 const pitch=-.06*gate(29,71,85,123,f)+.105*gate(100,144,149,194,f)
             +.295*gate(201,247,248,296,f)-.11*gate(270,309,312,352,f)
 const yaw=.22*gate(37,81,83,111,f)-.38*gate(99,144,147,191,f)
            +1.12*gate(205,246,247,306,f)-.315*gate(276,310,312,355,f)
 const roll=.095*gate(31,69,74,110,f)-.173*gate(97,145,150,189,f)
            +.31*gate(198,237,238,281,f)-.68*gate(248,300,302,373,f)
 const distance=1070-161*E(24,72,f)+86*E(72,87,f)-146*E(88,114,f)
               -75*E(119,156,f)+216*E(154,188,f)-176*E(190,214,f)
               +423*E(210,250,f)-402*E(249,310,f)
 const c=cos(yaw),s=sin(yaw),C=cos(pitch),H=sin(pitch),r=cos(roll),b=sin(roll)
 const project=(x,y,z)=>{
   const l=x*c-z*s,d=x*s+z*c,h=y*C-d*H
   const depth=distance+y*H+d*C,k=998/max(62,depth)
   return [u+(l*r-h*b)*k,v+(h*r+l*b)*k,k,depth]
 }
 return {u,v,project,roll,yaw,distance}
}
function glyph(g,p,a,ch,size,col,alpha=1,sx=1){
 const [x,y,k,d]=p
 const z=size*k
 if(d<68||z<4||alpha<.02||x< -z||x>1600+z||y< -z||y>900+z)return
 const c=cos(a)*z/48,s=sin(a)*z/48
 g.save()
 g.transform(c*sx,s*sx,-s,c,x,y)
 g.globalAlpha*=min(1,alpha)*S(68,145,d)
 g.fillStyle=col;g.fillText(ch,0,0)
 g.restore()
}
function beat(f){
 const write=S(62,77,f)*(1-S(94,102,f)), hit=peak(f,98,4)
 const flex=1-.27*write+.14*peak(f,107,7)-.09*gate(125,157,165,182,f)+.19*peak(f,205,9)
 const awake=1-gate(145,178,190,212,f)
 return {write,hit,flex,awake}
}
// Three mirrored pairs. Each feather is a strand of matching code
// delimiters that tumbles inward and closes with its opposite number.
function wings(g,C,f,B){
 const {roll,project:P}=C
 const fold=E(219,271,f), open=E(27,63,f)
 const strength=B.awake*(1-S(220,254,f))
 if(strength<.005)return
 for(const s of [-1,1]){
   const q=P(s*385*B.flex,-55,102)
   glow(g,q[0],q[1],402*q[2],254*q[2],'#b385ff',.16*strength)
   for(let l=2;l>=0;l--){
     const spread=E(28+l*4,55+l*5,f)*(1-.76*fold)
     const fat=1-.12*l, lift=(B.flex-1)*(-186)
     const L=[645,564,430][l],Y=[-332,-6,283][l]
     const rise=[123,73,16][l], off=[-73,0,75][l]
     const swing=lift+16*sin(f*.049+l*.7)
     for(let j=0;j<=8;j++){
       const v=j/8
       const n=42-j*3-l*4
       const width=L*(1-.6*v**1.37)
       const end=Y+[253,190,54][l]*v**.9
       const aj=E(23+1.28*j,51+1.28*j+3*l,f)
       for(let i=0;i<=n;i++){
         const t=i/n,idx=j*47+i+174*l
         const x=((126+36*v+width*t)*B.flex+95*gate(54,73,93,104,f)*(1-t))*spread
         const y=off+37*v+((end-off+swing)*t-rise*sin(t*PI)+43*v*t)*spread
         const z=44+171*t+61*sin(t*PI)-57*v+109*fold+8*sin(f*.064+t*3+j)
         const p=P(s*x,y,z)
         const a=roll+s*Math.atan2((end-off+swing)-PI*rise*cos(t*PI)+43*v,width)
         const chars=s>0?')}]>/': '({[<\\'
         const ch=j===0?chars[i%5===0?1:0]:i===n?chars[2]:i%4===0?chars[3]:((i+j+l)%5===0?'1':chars[4])
         const lit=peak(t,((f-92-l*3)*.044),.155)+peak(t,((f-194-l*3)*.056),.23)
         const alpha=aj*strength*(.44+.39*(1-v)+lit*.8)*(.69+.31*rand(idx))*(.6+.4*open)
         const col=lit>.38?cream:j===0?(i%5===0?cream:amber):j===1?'#ffad7f':j%3===2?'#ead6ff':lilac
         glyph(g,p,a,ch,(j===0?28:21)*fat*(1+.33*lit)*(1-.3*v),col,alpha)
       }
     }
   }
 }
}
function aureole(g,C,f,B){
 const {roll,project:P}=C
 const alpha=gate(34,63,219,254,f)*B.awake
 if(alpha<.005)return
 const a=f*.004
 for(let i=0;i<155;i++){
   const h=T*i/155+a, r=270+.075*(f-55)
   const u=sin(h),v=-cos(h)
   if(v>.41)continue
   const p=P(u*r,v*r-69,150)
   const major=i%5===0
   glyph(g,p,h+roll,major?'+':'-',major?17:13,major?cream:amber,alpha*(major?.89:.49))
   if(major){
     for(let j=1;j<=(i%15===0?6:2);j++)
       glyph(g,P(u*(r+j*13),v*(r+j*13)-69,150),h+roll,j===6?'*':'|',11,amber,alpha*.6)
   }
 }
}
// Each line of the serif letter has a second address at the boundary of
// the zero. Rejected zeros break outwards, away from the persistent I.
const ink=[],zero=[]
for(let j=-13;j<=13;j++){
 const w=abs(j)>10?12:abs(j)===10?6:4
 const cap=abs(j)>=11
 for(let i=-w;i<=w;i++){
   const s=i<0?-1:i>0?1:j%2?-1:1
   const x=i*10.3,y=j*15.2
   ink.push({x,y,cap,j,i,s,id:ink.length})
 }
 for(let i=-12;i<=12;i++){
   const r=(a,b)=>abs(i/a)**2.35+abs(j/b)**2.35
   if(r(11.8,13.52)<=1&&r(6.2,9.64)>1)zero.push({ox:10.5*i,oy:14.8*j})
 }
 if(abs(j)<=8)zero.push({ox:-4.8*j,oy:14.8*j})
}
zero.sort((p,q)=>p.oy-q.oy||p.ox-q.ox)
if(zero.length!==ink.length)throw new Error('Character assignment mismatch')
ink.forEach((p,i)=>Object.assign(p,zero[i]))
function body(g,C,f,B){
 if(f>285)return
 const {roll,project:P}=C
 const restore=peak(f,202,7)
 const tail=1-S(234,262,f)
 const press=peak(f,79,8),kick=peak(f,104,7)
 const shell=gate(94,99,103,124,f),jet=S(94,125,f)
 const p=P(0,0,0)
 glow(g,p[0],p[1],200*p[2],335*p[2],B.write>.5?'#fa2511':'#e77836',(.21+.18*B.write+.4*restore)*B.awake*tail)
 for(const {x,y,ox,oy,cap,j,i,s,id} of ink){
   const t=(y/197.6+1)*.5
   const show=E(22+abs(j)*.8,43+abs(j)*.68,f)
   const write=S(54+15*t,64+15*t,f)*(1-E(91+3*t,99+2*t,f))
   const erase=S(147+24*t,154+24*t,f)
   const back=S(190+12*(1-t),195+12*(1-t),f)
   const alive=1-erase+back
   if(show*alive<.005)continue
   const spur=S(229+rand(id)*9,271+rand(id+32)*10,f)
   const dx=rand(id+159)-.5,dy=rand(id+91)-.5
   const r=show*(1+.105*press-.15*kick)
   const xx=mix(x,ox,write)*r*(.42+.58*alive)+spur*(s*194+199*dx)
   const yy=mix(y,oy,write)*(.47+.53*show)*(1-.085*press+.073*kick+.06*restore)
            +spur*(y*.89+70*dy)+(1-alive)*22
   const zz=-9-175*(1-show)+spur*(222+615*dx)-20*write
   const a=alive*tail*show
   const changed=write>.435
   const ch=changed?'0':cap?(id%6===0?'+':'1'):i%2===0?'1':'|'
   const hue=changed?(id%5===0?'#ffa17b':'#ff5941'):kick>.45||restore>.45?'#ffffec':id%6===1?'#ffaf60':id%4===2?'#ffe498':cream
   const bright=1+peak(alive,.66,.23)*.42+.14*(kick+restore)
   glyph(g,P(xx,yy,zz),roll+spur*dx*5,ch,(changed?19.8:20.4)*bright,hue,a,.91)
   if(shell>.01&&id%2===1){
     const l=jet*(.32+rand(id+203))
     const side=ox===0?s:Math.sign(ox)
     glyph(g,P(ox+side*l*(168+abs(ox)),oy+l*(oy*.65+135*dy),-24-l*220),roll+dx*jet*4,'0',19,flame,shell*(.45+.5*rand(id+31)))
   }
 }
 // A destructive read goes down. The restoring read starts at the foot.
 for(const [start,end,sign] of [[54,79,1],[147,178,1],[190,207,-1]]){
   const u=clamp((f-start)/(end-start)),a=gate(0,.11,.91,1,u)
   if(a<.01)continue
   const r=P(0,sign*mix(-216,216,u),-23)
   g.save();g.translate(r[0],r[1]);g.rotate(roll)
   glow(g,0,0,235*r[2],27*r[2],sign===1?'#ff4d2d':'#ffd46e',a*.85)
   glow(g,0,0,203*r[2],3.6*r[2],'#fff5d8',a)
   g.restore()
 }
}
function attempt(g,C,f){
 const second=f>=122
 const str=second?'erase(I);':'I = 0;'
 const a=second?gate(123,138,164,178,f):gate(42,54,100,117,f)
 if(a<.005)return
 const {roll,project:P}=C
 const scatter=S(second?164:96,second?179:118,f)
 for(let i=0;i<str.length;i++){
   const x=(i-(str.length-1)/2)*32
   const u=rand(i+31)
   const p=P(x*(1+.64*scatter),282+scatter*(53+134*u),-16-scatter*u*130)
   glyph(g,p,roll+(u-.5)*3*scatter,str[i],53,str[i]==='0'||str[i]==='I'?flame:cream,a)
 }
}
// Repeated, nested pairs of braces. The camera initially sees the whole
// call from the side, then turns on axis. Near pairs pass the camera.
function returnPath(g,C,f){
 if(f<212)return
 const {roll,project:P}=C
 const speed=clamp((f-230)/143)
 const travel=4196*speed**2.12
 const alpha=gate(224,255,345,378,f)
 if(alpha<.003)return
 for(let l=10;l>=0;l--){
   const z=l*374-travel
   if(z< -1900||z>3830)continue
   const k=alpha*(1-S(1417,3844,z))*S(-1610,-611,z)
   const phase=.09*sin(l*2.61)+.002*f-.4
   const c=cos(phase),h=sin(phase)
   const Q=(x,y)=>P(x*c-y*h,x*h+y*c,z)
   const wave=peak(z,19,260)
   for(let s of [-1,1]){
     const ch=s===1?'}':'{'
     for(let j=-17;j<=26;j++){
       const y=j*13,t=abs(j)/26
       const x=s*(426-139*(1-S(0,.17,t))-136*S(.75,1,t)-(j<0?52*S(.2,.72,t):0))
       const p=Q(x,y)
       const hit=peak(z+120*t,0,150)
       const a=roll+phase
       glyph(g,p,a,ch,25+hit*6,wave>.33?cream:l%3===1?'#e9c2a9':lilac,k*(.62+.3*wave))
       if(z<1700)glyph(g,Q(x+s*34,y),a,j%3?'1':'0',17,j%6?lilac:amber,k*.64)
       if(j===0)glow(g,p[0],p[1],140*p[2],180*p[2],'#ff7631',k*wave*.55)
     }
     // The tips of two folded braces form a pointed arch over the return.
     for(let j=0;j<37;j++){
       const t=j/37
       const x=s*375*t*(1.46-.46*t)
       const y=-551+330*(.83*t+.17*t**3)
       const p=Q(x,y)
       const c=j===0?'*':j%6===0?'+':s===1?'}':'{'
       if(s===1||j!==0)glyph(g,p,roll+phase,c,j===0?37:24,wave>.34||j===0?cream:amber,k*.86)
       if(z<1740)glyph(g,Q(x+s*23,y-19),roll+phase,s===1?'\\':'/',18,lilac,k*.65)
     }
   }
   for(let j=-19.5;j<=19.5;j++){
     const p=Q(j*14,338)
     const bits='00000001'
     const ch=abs(j)<4?bits[j+3.5]:(j+.5)%4===0?'+':'-'
     glyph(g,p,roll+phase,ch,abs(j)<4?23:18,j===3.5?cream:wave>.3?amber:lilac,k*(abs(j)<4?.96:.53))
   }
 }
}
function stack(g,f){
 if(f<24||f>=398)return
 const C=camera(f),B=beat(f)
 const {u,v}=C
 g.save()
 g.font=font;g.textAlign='center';g.textBaseline='middle'
 returnPath(g,C,f)
 aureole(g,C,f,B)
 wings(g,C,f,B)
 body(g,C,f,B)
 attempt(g,C,f)
 const flash=peak(f,100,4)+peak(f,201,6)
 const reach=E(337,381,f)
 glow(g,u,v,531,60,'#ff8e37',flash*.65)
 glow(g,u,v,621,385,'#ff9350',reach*.53)
 if(f>=54)star(g,u,v,18+flash*19+reach*32-2*gate(163,178,189,199,f),true)
 g.restore()
}
stack.point=point
module.exports=stack

