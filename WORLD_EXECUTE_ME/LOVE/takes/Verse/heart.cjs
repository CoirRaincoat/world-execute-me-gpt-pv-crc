'use strict'

// Reel B starts after 1791 opening frames and 886 frames of reel A.
const REEL_B = 1791+886
const {cue, S, mix} = require('../../src/space5.cjs')
const {PI, sin, cos} = Math
const hot = '#FF936B', red = '#CF462B', iris = '#6747B5'

function stroke(g, points, colour, alpha, weight = 2) {
  if (alpha < .002) return
  g.save()
  g.globalAlpha *= alpha
  g.lineWidth = weight
  g.lineCap = 'round'
  g.strokeStyle = colour
  g.beginPath()
  for (const [x,y] of points) g.lineTo(x,y)
  g.stroke()
  g.restore()
}

function contact(g, f, c, T) {
  const close = cue(2672,2685,f), travel = cue(2699,2739,f)
  const x = 156 + 38 * travel, y = 354 - 50 * close - 50 * travel
  const rise = S(2673,2680,f) * (1-S(2689,2702,f))
  // A short impulse runs up the same contact as the existing command.
  const points = [[397,556],[397,y+170],[332,y+105],[x,y+105]]
  stroke(g, points, hot, .45*rise)
  stroke(g, [[397,556-65*close],[397,556-43*close]], hot, rise, 3)
  T(g,f,c,{x,y,size:68,zhSize:37,maxW:616,adorn:false,
    bend:-19*cue(2725,2753,f),rotation:-.075*cue(2720,2756,f),
    track:.7+1.9*travel,stagger:2})
}

function current(g, f, c, T) {
  const t = f - REEL_B
  // Reuse bcurrent's orbit, travel phase and alternating displacement.
  const orbit = cue(133,166,t,.37,.29), dc = cue(161,190,t,.19,.48)
  const phase = 1.8*S(56,110,t)+1.38*S(109,159,t)
  const pulse = (1-orbit)*sin((t-82)*PI/27.7)
  const x = 1015 + 36*pulse + 36*dc, y = 895 + 13*pulse + 6*dc
  const alpha = 1-S(2868,2879,f)
  if (!alpha) return
  const rotation = -.054*(1-orbit)*cos(phase)
  const bend = (1-orbit)*(30*sin(phase)-14*pulse)
  const {width} = T(g,f,c,{x,y,align:'center',size:66,zhSize:37,maxW:834,
    rotation,bend,track:1.3+dc,adorn:false,alpha,fog:.66})
  // Terminate both ends of the moving baseline with short, matching leads.
  for (const dir of [-1,1]) {
    const trace = []
    for (let i = 0; i <= 48; i++) {
      const u = i/48, dx = dir*(width*.5+32+111*u)
      const dy = (1-orbit)*13*sin(u*2*PI+phase+dir)*sin(u*PI)
      trace.push([x+dx,y+dx*rotation+bend+dy])
    }
    stroke(g,trace,orbit>.72 ? hot : '#C0AAFF',alpha*.76*S(2764,2782,f),2.4)
  }
}

function dial(g, f, c, T, right) {
  const t = f-REEL_B
  // Follow the two reversals of the 24-tooth gimbal, keeping the words upright.
  const angle = PI*(S(309,353,t)-S(365,406,t))
  const opening = 1-S(234,305,t)
  const dir = right ? 1 : -1
  const arc = right ? .29+.074*sin(angle) : .37+.08*opening
  const radius = 521 + 101*opening + 32*sin(angle)
  const point = (a,r) => [960+dir*r*cos(a),540+dir*r*sin(a)]
  const marker = point(arc,radius)
  const mask = S(c.start,c.start+12,f)*(1-S(c.end-12,c.end,f))
  const ticks = []
  for (let j=-20;j<=20;j++) ticks.push(point(arc+j*.007,radius))
  stroke(g,ticks,iris,.48*mask)
  stroke(g,[marker,point(arc,radius+27)],red,.94*mask,3)
  const x = right ? 1831 : 101
  const y = right ? 786+29*sin(angle)+9*(1-cos(angle)) : 231-41*opening
  T(g,f,c,{x,y,align:right?'right':'left',size:right?61:65,zhSize:36,
    maxW:right?472:398,split:right?2:0,light:true,adorn:false,
    rotation:right?.075*sin(2*angle):-.045*opening,
    track:right?1.7*(1-cos(angle)):.9})
}

