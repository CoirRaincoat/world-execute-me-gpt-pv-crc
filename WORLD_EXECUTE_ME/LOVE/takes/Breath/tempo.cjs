'use strict'
// Each track maps the output frame to a fractional scene time. Derivatives
// are in scene frames per output frame and meet on both sides of each cue.
const {sample}=require('../Legato/cadence.cjs')
const {S,E,mix}=require('../Legato/draw.cjs')
const entry=[
 [529,529,1],[536,536,1],[547,550,1.23],[552,556.7,1.13],
 [558,561.5,.62],[564,565.1,.72],[572,572,1]
]
const space=[
 [626,626,1],[633,633,.94],[641,640,.82],
 [650,648.3,.99],[656,654,.90],[665,661,.74],
 [674,668.6,.78],[685,676.2,.67],[693,682,.87],
 [700,689.2,1.05],[710,700,1.19],[719,712,1.34],[726,726,1]
]
// The fan is in the distance while we round the last bend. Keep it
// turning even where the approaching camera takes a breath.
const leaf=[
 [638,645,.57],[647,650,.56],[653,654,.55],[656,655.3,.39],
 [664,659.3,.63],[669,663,.90],[675,669,1.1],[680,674,1]
]
const equation=[
 [665,664,1],[672,671,.73],[691,682,.70],[696,686,1],
 [700,690,.76],[713,697,.63],[718,704,1]
]
const scene=t=>t<529||t>=572&&t<626||t>=726?t:sample(t<572?entry:space,t)
const spin=t=>sample(leaf,t)
const read=t=>sample(equation,t)
const tilt=t=>.32*(1-E(664,674,t))-.045+.124*E(686,703,t)
const eyeX=[[650,1142,3],[658,936,-19],[666,837,-3],[676,847,3],
 [691,893,1],[701,887,-2],[710,866,-2],[719,895,9]]
const eyeY=[[650,417,-4],[658,517,13],[665,560,-1],[675,479,-6],
 [691,428,-1],[702,439,2],[712,464,2],[719,479,1]]
function focus(t,orig){
 const q=E(650,658,t)*(1-E(709,720,t))
 if(!q)return orig
 return [mix(orig[0],sample(eyeX,t),q),mix(orig[1],sample(eyeY,t),q),...orig.slice(2)]
}
module.exports={scene,spin,read,tilt,focus,entry,space,leaf,equation}
