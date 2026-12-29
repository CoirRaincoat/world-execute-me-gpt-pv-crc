'use strict'

// Left hand seen from over her shoulder. The little finger is on the far
// side. The thumb crosses in front of the heel of the palm. Coordinates
// below are paired *drawings* of each contour, from the ulnar edge around
// to the pad. Keeping the two sides independent lets the pads roll in.
const {sin, cos, exp, max, min} = Math
const clamp = n => min(1, max(0, n))
const ease = (a,b,f) => {
  const t=clamp((f-a)/(b-a))
  return t*t*(3-2*t)
}
const ink='#150c20'

// Each group of six numbers following the first point is a cubic.
// The end of the third arc on each finger is its lit edge.
const pinky = [
  [665,501,
   639,489,601,484,573,472,
   561,467,552,456,539,452,
   525,448,517,449,511,453,
   505,457,505,462,511,466,
   521,472,534,484,548,493,
   569,506,575,510,588,515,
   598,526,619,541,646,550],
  [665,501,
   646,491,611,482,596,475,
   584,469,573,461,556,457,
   545,454,533,454,527,458,
   519,463,521,468,526,472,
   535,479,550,486,563,497,
   580,510,587,514,601,519,
   610,526,626,541,646,550]
]
const ring = [
  [617,499,
   588,493,544,493,516,482,
   490,472,475,453,452,449,
   438,446,422,449,417,454,
   411,460,415,466,424,471,
   439,478,449,484,463,492,
   480,503,498,508,517,517,
   531,531,548,543,577,554],
  [617,499,
   592,491,552,484,526,473,
   508,465,492,446,471,440,
   457,436,444,437,437,442,
   430,447,432,454,439,458,
   452,466,463,479,474,488,
   496,506,511,512,528,519,
   552,533,562,546,577,554]
]
const middle = [
  [568,518,
   535,510,505,511,471,501,
   447,494,427,481,401,478,
   379,475,362,474,352,479,
   341,484,345,491,352,494,
   362,499,375,502,385,507,
   406,518,429,529,448,532,
   482,537,500,564,544,582],
  [568,518,
   537,496,486,483,463,467,
   448,456,432,447,420,435,
   409,424,393,402,380,393,
   364,382,352,388,359,402,
   366,416,380,431,390,446,
   405,469,423,484,444,497,
   482,521,516,563,544,582]
]
const index = [
  [529,553,
   490,549,463,546,432,543,
   400,540,380,531,365,530,
   345,529,329,532,321,538,
   316,542,317,546,326,550,
   341,556,352,556,366,562,
   392,573,410,579,424,580,
   458,582,475,595,506,610],
  [529,553,
   497,536,469,524,443,506,
   414,486,398,463,380,447,
   367,436,354,429,341,429,
   330,429,328,438,337,448,
   348,460,356,468,366,483,
   381,505,405,523,421,532,
   452,550,477,589,506,610]
]
const thumb = [
  [656,642,
   609,634,585,660,550,664,
   528,667,504,657,487,655,
   468,653,449,658,443,665,
   436,674,440,685,453,688,
   473,693,487,700,505,706,
   530,715,551,713,583,719,
   620,726,666,735,715,769],
  [656,642,
   602,623,556,653,491,621,
   466,609,447,583,426,572,
   414,566,401,565,393,570,
   384,576,383,588,393,597,
   413,614,426,640,447,650,
   480,666,524,680,561,700,
   609,726,663,732,715,769]
]

