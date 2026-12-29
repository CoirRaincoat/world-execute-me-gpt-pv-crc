// Six strands of the rosette open independently. In projection they meet
// on the two lobes of a heart. Its two lowermost strokes become the V.
const P=Math.PI,T=2*P,S=Math.sin,C=Math.cos
const W='#F8F7F2',V='#C3B5FF',A='#8563FA',B='#100F19',H='#FF572B'
const clamp=t=>Math.min(1,Math.max(0,t)), mix=(a,b,t)=>a+(b-a)*t
const sm=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
const dot=(g,c,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()}
function rosette(t){
  const l=34.64, d=t*(2*l+40*P)
  if(d<l)return [-15,8.66-d]
  if(d<l+40*P){const a=P+(d-l)/30;return [15+30*C(a),-25.98+30*S(a)]}
  const f=(d-l-40*P)/l
  return [30*(1-f),17.32*f]
}
function poly(g,pts,c,lw=0){
  g.beginPath();g.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
  g.closePath();g.fillStyle=c;g.fill()
  if(lw){g.lineWidth=lw;g.strokeStyle=c;g.stroke()}
}
function screen(g,b,hit){
 const op=sm(.05,2.59,b), lock=sm(1.38,4.15,b), t=sm(5.32,7.57,b)
 const twist=S(op*P)*1.46+S(lock*P)*.45
 const dark=b<5.65
 const ink=dark?W:B,bg=dark?B:W
 rect(g,bg,0,0,1600,900)
 const osc=1+(.04*S(b*T)+.097*hit)*lock*(1-t)
 // The reference plane and the orange sample run on the same phase.
 g.save()
 g.globalAlpha=sm(.35,1.52,b)*(1-sm(5.48,7.3,b))
 const r=359+56*op
 for(let j=0;j<2;j++){
   const dir=j?-1:1, x=800+dir*(616-71*lock)
   for(let k=0;k<55;k++)rect(g,ink,x,185+k*10,k%9===0?20:5,1.3)
   rect(g,ink,x-11,449,23,2)
   g.strokeStyle=dark?V:A;g.lineWidth=1.8;g.beginPath()
   for(let k=0;k<=200;k++){
     let f=k/200
     let p=(f*2.35-b*.38)*T
     let a=S(p)*(.54+.46*C(p*2.1))
     let xx=x+dir*(70+53*a),yy=183+f*536
     k?g.lineTo(xx,yy):g.moveTo(xx,yy)
   }g.stroke()
 }
 g.strokeStyle=dark?'#c3b5ff70':'#8563fa60';g.lineWidth=1.1
 g.beginPath();g.arc(800,450,r,0,T);g.stroke()
 for(let j=0;j<4;j++){
   const x=j%2?1544:56,y=j>1?844:56
   rect(g,ink,x-14,y-1,28,2);rect(g,ink,x-1,y-14,2,28)
 }
 g.restore()
 const pieces=[]
 const N=104
 const roll=.55+op*P*.833
 const swing=twist*.73
 const phi=1.82*S(P*op)+.32*S(P*lock)
 function pos(j,u){
   let [a,h]=rosette(u)
   const R=5.55+op*.24
   const theta=T*j/6+roll
   const angle=theta+twist*(u-.5)*.85
   const x0=(a*C(angle)-h*S(angle))*R
   const y0=(a*S(angle)+h*C(angle))*R
   const z0=(120+310*twist)*S(2.6*P*u-.45)*(1-.25*lock)
   const X=x0*C(phi)+z0*S(phi),lz=z0*C(phi)-x0*S(phi)
   const Y=y0*C(swing)-lz*S(swing)
   const Z=y0*S(swing)+lz*C(swing)
   const side=(j%2)?1:-1,layer=Math.floor(j/2)
   const k=sm(1.15+layer*.13,3.89+layer*.12,b)
   const moveToV=sm(5.17+layer*.16,7.17+layer*.13,b)
   // Equalise sampling on the cusp, keeping both halves continuous.
   const q=P*(.66*u+.34*(.5-.5*C(P*u)))
   const s=(23.6-3.52*layer)*osc
   const xb=16*S(q)**3*s*side
   const yb=-(13*C(q)-5*C(2*q)-2*C(3*q)-C(4*q)+2.3)*s
   const zb=(1-lock)*(176*C(u*2*P+layer*2)+160*side)
   const w=218-67*layer
   const xf=side*mix(w, w*.31,u)
   const yf=-219+438*u
   const zz=mix(Z,zb,k)*(1-moveToV)
   const scale=1700/(1700-zz)
   const x=800+mix(mix(X,xb,k),xf,moveToV)*scale
   const y=450+mix(mix(Y,yb,k),yf,moveToV)*scale
   return [x,y,zz,scale]
 }
 for(let j=0;j<6;j++){
   const layer=Math.floor(j/2),p=[]
   for(let i=0;i<=N;i++)p.push(pos(j,i/N))
   const stroke=[]
   for(let i=0;i<=N;i++){
     const a=p[Math.max(0,i-1)],b1=p[Math.min(N,i+1)],v=p[i]
     const along=i/N
     const dx=b1[0]-a[0],dy=b1[1]-a[1]
     const len=Math.max(.001,Math.hypot(dx,dy))
     const width=mix(mix(31+12*S(along*P),11+6*S(along*P),lock),29,t)*v[3]
     const r=(dist)=>[v[0]-dist*dy/len,v[1]+dist*dx/len]
     stroke.push([r(-width-5),r(width+5),r(-width),r(width),r(-width*.4),r(width*.4)])
   }
   for(let i=0;i<N;i++)pieces.push({a:stroke[i],b:stroke[i+1],z:(p[i][2]+p[i+1][2])*.5,j,layer,i})
 }
 pieces.sort((a,b1)=>a.z-b1.z)
 g.save()
 g.lineJoin='round';g.lineCap='round'
 for(const seg of pieces){
   const {a,b:q,layer,j,z,i}=seg
   const strip=(s,v,col,w)=>poly(g,[a[s],a[v],q[v],q[s]],col,w)
   const col=z< -80&&lock<.97?A:lock>.62?[ink,V,A][layer]:z<10?V:ink
   strip(0,1,bg,.12)
   strip(2,3,col,1.75)
   if(op>.11&&t<.91)strip(4,5,lock>.62?bg:(j%2?B:V)===col?A:bg,1.32)
 }
 g.restore()
 g.save()
 g.globalAlpha=sm(0,.86,b)*(1-sm(5.22,6.36,b))
 for(let j=0;j<6;j+=2){
   let f=(b*.45+j*.33)%2
   const [x,y]=pos(j+(f>1?1:0),f>1?2-f:f)
   dot(g,bg,x,y,13);dot(g,H,x,y,8)
 }
 g.restore()
 // Snap to the six planes of the folded V.
 if(b>6.56){
   const f=sm(6.56,7.65,b)
   g.save();g.globalAlpha=f
   rect(g,W,0,0,1600,900)
   g.restore()
   g.save();g.globalAlpha=sm(6.6,7.42,b)
   poly(g,[[582,231],[721,231],[800,493],[879,231],[1018,231],[870,669],[730,669]],B)
   g.restore()
 }
}
module.exports=screen
