'use strict'
// The two rails at the margins of the rejected write are wired to the
// same row of sockets. Each socket is fixed to a plane, not the screen.
const {camera,depthAt,nib}=require('./rise.cjs')
const {line,glow,dot,grad,S,E,gate,fade}=require('../Refract/paint.cjs')
const {family}=require('../Runtime/type.cjs')
const {min,exp}=Math
const warm='#ffad68',ivory='#ffefb9'
const peak=(x,r)=>exp(-((x/r)**2))
function sockets(g,n,c,s){
  const active=gate(-64,-41,23,54,n)
  if(active<=.001)return
  const carrier=3.47+2.65*E(-68,0,n)+1.83*E(-9,41,n)
  const pads=[]
  for(let j=34;j>=11;j--){
    const z=depthAt(j),d=z-c.index
    if(d<.31||d>4.45)continue
    const punch=peak(z-carrier,.46),p=c.plane(j)
    // Hold back the rising right trace until the operand has released it.
    const ready=s>0?1-S(3.85,4.28,z)*(1-S(-39,-32,n)):1
    const on=active*ready*S(.36,.69,d)*(1-S(2.59,4.38,d))*S(-.5,.38,carrier-z)
    if(on<.001)continue
    const x=s*550,y=242-483*E(3.52,5.49,z)+286*E(6.17,8.16,z)
    const edge=515-42*(j%4===0?1:0)
    const q=p(x,y),a=p(s*edge,y),b=p(s*edge,y-7)
    const [X,Y,k]=a
    pads.push({a,b,q,k,on,punch})
    fade(g,on,()=>{
      line(g,q,a,'#f56944',3.7*k)
      line(g,q,a,warm,1.4*k)
      line(g,p(x,y-7),b,'#ff8d514d',1.5*k)
      const flag=j%4===0||j===34
      if(flag){
        const lo=p(x,y-123),hi=p(x,y+112)
        const ink=grad(g,...lo.slice(0,2),...hi.slice(0,2),'#f4712500','#ff8042','#ffaf52','#d7452300')
        line(g,lo,hi,ink,5*k)
        glow(g,...q.slice(0,2),37*k,129*k,'#ff662d',.54)
      }
      glow(g,X,Y,53*k,47*k,'#ff5117',.23+punch*.66)
      glow(g,X,Y,72*k,4*k,'#ffba75',.25+punch*.58)
      dot(g,X,Y,4*k,4*k,ivory)
      if(flag){
        g.save()
        g.translate(X,Y)
        const low=p(s*edge,y+100)
        g.rotate(Math.atan2(X-low[0],low[1]-Y))
        g.scale(k,k)
        g.fillStyle=ivory
        g.font='bold 39px "'+family+'"'
        g.textAlign='center'
        g.fillText(s>0?']':'[',-s*15,12)
        g.restore()
      }
    })
  }
  for(let i=1;i<pads.length;i++){
    const a=pads[i-1],b=pads[i],heat=(a.punch+b.punch)*.5
    const k=(a.k+b.k)*.5,opacity=min(a.on,b.on)
    fade(g,opacity,()=>{
      line(g,a.q,b.q,'#ff69368a',2.4*k)
      line(g,a.q,b.q,'#fff3bc',(.6+heat)*k)
      line(g,a.b,b.b,'#ffc78595',1.3*k)
      line(g,a.a,b.a,heat<.32?warm:ivory,1.8*k)
      line(g,a.a,b.a,'#ff78332e',8*k)
    })
  }
}
// A short exposure of the nib during the dive, contracting to a single
// point on entering the write head. Only the moving point leaves a trace.
function trace(g,n){
 const on=gate(-32,-19,15,38,n)
 if(on<.001)return
 const p=nib(n)
 for(let i=1;i<=7;i++){
   const a=nib(n-i),b=nib(n-i+1)
   const x=[a.X,a.Y],y=[b.X,b.Y]
   fade(g,(1-i/8)**1.2*on,()=>{
     line(g,x,y,'#ff562654',10)
     line(g,x,y,'#ffae58',2.85)
     line(g,x,y,'#fff7cf',1.1)
   })
 }
 glow(g,p.X,p.Y,25,18,'#ffbd58',.49*on)
 dot(g,p.X,p.Y,2.4*on,2.4*on,'#fffbd7')
}
module.exports=function impetus(g,n){
 if(n<=-64||n>=54)return
 const c=camera(n)
 for(const s of [-1,1])sockets(g,n,c,s)
 trace(g,n)
}
