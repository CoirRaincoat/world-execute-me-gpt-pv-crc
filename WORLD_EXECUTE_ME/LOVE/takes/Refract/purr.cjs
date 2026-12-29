'use strict'

// A resting parenthesis becomes a back. A single breath reaches the water
// through one whisker and travels to the low bit. The earring stays put.
const { Path2D } = require('@napi-rs/canvas')
const { sin, cos, PI, exp } = Math
const tau = 2 * PI
const mix = (a, b, t) => a + (b - a) * t
const clamp = t => Math.max(0, Math.min(1, t))
function ease(a, b, f) {
  const t = clamp((f - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const bell = x => exp(-x * x)
const ink = '#130e2a'
const ivory = '#fff4dc'
const red = '#ff6745'
const iris = '#b7a2f5'
const touch = [318, 590]
const charm = [1000, 421]

function pose(f) {
  const arrive = 1 - ease(429, 482, f)
  const dolly = ease(499, 579, f)
  const zoom = .551 + .449 * dolly - .023 * arrive
  const inhale = bell((f - 501) / 26) + .4 * bell((f - 547) / 13) + .54 * bell((f - 630) / 28)
  const pulse = ease(501, 537, f) * (1 - ease(582, 607, f))
  const vibration = pulse * cos((f - 582) * tau / 13.85)
  const x = mix(757, charm[0], dolly) + 47 * arrive - 34 * sin(PI * dolly)
  const water = mix(572, 590, dolly)
  const y = water - zoom * (touch[1] - charm[1])
  return {
    f, x, y, zoom, water, dolly, pulse, vibration, inhale,
    // Rock about the chin. The ear flick and tip of the tail follow later.
    nod: .078 * inhale - .088 * (1 - ease(443, 486, f)) + .005 * vibration,
    lift: 18 * inhale + 2.2 * vibration,
    ear: -.195 * bell((f - 478) / 6) + .074 * bell((f - 489) / 8) + .07 * sin((f - 494) / 25),
    curl: ease(451, 504, f) - .16 * bell((f - 513) / 18),
    // Two light taps before the last downward sweep. The end is clamped to
    // the surface on contact, while the rest of the whisker can still flex.
    gap: Math.max(0, 65 * (1 - ease(513, 552, f))
      + 18 * (1 - cos((f - 582) * tau / 13.85)) * (1 - ease(582, 592, f))
      - 2 + 39 * ease(590, 621, f))
  }
}

// All brush operations inherit the opacity of the shot's transition matte.
function brushes(g) {
  function path(d, fill, width = 0) {
    const q = typeof d === 'string' ? new Path2D(d) : d
    if (width) {
      g.strokeStyle = fill
      g.lineWidth = width
      g.stroke(q)
    } else {
      g.fillStyle = fill
      g.fill(q)
    }
    return q
  }
  function grad(x0, y0, x1, y1, ...colors) {
    const gr = g.createLinearGradient(x0, y0, x1, y1)
    colors.forEach((c, i) => gr.addColorStop(i / (colors.length - 1), c))
    return gr
  }
  function oval(x, y, rx, ry, color, w = 0, rot = 0, a = 0, b = tau) {
    const q = new Path2D()
    q.ellipse(x, y, rx, ry, rot, a, b)
    path(q, color, w)
  }
  function haze(x, y, rx, ry, color, amount) {
    if (amount < .003) return
    g.save()
    g.translate(x, y)
    g.scale(rx, ry)
    g.globalAlpha *= amount
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    gr.addColorStop(0, color)
    gr.addColorStop(.39, color + '76')
    gr.addColorStop(1, color + '00')
    g.fillStyle = gr
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  function glyph(c, x, y, size, angle, color, alpha) {
    if (alpha < .015) return
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale(size / 32, size / 32)
    g.fillStyle = color
    g.globalAlpha *= Math.min(1, alpha)
    g.fillText(c, 0, 0)
    g.restore()
  }
  return { g, path, grad, oval, haze, glyph }
}

function flank(b, s) {
  const { g, path, grad, glyph } = b
  g.save()
  g.translate(0, 554)
  g.scale(1, 1 + s.inhale * .06)
  g.translate(0, -554)
  const body = path('M819 230 C1085 -106 1421 -249 1802 -175 C2098 -117 2258 88 2241 297 Q2230 473 1992 536 C1743 589 1102 561 842 512 Z',
    grad(1470, -218, 1589, 481, '#534085', '#302255', '#1d153b', ink))
  path(body, grad(1731, -238, 2049, 515, '#f6e4ff', '#9683e3', '#675297'), 5)
  path('M956 78 C1175 -111 1421 -210 1674 -191 C1360 -177 1209 -70 1077 82 L1131 9 L1019 153 Z',
    grad(1166, -134, 1228, 104, '#c2a2ff', '#6d55b6', '#5c3d8b00'))
  path('M1734 302 Q1783 85 1990 76 C1860 62 1728 139 1699 264 L1703 196 Q1633 295 1641 424 Z',
    grad(1685, 86, 1838, 313, '#67539e', '#32215800'))
  path('M1368 206 C1490 133 1525 -86 1689 -131 C1510 -92 1474 39 1368 206',
    '#190f31ab')
  // The rows bend around a common rib cage. The same close brackets migrate
  // toward the larynx as the flank settles.
  g.save()
  g.clip(body)
  const flow = (s.f - 447) / 126
  const strength = 1 - ease(492, 554, s.f)
  for (let j = 0; j < 8; j++) {
    for (let k = 0; k < 29; k++) {
      const t = (k + 1.4 - flow * 2 + j * .16) / 29
      const x = 1210 + 970 * t
      const y = 31 + 42 * j - 159 * sin(PI * t) + 90 * t + 39 * t * t + 14 * s.inhale * sin(PI * t)
      const lit = bell((t - .58 + flow) * 3.2)
      const alpha = (.085 + .52 * strength + .49 * lit) * (.82 + .18 * cos(k * .86 - j)) * sin((j + 1) * PI / 9)
      glyph('))  ).:)  )) ·'.charAt((k + j * 2) % 14), x, y, 34 + lit * 6,
        -.53 * cos(PI * t) + .12, lit > .55 ? '#e8d6ff' : '#c8afff', alpha)
    }
  }
  g.restore()
  g.restore()
}

function tail(b, s) {
  const { path, grad, glyph, g } = b
  // The tail wraps over the folded hind leg, with its tip curling up last.
  const x = 1354 - 131 * s.curl
  const y = 276 + 49 * s.curl + 13 * sin((s.f - 454) / 14)
  const d = `M2187 121 C2333 227 2332 404 2189 485 C2060 561 1820 574 1569 578
    C1358 581 ${x + 13} 551 ${x + 8} ${y + 73}
    L${x + 24} ${y + 92} Q${x + 10} ${y + 38} ${x - 62} ${y + 33}
    Q${x - 23} ${y - 10} ${x + 40} ${y + 10} L${x + 8} ${y - 5}
    Q${x + 65} ${y - 16} ${x + 119} ${y + 35}
    C${x + 214} 464 1603 415 1753 397 Q2001 375 2076 297`
  const q = path(d, grad(1800, 148, 1821, 576, '#221942', '#291d44', '#17112f', '#2c224a'))
  path(q, grad(2211, 136, 2105, 554, '#60458600', '#8068be', '#b3a3eb'), 4.5)
  path(`M${x - 56} ${y + 32} Q${x - 19} ${y - 8} ${x + 55} ${y + 19}
    L${x + 24} ${y + 17} Q${x + 48} ${y + 25} ${x + 69} ${y + 57}
    Q${x + 10} ${y + 16} ${x - 56} ${y + 32}Z`, '#aa99de')
  path('M1633 563 Q1888 570 2064 526 Q1904 581 1633 563Z', '#aa91e4')
  g.save()
  g.clip(q)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 20; k++) {
      const u = (k + (s.f - 470) / 64) / 20
      const tx = 1395 + 857 * u
      const ty = 472 + 31 * j - 174 * u ** 4
      glyph(k % 4 === 0 ? ':' : '(', tx, ty, 31, -.84 * u ** 3,
        iris, (.23 + .16 * cos(k + .4 * j)) * (1 - s.dolly))
    }
  }
  g.restore()
}

function paws(b, s) {
  const { path, grad } = b
  const fold = 12 * s.inhale
  path('M886 503 C853 423 741 404 570 480 C501 495 480 551 526 558 Q606 570 812 551 Z',
    grad(527, 498, 609, 552, '#47316b', '#1c143a', '#100e21'))
  path('M570 480 C501 495 480 551 526 558 Q606 570 812 551 M572 559 Q556 541 569 526 M536 557 Q522 541 550 521', '#a892db', 4)
  const front = path(`M1199 555 Q1030 587 691 579
    C627 576 638 518 703 501 C807 468 866 ${480 - fold} 967 ${425 - fold}
    Q1151 336 1230 473 Q1264 525 1199 555Z`,
    grad(920, 437, 936, 582, ink, '#1f1635', '#31214e'))
  path(front, grad(746, 528, 1094, 489, '#beaae3', '#8168b5', '#6b5198'), 4)
  path('M695 578 Q674 541 714 521 Q685 543 704 578 M740 580 Q721 538 767 520 Q732 547 750 580', '#967abf')
  path('M825 513 Q984 467 1109 451 Q1072 458 998 497 L1037 470 Q923 506 825 513Z', '#74558d6a')
}

// The nose and the two ears have different depths. The jaw stays supported
// by the front paw as the upper half rises and rolls with the shoulders.
function face(b, s) {
  const { g, path, grad, oval, haze, glyph } = b
  g.save()
  g.translate(916, 433 - s.lift)
  g.rotate(s.nod)
  g.translate(-916, -433)
  g.save()
  g.translate(661, 68)
  g.rotate(-.6 * s.ear)
  g.translate(-661, -68)
  const far = path('M539 142 Q476 -29 469 -163 Q467 -186 493 -174 Q606 -137 752 -10 Z',
    grad(516, -151, 714, 136, '#54406e', '#2a1e4d', '#160e29'))
  path(far, '#dbbff7', 4)
  path('M548 94 Q501 -35 490 -150 Q609 -60 682 4 Q602 -20 548 94Z',
    grad(499, -145, 584, 66, '#efd5d3', '#ac81bc', '#4e3067'))
  path('M558 75 L525 -62 Q556 15 577 15 L555 -36 L624 29Z', '#34214d')
  g.restore()
  const face = path(`M431 336 Q457 318 489 266 C514 213 522 145 569 82
    C671 -60 806 -62 947 -23 Q1091 1 1141 148
    C1194 284 1118 415 992 453 L1025 451
    Q957 487 832 487 C699 499 527 507 485 420
    Q478 406 480 389 L473 366 Q438 364 431 336Z`,
    grad(619, 11, 849, 482, '#423164', '#251b43', '#19132f', '#17112b', '#281938'))
  path(face, grad(449, 157, 1098, 283, '#ffe7d4', '#ba9de0', '#614798', '#68417d'), 5)
  path('M432 336 Q469 302 489 266 C514 213 522 145 569 82 Q648 -22 759 -32 Q604 11 564 141 L592 101 Q554 161 543 205 L539 173 Q519 272 475 315 Z',
    grad(463, 317, 641, -16, '#fff0cb', '#e0c4ff', '#aa93ed'))
  path('M607 79 Q706 -16 856 5 L775 88 L794 48 Q758 94 693 121 L746 49 Q677 103 617 135 L670 67 Z',
    grad(638, 9, 695, 143, '#3a2b61', '#22163b00'))
  path('M1093 56 Q1156 122 1141 231 Q1131 146 1059 121 Q1106 157 1120 216 Q1049 138 967 147Z', '#180f2b')
  path('M928 174 Q1012 177 1068 257 L1024 227 Q1078 272 1091 317 Q1026 259 962 253 L994 248 Q882 209 815 248Z',
    grad(1050, 238, 826, 248, '#5034739e', '#2e205200'))
  // Tapered eyelid and the little soft fold at the outside corner.
  const close = ease(457, 496, s.f)
  const lid = 267 + 15 * close
  path(`M529 243 C565 ${lid + 9} 619 ${lid + 15} 706 204
      Q698 219 681 235 L705 224 Q601 ${lid + 60} 529 243Z`,
    grad(526, 244, 697, 206, '#ffedd3', '#f1deff', '#b3a1ef'))
  path('M579 189 Q622 161 661 166 Q630 157 607 167 Z', '#bda9e06a')
  path('M432 336 Q455 324 486 327 L476 356 L470 366 Q443 359 432 336Z', '#b76885')
  path('M432 335 Q455 324 486 327 Q458 332 447 347 Z', '#ffd1b1')
  path('M477 363 Q484 401 536 381 Q513 407 484 394Z', '#bc85a6')
  path('M486 419 C527 501 675 493 765 488 Q592 478 535 432 L556 459 Q512 450 486 419 Z',
    grad(477, 419, 727, 493, '#f9c8b8', '#9a668c', '#6a5380'))
  // The cheek carries only a few fine glyphs. The much denser oscillation
  // runs along the throat, on the far side of the silver collar.
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 11; k++) {
      const u = k / 10
      const crest = bell((s.f - 555 - (1 - u) * 14) / 7)
      glyph(k % 3 ? ')' : ':', 670 + u * 288, 311 + j * 32 - 24 * sin(PI * u) + 55 * u,
        25, u * .32 - .14, crest > .15 ? '#ffae8f' : '#aa87d6',
        sin(PI * u) * (.19 + .52 * crest))
    }
  }
  g.save()
  g.translate(933, 66)
  g.rotate(s.ear)
  g.translate(-933, -66)
  path('M766 61 C793 0 833 -61 874 -107 Q950 -185 1039 -238 Q1057 -246 1058 -224 Q1067 -67 1007 115 Q985 143 959 156 Z',
    grad(833, -97, 961, 139, '#493264', '#31204c', '#241738', '#23193c'))
  path('M766 61 C793 0 833 -61 874 -107 Q950 -185 1039 -238 Q1057 -246 1058 -224 Q1067 -67 1007 115',
    grad(922, -233, 988, 134, '#ffe5d8', '#c6a3f2', '#9471c4', '#664d9900'), 5)
  path('M780 40 Q828 -101 1044 -231 Q882 -99 840 13 L840 -19 Q815 12 780 40Z', '#cfadf0')
  path('M849 27 Q921 -118 1037 -204 Q1037 -53 990 78 Q964 14 849 27Z',
    grad(1036, -190, 938, 72, '#ffdbc3', '#d39fc6', '#a376bd', '#472862'))
  path('M904 24 L956 -73 L951 -24 Q990 -91 1019 -153 Q990 -59 976 -7 L1013 -50 L979 74 Z',
    grad(1002, -140, 979, 54, '#76467e', '#321e47'))
  path('M846 90 L879 28 L872 56 L929 -15 L907 39 L968 3 L942 52 L999 39 L969 91 L1011 72 L981 121Z',
    grad(909, 14, 908, 133, '#945d9b', '#2b1b43', '#23193d00'))
  g.restore()
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 3; i++) {
      oval(603 + i * 29 + j * 11, 328 + 22 * j - i * 3, 3.3, 2.4, '#c69cb0aa')
    }
  }
  haze(657, 458, 243, 46, '#ee624b', .072 * s.pulse)
  g.restore()
}

