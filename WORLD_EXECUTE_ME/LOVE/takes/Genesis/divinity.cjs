'use strict'

// The cat’s pendant is fixed while the portrait is exposed. A lift of the
// palm unwinds the three measured arcs, then the lit world is carried aside.
const { Path2D, createCanvas } = require('@napi-rs/canvas')
const { sin, cos, min, max, PI, hypot } = Math
const { T, mix, S, E, gate, fade, grad, dot, line, path, star, glow } = require('../Refract/paint.cjs')
const dragon = require('../../src/dragon.cjs')
const emblem = require('../../src/blossom7.cjs')
const ivory = '#fff9e9'
const rad = PI / 180
const carry = f => E(775, 817, f)
const birth = f => E(692, 720, f)

function orb(f) {
  const b = birth(f), u = carry(f)
  const drift = sin(PI * S(729, 781, f))
  return [
    mix(421, 462, b) + 165 * u,
    mix(573, 339, b) - drift * 7 + 17 * u - 21 * sin(PI * u),
    204 * b - 79 * u
  ]
}

function you(f, e) {
  const [sx, sy] = e?.star || [173, 466]
  const [x, y, r] = orb(f)
  const u = E(674, 746, f)
  const a = .87 * (1 - E(712, 776, f))
  return [
    mix(sx, x - (r + 24) * cos(a), u) - 85 * sin(PI * u),
    mix(sy, y + (r + 24) * sin(a), u) - 42 * sin(PI * u)
  ]
}

function shape(g, d, color, width = 0) {
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (width) {
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke(p)
  } else {
    g.fillStyle = color
    g.fill(p)
  }
  return p
}

function polar(x, y, r, a) {
  return [x + r * cos(a), y + r * sin(a)]
}

// The graduated nimbus shares its moving axis with the creature's head.
// Its long gilded vanes open with her hand. The paper remains visible.
function firmament(g, f, p) {
  const bloom = E(673, 733, f)
  const lit = E(696, 742, f)
  const [x, y] = [p.ax - 95 * p.s, p.ay - 190 * p.s]
  const R = 220 + 122 * bloom
  const turn = -.83 + .34 * bloom + .062 * sin(.019 * (f - 721))
  fade(g, S(653, 678, f), () => {
    glow(g, x, y, 1030, 876, '#ffcf89', .16 + .4 * lit)
    glow(g, x, y, 652, 646, '#ffab61', .15 + .27 * lit)
    glow(g, x - 180, y + 88, 625, 605, '#fffdec', .91)
    fade(g, .86 * bloom, () => {
      const warm = grad(g, x, 0, x, 830, '#ad5627', '#e88b3f', '#e49d50', '#bd7a4b00')
      for (let i = 0; i < 32; i++) {
        const a = turn + i * T / 32
        const len = ((i % 4 === 0 ? 390 : i % 2 ? 145 : 251) + 50 * sin(i * 7.2)) * bloom
        const tip = R + len
        const d = polar(x, y, tip, a)
        const base = polar(x, y, R + 56, a)
        const h = i % 2 ? .009 : .029
        const q0 = polar(x, y, R + 91, a - h), q1 = polar(x, y, R + 91, a + h)
        path(g, [base, q0, d, q1, base], warm, 1.36)
        path(g, [base, q1, d], warm)
        line(g, polar(x, y, R + 22, a), polar(x, y, tip + 33, a), warm, .84)
        dot(g, ...polar(x, y, tip + 31, a), i % 2 ? 2 : 4, i % 2 ? 2 : 4, warm)
      }
      for (const dr of [-67, -40, 0, 9, 14, 38, 44]) {
        dot(g, x, y, R + dr, R + dr, warm, dr === 9 ? 5 : 1.35)
      }
      // One repeat of the same byte lies between each pair of major rays.
      g.font = '600 20px "Consolas"'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let i = 0; i < 144; i++) {
        const a = turn + T * i / 144
        if (i % 9 === 0) {
          line(g, polar(x, y, R + 17, a), polar(x, y, R + 36, a), warm, 2.6)
        } else {
          g.save()
          g.translate(...polar(x, y, R + 27, a))
          g.rotate(a + PI / 2)
          g.fillStyle = '#b06b37'
          g.fillText('01001001'[i % 9 - 1], 0, 0)
          g.restore()
        }
      }
      for (let j = 0; j < 12; j++) {
        const a = turn + T * j / 12
        const b = a + PI / 12
        path(g, [polar(x, y, R - 52, a), polar(x, y, R - 4, b), polar(x, y, R - 52, a + PI / 6)], warm, 1.4)
        const pos = polar(x, y, R - 23, a)
        dot(g, ...pos, 8, 8, warm, 1.8)
        dot(g, ...pos, 3.5, 3.5, warm)
      }
    })
    glow(g, x - 200, y - 26, 377, 500, '#fffdea', .95)
  })
}

