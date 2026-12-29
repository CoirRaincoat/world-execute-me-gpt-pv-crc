'use strict'
const {sample}=require('../Legato/cadence.cjs')

// Output time, local scene time and slope. All positions and glyphs are
// evaluated at subframe precision. No mixing or dropping of video frames.
const input=[
 [248,248,1],[268,268.8,.85],[283,280.7,.86],[296,293.7,1.15],
 [323,323,1.06],[351,355.2,1.11],[379,381.1,.89],
 [394,396.8,1.24],[409,416.1,1.01],[433,437,.99],
 [461,472,1.12],[478,489.2,1.02],[489,501.6,1.12],
 [495,508.1,.92],[505,516.85,1.02],[517,532.45,1.32],
 [531,548.85,1.13],[545,563.23,.76],[551,565.82,.25],
 [560,567.60,.18],[567,569.12,.33],[572,572,1]
]
// Time in Accent. Carry the same ray into the vanes and let the new
// phrase arrive while its two operands are coming into focus.
const gate=[
 [626,626,1],[635,636.6,1.01],[644,643.25,.73],
 [655,654.6,.91],[664,660.6,.57],[675,665.36,.53],
 [683,670.15,.8],[697,685.7,1.12],[706,694.25,.83],
 [711,698.12,.79],[722,709.5,1.28],[733,724,1.4],
 [742,735.9,1.19],[760,757.6,1.17],[780,780,1]
]
function phase(n){
 if(n>=248&&n<572)return sample(input,n)
 if(n>=626&&n<780)return sample(gate,n)
 return n
}
module.exports={phase,input,gate}
