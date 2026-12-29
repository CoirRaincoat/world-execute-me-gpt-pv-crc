'use strict'
// Source time is sampled by the geometry, never by blending encoded frames.
// [output frame, position on original choreography, speed at that instant].
// Keep a common nonzero velocity at each hand-off.
const ignition=[
 [0,0,1],[11,11,.86],[19,19,.90],[24,23,.86],
 [33,34,1.18],[41,40,.72],[47,47,1.39],[55,54,.67],
 [63,62,1.27],[74,74,.50],[79,76.9,.85],
 [94,95.7,1.36],[102,102,.56],[110,107.8,1.1],
 [124,126.8,.95],[130,130,.39],[139,138,1.26],[147,145.8,1.02],
 [157,157,.52],[163,160.7,.88],[178,180,1.09],[185,185,.6],
 [195,196.6,1.42],[207,210,1.11],[213,216.1,.82],[228,228,.77],
 [240,240,1],[268,268,1],[282,282,1.14],[296,299,.69],[309,309,1],[323,323,1]
]
function sample(keys,n){
  if(n<=keys[0][0])return keys[0][1]
  for(let j=1;j<keys.length;j++){
    const [r,b,v]=keys[j]
    if(n>r)continue
    const [l,a,u]=keys[j-1],h=r-l,t=(n-l)/h
    return a+(b-a)*t*t*(3-2*t)+t*(1-t)*h*(u*(1-t)-v*t)
  }
  return keys.at(-1)[1]
}
// Hand-off from the quoted sentence to a slot with a missing answer.
// Keep a one-to-one clock for the moving cut itself.
const sampleTrack=[
 [323,323,1],[336,337,1.11],[351,356,.67],[359,361,.62],[366,366,1],
 [434,434,1],[443,439,.39],[454,450,1.54],[462,466,1.42],
 [477,481,.66],[490,490,.79],[493,493,1]
]
// Accelerate between reading points. The large rim leaves on the downbeat;
// the camera then glides long enough to expose all sixteen channels.
const training=[
 [493,493,1],[507,503.7,.93],[517,520,1.43],
 [529,532,.68],[538,538.3,.94],[545,546,.89],
 [555,552,.62],[573,576,1.46],[589,594,.79],[600,602,.71],
 [610,611,1.19],[628,634,1.04],[637,642,1.03],
 [648,657,1.67],[656,667.8,.91],[662,671,.39],[676,678,.62],
 [683,684,.84],[691,689,.67],[706,707,1.38],[711,714,1.41],
 [727,736,1.18],[738,746,.63],[750,753,.69],[766,770,.82],
 [781,782,.57],[794,796,1.43],[803,803.4,.82],[810,810,1]
]
function time(n){
 if(n<323)return sample(ignition,n)
 if(n<493)return sample(sampleTrack,n)
 if(n<810)return sample(training,n)
 return n
}
module.exports={sample,time,ignition,sampleTrack,training}
