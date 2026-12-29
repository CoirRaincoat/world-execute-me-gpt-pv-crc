'use strict'
// Position is measured in opposing pairs of mirrors, time in 60 fps frames.
// Acceleration and braking interpolate VELOCITY. Both meet the coast at
// the same velocity, so there is no stopped frame at the vocal accent.
const start=824, crest=834, release=840, accent=858
const drag=30, exit=885
const tail=4/(drag*Math.log1p((exit-accent)/drag))
const ramp=(a,b,f)=>{
  if(f<=a)return 0
  if(f>=b)return f-(a+b)/2
  const u=(f-a)/(b-a)
  return (b-a)*u**3*(1-.5*u)
}
const peak=(20-tail*ramp(release,accent,accent))/(ramp(start,crest,accent)-ramp(release,accent,accent))
function crossing(f){
  if(f>=accent)return 20+tail*drag*Math.log1p((f-accent)/drag)
  return peak*ramp(start,crest,f)+(tail-peak)*ramp(release,accent,f)
}
const velocity=f=>crossing(f+.5)-crossing(f-.5)
module.exports={crossing,velocity,peak}