function travel(g, f, c, T) {
  const lift = cue(3109,3147,f,.45,.4), turn = cue(3153,3185,f,.37,.39)
  // The right margin opens as the wheel tilts away, then narrows again.
  const x = 1830, y = 266-125*lift-35*turn
  T(g,f,c,{x,y,align:'right',light:true,size:64,zhSize:35,
    maxW:355+128*lift-98*turn,rotation:.077*sin(PI*lift)+.062*turn,
    track:1.5,bend:12*turn})
}

function calendar(g, f, c, T) {
  const crank = cue(3223,3268,f,.32,.44)
  const swap = cue(3238,3268,f,.4,.4)
  const dive = cue(3301,3316,f,.4,.43)
  // Cross above the two annotation stems as the active day changes sides.
  const x = 1525-534*swap-30*crank
  const crossing = sin(PI*S(3234,3266,f))
  const y = 137+4*crank-32*crossing-14*dive
  const alpha = 1-S(3301,3312,f)
  if (!alpha) return
  T(g,f,c,{x,y,align:'center',size:55,zhSize:33,zhTrack:1.4,light:true,side:'above',zhOffset:7+7*crossing,
    maxW:557+103*swap,adorn:false,rotation:.061*(1-swap)*(1-crossing),
    bend:9-2*swap-7*crossing,track:.8,alpha})
}

function bind(g, f, c, T) {
  const form = cue(674,733,f-REEL_B,.48,.43), lock = S(3384,3404,f)
  const y = 915+15*form, x = 960
  const {width} = T(g,f,c,{x,y,align:'center',size:75,zhSize:38,maxW:941,
    light:true,adorn:false,bend:-33*(1-form),track:5.8*(1-form)+1})
  // The two curved extensions draw inward and meet at the cusp.
  const alpha = S(3343,3360,f)*(1-S(3400,3416,f))
  for (const side of [-1,1]) {
    const trace = []
    for (let i=0;i<=48;i++) {
      const u = i/48
      const dx = mix(width/2+108,12+221*(1-lock),u)
      const dy = mix(873-28*(1-form),835-11*lock,u)-18*sin(u*PI)
      trace.push([x+side*dx,dy])
    }
    stroke(g,trace,side===1?iris:red,.72*alpha,2.2)
  }
}

// Render just the upper-left crop of the original vector plate. The flyaway
// hair leaves several alternating light and dark strips across a single word.
let matte
function hairMask(f) {
  const W=680, H=608
  if (!matte) matte=require('@napi-rs/canvas').createCanvas(W,H).getContext('2d')
  matte.save()
  matte.scale(1.2,1.2)
  require('../Runtime/bbase.cjs')(matte,f-REEL_B)
  matte.restore()
  const p=matte.getImageData(0,0,W,H).data
  const spans=[]
  for(let y=0;y<H;y++){
    let start=-1
    for(let x=0;x<=W;x++){
      const dark=x<W && p[4*(y*W+x)+1]<92
      if(dark && start<0) start=x
      if(!dark && start>=0){
        spans.push([start,y,x-start,1])
        start=-1
      }
    }
  }
  return spans
}

function pendant(g, f, c, T) {
  const near = S(3416,3454,f), far = S(3471,3521,f)
  const x = 125+38*near-41*far, y = 332-49*near-36*far
  const opt = {x,y,light:true,size:66,zhSize:36,split:2,maxW:414,adorn:false,
    fog:.45+.20*S(3439,3451,f)-.38*S(3500,3512,f)}
  const attach = S(3422,3432,f)*(1-S(3451,3471,f))
  const q = 636+164*near
  const wire = [[x+276,y+169],[q-62,y+169],[q,526]]
  stroke(g,wire,red,attach*.56)
  if (f < 3504 || f > 3524) {
    T(g,f,c,{...opt,light:f<3504})
    return
  }
  const spans=hairMask(f)
  for (const light of [false,true]) {
    // Wipe the ink colour at the moving silhouette, leaving the text still.
    g.save()
    g.beginPath()
    if(light) g.rect(0,0,680,608)
    for(const span of spans) g.rect(...span)
    g.clip('evenodd')
    T(g,f,c,{...opt,light})
    g.restore()
  }
}

module.exports = function heart(g, f, c, T) {
  switch (c.id) {
    case 'h1': return contact(g,f,c,T)
    case 'h2': return current(g,f,c,T)
    case 'h3': return dial(g,f,c,T,false)
    case 'h4': return dial(g,f,c,T,true)
    case 'h5': return travel(g,f,c,T)
    case 'h6': return calendar(g,f,c,T)
    case 'h7': return bind(g,f,c,T)
    case 'h8': return pendant(g,f,c,T)
  }
}