function throat(b, s) {
  const { g, path, grad, glyph, haze, oval } = b
  const y = 46 - s.lift
  const amp = s.vibration
  path(`M1042 ${y} Q1189 211 1002 397`, '#241636', 35)
  path(`M1042 ${y} Q1189 211 1002 397`, grad(1066, y, 1044, 403, '#8e72ca', '#e8d5fe', '#aa8fdf', '#ffb9ab'), 14)
  path(`M1051 ${y + 11} Q1193 211 1012 394`, '#e8daff', 2.8)
  const build = ease(487, 527, s.f)
  const release = 1 - ease(578, 624, s.f)
  haze(1176, 239, 177, 208, '#fc6041', (.14 + .11 * amp) * build * release)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 10; i++) {
      const a = (i + .2 * j) / 9.7
      const phase = (s.f - 553) * tau / 13.85 - 1.21 * j
      const t = a + .067 * s.pulse * sin(phase + tau * a) * sin(PI * a)
      const x = 1080 + (21 + 32 * j) * (.42 + .58 * sin(PI * t)) + (75 + 9 * amp) * sin(PI * t) - t * 34
      const h = mix(y - 18 * j, 386 - 11 * j, t)
      const density = .5 - .5 * cos(phase + tau * a)
      const bright = density * s.pulse + bell((s.f - 559 - t * 11) / 8)
      const alpha = (.4 + .41 * build * release + .3 * bright - j * .09) * sin(PI * a)
      glyph(i % 4 === 0 ? ':' : ')', x, h, 29 + 3.4 * bright, .15 + (t - .45) * .63, bright > .73 ? '#ffe2b0' : bright > .27 ? '#f99675' : '#b7a0ff', alpha)
    }
  }
  const dx = (1 - ease(578, 639, s.f)) * (12 * s.inhale + 4 * amp)
  const dy = (1 - ease(578, 639, s.f)) * (-.54 * s.lift + 3 * amp)
  g.save()
  g.translate(1000 + dx, 421 + dy)
  g.rotate(.009 * dx)
  g.scale(1.1, 1.08)
  g.translate(0, -4)
  path('M0 -34 L0 -12', '#f9d7ba', 4)
  oval(0, -32, 6, 8, '#fff0d8', 3)
  haze(1, 1, 89, 81, '#ff4722', .43 + .18 * amp)
  const d = 'M0 -12 C-28 -48 -56 -4 0 30 C56 -4 28 -48 0 -12Z'
  path(d, grad(1, -24, 4, 30, '#ff895e', red, '#e8413a'))
  path('M-29 -5 C-30 -20 -16 -30 0 -12 C14 -31 31 -19 29 -5', '#ffcd9d', 2)
  path('M-21 -4 Q-22 -16 -11 -14 Q-17 -12 -21 -4', '#fffbd3')
  g.restore()
}