function portrait(f) {
  const raise = E(673, 732, f)
  const settle = E(745, 787, f)
  const u = carry(f)
  const b = 5.34 + (f - 674) * .023
  const t = b * PI / 4
  const swing = .09 * sin(t) + .09 * .26 * sin(2 * t)
  return {
    ax: 1000 + raise * 125 + 46 * u - 16 * settle,
    ay: 421 + raise * 116 + 6 * settle - 8 * u,
    s: .774 + .173 * raise - .028 * u,
    angle: -.108 * raise + .033 * settle + .047 * u,
    hx: 920 + cos(swing) - 163 * sin(swing),
    hy: 398 + sin(swing) + 163 * cos(swing),
    b, t
  }
}

function cameo(g, f, p) {
  const q = gate(704, 729, 750, 817, f)
  const palette = ['#181335', '#34245c', '#554280', '#0f0c24']
  g.save()
  g.translate(p.ax, p.ay)
  g.rotate(p.angle)
  g.scale(p.s, p.s)
  g.translate(-p.hx, -p.hy)
  // Continue her drapery behind the shoulder so the original bust does
  // not terminate inside the picture while the viewer's angle changes.
  shape(g, 'M550 852 Q397 1009 303 1285 L1995 1309 L1919 966 Q1581 758 1311 752 L864 741Z', palette[0])
  shape(g, 'M1083 645 Q1363 748 1629 595 Q1708 557 1846 675 Q1715 552 1560 714 Q1740 583 2065 941 L2065 1156 L1273 1138Z', palette[2])
  dragon.withPin(g, () => fade(g, .71 + .22 * q, () => emblem.pin(g)), () => {
    dragon(g, p.b, palette, ctx => {
      line(ctx, [921, 523], [921, 547], '#ffd7a5', 2.7)
      dot(ctx, 921, 528, 5, 5, '#ffb991', 2)
    })
  })
  // The source drawing was cropped just beneath the shoulder. Carry the
  // near sleeve and the layered locks down past the low-angle camera.
  shape(g, 'M525 922 Q568 831 605 824 Q682 837 725 896 Q834 840 951 893 Q1088 965 1251 1282 L346 1310 Q426 1020 525 922Z', palette[0])
  shape(g, 'M632 1058 Q658 948 711 891 Q775 802 852 856 Q899 859 935 927 C879 904 759 875 632 1058Z', palette[1])
  shape(g, 'M631 1059 Q678 944 758 910 Q838 871 919 926 Q837 888 763 935 Q680 998 631 1059Z', palette[3])
  shape(g, 'M830 813 L884 910 829 893 783 918Z', palette[2])
  shape(g, 'M809 857 L830 820 851 857 830 881Z', palette[0])
  shape(g, 'M817 855 L830 835 843 855 830 871Z', palette[3])
  shape(g, 'M1055 909 C1340 758 1541 1010 1814 834 Q1900 812 2004 850 L2004 1345 L1205 1352Z', palette[1])
  shape(g, 'M937 797 Q1026 919 1195 885 Q1285 861 1392 936 C1569 1015 1720 870 1861 1008 Q1675 924 1574 1019 Q1724 952 1893 1142 L1934 1345 L1015 1348 Q1102 1164 937 797Z', palette[0])
  shape(g, 'M911 824 C1039 1038 1277 1169 1615 1172 Q1182 1248 911 824 M1214 912 C1441 1114 1537 908 1790 1095 Q1633 999 1506 1057 Q1344 1115 1214 912Z', palette[1])
  shape(g, 'M912 793 Q1059 1026 1230 981 C1496 910 1562 1229 1818 1134 Q1629 1210 1489 1103 C1257 933 1060 1179 912 793Z', palette[3])
  const edge = grad(g, 619, 310, 810, 621, '#ffa14500', '#f1975a', '#ffcd96', '#ff965800')
  shape(g, 'M689 419 Q690 443 681 457 Q671 469 652 489 Q646 495 655 500 L672 509 Q678 512 676 524 C671 541 689 554 693 571 Q696 590 712 588 Q735 585 751 580', edge, 2.1)
  shape(g, 'M824 247 Q855 233 868 199 Q881 197 882 170 Q894 164 905 141 Q921 131 927 102 Q944 95 949 79 Q990 35 1032 31', '#f3ab7969', 2)
  g.restore()
}

