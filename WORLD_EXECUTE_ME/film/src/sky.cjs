// The star becomes the tip of the stylus. All curves and parallax are functions
// of local shot time. The only cached values are fixed-seed sky textures.
const P=Math.PI,T=2*P,S=Math.sin,C=Math.cos,cl=x=>Math.max(0,Math.min(x,1))
function E(a,b,x){let q=cl((x-a)/(b-a));return q*q*(3-2*q)}
const brass='#d5b681',milk='#fff4d6'
function grad(g,...colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
let cache
function assets(make){
  let seed=204
  function R(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const grid=Float32Array.from({length:65536},()=>R()-.5)
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),a=x-ix,b=y-iy
    let m=(ix+iy*256)&65535,u=a*a*(3-2*a),v=b*b*(3-2*b)
    return (grid[m]*(1-u)+grid[(m+1)&65535]*u)*(1-v)+(grid[(m+256)&65535]*(1-u)+grid[(m+257)&65535]*u)*v
  }
  const w=1280,h=800,map=make(w,h),g=map.getContext('2d'),p=g.createImageData(w,h)
  for(let i=0;i<w*h;i++){
    let x=(i%w)/w,y=Math.floor(i/w)/h
    let u=x*9+noise(x*4,y*4),v=y*6+noise(x*3+51,y*3),b=0
    for(let l=0,a=.62;l<7;l++,a*=.62){b+=noise(u,v)*a;let r=1.73*u-1.07*v;v=1.07*u+1.73*v;u=r}
    const f=(y-.82+x*.70+.17*noise(7*x,9*y)+.37*b)
    const a=Math.exp(-f*f*28)*Math.pow(cl(.55+b),2)*1.5
    const d=cl(.3+b)*9+R()*2, warm=cl(noise(x*6+14,y*8)*2+.1)
    p.data[4*i]=d+(48+77*warm)*a
    p.data[4*i+1]=d+102*a
    p.data[4*i+2]=d+(106-36*warm)*a
    p.data[4*i+3]=255
  }
  g.putImageData(p,0,0)
  for(let n=0;n<13000;n++){
    let x=R(), y=n<5300?.82-x*.70+(R()+R()+R()-1.5)*.25:R()
    let a=R()**5,r=.15+.5*a
    g.fillStyle=n%5?'#ddf3f2':'#ffe0b0';g.globalAlpha=.19+.76*a;g.fillRect(x*w,y*h,r,r)
  }
  return {map,stars:Array.from({length:230},()=>[R()*2100-1050,R()*1320-660,R(),R()**6,R()*T])}
}
module.exports=function sky(c,t,make){
  if(!cache)cache=assets(make)
  const {stars,map}=cache
  function s(a=1){c.save();c.globalAlpha*=cl(a)}
  function e(){c.restore()}
  function disk(x,y,r,col){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=col;c.fill()}
  function rg(x,y,r,...cols){return grad(c.createRadialGradient(x,y,0,x,y,r),...cols)}
  function ring(r,col,w=1,a=0,b=T){c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function line(x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function halo(x,y,r,col,alpha){
    s(alpha);c.globalCompositeOperation='lighter'
    disk(x,y,r,rg(x,y,r,col,col+'4a',col+'16',col+'04',col+'00'));e()
  }
  function ticks(r,n,w,alpha){
    s(alpha);c.beginPath()
    for(let j=0;j<n;j++){
      const a=T*j/n,q=r-w*(j%10===0?1:j%5===0?.63:.26)
      c.moveTo(r*C(a),r*S(a));c.lineTo(q*C(a),q*S(a))
    }
    c.strokeStyle=brass;c.lineWidth=.8;c.stroke();e()
  }
  function star(x,y,r,a){
    s(a);c.translate(x,y)
    c.beginPath()
    for(let i=0;i<8;i++){
      const v=i*P/4,d=i%2?.125*r:(i%4?.91:1.15)*r
      c.lineTo(d*C(v),d*S(v))
    }
    c.closePath();c.fillStyle=milk;c.fill();e()
  }
  const birth=E(.1,1.65,t),open=E(.65,2.7,t),flat=E(4.1,9.18,t)
  const collapse=E(6.35,9.33,t),fade=1-E(7.15,10.8,t)
  const pan=E(.64,4.75,t),z=1+2.42*(1-E(.71,4.61,t))+.99*(1-E(2.3,9.94,t))
  const inc=.32+.68*flat,roll=-.362*(1-flat)
  const a=-.44+1.55*E(.42,4.8,t)+3.60238898038469*E(3.36,10.72,t)
  const X=z*277*(C(a)*C(roll)-S(a)*inc*S(roll)),Y=z*277*(C(a)*S(roll)+S(a)*inc*C(roll))
  const cx=800-X*(1-pan),cy=450-Y*(1-pan),px=cx+X,py=cy+Y
  s();c.fillStyle='#010507';c.fillRect(0,0,1600,900)
  s(open)
  c.fillStyle=rg(710,300,1060,'#153137','#0d2227','#051115','#020506');c.fillRect(0,0,1600,900)
  s(fade*.92);c.globalCompositeOperation='lighter';c.translate(800,450);c.rotate(-.04+.092*pan+.04*flat)
  const bg=1.2-.14*pan-.06*flat
  c.drawImage(map,-960*bg-77*(1-pan),-600*bg,1920*bg,1200*bg);e()
  s(.29+.71*fade)
  for(const [x,y,k,m,b] of stars){
    const d=(1-pan)*k+.24*(1-flat)*k,dx=800+x*(1+d*.42)-320*d,dy=450+y*(1+d*.42)+72*d
    if(dx<0||dx>1600||dy<0||dy>900)continue
    const alpha=(.35+.56*m)*(.89+.11*C(t*1.95+b))
    if(m>.84){halo(dx,dy,15,'#d6efdf',.27*alpha);star(dx,dy,4.5*m,.76*alpha)}
    disk(dx,dy,.51+m*1.03,b>4?'#efd7adbd':'#e7f8f3c3')
  }e();e()
  s(open);c.translate(cx,cy);c.rotate(roll);c.scale(z,z)
  const rad=127-95*collapse,angle=Math.atan2(S(a)*inc,C(a))
  // Eclipsed sphere and the back and front arms of the orrery.
  function bands(near){
    s();c.scale(1,inc)
    const lo=near?0:P,hi=lo+P
    s(1-.78*collapse)
    for(let j=0;j<30;j++){
      const r=166+j*1.78+(j>9?5:0)+(j>24?10:0)
      ring(r,j%7===0?'#ffe1a6bd':j%3===0?'#85c8bd77':'#cebf8c40',j%7===0?1.07:.45,lo,hi)
    }
    ring(235,'#fff4cf91',.48,lo,hi)
    for(let j=0;j<18;j++){
      let p=T*((j*.618+.073*t)%1)
      if(p<lo||p>=hi)continue
      let r=241+j%5*4;ring(r,'#f9ddb2a5',.62,p,Math.min(hi,p+.13+.065*S(j)))
      disk(r*C(p),r*S(p),.89,'#f5dcab')
    }
    e()
    ring(277,'#fcf3d878',.72,lo,hi);ring(315,'#a7d0c068',.5,lo,hi);ring(336,'#d4bd8e52',.7,lo,hi)
    e()
  }
  bands(false)
  s(fade);halo(0,0,rad*1.75,'#6bbfb6',.23)
  c.rotate(angle)
  const sun=grad(c.createLinearGradient(-rad,0,rad,0),'#010507','#03080b','#050f13','#0c2021','#30433a','#deba7b')
  disk(0,0,rad,sun)
  s();c.beginPath();c.arc(0,0,rad,0,T);c.clip()
  c.rotate(-angle-.43)
  for(let j=-60;j<=60;j++){
    const q=j/60,r=rad*Math.sqrt(1-q*q)
    if(r<1)continue
    c.beginPath();c.ellipse(0,q*rad,r,.16*r,0,0,P)
    c.lineWidth=j%8?.35:.6;c.strokeStyle=j%8?'#96c8b52b':'#dbbd8066';c.stroke()
  }
  for(let j=0;j<14;j++){
    const f=C(j*P/14+t*.12)
    c.beginPath();c.ellipse(0,0,rad*Math.abs(f),rad,0,f<0?P/2:-P/2,f<0?P*1.5:P/2)
    c.strokeStyle='#d7eee42c';c.lineWidth=.42;c.stroke()
  }
  e()
  disk(0,0,rad,rg(-rad*.3,0,rad*1.24,'#010507','#02080b','#02080bf0','#010509c9','#010a0d00'))
  ring(rad+.6,'#fbdfab',.92,-1.23,1.23)
  ring(rad+.8,milk,1.51,-.52,.52)
  ring(rad+4,'#f4dca269',.6,-1.01,1.01)
  halo(rad,0,rad*.47,'#ffd992',.64);e()
  bands(true)
  s(E(3.65,6.86,t));c.scale(1,inc);c.rotate(.48*(1-collapse))
  const g=grad(c.createLinearGradient(-380,-180,340,350),'#f1d59c','#635948','#efd59c','#665b48','#efd9a3')
  for(let r of [367,372,380,384,421,430,445,452,508,612])ring(r,g,[384,430,445].includes(r)?1.55:.53)
  ticks(418,300,19,.79);ticks(366,240,11,.61);ticks(464,420,17,.4);ticks(610,240,19,.45)
  for(let j=0;j<12;j++){
    s();c.rotate(j*P/6)
    line(0,-426,0,-442,g,1.3);disk(0,-436,3.7,brass);disk(0,-436,2,'#1e2222')
    line(-4,-318,4,-318,g,.8);line(0,-349,0,-314,g,.9)
    s(fade*.7);star(0,-401,j%3?6:11,.85)
    ring(357,brass,1.1,-1.74,-1.4);e();e()
  }
  s(collapse);ring(46,'#d5d9b661',.73);ring(5,milk,.73)
  for(let i=0;i<4;i++){c.rotate(P/2);line(0,34,0,252,'#d2dece4c',.6);line(-5,120,5,120,brass,.6);line(0,0,0,11,brass,.7)}
  e();e()
  s(fade*.87);c.scale(1,inc)
  for(let j=0;j<24;j++){
    let w=.79*(1-j/24)
    ring(277,'rgba(255,244,210,'+w+')',1.53,a-(j+1)*.033,a-j*.033+.001)
  }
  e();e()
  const energy=1+.35*Math.exp(-((t-.9)**2)/.06)+.15*S(t*3.41)
  s(birth)
  halo(px,py,(146-64*flat)*energy,'#fce9ad',.45);halo(px,py,59,'#edfff4',.60);halo(px,py,23,milk,.93)
  disk(px,py,4.7+1.8*(1-flat),'#fffdf0')
  star(px,py,(46-32*flat)*energy,.83)
  s((1-flat)*.32);c.translate(px,py);c.scale(1,.017);halo(0,0,287,milk,.9);e();e();e()
}