function whiskers(b, s) {
  const { path, grad, haze, oval } = b
  const u = 336 - s.lift - 306 * s.nod
  const y = touch[1] - s.gap
  const x = touch[0] + 13 * s.gap / 48
  const bend = 7 * s.vibration
  const d = `M657 ${u + 29} C537 ${u + 31} 385 ${398 + bend - s.lift} ${x} ${y}`
  path(`M619 ${u - 12} Q417 ${u - 75} 182 ${u - 36 + bend} Q413 ${u - 68} 619 ${u - 12}`, '#fff6e7')
  path(`M621 ${u + 4} Q350 ${u - 33} 181 ${u + 59 - bend} Q352 ${u - 26} 621 ${u + 4}`, '#fff3ec')
  path(`M652 ${u + 13} Q393 ${u + 12} 226 ${u + 155 + bend} Q389 ${u + 3} 652 ${u + 13}`, '#ffecd7')
  path(d, '#523454a0', 5.6)
  path(d, grad(x, y, 643, u + 29, '#ffbb79', '#ffecbb', '#fff9e4'), 3.4)
  const pass = (s.f - 562) / 20
  if (pass > 0 && pass < 1) {
    const a = 1 - pass
    const px = a ** 3 * 657 + 3 * a * a * pass * 537 + 3 * pass ** 2 * a * 385 + pass ** 3 * x
    const py = a ** 3 * (u + 29) + 3 * a * a * pass * (u + 31) + 3 * pass ** 2 * a * (398 + bend - s.lift) + pass ** 3 * y
    haze(px, py, 54, 46, red, .85)
    haze(px, py, 19, 17, '#ffbd68', .89)
    oval(px, py, 4.6, 4.6, ivory)
  }
}

