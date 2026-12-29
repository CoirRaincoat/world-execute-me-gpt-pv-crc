'use strict'
// A point rotating at phase θ has height sin θ. Turn the last reel's
// circular gauge across the camera. The rear edge follows the true
// helix, the front edge receives its projection onto the graph. At
// a measurement the gauge recedes and the error becomes the subject.
const {cos,sin,PI,abs,min,max,floor,exp}=Math
const T=PI*2
const warm='#FF9568',milk='#FFECD3',ice='#DDD4FF',cold='#B6A2FF',iris='#9064FF'
const sat=x=>min(1,max(0,x))
module.exports=function phase(g,{cam,curve,a,point,first,span,active,kick,glow,haze,ember,wash,skin,thread,line,disc,ring,e}){
 if(active<.001)return
 const theta=t=>(t-first)*T/span-1.32
 const r=a*183,phi=theta(point)
 // Pivot the generator about its tangent to the graph. Both the
 // cylinder and its radial section share this basis. The point at
 // depth zero, and therefore its projected ordinate, never moves.
 const pivot=.72*e(540,553)*(1-e(554,576))
 const sx=sin(pivot),sz=cos(pivot)
 const wheel=(angle,rho=1)=>{
    const depth=r*(rho*cos(angle)-1)
    return cam([depth*sx,r*rho*sin(angle),depth*sz])
 }
 const projected=(t,h)=>{
    const v=curve(t)
    const depth=h*r*(cos(theta(t))-1)
    v[0]+=sx*depth
    v[2]=sz*depth
    return cam(v)
 }
 const count=96,dx=span/count,j0=floor((point-first)/dx),level=active*(.50+.50*kick)
 const centre=cam([-sx*r,0,-sz*r]),tip=wheel(phi),dot=projected(point,0)
 const rear=t=>projected(t,1)
 const pulse=active*sat(abs(tip[0]-dot[0])/88)
 // Ribs are indexed in fractions of a turn. Their projected length is
 // exactly the depth of that phase, falling to zero at each full turn.
 const mapped=j=>first+j*dx
 const sweep=(t,u)=>projected(t,u)
 const front=t=>sweep(t,0)
 const mark=j=>{
    const t=mapped(j)
    return [t,front(t),rear(t)]
 }
 let [t0,p0,q0]=mark(j0-196)
 for(let j=j0-195;j<=j0+196;j++){
    const [t,p,q]=mark(j)
    if(min(p[0],q[0],p0[0],q0[0])<1630&&max(p[0],q[0],p0[0],q0[0])>-30){
      const v=(t-point)/span
      // Where the distant helix turns edge-on, let the projection lead.
      const blend=e(449,459)*(1-e(463,473))*sat((v-.46)/.5)
      const intensity=level*(.44+.56/(1+v*v*3))*(1-.78*blend)
      const lit=exp(-35*abs(v)),heat=exp(-11*abs(v))*Number(v<=0)
      const amp=.5-.5*cos(theta(t))
      const shine=.5+.5*cos(theta(t)*2.0-.75)
      skin([p0,p,q,q0],iris,intensity*(.135+.12*amp+.13*shine))
      skin([p0,p,sweep(t,.136),sweep(t0,.136)],cold,intensity*(.21+.20*shine))
      if(heat>.008)skin([p0,p,q,q0],warm,kick*heat*level*.32)
      wash(intensity*(j%12===0?.77:j%4===0?.43:.21)*(1-.58*lit),()=>{
        const tone=j%12===0?ice:cold
        line(p,q,tone,j%12===0?2.05:1.06)
        if(j%12===0)disc(q,3.9*q[3],ice)
      })
      wash(intensity,()=>{
        line(q0,q,cold,2.7)
        line(sweep(t0,.91),sweep(t,.91),iris,1.3)
      })
    }
    t0=t;p0=p;q0=q
 }
 // The new rim is already growing while the forecast is retracting.
 // Sweep it out of the contact point. Its graduations follow the rim.
 const enter=e(544,565)
 const joining=e(543,548)*(1-e(566,574))
 const dial=active*((1-joining)*sat((kick-.08)*1.93)+joining*e(544,563))*(1-e(608,627))
 if(dial<.001)return
 const back=wheel(PI),fore=wheel(0)
 const onEdge=sat((Math.hypot(fore[0]-back[0],fore[1]-back[1])-34)/120)
 wash(dial*onEdge,()=>{
    glow(haze,centre,340,.40)
    const sweep=1-joining*(1-enter)
    const part=u=>sweep===1?T*u:phi-T*sweep*(1-u)
    const circ=u=>wheel(part(u))
    const face=Array.from({length:80},(_,j)=>wheel(T*j/80))
    skin(face,'#191433',.33*sweep)
    wash(.22,()=>thread(96,circ,iris,12))
    thread(96,circ,ice,2.82)
    thread(96,u=>wheel(part(u),1.142),iris,1.82)
    for(let i=0;i<48;i++){
       const angle=T*i/48
       const h=i%12===0?.136:i%4===0?.083:.041
       const dist=(phi-angle)/T
       const age=dist-floor(dist)
       const opacity=sweep>=1?1:sat((sweep-age)*16)*sat((age+max(0,sweep-.91))*14)
       wash(opacity,()=>line(wheel(angle,1.025),wheel(angle,1.025+h),i%4===0?milk:cold,i%4===0?3.07:1.92))
    }
    wash(sweep,()=>{for(let i=0;i<4;i++)line(centre,wheel(i*PI/2),'#A293E37F',1.42)})
    // Sweeping arm and its exposure. The terminal is the generator,
    // never a second free-flying orange light.
    const fan=[centre,...Array.from({length:21},(_,j)=>wheel(phi-.83+j*.83/20))]
    skin(fan,warm,.18)
    thread(18,u=>wheel(phi-.83*(1-u),1.013),milk,4.2)
    line(centre,tip,milk,2.52)
    disc(centre,5.2,milk)
    wash(pulse,()=>{
       glow(ember,tip,66,.66)
       line(tip,dot,warm,3.4)
       ring(tip,9,milk,2.85)
    })
 })
}