function pendant(g, f, p) {
  const shine = gate(655, 671, 678, 697, f) + gate(700, 715, 723, 746, f)
  g.save()
  g.translate(p.ax, p.ay)
  g.scale(1.1 * p.s / .774, 1.08 * p.s / .774)
  g.translate(0, -4)
  glow(g, 1, 2, 110, 100, '#fb5531', .41 + .23 * shine)
  shape(g, 'M0 -12 C-28 -48 -56 -4 0 30 C56 -4 28 -48 0 -12Z', grad(g, 1, -24, 4, 30, '#ff975a', '#ff6745', '#d4382e'))
  shape(g, 'M-29 -5 C-30 -20 -16 -30 0 -12 C14 -31 31 -19 29 -5', '#ffcead', 2)
  shape(g, 'M-21 -4 Q-22 -16 -11 -14 Q-17 -12 -21 -4', '#fffbd3')
  path(g, [[0, -11], [9, 1], [0, 29], [-11, -3]], '#ff8755')
  path(g, [[0, -10], [12, 2], [25, -16], [16, -24]], '#ffad80')
  glow(g, -10, -12, 21, 16, ivory, .4)
  star(g, 0, 0, 13 * shine, true)
  g.restore()
}

// Palm up, seen edge-on. The little and ring fingers are on the far side,
// staggered behind the middle finger. The thumb turns toward the viewer.
// There is no independent wrist rotation. Fingers uncurl around their own
// knuckles while elbow, wrist and the base of the palm lift as a unit.
function hand(g, f) {
  const lift = E(655, 713, f), flex = E(692, 721, f), u = carry(f)
  const dip = 13 * gate(713, 728, 729, 752, f)
  const tx = (1 - lift) * 87 + 147 * u, ty = (1 - lift) * 141 + dip - 81 * u
  g.save()
  g.translate(tx, ty)
  const key = grad(g, 431, 491, 471, 656, '#fee9b8', '#ffc178', '#e57a55', '#715895')
  const night = grad(g, 588, 538, 535, 687, '#402953', '#211738', '#140f29')
  const end = grad(g, 457, 598, 782, 822, '#5d4576', '#37244e', '#221737', '#18122e')
  function finger(x, y, a, len, w, bend, shade) {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.scale(len / 129, w / 23)
    // Outline tapers after both joints, and narrows into the nail bed.
    const b = bend
    const d = `M14 -11 C-12 -13 -34 -11 -52 ${-10 + b * .18} Q-58 ${-10 + b * .18} -66 ${-8 + b * .3}
      L-93 ${-5 + b * .56} C-105 ${-4 + b * .69} -114 ${-6 + b * .85} -124 ${-4 + b}
      Q-136 ${1 + b} -124 ${8 + b} C-119 ${11 + b} -109 ${12 + b * .87} -102 ${12 + b * .74}
      L-65 ${14 + b * .24} Q-57 ${16 + b * .17} -46 ${15 + b * .1} L13 15Z`
    shape(g, d, '#331a3d', 3.5)
    shape(g, d, shade)
    shape(g, `M-10 -11 Q-39 -11 -52 ${-10 + b * .18} Q-58 ${-10 + b * .18} -66 ${-8 + b * .3} L-93 ${-5 + b * .56} Q-116 ${-6 + b * .85} -124 ${-4 + b}`, key, 1.9)
    g.restore()
  }
  // Far side of the hand. On release the fingers fan in succession.
  finger(467, 586, .90 - .36 * flex, 95, 18, -29 + 16 * flex, '#594366')
  finger(463, 590, .70 - .31 * flex, 122, 21, -29 + 16 * flex, '#47305b')
  finger(458, 600, .55 - .27 * flex, 136, 23, -34 + 22 * flex, '#2d1c49')
  finger(465, 615, .34 - .19 * flex, 120, 22, -23 + 15 * flex, '#1c1535')
  const arm = 'M1118 1148 Q945 891 789 759 C720 697 675 665 616 617 Q598 600 566 595 Q527 587 495 584 Q466 576 446 579 L416 587 L420 616 Q453 639 489 646 Q522 655 552 655 C583 656 592 667 612 691 C703 809 755 934 886 1100Z'
  shape(g, arm, '#150e28', 4)
  shape(g, arm, night)
  shape(g, 'M421 604 Q477 633 505 634 Q536 644 584 637 Q563 662 494 645 Q441 633 421 614Z', '#160f2e')
  shape(g, 'M401 603 Q455 578 507 586 C527 590 544 582 559 575 L573 563 Q582 542 594 536 Q607 529 604 545 Q603 560 595 574 C584 596 597 609 614 616 L603 640 Q580 651 541 643 Q496 638 481 599 Q437 633 401 603Z', night)
  shape(g, 'M406 590 Q454 568 504 585 C527 589 547 583 559 575 L573 563 Q582 542 594 536 Q607 529 604 545 Q602 564 595 574 C584 596 597 609 614 616', key, 2.7)
  shape(g, 'M504 604 Q541 599 559 583 Q534 607 504 604 M559 590 Q581 572 589 553 Q591 571 559 590', '#805374')
  // Drapery, the two raised borders on the cuff, and a small enamel stud.
  const robe = 'M632 615 Q675 661 787 731 C874 782 986 818 1106 964 L1105 1190 L786 1136 C736 1012 672 853 569 697 Q610 674 632 615Z'
  shape(g, robe, '#130e29', 6)
  shape(g, robe, end)
  shape(g, 'M642 630 Q685 686 773 735 Q699 679 642 630 M612 693 Q698 803 745 904 Q658 779 612 693', '#8666a6')
  shape(g, 'M659 639 Q656 686 590 726 L571 692 Q615 675 631 615Z', '#28183f')
  shape(g, 'M631 615 Q616 673 571 692 M651 634 Q643 686 586 717 M663 640 Q651 694 592 726', key, 2.8)
  path(g, [[622, 657], [642, 649], [634, 672], [612, 684], [622, 657]], '#ffd3a2')
  path(g, [[624, 660], [638, 653], [631, 670], [617, 679]], '#8f76df')
  g.restore()
}