function pose(f) {
  const lift=ease(467,560,f), reach=ease(565,665,f)
  const press=ease(665,696,f)*(1-ease(709,736,f))*(1-.11*exp(-(((f-703)/5)**2)))
  const back=ease(709,731,f), rest=ease(730,835,f)
  const check=exp(-(((f-733)/11)**2))
  const dx=30-9*lift-21*reach+43*back-12*rest+8*check-7*press
  const dy=72-45*lift-27*reach+50*back+16*rest+9*check-10*press
  const roll=.038*(1-lift)+.052*(1-reach)-.021*press+.039*back+.019*check
  const c=cos(roll),s=sin(roll)
  const at=(x,y) => [770+dx+(x-770)*c-(y-728)*s,728+dy+(x-770)*s+(y-728)*c]

  // A little of the wrist's momentum survives the contact. From that
  // frame on the middle pad is braced, so the proximal contour bows.
  const hand = (pair,lead,stop,flex,release,post,pin=false) => {
    const u=(.23*(1-ease(475+lead*.35,551+lead*.35,f))+ease(lead+572,stop,f))
          *(1-(1-post)*ease(release,813+lead*.3,f))
    const out=[]
    for(let i=0;i<pair[0].length;i+=2){
      const x=pair[0][i]+(pair[1][i]-pair[0][i])*u
      const y=pair[0][i+1]+(pair[1][i+1]-pair[0][i+1])*u
      const t=clamp((x-pair[1][18])/(pair[1][0]-pair[1][18]))
      const q=(1-t)*(1-t)
      let [a,b]=at(x,y)
      if(pin){
        const grip=ease(664,665,f)*(1-ease(709,722,f))
        const k=(1-ease(.09,.95,t))*grip
        a+=(x-a)*k+press*sin(t*Math.PI)*4
        b+=(y-b)*k-press*sin(t*Math.PI)*5
        // The pad flattens along the tangent. Never move the contact itself.
        if(i===20||i===16){
          const slide=(i===20?-1:1)*press
          a+=3.4*slide
          b+=2.4*slide
        }
      }else{
        a+=flex[0]*press*q
        b+=flex[1]*press*q
      }
      out.push(a,b)
    }
    return out
  }
  const fingers=[
    hand(thumb,17,690,[1,-12],716,.37),
    hand(index,-4,672,[18,-7],722,.28),
    hand(middle,-6,665,[0,0],724,.47,true),
    hand(ring,12,681,[11,5],728,.39),
    hand(pinky,23,696,[9,7],733,.57)
  ]
  const tips=fingers.map(a=>a.slice(18,20))
  return {tip:tips[2],tips,palm:at(620,589),wrist:at(770,728),
          edge:at(720,548),cuff:at(837,677),fingers,dx,dy,roll,press}
}

function curve(g,a,end=a.length,start=0){
  g.beginPath()
  g.moveTo(a[start],a[start+1])
  for(let i=start+2;i<end;i+=6)g.bezierCurveTo(...a.slice(i,i+6))
}
function stroke(g,paint,w){
  g.strokeStyle=paint
  g.lineWidth=w
  g.stroke()
}
function fill(g,paint){ g.fillStyle=paint;g.fill() }
function shade(g,x,y,X,Y,...colors){
  const ramp=g.createLinearGradient(x,y,X,Y)
  colors.forEach((k,i)=>ramp.addColorStop(i/(colors.length-1),k))
  return ramp
}
function digit(g,a,k,press){
  const x=a[18],y=a[19],u=a[0],v=a[1]
  const color=shade(g,x,y,u,v,'#35214a','#261338','#21102ecb','#20102d00')
  const rim=shade(g,x,y,u,v,'#ffcf99','#cf927e','#a86c7199','#9f779000')
  g.save()
  curve(g,a)
  fill(g,color)
  g.clip()
  curve(g,a,26)
  g.bezierCurveTo(a[24]-4,a[25]-16,a[12]-18,a[13]+3,a[12],a[13]+9)
  g.bezierCurveTo(a[6]-16,a[7]+8,a[6]+17,a[7]+8,u,v)
  fill(g,shade(g,x,y,u,v,'#97518455','#7353a34e','#593c7600'))
  if(k===2){
    const heat=g.createRadialGradient(x,y,.1,x,y,73+25*press)
    heat.addColorStop(0,'#ff8a416b')
    heat.addColorStop(1,'#ee4f2800')
    fill(g,heat)
  }
  curve(g,a,a.length,24)
  g.bezierCurveTo(a[36]+15,a[37]-21,a[30]+19,a[31]-3,a[24],a[25])
  fill(g,shade(g,x,y,u,v,'#0d06215a','#12072494','#16082400'))
  g.restore()
  curve(g,a,26)
  stroke(g,shade(g,x,y,u,v,'#d7887370','#d38a6b50','#8a567100'),k?5:6)
  stroke(g,rim,k===2?2.7:k===0?3:1.9)
  // Leave the outer edge in deep violet. A narrow reflected light on
  // the near side clarifies which of two superimposed fingers is closer.
  curve(g,a,38,24)
  stroke(g,shade(g,x,y,u,v,'#8569be00','#8364ab82','#49376200'),k?1.15:1.8)
}