function water(b, s) {
  const { g, path, grad, haze } = b
  const { f } = s
  // Rippling mirror broken at the toe line and along the pendant's reflection.
  haze(1350, 578, 1077, 62, '#0b0720', .84)
  g.save()
  g.beginPath()
  g.rect(0, 576, 2540, 109)
  g.clip()
  path('M728 578 Q519 596 510 633 L619 636 L502 644 Q426 685 513 694 H2212 Q2284 662 2213 629 L2153 626 L2202 621 Q2172 593 1973 575Z',
    grad(837, 570, 837, 681, '#0e0822ae', '#190f3281', '#1a123400'))
  path('M504 558 Q933 609 1702 561 M551 584 Q752 600 958 591 M1236 583 Q1815 611 2098 563', '#cbade163', 2)
  for (let i = 0; i < 12; i++) {
    const x = 572 + i * 142 + 31 * sin(i * 2.11 + f * .034)
    const y = 588 + (i % 4) * 7.8
    path(`M${x} ${y} l${75 + 47 * sin(i * 7)} 0`, '#aa9cd663', 1.7)
  }
  g.globalAlpha *= 1 - .78 * bell((s.f - 626) / 9)
  const x = 1000 + 7 * s.inhale
  haze(x, 622, 133, 49, '#fc4f35', .36 + .08 * s.vibration)
  for (let i = 0; i < 11; i++) {
    const dx = sin(.139 * f + 2.71 * i) * (16 + i * 2.2)
    const w = (1 + sin(.13 * f + i)) * 9 + 4
    const y = 590 + 6 * i + 1.8 * sin(.131 * f - i)
    path(`M${x + dx - w} ${y} h${2 * w}`, i % 3 ? '#ff8860c7' : '#ffd093cf', 1.8 + .7 * sin(i))
  }
  g.restore()
}