// Hand-plotted coastlines on a rotating globe, in longitude / latitude.
// Land behind the limb follows the horizon rather than showing through.
const continents = [
  '-17 15 -16 21 -10 29 -8 30 -6 35 2 36 9 37 12 33 18 30 21 32 30 31 33 29 36 22 39 17 44 11 51 12 48 6 42 -1 40 -5 39 -11 40 -14 38 -16 35 -18 35 -23 32 -26 31 -30 26 -34 20 -35 17 -32 15 -27 14 -22 12 -17 13 -11 13 -6 10 -3 9 1 9 4 6 4 2 6 -4 5 -8 4 -12 8 -16 12 -16 14',
  '-9 36 -9 43 -2 44 -5 48 1 51 5 52 9 55 8 57 11 58 13 54 19 55 24 58 29 60 23 61 24 65 18 64 19 60 14 56 10 59 6 58 5 61 9 64 14 67 17 69 25 71 32 70 36 68 42 66 37 64 33 65 39 62 46 67 50 67 56 68 60 70 66 68 70 71 76 72 82 71 90 76 103 77 119 74 132 71 146 66 154 62 165 59 163 54 159 52 156 57 147 60 140 51 136 44 129 40 127 36 126 39 120 39 119 35 122 31 118 25 112 22 108 21 109 16 106 10 104 13 100 13 102 4 99 7 97 14 93 21 89 22 85 20 81 16 80 10 78 8 75 15 72 20 69 22 68 24 62 25 59 25 56 27 51 28 48 30 49 27 51 25 54 24 57 25 60 22 56 17 51 15 44 12 42 16 40 20 35 28 34 32 36 36 30 36 29 38 26 40 27 42 33 42 38 40 41 42 39 44 36 45 34 44 30 46 28 43 24 41 23 39 24 36 21 37 20 40 16 43 13 45 12 44 16 40 17 38 15 38 12 41 8 44 5 43 3 43 1 41 -2 37',
  '-81 -4 -80 1 -78 4 -77 9 -72 12 -69 11 -63 11 -59 8 -54 5 -51 2 -49 1 -48 -1 -46 -1 -44 -3 -39 -3 -35 -6 -36 -10 -39 -14 -40 -19 -43 -23 -47 -24 -49 -27 -52 -32 -56 -35 -58 -35 -57 -39 -62 -41 -65 -43 -66 -46 -68 -50 -66 -54 -70 -55 -74 -51 -75 -46 -74 -41 -72 -35 -71 -29 -70 -22 -72 -17 -78 -11',
  '-110 70 -96 74 -83 74 -80 68 -91 65 -94 58 -84 55 -80 53 -77 58 -76 62 -70 60 -63 59 -60 53 -56 51 -62 49 -66 47 -63 45 -69 44 -70 42 -74 40 -76 37 -81 31 -80 25 -83 27 -83 30 -90 30 -95 27 -97 20 -92 18 -90 21 -87 21 -88 17 -83 15 -83 11 -78 9 -80 8 -84 9 -87 13 -92 15 -99 17 -109 22 -120 38 -128 59',
  '-54 60 -58 64 -56 69 -61 73 -68 77 -64 81 -53 83 -25 83 -16 80 -20 76 -22 71 -29 68 -39 65 -44 60',
  '-6 50 -4 52 -5 55 -7 57 -4 59 -2 58 -3 56 0 53 2 52 1 51',
  '-11 52 -10 55 -7 55 -6 53 -8 51', '-24 65 -22 67 -14 66 -15 64 -21 63',
  '44 -16 48 -14 50 -12 49 -18 46 -25 44 -25 43 -22', '79 9 81 9 82 7 81 6 79 7',
  '14 38 16 38 15 37 12 37', '8 41 10 41 10 39 9 39', '-81 23 -78 22 -75 20 -81 21'
].map(s => {
  const a = s.split(' ').map(Number)
  const out = []
  for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]])
  return out
})

