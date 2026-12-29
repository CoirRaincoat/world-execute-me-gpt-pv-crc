'use strict'
// All time keys use output frame, scene time, tangent. The camera never
// cuts or pauses to mark the intervening pulses.
const {sample}=require('../Legato/cadence.cjs')
const {E,mix}=require('../Legato/draw.cjs')
const entry=[
 [523,523,1],[532,529.9,.68],[540,536.2,1.07],
 [545,542,1.24],[552,554.4,1.79],[559,563.75,.81],
 [565,567.25,.57],[572,572,1]
]
// Leave the prism alone. Approach the first vane in one long pan and let
// the lateral velocity drop as the signal meets the hub.
const space=[
 [626,626,1],[633,633,.95],[640,640,1.04],[649,650.4,1.21],
 [655,657.1,.72],[663,661,.58],[673,669,.98],[683,677.5,.75],
 [691,682.1,.61],[700,689.7,1.02],[711,702.1,1.13],[724,718,1.16]
]
const leaf=[
 [638,645,.63],[647,650.6,.69],[655,655.6,.38],
 [662,659.15,.64],[668,664,.96],[678,674,1]
]
// Separate the visual read time from the nearby blades. The equation has
// 20 fully formed frames. The product remains for 14 before the light leaves.
const equation=[
 [664,664,1],[670,671,.8],[689,682,.73],[694,686,1],
 [698,690,.71],[711,697,.66],[718,704,1]
]
const scene=t=>t<523||t>=572&&t<626||t>=724?t:sample(t<572?entry:space,t)
const spin=t=>sample(leaf,t)
const read=t=>sample(equation,t)
const eyeX=[[642,1104,7],[645,1126,-3],[650,962,-48],[655,803,-9],
 [661,803,4],[672,860,4],[683,896,.35],[697,887,-1],[706,877,0],[711,890,5],[721,913,1]]
const eyeY=[[642,457,-6],[647,420,-3],[651,424,6],[655,479,15],[661,537,0],
 [671,478,-6],[683,430,-.3],[697,439,1.2],[711,458,2.5],[721,477,1]]
function focus(t,orig){
 const q=E(641,646,t)*(1-E(711,721,t))
 if(!q)return orig
 return [mix(orig[0],sample(eyeX,t),q),mix(orig[1],sample(eyeY,t),q),...orig.slice(2)]
}
module.exports={scene,spin,read,tilt:require('../Breath/tempo.cjs').tilt,focus,entry,space,leaf,equation}
