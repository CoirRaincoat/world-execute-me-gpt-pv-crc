'use strict'
const {S,E,H,L,W,between}=require('../Legato/draw.cjs')
const violet='#977FF1',silver='#D4CAFF'

// The two half-columns carry opposite states. Keep a clear channel between
// adjacent feeds even at the far edge (50 + 50 < 110).
module.exports=function pair(P,cam,f,i,high,onset){
  const u=(i-3.5)*110,bit=high?1:-1
  const quiet=1-.58*E(221,253,f)
  const data=high?H:L
  const turn=.69+.31*S(178,197,f)
  const seg=(points,c,w,a)=>P.shape(points.map(p=>cam(...p)),c,w,a*(points[0][1]<-50?turn:1))
  const lozenge=([x,y,z],r,c,a)=>{
    seg([[x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z],[x-r,y,z]],c,1.5,a)
  }
  // The equalizing bridge lies just behind the top pair of brackets.
  seg([[u-29,-249,8],[u+29,-249,8]],L,1.35,.43*quiet)
  for(const sign of [-1,1]){
    const p=(x,y,z=8)=>[u+sign*x,y,z]
    const rail=(path,c,w,a)=>seg(path.map(k=>p(...k)),c,w,a*quiet)
    rail([[43,-500,-46],[43,-336,-46],[43,-293,-4],[29,-279],[29,-253]],L,1.95,.47)
    rail([[50,-500,-46],[50,-336,-46],[50,-290,-4],[36,-276],[36,-258],[29,-251]],violet,1.4,.41)
    rail([[12,-253],[12,-245]],silver,3.1,.61)
    lozenge(p(29,-249),4.6,silver,.72*quiet)

    // Feed each lateral bracket with a fork. The centre remains open for
    // the code glyphs and the rolling word line remains on its own plane.
    rail([[29,-244],[29,10]],L,1.65,.42)
    for(const y of [-194,-97,0]){
      rail([[29,y-45],[39,y-35],[39,y-4],[29,y+6]],violet,1.65,.49)
      rail([[39,y-26],[45,y-20],[45,y-11]],silver,1.35,.40)
      rail([[29,y-15],[39,y-15]],silver,1.4,.44)
      rail([[35,y-20],[35,y-10]],L,2,.49)
    }
    for(const y of [-157,-60]){
      lozenge(p(29,y),4.2,silver,.63*quiet)
      rail([[35,y-6],[41,y],[41,y+7]],L,1.35,.49)
    }

    // The active tap starts on the lit word (z=35). It withdraws to the
    // lower plane, bypasses the last word and enters the sense input at z=9.
    const bus=[p(29,10,35),p(29,23,26),p(44,38,12),p(44,122,9),p(29,137,9)]
    seg(bus,L,1.8,.47*quiet)
    rail([[35,19,26],[50,34,12],[50,125,9],[38,137,9]],violet,1.3,.47)
    rail([[29,41],[29,108]],L,1.25,.28)
    rail([[29,54],[37,62],[37,95],[29,103]],violet,1.5,.4)
    lozenge(bus[2],4.4,L,.68*quiet)
    lozenge(bus[3],3.8,L,.53*quiet)
    if(sign!==bit||f<=onset)continue
    const q=S(onset,onset+13,f),hot=(1-.62*E(222,247,f))
    const y=10+q*127
    const shown=[bus[0]]
    for(let k=1;k<bus.length;k++){
      const a=bus[k-1],b=bus[k]
      if(y>=b[1])shown.push(b)
      else{
        shown.push(between(a,b,(y-a[1])/(b[1]-a[1])))
        break
      }
    }
    seg(shown,high?'#FF733F':'#956BFF',11,.27*hot)
    seg(shown,data,3,.92*hot)
    const pulse=S(0,.12,q)*(1-S(.80,1,q))
    const tip=shown.at(-1)
    if(pulse>0){
      const r=Math.min(4.5,137-y)
      lozenge(tip,r,data,pulse)
      P.ball(cam(...tip),Math.min(2.9,r),W,pulse)
    }
  }
}
