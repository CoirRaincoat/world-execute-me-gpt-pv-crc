'use strict'
// The suspended indices initially read different elevations. The fingertip
// sets one latitude for the whole vault, from its recess to its outer piers.
const {E, S, fade, grad, line, path, dot, glow, seq} = require('../Refract/paint.cjs')

module.exports = function (g, f, P) {
  const yaw = P.arc ?? 0
  const pull = E(495, 608, f) - .62 * E(709, 812, f)
  const cx = 686 + 52 * yaw + 29 * pull
  const cy = 481 - 32 * pull + 10 * yaw
  const dawn = E(658, 701, f)
  const flare = S(658, 675, f) * (1 - S(682, 735, f))
  g.save()
  // A higher key in the distance allows the geometric lines in paper to
  // show only faintly through the lightwell.
  g.fillStyle = grad(g,0,0,1600,0,'#6a508d51','#fff7e6a8','#fff9eadb','#fff1cc87','#71488459')
  g.fillRect(-2,-2,1604,904)
  g.translate(cx, cy)
  glow(g,0,-110,520,870,'#fffef7',.86)
  glow(g,0,0,870,545,'#ffd47d',.39*flare)
  for (const side of [-1,1]) {
    g.save()
    g.scale(side,1)
    for (let i=0; i<9; i++) {
      const depth = 1 / (1 + .378*(8-i))
      const t = f-658-2.65*i
      const set = E(0,28,t)
      const flux = S(0,12,t)*(1-S(18,46,t))
      const x = depth * (785 + 86*pull + 45*set + side*yaw*58)
      // Perspective in elevation, with common zenith well above frame.
      const tilt = x/3190
      g.save()
      g.transform(1,0,tilt,1,x,0)
      const w = depth*143
      const foot = 224+depth*403
      const top = -720
      const weight = .14+.78*depth
      g.globalAlpha *= weight
      // One bevel reflects the sky and the other catches the fingertip.
      const wash = grad(g,-w*.6,0,w,0,'#fffade00','#fffaf2ed','#fff3caac','#ba8d9959','#6e508a50','#70559900')
      path(g,[[-w*.6,top],[w,top],[w,foot-w], [0,foot],[-w*.6,foot-.42*w]],wash)
      path(g,[[0,top],[w*.24,top],[w*.24,foot-.25*w],[0,foot]],
        grad(g,0,top,0,foot,'#47356d87','#a7697f40','#ad715713'))
      const ink = grad(g,0,-510,0,foot,'#633d80b2','#b36b45ae','#6b427671')
      line(g,[0,top],[0,foot],ink,1.6)
      line(g,[-w*.035,top],[-w*.035,foot-w*.04],'#fffef2',3)
      line(g,[w*.24,top],[w*.24,foot-.25*w],ink,.9)
      line(g,[-w*.25,top],[-w*.25,foot-w*.18],'#ad6a55ae',1)
      const offset = (i%2 ? -116 : 79)*depth
      const mark = 205 + x*x*.000355 + offset*(1-set)
      const r = depth*11+1
      for(let k=-12;k<=12;k++) {
        const y = mark + k*r*.91
        if (y>foot-r || !k) continue
        line(g,[0,y],[(k%6 ? .56 : 1.55)*r,y],ink,1.12)
      }
      const index = [[0,mark-3*r],[r,mark],[0,mark+3*r],[-r,mark]]
      path(g,index,'#9a5d70')
      fade(g,set,()=>path(g,index,'#c07c32'))
      path(g,[[0,mark-2.4*r],[r*.67,mark],[0,mark+2.4*r]],'#fff7c6')
      dot(g,0,mark,r*.34,r*.34,'#fffcea')
      fade(g,flux,()=>{
        const y = mark-(mark+690)*E(3,49,t)
        glow(g,0,y,w*1.3,352,'#fca849',.91)
        glow(g,0,y,w*.46,423,'#fffed4',1)
        line(g,[0,y-320],[0,y+320],grad(g,0,y-320,0,y+320,'#fff3cf00','#fffef2','#fff3cf00'),5)
      })
      g.restore()
    }
    g.restore()
  }
  // Broad, shallow fragments of two latitudes. The lower one meets every
  // plumb after contact, including the inclination of the meridians.
  for (const upper of [false,true]) {
    const point = (u,d=0)=>{
      const y = upper ? -348 - .00031*u*u + d : 205+.000355*u*u+d
      return [u*(1+y/3190),y]
    }
    const ink = grad(g,-880,0,880,0,'#62376eaf','#a7584e73','#b2814225','#a7584e73','#62376eaf')
    fade(g,upper ? .55 : .55+.4*dawn,()=>{
      for (const d of [0,6,27]) path(g,seq(145,j=>point((j-72)*16,d)),ink,d===0?1.9:1)
      for (let j=-68;j<=68;j++) {
        const u = j*8.5/(1-Math.abs(j)*.0065)
        line(g,point(u,6),point(u,j%8===0?27:j%4===0?20:12),ink,j%4===0?1.55:.88)
      }
      if (!upper) fade(g,dawn,()=>{
        path(g,seq(145,j=>point((j-72)*16,2.6)),'#fffced',3.4)
      })
    })
  }
  glow(g,0,-48,487,575,'#fffcef',.68)
  g.restore()
}