function contains(coast, lon, lat) {
  let inside = false
  let [x0, y0] = coast[coast.length - 1]
  for (const [x1, y1] of coast) {
    if ((y0 > lat) !== (y1 > lat) &&
        lon < x0 + (x1 - x0) * (lat - y0) / (y1 - y0)) inside = !inside
    x0 = x1
    y0 = y1
  }
  return inside
}

// Fixed, approximately equal-area type cells on the globe. Rows get shorter
// toward the poles. Land repeats the byte from the three previous writes.
// The cell's identifier never changes as the camera sees it rotate away.
const cells = []
const byte = '01001001'
const sl = sin(.21), cl = cos(.21)
for (let row = 0; row < 30; row++) {
  const lat = 87 - row * 6
  const cq = cos(lat * rad), sq = sin(lat * rad)
  const count = Math.max(4, Math.round(94 * cq))
  for (let j = 0; j < count; j++) {
    const lon = (j + .5) * 360 / count - 180
    const land = continents.some(c => contains(c, lon, lat))
    const digit = byte[j % 8]
    const glyph = land ? digit : '.:~-:..~'[row % 8]
    cells.push({ lon: lon * rad, cq, sq, land, digit, glyph })
  }
}
function longitude(f) {
  return 8 + 25 * E(704, 761, f) + .13 * (f - 755) - 33 * (1 - E(689, 731, f))
}
function printSphere(g, f, reverse, fill) {
  const angle = longitude(f) * rad
  g.save()
  g.rotate(-.276)
  g.font = '700 23px "Consolas"'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const { lon, sq, cq, digit, glyph, land } of cells) {
    const st = sin(lon - angle), ct = cos(lon - angle)
    const z = sq * sl + cq * ct * cl
    if (reverse ? z > -.04 : z < .04) continue
    const x = cq * st, y = -sq * cl + cq * ct * sl
    // These vectors are the true local east and south tangents, projected
    // from 3D into the picture. Letters narrow naturally at the limb.
    g.save()
    g.transform(ct, -st * sl, sq * st, cq * cl + sq * ct * sl, 200 * x, 200 * y)
    if (reverse) {
      g.fillStyle = '#6d527b'
      g.fillText(digit, 0, 0)
    } else {
      if (fill < 1) {
        fade(g, 1 - fill, () => {
          g.fillStyle = land ? '#a8431a' : '#503075'
          g.fillText(digit, 0, 0)
        })
      }
      if (fill > 0) {
        g.globalAlpha *= fill
        g.fillStyle = land ? (digit === '1' ? '#fffcd1' : '#ffd58b') : '#b6a5ff'
        g.fillText(glyph, 0, 0)
      }
    }
    g.restore()
  }
  g.restore()
}
function geography(g, f) {
  const lon = longitude(f)
  function project(l, a) {
    const t = (l - lon) * rad, q = a * rad
    let x = cos(q) * sin(t), y = -sin(q) * cl + cos(q) * cos(t) * sl
    const z = sin(q) * sl + cos(q) * cos(t) * cl
    const r = z < 0 ? 200 / hypot(x, y) : 200
    return [x * r, y * r, z]
  }
  g.save()
  g.rotate(-.276)
  const dry = grad(g, -170, -166, 152, 195, '#806390', '#a2654d', '#b56f3a', '#c55530')
  for (const coast of continents) {
    const pts = coast.map(a => project(...a))
    if (!pts.some(a => a[2] > .025)) continue
    const border = pts.map(([x, y]) => [x, y])
    border.push(border[0])
    path(g, border, '#ffe3a7', 2.1)
    path(g, border, dry)
  }
  function grid(points, equator = false) {
    let ps = []
    for (const [x, y, z] of points) {
      if (z < 0) {
        if (ps.length > 1) path(g, ps, '#ffedd257', .97)
        ps = []
      } else ps.push([x, y])
    }
    if (ps.length > 1) path(g, ps, equator ? '#ffe8b8ba' : '#ffedd257', equator ? 1.6 : .97)
  }
  for (let i = -180; i < 180; i += 30) {
    grid(Array.from({ length: 61 }, (_, j) => project(i, -90 + j * 3)))
  }
  for (let i = -60; i <= 60; i += 30) {
    grid(Array.from({ length: 91 }, (_, j) => project(lon - 180 + j * 4, i)), i === 0)
  }
  g.restore()
}

