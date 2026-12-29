const study=require('../gesture.cjs')
'use strict'
// A shoulder, wrist, thumb and single plucking fingertip share this rig.
// Units are relative to the pendant, regardless of the head or gust.
const {Path2D}=require('@napi-rs/canvas')
const art=require('../../../src/blossom7.cjs')
const {sin,cos,hypot,PI,atan2}=Math
const R='#FF5429',ink='#13121E',ivory='#FAF7EF'
let W=ivory,L='#C4B5FF',V='#8663EE',K=ink
const cache=new Map()
function get(d){
 if(typeof d==='string'&&!cache.has(d))cache.set(d,new Path2D(d))
 return typeof d==='string'?cache.get(d):d
}
function paint(g,c,d){g.fillStyle=c;g.fill(get(d))}
function line(g,c,w,d){g.strokeStyle=c;g.lineWidth=w;g.stroke(get(d))}
function circle(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()
}
function gradient(g,x,y,a,b,...c){
 const u=g.createLinearGradient(x,y,a,b)
 c.forEach((col,i)=>u.addColorStop(i/(c.length-1),col))
 return u
}
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,v)=>a+(b-a)*v,rad=PI/180
function ease(a,b,v){const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
// Monotone cubic through the joint keys. Tangents go to zero only at
// extrema, never simultaneously for the shoulder, wrist and fingertips.
function motion(keys){
 const slope=keys.slice(1).map(([t,x],i)=>(x-keys[i][1])/(t-keys[i][0]))
 const tan=keys.map((_,i)=>{
    const a=slope[i-1],b=slope[i]
    return !(a*b>0)?0:2*a*b/(a+b)
 })
 return t=>{
    if(t<=keys[0][0])return keys[0][1]
    const i=keys.findIndex(k=>k[0]>t)
    if(i<0)return keys[keys.length-1][1]
    const [x,a]=keys[i-1],[y,b]=keys[i],v=(t-x)/(y-x)
    return mix(a,b,v*v*(3-2*v))+(y-x)*v*(1-v)*((1-v)*tan[i-1]-v*tan[i])
 }
}
// Timing in local beats. The lower hand cups the thread instead of
// following the leading hand. The upper sleeve moves before the fingertips.
const upperTrack=motion([[-.8,115],[.16,113],[.45,117],[.97,146],[1.33,154],[2.28,136],[3.43,118]])
const lowerTrack=motion([[-.8,-133],[0,-120],[.43,-116],[.72,-107],[1.38,-126],[2.13,-122],[3.40,-129]])
const handTrack=motion([[-.8,-141],[-.16,-125],[.21,-113],[.48,-109],[.73,-99],[1.17,-132],[1.49,-148],[2.2,-125],[3.38,-108]])
const curlTrack=motion([[-.8,.37],[-.18,.54],[.36,.92],[.55,.85],[.90,.12],[1.18,.015],[1.88,.32],[2.43,.24],[3.43,.42]])
const backUpper=motion([[-.8,113],[.43,108],[1.12,113],[1.91,121],[2.66,119],[3.45,117]])
const backLower=motion([[-.8,-138],[.27,-123],[1.36,-140],[2.1,-131],[3.45,-123]])
const breath=motion([[-.8,-.04],[.10,-.102],[.89,.114],[1.61,.06],[2.22,.071],[3.39,.02]])
const nod=motion([[-.8,.008],[.36,-.074],[1.26,.163],[1.98,.103],[2.39,.117],[3.45,.042]])
const breeze=motion([[-.8,0],[.43,-.24],[1.27,.91],[1.99,.29],[2.84,.14],[3.5,0]])
const wingLift=motion([[-.8,-.13],[.44,-.05],[1.45,-.31],[2.6,-.14],[3.6,-.099]])
const follow=motion([[-.8,0],[.14,-.09],[1.1,.14],[1.81,-.067],[2.59,.022],[3.35,0]])
const offset=([x,y],a,d)=>[x+d*cos(a),y+d*sin(a)]
function rigArm(h,far){
 const {t,phase:u,F,torso,attempt,returning}=h
 const flourish=attempt===2?1:0
 const f=far?ease(.085,.844,F):ease(.054,.92,F),late=far?ease(.18,.87,F):ease(.142,.92,F)
 // The upper arm goes first. The fingers unfurl after the wrist turns.
 const flex=far?backUpper(u):upperTrack(u),lean=far?backLower(u):lowerTrack(u)
 const upperAngle=(mix(flex-(far?0:6)*(1-flourish)*ease(.45,1.28,u),far?108:136,f)-(!far?7:0)*sin(PI*F))*rad+.012*sin(t*2.4)
 const lowerAngle=mix(lean+(far?0:4)*(1-flourish)*ease(.37,1.04,u),far?-83:-58,late)*rad+.017*cos(t*2.1)
 const extension=ease(.29,1.24,u)*(1-.66*ease(1.39,3.55,u))
 const l1=far?179:159+7*extension
 const l2=mix(far?118+7*extension:155+9*extension,far?132:104,late)-(far?2:24)*sin(PI*F)**2
 const sx=(far?-99:-44)-57*sin(torso)-7*extension-9*f
 const sy=(far?121:118)-6*extension+4*f+(far?-42:10)*sin(torso)
 const shoulder=[sx,sy]
 const elbow=offset(shoulder,upperAngle,l1)
 const wrist=offset(elbow,lowerAngle,l2)
 const angle=far?mix(-138,-164,ease(.15,1.23,u))+37*ease(1.58,3.41,u)+4*sin(2*t):handTrack(u)
 const ang=rad*mix(angle,far?-77:-40,ease(far?.26:.137,far?.79:.957,F))+.014*sin(t*2.2)
 const curls=[0,1,2,3].map(i=>{
    const k=far?.16+.79*curlTrack(u-.53-i*.061):curlTrack(u-(3-i)*.074)
    const z=ease(.012+i*.049,.43+i*.039,F),relax=ease(.51+i*.041,.89+i*.034,F)
    // The index relaxes first. Preserve the palm's soft curvature as it
    // lays on the shoulder instead of hooking the fingertip downwards.
    const gathered=returning?[.89,.77,.69,.55][i]-(far?.03:0):.99
    return mix(mix(k,gathered,z),.21+.074*(3-i),relax)
 })
 const handShape=digits(curls,far)
 const settle=returning?ease(.04,.33,F):0
 const tip=handShape[3][3]
 const hand=[wrist[0]+cos(ang)*tip[0]-sin(ang)*tip[1],wrist[1]+sin(ang)*tip[0]+cos(ang)*tip[1]]
 return {elbow,wrist,hand,shoulder,ang,handShape,curl:curls[3],tip,settle}
}
function pose({time:t=0,tense:T=0,release:B=0,phase:u=-.68+T*.99+B*.99,attempt=2,returning=false,fold:F=0}={}){
 const p=(a,b,c,d)=>a+(b-a)*T+(c-b)*B+(d-c)*F
 const gust=breeze(u)*(1-F)-.25*sin(PI*F)
 const tilt=mix(nod(u),-.348,ease(.21,.96,F))+.013*sin(2.3*t)
 const a=.035*sin(2.8*t)+.085*follow(u)*(1-F)+.043*gust-.125*sin(F*PI)
 const torso=mix(breath(u),-.156,ease(.08,.87,F))+.01*sin(1.89*t)
 const pin=[86.24*sin(a)+24.08*sin(tilt),-86.24*cos(a)-24.08*cos(tilt),.56*art.radius]
 const h={t,T,B,F,p,gust,tilt,a,torso,pin,phase:u,attempt,returning}
 study.pose(h);h.front=study.solve(h,false,rigArm(h,false),digits);h.back=study.solve(h,true,rigArm(h,true),digits);h.hand=h.front.hand
 return h
}
function plume(g,h,far){
 const {p,t,F,gust}=h
 g.save();g.translate(10,180)
 g.rotate(mix(wingLift(h.phase-(far?.15:0)),.48,ease(far?.11:.17,1,F))+.051*sin(2*t)-.046*gust+(far?-.23:0))
 g.scale((far?.82:1.04)*(1-.2*F),far?.87:1)
 const fill=(c,d)=>paint(g,c,d)
 const bg='M0 88 Q64 77 119 36 Q198 13 229 -92 Q236 -115 271 -122 Q248 -102 266 -84 C478 -20 652 84 642 354 C574 206 505 196 469 259 Q432 158 360 218 Q301 115 244 170 Q214 99 154 131 Q89 101 0 125 Z'
 line(g,K,6,bg)
 fill(far?V:gradient(g,176,-70,284,277,W,L,V),bg)
 fill(L,'M239 -55 Q286 33 360 218 Q308 122 244 170 Q276 144 239 -55')
 fill(V,'M132 68 Q230 5 243 -55 Q179 41 154 130 Q148 120 130 122')
 fill(W,'M230 -68 Q264 1 245 169 Q257 81 230 -68 M243 -59 Q348 58 360 218 Q337 63 243 -59 M264 -64 Q444 54 469 259 Q466 56 264 -64')
 fill(V,'M250 -57 Q400 3 486 106 Q324 -48 250 -57')
 fill(far?L:W,'M1 85 Q68 67 123 34 Q200 12 229 -92 Q236 -113 271 -122 Q248 -102 266 -84 C469 -26 650 88 642 354 Q624 54 266 -62 L246 -51 L231 -60 Q191 21 127 54 Q59 72 0 110 Z')
 line(g,K,2,'M239 -59 Q272 64 244 170 M247 -61 Q351 62 360 218 M261 -67 Q453 46 469 259')
 for(let j=0;j<4;j++){
   const x=232+j*14,y=-78+j*4
   circle(g,x,y,8-j*.85,far?V:L);circle(g,x-1,y-2,5.4-j*.64,W)
 }
 g.restore()
}
// Wind-blown curls follow the wing hinge with delayed tips.
function mane(g,h,front){
 const {t,F,tilt,a}=h
 const locks=front?4:7
 for(let j=0;j<locks;j++){
   const k=j/(locks-1),lag=t*2.32-j*.5
   const r=sin(lag)*.76,z=cos(.78*lag)
   const gust=breeze(h.phase-.18-k*.35)*(1-F)-.13*sin(F*PI)
   const x=front?31+15*k:-33+13*k
   const y=front?-134-12*k:-154-17*k
   const m=front?428+117*k:530+112*k
   const rise=front?388-271*k:296-397*k
   const dx=m*(1-.18*F)+31*z+35*gust
   const dy=rise+46*r+F*(front?143:225)-gust*64
   const w=front?48-5*k:83-18*k
   const P=(str)=>new Path2D(str)
   const A=x+99+24*tilt,B=y-8
   const mid=dx*(.46+.06*z),v=dy*.53+91+45*z
   const p=P(`M${x} ${y} C${A} ${B} ${mid-102} ${v+35} ${mid} ${v} C${mid+122} ${v-19} ${dx-110} ${dy-94+31*r} ${dx} ${dy}
     C${dx-116} ${dy-80+49*r} ${mid+101} ${v+w} ${mid-9} ${v+w} C${mid-152} ${v+w} ${A-16} ${B+94} ${x-17} ${y+71}Z`)
   line(g,K,3.1,p);paint(g,front?(j%2?W:L):(j%2?L:V),p)
   const s=P(`M${A-19} ${B+78} Q${mid-92} ${v+w+13} ${mid} ${v+w*.66} C${mid+89} ${v+w*.52} ${dx-95} ${dy-47+18*r} ${dx-22} ${dy-13}`)
   line(g,j%2?L:W,j%2?2.2:1.45,s)
 }
}
function gown(g,h){
 const {t,p,F,torso}=h
 const fill=(c,d)=>paint(g,c,d)
 g.save();g.translate(-55,57);g.rotate(torso);g.translate(55,-57)
 // Tail and tied-back sashes.
 g.save();g.translate(40,402);g.rotate(-.09+.056*sin(1.5*t));g.scale(1-.21*F,1)
 fill(V,'M-10 2 C303 -103 563 191 338 417 C534 118 247 23 95 77 Z')
 fill(L,'M18 6 C351 -53 526 181 338 417 C463 200 336 8 66 43 Z')
 fill(W,'M5 8 Q175 -55 355 80 Q228 11 58 27 L95 10 L71 18 Z')
 g.restore()
 // High waist and satin train.
 const d='M-95 -32 Q-69 21 -106 74 C-117 103 -214 142 -185 207 Q-175 249 -145 249 L-122 316 L-158 388 C-193 501 -125 539 -258 818 L359 833 Q188 582 99 430 C56 344 54 330 52 293 L58 171 Q56 106 -6 83 Q-26 57 -15 -21 Z'
 line(g,K,5,d);fill(gradient(g,-133,267,95,220,W,W,L),d)
 fill(L,'M-95 -24 Q-28 21 -99 78 Q-68 41 -101 57 L-113 24 Z M-178 216 Q-108 236 -76 192 Q-100 248 -151 233 L-121 316 Q-142 278 -178 216')
 fill(V,'M-110 223 Q-99 268 -77 282 L-39 276 L-86 301 Z')
 fill(K,'M-104 54 Q-71 47 -19 61 L-15 82 Q-49 64 -114 77 Z')
 fill(L,'M-113 60 L-18 64 L-26 72 L-105 65 Z')
 fill(W,'M-107 63 L-120 85 L-111 104 L-91 79 Z')
 fill(V,'M-106 71 L-114 84 L-110 95 L-98 80 Z')
 fill(L,'M-123 263 Q-75 383 15 351 Q-73 389 -123 263 M-3 323 Q53 258 29 229 Q76 259 -3 323')
 line(g,V,2.2,'M-99 279 Q-55 346 -70 407 M-106 285 Q-63 358 -76 395 M28 273 Q-31 299 -28 412')
 fill(K,'M-153 369 Q-90 423 88 404 L97 427 Q-30 456 -158 387 Z')
 fill(L,'M-156 378 Q-71 436 95 412 L95 416 Q-55 442 -156 384 Z')
 fill(V,'M-147 391 Q-89 476 -220 755 Q-166 580 -147 391 M-76 429 C-13 632 -159 640 -106 816 C-113 667 24 603 -76 429')
 fill(L,'M-45 425 Q91 544 65 729 Q53 504 -45 425 M62 419 Q262 657 263 813 Q187 565 62 419')
 fill(W,'M29 411 C180 555 207 546 240 553 Q192 560 233 603 Q197 571 170 592 Q164 516 29 411')
 for(let j=0;j<8;j++){
   const x=-115+j*25,y=409+34*sin(j*.33)
   circle(g,x,y,5,K);circle(g,x,y,3,L)
 }
 fill(K,'M-73 429 L-46 457 L-61 497 L-90 453 Z')
 fill(L,'M-72 437 L-51 457 L-62 485 L-84 453 Z')
 fill(W,'M-70 443 L-61 478 L-81 453 Z')
 g.restore()
}

// Horn plates and face contours shared with the full-frame dragon drawing.
function face(g,time,tilt,a,heart){
  const t=time*1.9
  const fill=(c,d)=>paint(g,c,d)
  const stroke=(c,w,d)=>line(g,c,w,d)
  const dot=(x,y,r,c)=>circle(g,x,y,r,c)
  function drift(x,y,a,p){
    const r=a*sin(t+p)+a*.26*sin(2*t+2*p)
    g.save();g.translate(x,y);g.rotate(r);g.translate(-x,-y)
  }
  g.save();g.rotate(a);g.translate(0,-86.24);g.rotate(tilt-a);g.scale(.56,.56);g.translate(-920,-398)
  // Backlit horn, separated from the foremost one by the crown.
  fill(L,`M753 231 Q769 209 758 199 Q775 188 777 171 Q792 165 796 151
    Q811 135 808 123 Q833 96 817 60 Q863 77 867 150 L881 208 Z`)
  fill(V,`M819 62 Q845 98 836 133 L849 126 836 145 854 163 844 194 876 189 862 123 Q857 80 819 62`)
  fill(K,`M821 93 Q840 86 851 98 Q838 91 821 96 Z M807 126 Q831 113 860 121 Q841 116 808 132 Z M790 154 Q812 141 840 146 L804 152 782 166 Z`)

  
  fill(L,'M744 438 L872 383 Q854 514 831 613 Q805 655 784 674 Q813 624 731 559 Z')
  fill(L,'M733 542 C808 636 723 693 733 751 Q718 664 733 542')
  fill(L,'M685 385 C734 131 1001 53 1093 364 Q1192 637 1321 615 C1188 668 1051 527 921 523 L788 475 Z')
  fill(W,'M757 277 C882 96 1024 195 1095 383 Q1069 351 1034 336 C1079 431 1162 542 1231 580 Q1078 533 1029 448 L903 481 L827 356 Z')
  // Use the blank outer profile only. No eye, eyelash, lip line or expression.
  fill(W,`M695 316 Q678 358 688 417 Q690 443 681 457 Q671 469 652 489
     Q646 495 655 500 L672 509 Q678 512 676 524
     C671 541 689 554 693 571
     Q696 590 712 588 Q764 580 822 553 L885 489 900 347 Z`)

  // Bangs, fine loose locks and the raised cowlick.
  fill(W,`M620 477 C586 390 684 224 769 202 C846 143 975 165 1035 277
    Q1067 331 1082 418 Q1026 321 989 306 L1012 356 Q965 315 943 344
    L930 410 858 474 791 433 Q732 401 711 330
    Q707 401 739 423 Q700 401 690 356 L665 414 649 429 Q625 402 645 346 Q610 414 620 477`)
  fill(L,`M757 212 Q680 263 725 415 Q653 267 757 212 Z
    M777 222 Q774 317 838 358 Q767 341 777 222 Z
    M879 191 Q968 181 1033 295 Q972 224 879 191`)
  drift(718,242,.012,1)
  fill(W,`M724 232 C628 291 530 424 626 507 C592 443 609 341 724 232`)
  fill(K,`M692 268 C612 361 613 436 641 480 C603 430 624 326 692 268`)
  fill(L,`M710 273 C635 371 656 426 666 447 Q678 464 692 481 Q656 415 679 370 Q681 443 719 470 Q678 403 710 273`)
  fill(W,`M717 260 C664 315 656 405 683 452 Q680 436 687 412 L698 449 Q681 406 691 367 Q700 419 725 429 Q686 361 717 260`)
  g.restore()
  drift(775,210,.067,1.8)
  fill(K,`M779 208 C702 151 760 72 860 144 C756 111 756 176 788 203`)
  fill(W,`M783 205 C717 167 750 88 848 136 C764 123 751 173 783 205`)
  g.restore()
  drift(827,362,.017,.7)
  fill(K,`M794 521 Q843 488 850 427 Q877 606 743 702 Q819 603 794 521`)
  fill(W,`M749 251 C739 348 835 392 752 518 Q777 508 792 478
    C777 549 802 592 739 673 Q780 648 805 608
    C758 714 619 716 679 866 C639 683 879 793 871 437 Q878 298 749 251`)
  fill(L,`M769 302 Q842 421 782 503 Q844 443 769 302 Z M814 407 Q843 536 764 643 Q840 584 814 407 Z
    M847 431 Q866 654 710 719 Q843 665 847 431`)
  fill(K,`M852 509 C848 655 779 683 709 739 C792 689 860 641 852 509`)
  g.restore()
  drift(859,451,.038,2.2)
  fill(W,`M860 450 C926 714 687 688 702 853 Q705 884 739 918 Q633 821 758 723 Q861 644 860 450`)
  g.restore()
  drift(944,356,.052,3.1)
  fill(W,`M934 348 C997 288 1067 401 1148 404 Q1194 405 1215 365
    Q1206 410 1151 415 C1055 430 1029 324 934 348`)
  fill(L,`M997 339 Q1092 394 1118 398 Q1065 389 997 339`)
  g.restore()
  drift(957,380,.039,1.65)
  fill(W,`M944 371 C1107 373 1169 727 1482 472 C1171 747 1094 402 944 383`)
  g.restore()

  // Near horn. Contrasting planes and stepped barbs replace surface shading.
  fill(K,`M818 250 Q858 221 873 168 Q897 153 917 105 Q976 27 1039 25 Q971 88 982 182
    L993 211 976 237 984 263 960 283 962 312 941 335 873 334 Z`)
  fill(W,`M824 247 Q855 233 868 199 Q881 197 882 170 Q894 164 905 141 Q921 131 927 102
    Q944 95 949 79 Q990 35 1032 31 Q1013 49 1009 69 Q989 85 994 102 Q979 124 984 141
    Q974 163 980 183 Q974 203 987 211 Q969 234 978 262 Q952 282 956 311 L931 330 870 327 Z`)
  fill(L,`M954 76 Q957 102 937 134 Q941 156 914 181 Q925 210 900 240 Q909 296 880 319 L935 326
     L953 301 962 269 974 258 970 238 982 212 972 195 976 170 978 133 993 100 990 91 1019 39 Z`)
  fill(V,`M913 318 L940 293 950 262 963 247 966 229 953 207 965 197 967 174 954 144 968 128 975 90 1016 44
     Q973 110 975 174 L985 212 973 243 975 264 954 285 954 304 930 329 Z`)
  fill(K,`M948 79 Q972 61 1008 69 Q981 59 948 75 Z M923 105 Q965 86 994 102 Q966 83 923 101 Z
    M904 143 Q955 121 984 146 Q961 116 906 138 Z M881 175 Q933 146 978 187 Q950 146 883 170 Z
    M866 202 Q914 182 944 211 L985 211 946 216 Q919 188 869 207 Z
    M843 230 Q880 221 905 246 L976 262 904 250 Q883 225 843 234 Z
    M851 291 Q872 265 903 285 L958 296 902 289 Q872 272 851 296 Z`)

  // Pointed ear, cord loop, tassel.
  fill(K,`M876 438 Q917 405 1029 424 L950 470 905 492 882 482 Z`)
  fill(W,'M873 449 Q923 406 1017 426 L952 457 Q879 507 873 449')
  fill(V,'M883 451 Q937 422 1003 429 L957 441 925 464 891 475 Z')
  fill(L,'M887 466 Q931 431 979 435 L948 445 924 473 884 481 Z')
  fill(W,'M853 374 Q890 415 872 515 Q897 462 897 416 L875 385 Z')
  
  g.save();g.translate(920,398);g.rotate(a-tilt);g.translate(-920,-398)
  stroke(K,6,'M914 392 L915 447 921 479 928 440 928 392')
  stroke(L,2,'M914 392 L915 447 921 479 928 440 928 392')
  for(const y of [428,446,461,475,523]){dot(921,y,6,K);dot(921,y,3.2,W)}
  dot(921,500,18,K);dot(921,500,14,W);dot(921,500,9,V);dot(921,500,5,K)
  
  line(g,K,4,'M920 523V535')
  const jewel='M920 541 C904 520 879 544 898 561 C910 574 916 574 920 581 Q945 565 947 550 C948 536 929 526 920 541 Z'
  line(g,K,6,jewel);fill(W,jewel)
  g.save();g.globalAlpha*=heart;fill(R,jewel);g.restore()
  g.restore()
  art.pin(g)
  g.restore()
}
// The distal joint of the nearest index finger is also the light anchor.
// Each finger has its own curl, knuckles and rounded taper.
function digits(curls,far){
 return curls.map((k,j)=>{
   const a=rad*([-32,-17,-7,5][j]+k*[19,23,16,17][j])
   const b=a+rad*(k*[47,58,61,53][j]+[12,9,5,2][j])
   const c=b+rad*(k*34+6)
   const len=[34,45,50,52][j]*(far?.94:1)
   const root=[[32,-13],[39,-8],[44,-1],[44,9]][j]
   const joint=offset(root,a,len*.47)
   const mid=offset(joint,b,len*.30)
   const tip=offset(mid,c,len*.23)
   return [root,joint,mid,tip]
 })
}
function fingers(g,rig,far){
 const {wrist:[x,y],ang,handShape,curl,settle}=rig
 const F=far?L:W
 g.save();g.translate(x,y);g.rotate(ang)
 const palm='M-11 -12 Q9 -10 24 -17 Q39 -22 48 -10 L49 11 Q40 24 22 18 Q8 11 -11 13 Z'
 line(g,K,4,palm);paint(g,F,palm)
 const digit=(P,r,c)=>{
   const rail=side=>P.map(([x,y],i)=>{
     const p=P[Math.max(i-1,0)],q=P[Math.min(i+1,3)]
     const a=atan2(q[1]-p[1],q[0]-p[0])
     return offset([x,y],a+side*PI/2,r[i])
   })
   const u=rail(-1),v=rail(1)
   const a=atan2(P[3][1]-P[2][1],P[3][0]-P[2][0])
   const tip=offset(P[3],a,3.9)
   const bend=L=>[mix(L[2][0],(L[1][0]+L[2][0])*.5,settle),mix(L[2][1],(L[1][1]+L[2][1])*.5,settle)]
   const d=settle<=0?new Path2D(`M${u[0]} Q${u[1]} ${u[2]} L${u[3]} Q${tip} ${v[3]} L${v[2]} Q${v[1]} ${v[0]} Z`):new Path2D(`M${u[0]} Q${u[1]} ${bend(u)} Q${u[2]} ${u[3]} Q${tip} ${v[3]} Q${v[2]} ${bend(v)} Q${v[1]} ${v[0]} Z`)
   line(g,K,3,d);paint(g,c,d)
 }
 for(let j=0;j<4;j++)digit(handShape[j],[6,5.4,4.3,3.1],j===0?L:F)
 paint(g,F,'M3 -7 Q24 -18 40 -15 L46 13 Q35 18 21 16 L7 10 Z')
 const tip=[62+5*curl,36-7*curl]
 const thumb=new Path2D(`M13 14 Q24 22 36 24 Q46 25 ${tip[0]-6} ${tip[1]-1} Q${tip[0]} ${tip[1]+2} ${tip} Q${tip[0]+2} ${tip[1]-5} 52 22 L38 14 L31 7`)
 line(g,K,3.1,thumb);paint(g,F,thumb)
 g.restore()
}
function arm(g,h,far){
 const {t,F,gust}=h
 const rig=far?h.back:h.front
 const {elbow:[ex,ey],wrist:[wx,wy],shoulder:[sx,sy]}=rig
 const fill=(c,d)=>paint(g,c,d)
 const P=(s)=>new Path2D(s),white=far?L:W
 // Hinged upper sleeve. All lengths are measured between the animated joints.
 const a=atan2(ey-sy,ex-sx),len=hypot(ex-sx,ey-sy)
 g.save();g.translate(sx,sy);g.rotate(a-PI/2)
 const u=P(`M-38 5 C-34 -43 33 -47 40 14 L35 ${len-11} Q0 ${len+52} -30 ${len+6} Z`)
 line(g,K,5,u);fill(white,u)
 fill(L,'M-34 1 Q-26 -26 9 -27 Q-16 -26 -19 48 L-34 37 Z')
 g.restore()
 // Floating oversleeve, suspended from the elbow.
 g.save();g.translate(ex,ey);g.rotate(-.13-follow(h.phase-(far?.086:0))*(1-F)+.06*sin(t*2.1+(far?1:0))+.09*F)
 const cloth='M-49 -17 C-39 67 -70 102 -17 144 C59 216 -15 264 109 342 Q64 294 96 277 C148 249 51 184 98 145 C138 113 52 82 65 43 Q73 -39 43 -58 Z'
 line(g,K,5,cloth);fill(gradient(g,-62,5,99,102,white,white,far?V:L),cloth)
 fill(V,'M-24 19 Q-49 102 -8 137 C82 223 -19 238 109 342 Q60 304 96 277 C90 300 27 221 51 183 Q62 156 -1 124 Q-32 95 -24 19 Z')
 fill(L,'M2 2 Q-2 86 39 113 Q62 154 73 221 Q67 154 60 128 Q56 107 37 98 Q9 63 2 2 Z')
 fill(white,'M59 18 Q74 79 92 91 Q126 119 97 144 Q110 114 60 90 Q20 65 59 18')
 line(g,K,2,'M-36 100 Q-43 146 25 152 Q56 156 51 183 M51 214 C70 240 99 240 95 276')
 g.restore()
 g.save();g.translate(sx,sy);g.rotate(a-PI/2)
 const sleeve=P(`M-41 39 Q1 16 46 49 C39 98 80 ${len-46} 58 ${len+42} Q2 ${len+29} -49 ${len+62} C-68 ${len-4} -27 98 -41 39 Z`)
 line(g,K,4,sleeve);fill(gradient(g,-39,65,55,len,white,white,L),sleeve)
 fill(V,'M-41 39 Q1 16 46 49 L46 69 Q2 43 -40 61 Z')
 fill(K,'M-42 36 Q1 11 46 47 L46 53 Q2 18 -40 42 Z')
 fill(L,'M-40 43 Q-2 25 46 54 L45 61 Q-3 36 -40 53 Z')
 line(g,K,3,'M-38 61 Q2 41 46 68')
 fill(K,'M5 23 L23 44 L6 74 L-12 47 Z')
 fill(W,'M5 28 L18 44 L6 66 L-7 47 Z')
 fill(V,'M6 31 L14 45 L7 59 L-3 46 Z')
 g.restore()
 const d=hypot(wx-ex,wy-ey),b=atan2(wy-ey,wx-ex)
 g.save();g.translate(ex,ey);g.rotate(b)
 const fore=P(`M-7 -27 Q34 -35 ${d-28} -16 L${d+10} -13 L${d+10} 14 Q${d*.64} 18 18 36 Q-43 46 -28 -13 Q-25 -21 -7 -27 Z`)
 line(g,K,5,fore);fill(white,fore)
 fill(L,P(`M-17 18 Q0 43 35 27 L${d-9} 10 Q${d*.74} 8 15 21 Q-11 28 -17 18`))
 const cuff='M60 -37 L49 -52 Q-77 -27 -48 55 Q-9 65 57 31 L49 22 Q8 45 1 26 Q-10 -9 60 -37 Z'
 line(g,K,4,cuff);fill(gradient(g,-49,0,60,0,far?V:L,white),cuff)
 fill(V,'M-49 37 Q-1 36 49 -52 L60 -37 Q7 -18 1 26 L1 33 Q-31 53 -49 37')
 g.restore()
 circle(g,wx,wy,15,white)
 fingers(g,rig,far)
 g.save();g.translate(wx,wy);g.rotate(b);g.translate(-13,0)
 fill(K,'M-14 -20 L5 -19 L15 3 L6 18 L-12 23 L-2 0 Z')
 fill(L,'M-10 -17 L4 -16 L10 2 L4 15 L-6 19 L0 0 Z')
 fill(white,'M0 -11 L7 0 L2 11 L-2 1 Z')
 g.restore()
}
function solo(g,opts={}){
 const h=pose(opts)
 const old=[W,L,V,K]
 if(opts.dark)[W,L,V,K]=['#1D1939','#4A3C84','#866AE2','#0E0B19']
 g.save();g.lineJoin='round';g.lineCap='round'
 try{
   plume(g,h,true);mane(g,h,false);plume(g,h,false)
   paint(g,V,'M-5 180 Q93 184 158 230 Q135 237 125 338 Q65 284 -3 306 Z')
   paint(g,L,'M-7 197 L162 248 Q111 243 76 259 Q38 267 -6 299 Z')
   paint(g,gradient(g,-105,-115,142,161,L,V,L),'M-99 -139 Q-99 -222 29 -184 C184 -146 130 102 287 161 Q187 170 137 119 Q150 236 95 313 Q85 213 -27 118 Q-48 72 -89 63 Z')
   arm(g,h,true);gown(g,h)
   mane(g,h,true)
   paint(g,L,'M2 -104 C111 -96 98 90 129 138 Q162 188 242 199 Q153 209 120 174 C79 121 75 37 31 -15 Z')
   paint(g,W,'M14 -89 C103 -76 73 95 124 149 C53 82 92 15 14 -89')
   paint(g,W,'M-4 7 C89 40 65 151 101 209 Q151 298 294 277 Q223 324 117 266 Q199 385 253 378 C99 358 69 260 76 177 Q66 61 -4 7')
   paint(g,L,'M56 95 Q67 257 124 279 Q101 270 72 179 Q79 219 56 95')
   face(g,h.t,h.tilt,h.a,opts.heart??1)
   arm(g,h,false)
 }finally{g.restore();[W,L,V,K]=old}
}
solo.anchor=(opts={})=>{ const {pin,hand,tilt,a,front,back}=pose(opts);return {pin,hand,tilt,a,front,back} }
module.exports=solo