const palm=[665,501,
    702,519,721,540,746,579,
    766,610,783,642,846,694,
    843,714,816,785,765,802,
    718,756,684,741,625,726,
    571,712,567,663,512,615,
    487,593,460,573,475,551,
    495,509,596,504,665,501]

function body(g){
  curve(g,palm)
  fill(g,shade(g,677,502,553,702,'#38204a','#241234','#1b0f2c'))
  g.save()
  g.clip()
  curve(g,[486,486,530,548,620,551,701,620,643,563,617,508,563,468])
  fill(g,shade(g,561,513,650,597,'#15082588','#27103700'))
  curve(g,[620,502,679,533,702,547,736,598,758,631,785,644,841,687,
    755,572,705,491,620,502])
  fill(g,shade(g,642,525,790,628,'#8f507966','#aa669647','#cc8a7700'))
  curve(g,[519,631,585,666,640,646,695,674,622,651,607,691,589,709])
  fill(g,shade(g,569,624,657,692,'#17072096','#13051d00'))
  curve(g,[503,623,552,568,653,598,702,650,653,634,623,668,584,681])
  fill(g,shade(g,515,574,650,669,'#15051f00','#13051d8f','#13051d00'))
  curve(g,[527,575,584,589,631,548,656,519,647,548,602,590,527,575])
  fill(g,shade(g,531,562,647,532,'#99537100','#ca7c6b50','#96597700'))
  curve(g,[618,534,658,545,718,588,735,652,692,577,662,566,618,534])
  fill(g,shade(g,634,522,741,654,'#8e527900','#a16d872f','#6d376500'))
  curve(g,[638,712,695,725,771,675,783,629,778,684,696,730,638,712])
  fill(g,shade(g,649,713,794,633,'#65358600','#826fa722','#713b6000'))
  curve(g,[672,758,707,714,781,666,829,665,836,677,859,694,867,721,816,743,743,796,695,798])
  fill(g,shade(g,729,705,738,751,'#14082600','#140820b8'))
  g.restore()
  curve(g,palm,14)
  stroke(g,shade(g,666,499,853,689,'#ffcb96','#ce8c7b','#825275'),3.2)
}
function sleeve(g,f){
  // The wide sleeve hangs from the lower edge of a close bracelet. Its
  // weight swings through after the wrist has already changed direction.
  const lag=11*ease(527,672,f)-28*ease(727,799,f)
  const gold=shade(g,705,766,877,727,'#815170','#ffdd9d','#e1a27b','#ffcf99','#85526c')
  curve(g,[741,832,782,815,851,765,906,746,
    954,778,1106,873,1300,916,1150,1109,956,1111,649,1087,
    723+lag,986,725+lag,904,741,832])
  fill(g,shade(g,752,815,985,978,'#19102a','#27153a','#1b0e2d'))
  stroke(g,ink,4)
  curve(g,[910,750,875,792,810+lag,880,805+lag,1024,825+lag,903,883,778,910,750])
  fill(g,'#4d2c61')
  curve(g,[893,762,819,807,791+lag,894,740+lag,969,773+lag,954,809,830,893,762])
  fill(g,'#36204e')
  curve(g,[887,771,817,816,791+lag,883,755+lag,944])
  stroke(g,shade(g,890,770,744,956,'#e5aa7f','#b28080','#70466400'),2.3)
  curve(g,[904,749,945,796,1031,853,1150,931,1039,827,1018,823,904,749])
  fill(g,'#442359')
  curve(g,[904,748,1016,811,1116,877,1300,916])
  stroke(g,shade(g,906,751,1105,855,'#f1bc92','#9d6281','#6b4b9500'),2.6)
  const cuff=[694,762,715,730,783,681,837,677,
    854,689,887,718,910,744,888,769,814,798,741,842,
    725,820,701,779,694,762]
  curve(g,cuff)
  fill(g,shade(g,712,820,871,700,'#231232','#281638','#48305c','#291637','#4f2b60'))
  stroke(g,ink,4)
  curve(g,[703,776,738,755,758,719,810,702,756,733,752,771,722,808])
  fill(g,'#190e2c91')
  curve(g,[837,679,862,699,880,717,905,739])
  stroke(g,'#ac6f7a',1.8)
  curve(g,[694,762,715,730,783,681,837,677])
  stroke(g,gold,4.5)
  curve(g,[746,839,799,804,882,777,910,744])
  stroke(g,gold,3.6)
  g.beginPath()
  g.moveTo(764,786);g.lineTo(786,738);g.lineTo(842,716);g.lineTo(820,764);g.closePath()
  fill(g,shade(g,764,785,838,718,'#685082','#c4a4be','#675083'))
  stroke(g,'#f2c793',2.6)
  g.beginPath()
  g.moveTo(765,785);g.lineTo(789,739);g.lineTo(802,751);g.closePath()
  fill(g,'#e7cdba8e')
  g.beginPath()
  g.moveTo(841,717);g.lineTo(818,763);g.lineTo(802,751);g.closePath()
  fill(g,'#493466b2')
  g.beginPath()
  g.moveTo(803,744);g.lineTo(808,751);g.lineTo(801,759);g.lineTo(797,752);g.closePath()
  fill(g,'#fff3cf')
}