function planet(g, f) {
  const [x, y, r] = orb(f)
  const fill = S(709, 719, f)
  const day = E(708, 731, f)
  if (r < 1) return
  g.save()
  g.translate(x, y)
  g.scale(r / 200, r / 200)
  const sea = g.createRadialGradient(101, 97, 0, 5, -2, 204)
  sea.addColorStop(0, '#ab6d92')
  sea.addColorStop(.32, '#604fa2')
  sea.addColorStop(.67, '#392875')
  sea.addColorStop(.95, '#211445')
  sea.addColorStop(1, '#62549f')
  fade(g, .27 * (1 - fill), () => printSphere(g, f, true, 0))
  fade(g, fill, () => dot(g, 0, 0, 200, 200, sea))
  g.save()
  g.beginPath()
  g.arc(0, 0, 199.8, 0, T)
  g.clip()
  fade(g, fill, () => geography(g, f))
  printSphere(g, f, false, fill)
  g.save()
  g.rotate(.72 - .44 * E(722, 818, f))
  const shade = g.createLinearGradient(-184, 0, 160, 0)
  shade.addColorStop(0, '#1f1245ab')
  shade.addColorStop(.65, '#1b104568')
  shade.addColorStop(1, '#382068cc')
  // The projected solar terminator expands from a crescent into daylight.
  const night = [[-210, -210], [-210, 210]]
  for (let j = 0; j <= 54; j++) {
    const a = j * PI / 54
    night.push([200 * sin(a) * (1 - 1.48 * day), 200 * cos(a)])
  }
  fade(g, fill, () => path(g, night, shade))
  glow(g, 156, 45, 162, 214, '#ffda8e', .44 * day)
  g.restore()
  g.restore()
  dot(g, 0, 0, 200, 200, grad(g, -128, -171, 186, 116, '#482662', '#ff9250', '#fffaac'), 3.7)
  dot(g, 0, 0, 205, 205, '#b87644', 1.2)
  dot(g, 0, 0, 209, 209, '#c18c67', 1.1)
  g.restore()
}

