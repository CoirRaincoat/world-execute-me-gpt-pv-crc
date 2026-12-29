'use strict'
// Angles are degrees. Beat zero of each track is local to its attempt.
// Cubic Hermite interpolation through hand-drawn key poses, with velocity
// inherited across joints that are not turning around at a key.
const {PI,cos,sin,atan2,hypot,acos}=Math
const lerp=(a,b,u)=>a+(b-a)*u,clamp=t=>Math.min(1,Math.max(0,t))
function S(a,b,x){const t=clamp((x-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const rad=x=>x*PI/180
function curve(keys){
 const derivatives=keys.map(([t,...v],j)=>v.map((a,i)=>{
    if(!j||j===keys.length-1)return 0
    const before=keys[j-1],after=keys[j+1]
    const p=(a-before[i+1])/(t-before[0]),q=(after[i+1]-a)/(after[0]-t)
    return p*q>0?2*p*q/(p+q):0
 }))
 return x=>{
   if(x<=keys[0][0])return keys[0].slice(1)
   const j=keys.findIndex(a=>a[0]>x)
   if(j<0)return keys.at(-1).slice(1)
   const p=keys[j-1],q=keys[j],dt=q[0]-p[0],t=(x-p[0])/dt
   return derivatives[j].map((m,i)=>lerp(p[i+1],q[i+1],t*t*(3-2*t))+dt*t*(1-t)*(derivatives[j-1][i]*(1-t)-t*m))
 }
}
// Body keys: lean from hips, compression, ribcage counter-rotation,
// nod relative to trunk, shoulder reach and shrug. One unit is a design pixel.
const body=[null,curve([
 [-.66,0,0,0, 1,0,0],[-.20,1,4,2,-6,1,4],
 [.34,4,15,3,-12,7,6],[.65,5,21,1,-13,3,8],
 [.91,1,10,-3,-5,10,-2],[1.25,-6,-11,-1,7,18,-8],
 [1.60,-4,-6,1,4,13,-3],[2.12,-2,9,2,-3,3,5],[2.7,0,14,1,-7,1,5]
]),curve([
 [-.67,-2,6,1,0,6,4],[-.18,-4,8,1,-5,7,4],
 [.22,-1,20,2,-11,3,7],[.58,3,34,5,-14,0,13],
 [.8,-1,25,2,-10,11,6],[1.01,-9,3,-2,3,19,-7],
 [1.28,-13,-11,-1,12,24,-14],[1.56,-12,-9,1,11,22,-11],
 [2.04,-9,1,2,7,17,0],[2.46,-5,8,3,1,8,1]
])]
// x/y at wrist, palm angle, finger closure. Front / supporting arms.
const tracks=[null,[
 curve([[-.65,-204,128,-125,.5],[-.2,-225,108,-132,.53],[.28,-260,60,-143,.38],
 [.52,-256,77,-139,.69],[.70,-234,111,-135,.85],[.85,-246,109,-125,.71],
 [1.05,-302,79,-128,.22],[1.26,-333,53,-150,.03],[1.54,-314,61,-165,.09],
 [1.92,-284,105,-142,.26],[2.39,-241,167,-120,.58],[2.95,-225,187,-126,.6]]),
 curve([[-.66,-222,247,-156,.33],[-.13,-244,218,-147,.49],[.44,-276,177,-135,.51],
 [.77,-283,170,-123,.57],[1.18,-296,191,-144,.22],[1.61,-307,216,-170,.12],[2.55,-286,260,-177,.24]])
],[
 curve([[-.62,-243,164,-120,.52],[-.23,-237,174,-133,.48],[.21,-256,193,-151,.28],
 [.49,-279,210,-159,.45],[.7,-293,224,-154,.55],[.87,-322,188,-166,.46],
 [1.02,-352,137,-178,.2],[1.28,-371,88,-164,.04],[1.53,-363,80,-150,.015],
 [1.87,-346,99,-153,.16],[2.21,-329,132,-153,.21],[2.54,-258,174,-117,.37]]),
 curve([[-.56,-281,259,-161,.26],[-.07,-298,278,-166,.26],[.44,-281,307,-176,.37],
 [.72,-259,318,-186,.43],[.97,-238,324,-195,.28],[1.32,-240,336,-200,.16],
 [1.67,-217,335,-205,.21],[2.15,-254,321,-186,.35],[2.56,-287,237,-148,.42]])
]]
function gain(i,t){
 if(!i)return 0
 if(i===1)return 1-S(2.83,4.45,t)
 // The world clock slows sharply after impact. Spread the recovery
 // across that real hold, not only across the flight of the light.
 const p=clamp((t-1.49)/.94)
 return 1-Math.pow(p,2.65)*(3-2*Math.pow(p,1.325))
}
function root(i,t){
 if(!i)return [0,0,0]
 const [lean,dy,spine]=body[i](t),angle=rad(lean)
 const a=gain(i,t)
 // Pivot below the sternum instead of rotating around the ear.
 return [(303*sin(angle)+109*sin(rad(spine)))*a,(dy+303*(1-cos(angle)))*a,angle*a]
}
function pose(h){
 const {attempt:i,phase:t}=h
 const w=h.returning?0:gain(i,t)
 if(!w)return
 const [lean,dy,spine,nod,reach,raise]=body[i](t)
 h.torso=lerp(h.torso,rad(spine),w)
 h.tilt=lerp(h.tilt,rad(nod),w)
 h.a=lerp(h.a,rad(body[i](t-.14)[3]*.6),w)
 h.pin=[86.24*sin(h.a)+24.08*sin(h.tilt),-86.24*cos(h.a)-24.08*cos(h.tilt),h.pin[2]]
 h.mark={w,reach,raise}
}
function solve(h,far,base,digits){
 if(!h.mark)return base
 const {phase:t,attempt:i}=h,{w,reach,raise}=h.mark
 const at=tracks[i][far?1:0]
 const [x,y,angle]=at(t)
 const sx=(far?-95:-45)-reach*(far?-.16:1)-57*sin(h.torso)
 const sy=(far?121:118)+raise*(far?.45:1)+(far?-42:10)*sin(h.torso)
 const A=far?176:162,B=far?136:161
 const dist=hypot(x-sx,y-sy),a=atan2(y-sy,x-sx)
 // Ease the last 18 pixels of extension, never reach a straight-arm singularity.
 const soft=A+B-19,d=dist<=soft?dist:soft+17*(1-Math.exp(-(dist-soft)/17))
 const upper=a-acos(Math.max(-1,Math.min(1,(A*A+d*d-B*B)/(2*A*d))))
 // Blend back to the exact V10 joint lengths and wrist just before the cut.
 const blendXY=(p,q)=>p.map((v,j)=>lerp(v,q[j],w))
 const shoulder=blendXY(base.shoulder,[sx,sy])
 const elbow=blendXY(base.elbow,[sx+A*cos(upper),sy+A*sin(upper)])
 const wrist=blendXY(base.wrist,[sx+d*cos(a),sy+d*sin(a)])
 const ang=lerp(base.ang,rad(angle),w)
 const curl=[0,1,2,3].map(j=>clamp(at(t-(3-j)*.055)[3]+(3-j)*.054))
 const handShape=digits(curl,far).map((row,j)=>row.map((p,k)=>blendXY(base.handShape[j][k],p)))
 const tip=handShape[3][3]
 const hand=[wrist[0]+cos(ang)*tip[0]-sin(ang)*tip[1],wrist[1]+sin(ang)*tip[0]+cos(ang)*tip[1]]
 return {elbow,wrist,hand,shoulder,ang,handShape,tip,settle:0,curl:lerp(base.curl,curl[3],w)}
}
// The head turns about the nape. The earring keeps hanging under gravity,
// then swings past its rest angle a fraction after the chin starts rising.
const neck=curve([[-1.14,0,0],[-.51,-2,1],[.09,-10,4],[.43,-11,-3],
 [.83,-5,-7],[1.35,6,-3],[1.72,8,4],[2.26,3,1],[2.83,0,-2],[3.31,0,0]])
function head(beat){
 const [pitch,lag]=neck(beat/.69-3.05)
 return {pitch:rad(pitch),trail:rad(lag)}
}
function jewel(beat,pivot){
 const {pitch,trail}=head(beat)
 const t=pivot-pitch+trail
 const x=920+cos(t)-154*sin(t)-831,y=398+sin(t)+154*cos(t)-563
 return [831+x*cos(pitch)-y*sin(pitch)-921,563+x*sin(pitch)+y*cos(pitch)-552]
}
module.exports={root,pose,solve,head,jewel}