function draw(g,f){
  const p=pose(f)
  g.save()
  g.lineCap='round'
  g.lineJoin='round'
  const local=fn=>{
    g.save()
    g.translate(...p.wrist);g.rotate(p.roll);g.translate(-770,-728)
    fn(g)
    g.restore()
  }
  // Lay in the silhouette before painting an overlapping shade. No
  // knuckle or metacarpal edge should appear in the middle of the palm.
  local(()=>{ curve(g,palm);stroke(g,ink,4) })
  for(const a of p.fingers){ curve(g,a);stroke(g,ink,4) }
  for(const a of p.fingers){ curve(g,a);fill(g,'#241333') }
  local(body)
  for(let k=4;k>=0;k--)digit(g,p.fingers[k],k,p.press)
  // Thenar eminence rolls across the palm as the thumb opposes the
  // fingertips. Continue from its contour, without a line at the root.
  const a=p.fingers[0],d=p.press
  curve(g,a,8)
  g.bezierCurveTo(a[6]+42,a[7]+26-9*d,a[0]-16,a[1]+20,a[0]+15,a[1]+48)
  g.quadraticCurveTo(a[0]+31,a[1]+16,a[0],a[1])
  fill(g,shade(g,a[6],a[7],a[0]+20,a[1]+41,'#94518700','#8e547640','#77468000'))
  curve(g,a,8)
  stroke(g,shade(g,a[6],a[7],a[0],a[1],'#ffc08300','#f0ad844f','#d2977f00'),1.5)
  local(()=>sleeve(g,f))
  g.restore()
}
module.exports={pose,draw}