function rings(b, s, h) {
  const { g, oval, grad, haze } = b
  const { f } = s
  g.save()
  g.beginPath()
  g.rect(-120, h + 1, 1900, 679 - h)
  g.clip()
  for (const start of [554, 568, 582]) {
    const age = f - start
    if (age < 0 || age > 108) continue
    const last = start === 582
    const t = ease(0, 5, age) * (1 - ease(36, 105, age)) * (last ? 1 : .61)
    const speed = last ? 9.75 : 6.1
    const r = 9 + speed * age
    const thickness = (last ? 3.1 : 2.3) * (1 - .46 * age / 108)
    const ry = .176 * r
    const entry = pose(start)
    const cx = entry.x + entry.zoom * (touch[0] - charm[0])
    const cy = entry.water
    g.save()
    g.translate(cx, cy)
    g.globalAlpha *= t
    const color = grad(0, -94, 0, 90, '#d8bdfe00', '#e8d3fd6d', '#ffcdab', '#fff1d7', '#d3baff00')
    oval(0, 0, r, ry, color, thickness)
    oval(0, 0, r * .95, ry * .96, color, .94, 0, .2, 2.7)
    oval(0, 0, r * .74, ry * .73, '#ffc0907b', 1.4, 0, .43, 3.81)
    if (age < 24) {
      haze(0, 0, 95, 23, '#ff7834', .9 * (1 - age / 24))
      haze(0, 0, 33, 7, '#ffe3ac', 1 - age / 24)
    }
    g.restore()
  }
  g.restore()
}