// Arcs are split on the plane of the globe. Their near halves occlude
// land and cloud. A short gleam traces the rim when each circle closes.
function arcs(g, f, front) {
  const u = carry(f), b = E(692, 716, f)
  if (b < .001) return
  const [x, y, r] = orb(f)
  const seed = max(r, 124 * b * (1 - u))
  const advance = E(698, 744, f)
  const tilt = .086 * sin((f - 715) * .031)
  const stroke = grad(g, x - seed, y - seed, x + seed, y + seed, '#67418c', '#e77439', '#fff1b4', '#b6532d')
  const reach = 1 - .13 * u
  for (let i = 0; i < 3; i++) {
    const phase = S(693 + 5 * i, 712 + 6 * i, f)
    const a = [.22, -.61, .89][i] + tilt - .47 * advance
    const R = seed * [1.54, 1.22, 1.19][i] * reach
    const h = R * [.226, .658, .92][i]
    const start = front ? 0 : PI, end = min(phase * T, start + PI)
    if (end <= start) continue
    const pos = t => [x + R * cos(t) * cos(a) - h * sin(t) * sin(a),
      y + R * cos(t) * sin(a) + h * sin(t) * cos(a)]
    fade(g, (i ? .69 : 1) * (1 - .61 * u), () => {
      dot(g, x, y, R, h, stroke, i ? 1.78 : 2.5, start, end, a)
      if (!i) {
        dot(g, x, y, R + 12, h + 4, '#cc8055cf', 1.5, start, end, a)
        dot(g, x, y, R - 4, h - 2, '#ffdfa39d', 1.2, start, end, a)
      }
      if (phase < 1 && end < start + PI) {
        const tip = pos(end)
        glow(g, ...tip, 15, 16, '#ff935b', .55)
        dot(g, ...tip, 2.4, 2.4, '#fff9da')
      }
    })
  }
}

const plate = createCanvas(1920, 1080)
const c = plate.getContext('2d')
function expose(g, f, p) {
  if (f <= 650) return
  c.setTransform(1.2, 0, 0, 1.2, 0, 0)
  c.clearRect(0, 0, 1600, 900)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  cameo(c, f, p)
  const [x, y, r] = orb(f)
  c.save()
  c.globalCompositeOperation = 'source-atop'
  glow(c, x + r, y, r * 1.96, r * 1.83, '#ff8a56', .26)
  c.restore()
  hand(c, f)
  c.save()
  c.globalCompositeOperation = 'source-atop'
  glow(c, x + 5, y + r - 24, 275, 173, '#ffab6a', .36 * birth(f))
  c.restore()
  c.save()
  c.globalCompositeOperation = 'destination-in'
  if (f < 691) {
    const d = E(650, 683, f) * 1080
    const mask = c.createRadialGradient(1000, 421, 0, 1000, 421, d)
    mask.addColorStop(0, '#fff')
    mask.addColorStop(.79, '#fff')
    mask.addColorStop(1, '#fff0')
    c.fillStyle = mask
    c.fillRect(0, 0, 1600, 900)
  }
  c.restore()
  g.drawImage(plate, 0, 0, 1600, 900)
}

function divinity(g, f, e) {
  if (f < 640) return
  const p = portrait(f)
  const [x, y, r] = orb(f)
  const [sx, sy] = you(f, e)
  const u = carry(f)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  firmament(g, f, p)
  expose(g, f, p)
  fade(g, S(650, 656, f), () => pendant(g, f, p))
  // The warm light travels from the earring to her raised fingertip.
  const send = S(675, 696, f)
  const glowPath = t => [
    mix(p.ax, x, t), mix(p.ay, y, t) + sin(t * PI) * 174
  ]
  fade(g, gate(674, 680, 694, 704, f), () => {
    for (let j = 0; j < 19; j++) {
      const a = max(0, send - j * .033)
      const b = max(0, send - (j + 1) * .033)
      if (a === b) break
      fade(g, 1 - j / 19, () => line(g, glowPath(a), glowPath(b), '#ff964f', 2.5))
    }
    star(g, ...glowPath(send), 15, true)
  })
  const first = gate(691, 704, 708, 730, f)
  glow(g, x, y, 329, 305, '#ffb95a', .57 * first)
  arcs(g, f, false)
  planet(g, f)
  arcs(g, f, true)
  const pulse = gate(692, 709, 724, 761, f)
  glow(g, x, y + r, 210, 46, '#ff932e', .77 * pulse)
  star(g, x, y + r, 22 * pulse, true)
  const q = .3 + .45 * gate(715, 741, 763, 791, f)
  dot(g, sx, sy, 29, 29, '#7353c661', 1.3)
  glow(g, sx, 558, 92, 14, '#8657ed', .45 * (1 - S(644, 682, f)))
  glow(g, sx, sy, 118, 76, '#896afc', q)
  star(g, sx, sy, 20 + 4 * cos(f * .049) + 6 * u, false)
  g.restore()
}

module.exports = divinity
module.exports.orb = orb
module.exports.you = you
