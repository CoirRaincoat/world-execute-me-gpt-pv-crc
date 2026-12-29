'use strict'
// One uninterrupted side wall. Coordinates here belong to the stone,
// including the returns of the sill and the soffit of the clerestory.
const {S,gate,grad}=require('../Refract/paint.cjs')
const {PI,min,max,cos,sin,abs}=Math
const ink='#100d27',ice='#a590df',gold='#ffc588',cold='#644f94'
function masonry(g,f,view,panels){
  const {P}=view
  const energy=1-.49*gate(380,431,516,583,f)-.22*S(528,590,f)
  g.save()
  g.lineJoin='round';g.lineCap='butt'
  const G=g.globalAlpha*energy
  // Clip before dividing. At the steepest yaw parts of the sill pass
  // behind the lens while the opposite end is still visible.
  function draw(Q,points,c,w=0,a=1){
    if(a<.005)return
    let pts=points.map(p=>Q(...p))
    if(pts.some(p=>p[3]<75)){
      const out=[]
      for(let i=0;i<pts.length;i++){
        const j=i?i-1:pts.length-1,d=pts[i][3],h=pts[j][3]
        if((i||!w)&&(d<75)!==(h<75)){
          const t=(75-d)/(h-d),p=points[i],q=points[j]
          out.push(Q(...[0,1,2].map(b=>(p[b]||0)*(1-t)+(q[b]||0)*t)))
        }
        if(d>=75)out.push(pts[i])
      }
      pts=out
    }
    if(pts.length<2||pts.every(p=>p[0]<-18)||pts.every(p=>p[0]>1618)||
        pts.every(p=>p[1]<-18)||pts.every(p=>p[1]>918))return
    g.globalAlpha=G*min(1,a)
    g.beginPath();g.moveTo(pts[0][0],pts[0][1])
    for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1])
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else {g.closePath();g.fillStyle=c;g.fill()}
  }
  const east=(x,y,d=0)=>P(x,y,1280-d)
  const main=(z,y,d=0)=>P(-990+d,y,z)
  draw(main,[[-14600,-3200],[1280,-3200],[1280,550],[-14600,550]],
    grad(g,0,0,0,900,'#211a41','#261939','#130d2d'),0,.88)
  for(const {z,alpha,j} of panels){
    const Q=(u,y,d)=>main(z+u,y,d)
    const k=Q(0,-230)[2]
    const line=(p,c,a,w=1)=>draw(Q,p,c,w,a*alpha)
    const area=(p,c,a)=>draw(Q,p,c,0,a*alpha)
    const ledge=(y,h,d,c,a)=>area([[-420,y,d],[420,y,d],[420,y+h,d],[-420,y+h,d]],c,a)
    const arch=(s,r,d)=>{
      const p=[[s*(293+r),258+r,d]]
      for(let m=0;m<=18;m++){
        const t=m/18,u=1-t
        p.push([s*(293+r)*(1-t*t),-451*u*u-1370*u*t-(835+r*1.2)*t*t,d])
      }
      return p
    }
    // Reveals turn out of the wall, with a little reflected colour
    // caught on the edge nearest the camera.
    for(const s of [-1,1]){
      const inner=arch(s,0,0),outer=arch(s,30,30)
      area([...outer,...inner.slice().reverse()],s<0?'#2d2249':'#785578',.85)
      line(arch(s,6,7),s<0?ice:gold,.88,max(.8,1.7*k))
      line(outer,ice,.62,max(.8,1.55*k))
      line(arch(s,45,31),cold,.47)
    }
    area([[-332,287,65],[332,287,65],[327,322,50],[-327,322,50]],ink,.81)
    area([[-318,257],[318,257],[332,287,65],[-332,287,65]],'#a17175',.64)
    line([[-332,287,65],[332,287,65]],gold,.89,1.7)
    line([[-302,264],[302,264]],'#ffe3aa',.84,1.5)
    ledge(303,24,18,ink,.91)
    ledge(330,76,4,'#312344',.77)
    ledge(478,68,23,ink,.94)
    for(const y of [306,319,403,415,472,481,536]){
      line([[-420,y,25],[420,y,25]],y===319?gold:ice,y===319?.56:.38,.9)
    }
    // Paired string courses split into diagonal inlays above the glass.
    for(const s of [-1,1]){
      const a=420*s,b=353*s
      area([[a,-1250],[b,-561],[b,312],[a,322]],s<0?'#332448':'#161129',.95)
      line([[b,300],[b,-511],[a,-762]],cold,.64,1.45)
      line([[a,327],[b,393],[b,465],[a,536]],ice,.46)
      line([[a,-675],[s*177,-899],[0,-1022]],ice,.6,1.3)
      line([[a,-655],[s*165,-889],[0,-996]],cold,.63)
      line([[a,-675],[s*234,-730],[0,-865]],gold,.45,1.2)
      area([[a,-624],[s*292,-677],[s*360,-554]],cold,.23)
    }
    if(k>.21){
      const a=404,on=S(.21,.36,k)
      area([[a-21,-534,21],[a+23,-624,21],[a+23,550,21],[a-21,550,21]],ink,.85*on)
      line([[a-21,-545,21],[a-21,550,21]],ice,.62*on,1.6)
      line([[a-17,-541,21],[a-17,550,21]],gold,.34*on,1)
      for(const y of [-567,-519,-468,298,324,482]){
        line([[a-49,y+27,22],[a+42,y-27,22]],y===298?gold:ice,.53*on,1.6)
      }
      g.font='bold 23px Consolas';g.textAlign='center';g.textBaseline='middle'
      for(let m=0;m<32;m++){
        const y=-479+m*31,[u,v,h,d]=Q(a,y,21)
        if(d<90||u< -22||u>1622||v< -22||v>922)continue
        const t=Q(a+1,y,21),r=Q(a,y+1,21)
        g.save();g.transform(t[0]-u,t[1]-v,r[0]-u,r[1]-v,u,v)
        g.globalAlpha=G*alpha*S(.3,.52,k)*.61
        g.fillStyle=m%8?ice:gold
        g.fillText('|:1.0::+'[(m+j)%8],0,0);g.restore()
      }
    }
  }
  // A radial bond around the rose, broken up into blocks of different
  // lengths. Its continuation runs off into darkness on the right.
  const e=S(218,356,f)
  if(e>.001){
    const point=(a,r,d=0)=>[cos(a)*r,sin(a)*r,d]
    const arc=(r,a,b,d=0)=>Array.from({length:33},(_,i)=>point(a+(b-a)*i/32,r,d))
    const rim=a=>point(a,min(990/abs(cos(a)),(sin(a)>0?550:2200)/abs(sin(a))))
    const face=(a,r)=>[point(a,r,19),rim(a+.07)]
    const [cx,cy,k,d]=east(0,0)
    if(d<75){g.restore();return}
    // The foot of the wall dissolves into the floor reflection, with
    // neither the right corner nor a straight horizon left in view.
    const base=g.createRadialGradient(cx,cy,194*k,cx,cy,878*k)
    base.addColorStop(0,'#291e3e')
    base.addColorStop(.42,'#221837ac')
    base.addColorStop(1,'#1c163400')
    draw(east,[[-990,-2600],[1500,-2600],[1500,1040],[-990,1040]],base,0,.86*e)
    for(let j=0;j<16;j++){
      const a=(j+.5)*PI/8,b=a+PI/8
      const R=j%3?503:545,h=face(a,R),u=face(b,R)
      const bright=j>5&&j<13
      const [X,Y]=east(...h[0]),[U,V]=east(...h[1])
      const fade=(c)=>grad(g,X,Y,U,V,c,c+'71',c+'00')
      draw(east,[...h,...u.reverse()],fade(j%2?'#423258':'#100a27'),0,(bright?.25:.14)*e)
      draw(east,h,fade(j%3?ice:gold),1.6,(bright?.41:.24)*e)
      draw(east,[...arc(422,a,b),...arc(R,b,a,19)],j%2?'#322346':'#44305c',0,.79*e)
      draw(east,[point(a,424),h[0]],j%3?ice:gold,1.3,.44*e)
      draw(east,arc(R-13,a+.012,b-.012,21),j%3?cold:gold,1.5,.59*e)
    }
    for(const [r,h,w,c] of [[427,9,2,gold],[442,14,1.6,ice],[480,15,1,cold]]){
      draw(east,arc(r,0,PI,h),c,w,.77*e)
      draw(east,arc(r,PI,PI*2,h),c,w,.77*e)
    }
  }
  g.restore()
}
module.exports=masonry