function transmit(b, s, port) {
  const { g, path, haze, oval, glyph } = b
  const age = s.f - 582
  if (age < 0 || age > 80) return
  const t = age / 55
  const [dx, dy] = [port[0] - touch[0], port[1] - touch[1]]
  // The wave rides the foreground edge of the reflected paws. It bends
  // down into the register only inside the receiving lane.
  const point = u => [
    touch[0] + dx * u,
    touch[1] + 34 * (1 - (1 - u) ** 4) + (dy - 34) * u ** 6
      - 18 * sin((t - u) * 37) * sin(PI * u) * bell((t - u - .17) / .14)
  ]
  const q = new Path2D()
  q.moveTo(...point(Math.max(0, t - .48)))
  for (let i = 1; i <= 85; i++) {
    q.lineTo(...point(mix(Math.max(0, t - .48), Math.min(1, t), i / 85)))
  }
  const [x, y] = point(Math.min(1, t))
  g.save()
  g.globalAlpha *= 1 - ease(55, 74, age)
  path(q, '#ff643d2d', 11)
  path(q, '#ffbd8d88', 2)
  for (let k = 1; k <= 16; k++) {
    const u = t - k * .029
    if (u < 0 || u > 1) continue
    const [a, c] = point(u)
    const alpha = 1 - ease(.08, .49, t - u)
    glyph(k % 3 ? ')' : '1', a, c, 30 - .53 * k, .02, k % 3 ? '#ffd195' : ivory, alpha)
  }
  g.globalAlpha *= 1 - ease(54, 62, age)
  haze(x, y, 127, 68, '#ff3b20', .71)
  haze(x, y, 126, 4, '#ffb588', .91)
  haze(x, y, 45, 45, '#ff5928', .99)
  haze(x, y, 20, 20, '#ffbd68', 1)
  haze(x - 9 * cos(age / 14), y + 5 * sin(age / 11), 31, 17, '#ff8f4a', .8)
  haze(x, y, 11, 11, '#fff4ce', 1)
  oval(x, y, 4.6, 4.6, ivory)
  g.restore()
}

module.exports = function (g, f, env) {
  if (f < 430 || f > 690) return
  const s = pose(f)
  const b = brushes(g)
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold 32px Consolas'
  rings(b, s, env.h)
  g.save()
  g.translate(s.x, s.y)
  g.scale(s.zoom, s.zoom)
  g.translate(-charm[0], -charm[1])
  water(b, s)
  flank(b, s)
  tail(b, s)
  paws(b, s)
  face(b, s)
  throat(b, s)
  whiskers(b, s)
  g.restore()
  transmit(b, s, env.port)
  g.restore()
}
