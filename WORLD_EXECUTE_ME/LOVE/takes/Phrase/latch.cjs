'use strict'
const {rect,S,H,L,W}=require('../Legato/draw.cjs')

// A pair of cross-coupled storage nodes sits between the two column rails.
// The lit node faces its read rail, left for 0 and right for 1. The return
// at the bottom is kept clear for the travelling word line at y + 10.
const caseTop=rect(-44,-38,88,61,8)
const well=rect(-22,-33,44,38,5)
const window=rect(-18,-32,36,36,5)
const silver='#B2A4E7',blue='#A997FF',amber='#F4AF7B'
module.exports=function latch(P,cam,u,y,high,on,active,f){
  const {plate,shape,grad,glow,print}=P
  const p=(x,v,z=24)=>cam(u+x,y+v,z)
  const trace=(pts,c,w,a,z=24,close=false)=>
    shape(pts.map(([x,v])=>p(x,v,z)),c,w,a,close)
  const tint=high?amber:blue
  const lit=active?on:0
  const reflect=lit*(1-lit)*4
  const held=lit*(1-.27*S(223,245,f))
  const idle=1-lit
  const glint=.89-.12*S(186,221,f)
  const top=p(-26,-38,21),bottom=p(14,23,21)
  const enamel=grad(top[0],top[1],bottom[0],bottom[1],
    '#493970','#302459','#241B42')
  plate(p,caseTop,21,5,enamel,'#16122D','#7865AB',1.35)
  trace([[-43,-23],[-43,-30],[-36,-37],[36,-37],[43,-30]],silver,1.4,.58,22)
  trace([[-42,14],[-35,21],[35,21],[42,14]],'#100D23',2,.81,22)
  trace(caseTop,tint,2.1,.86*held,22,true)
  trace(well,'#130F2D',0,.91,23)
  trace(well,'#8B77C1',1.2,.62,23,true)
  // A narrow plated channel keeps each pair of taps aligned with the
  // board under the package, even in the first grazing view.
  for(const side of [-1,1]){
    const x=side*29
    const live=high===(side===1)
    const metal=live?tint:silver
    const light=live?held:0
    const idlePower=live?glint:.48
    const rail=[[x,-38],[x,23]]
    // From a low angle the two short plated edges lead down to the socket.
    for(const v of [-38,23]){
      const edge=[p(x,v,16),p(x,v,25)]
      shape(edge,'#17132D',5,.95)
      shape(edge,metal,2.5,.4+.41*light)
    }
    trace(rail,'#130E2D',5.8,.87)
    trace(rail,metal,2.5,.27+.32*idlePower+.39*light,25)
    trace([[x,-25],[side*36,-18],[side*36,-6],[x,1]],silver,1.5,.4,25)
    trace([[x,-25],[x,-21],[side*22,-14],[side*16,-14]],metal,2,.52+.28*light,25)
    for(const v of [-25,10]){
      const pad=rect(x-4.7,v-4.7,9.4,9.4,2.7)
      trace(pad,'#191330',0,1,26)
      trace(pad,metal,1.5,.57+.32*light,26,true)
      const core=rect(x-2,v-2,4,4,1)
      trace(core,metal,0,.42+.22*idlePower,27)
      if(light)trace(core,W,0,.92*light,28)
    }
    // Opposed inverter fingers, with each output folded back to the
    // other gate. The two mirrored paths remain visible before selection.
    const turn=pts=>pts.map(([a,b])=>[side*a,-14+side*b])
    trace(turn([[16,0],[16,-6],[11,-11],[-9,-11],[-9,-5]]),
      metal,2.1,idle*idlePower*.94,27)
    trace(turn([[16,0],[7,0],[2,5],[-3,5]]),metal,2.1,idle*idlePower,27)
    trace(turn([[-13,-5],[-5,-5]]),silver,2.6,idle*.61,27)
    trace(rect(side*16-2.5,-16.5,5,5,1),metal,0,idle*(idlePower+.07),28)
  }
  if(!lit)return
  // The read window covers only the two gates. Both differential lines
  // and all four contacts remain exposed as the word sweeps past.
  const center=p(0,-14,30)
  glow(center,48,high?'#FF6935':'#8860FF',.27*held+.27*reflect)
  trace(window,high?'#402037':'#211B48',0,lit,30)
  trace(window,tint,1.4,.62*held,30,true)
  print(p,0,-14,32,high?'1':'0',37,high?H:W,lit,'JetBrains Mono','bold')
}
