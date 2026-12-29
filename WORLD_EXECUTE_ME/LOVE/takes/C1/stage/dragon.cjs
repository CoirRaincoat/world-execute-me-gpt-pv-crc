const study=require('../gesture.cjs')
// GPT / 白翼礼服. All artwork built from planar vector silhouettes.
const {Path2D}=require('@napi-rs/canvas')
const W='#F8F7F2', L='#C3B5FF', V='#8563FA', K='#100F19'
const memo=new Map()
// Each sequence can give the same portrait its own pin without overriding
// its palette, chain, or older releases' artwork.
const pinLayer=new WeakMap()
function get(d){
  if(!memo.has(d))memo.set(d,new Path2D(d))
  return memo.get(d)
}

module.exports=function dragon(g,b=0,palette,pendant=null){
  const [W,L,V,K]=palette||['#F8F7F2','#C3B5FF','#8563FA','#100F19']
  const t=b*Math.PI/4
  const fill=(colour,d)=>{g.fillStyle=colour;g.fill(get(d))}
  const stroke=(colour,w,d)=>{g.lineWidth=w;g.strokeStyle=colour;g.stroke(get(d))}
  const dot=(x,y,r,colour)=>{g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
  // A transverse oscillation about the root of each hair group.
  function drift(x,y,a,phase){
    const r=a*Math.sin(t+phase)+a*.26*Math.sin(2*t+phase*2)
    g.save();g.translate(x,y);g.rotate(r);g.translate(-x,-y)
  }
  function smallKnot(x,y,size){
    g.save();g.translate(x,y);g.rotate(-.17);g.scale(size/62,size/62)
    const silk='M-15 8.66 L-15 -25.98 A30 30 0 1 1 30 0 L0 17.32'
    const bridge='M-15 0 L-15 -25.98 A30 30 0 0 1 15 -55.98'
    const loop=(p,w,c)=>{for(let i=0;i<6;i++){stroke(c,w,p);g.rotate(Math.PI/3)}}
    dot(0,0,49,K);loop(silk,16,K);loop(silk,10,W)
    for(let j=0;j<6;j++){
      stroke(K,16,bridge);stroke(W,10,bridge);g.rotate(Math.PI/3)
    }
    loop('M-15 8.66 L-15 -25.98 A30 30 0 0 1 37 -46.38',10,W)
    g.restore()
  }
  g.save()
  g.lineCap='round';g.lineJoin='round'

  const {pitch,trail}=study.head(b);g.save();g.translate(831,563);g.rotate(pitch);g.translate(-831,-563)
  // Backlit horn, separated from the foremost one by the crown.
  fill(L,`M753 231 Q769 209 758 199 Q775 188 777 171 Q792 165 796 151
    Q811 135 808 123 Q833 96 817 60 Q863 77 867 150 L881 208 Z`)
  fill(V,`M819 62 Q845 98 836 133 L849 126 836 145 854 163 844 194 876 189 862 123 Q857 80 819 62`)
  fill(K,`M821 93 Q840 86 851 98 Q838 91 821 96 Z M807 126 Q831 113 860 121 Q841 116 808 132 Z M790 154 Q812 141 840 146 L804 152 782 166 Z`)

  // The deep side of the mane. Each trailing lock has its own movement.
  drift(940,302,.025,.35)
  fill(V,`M811 287 C987 225 1124 331 1210 460 C1370 710 1510 460 1690 598
     C1570 541 1445 656 1321 635 C1548 736 1599 602 1704 612 L1760 998 696 1036
     Q833 926 785 688 Q822 540 811 287`)
  fill(K,`M1096 414 C1247 703 1469 531 1542 573 C1359 541 1227 710 1096 414`)
  fill(K,`M1282 588 C1432 666 1517 513 1694 556 L1694 577 C1541 518 1419 712 1282 588`)
  g.restore()
  drift(1031,370,.057,2.4)
  fill(L,`M1001 346 C1141 392 1162 533 1352 618 S1572 608 1680 689
    C1474 621 1458 765 1210 624 Q1108 565 1001 346`)
  fill(K,`M1220 561 C1335 662 1458 650 1577 656 C1483 652 1351 686 1220 561`)
  fill(W,`M1365 680 Q1428 687 1572 655 Q1512 677 1365 680`)
  g.restore()
  drift(928,502,.05,4.64)
  fill(L,`M912 435 C1048 539 950 655 1268 825 Q1451 909 1639 779
     C1532 901 1396 954 1242 890 C1458 1005 1531 844 1696 838 L1651 1065 859 1034 Z`)
  fill(K,`M1082 678 C1222 832 1350 970 1579 828 C1445 940 1244 937 1082 678`)
  g.restore()

  // Front of the far side hair and the void inside the jaw.
  fill(V,`M737 509 Q768 629 708 670 Q749 654 760 623 C724 731 826 802 727 916 L997 926 965 409 Z`)
  fill(L,`M735 558 Q751 626 698 655 Q754 645 761 564 Z`)
  fill(K,`M724 579 Q784 596 763 675 L859 645 916 452 Z`)

  g.restore()
  // Neck, high collar and shoulder. The black edge of the distant wing cuts the drape.
  fill(L,`M764 510 Q811 621 730 709 L618 847 590 948 1044 944 1018 681 922 535 Z`)
  fill(W,`M861 547 Q808 627 746 728 Q800 690 875 683 L878 611 Z`)
  fill(K,`M737 678 Q823 598 890 612 L936 747 762 771 710 731 Z`)
  fill(L,`M738 681 Q814 615 890 621 L914 658 Q821 637 737 706 Z`)
  fill(V,`M725 727 Q828 648 926 677 L949 713 756 770 Z`)
  fill(W,`M875 669 Q744 682 662 756 Q610 803 557 841 Q519 870 513 947 L1125 962 1064 803 Z`)
  fill(L,`M623 955 Q614 864 664 784 Q612 837 602 959 Z M680 799 Q725 716 842 694 Q736 720 680 799`)
  fill(V,`M705 927 Q701 833 771 778 Q848 717 928 783 L1068 949 Z`)
  fill(W,`M713 915 Q704 832 795 776 Q880 735 947 814 L1056 970 Z`)
  fill(K,`M730 921 Q710 875 765 833 Q860 765 956 877 L999 938 Z`)
  fill(L,`M713 933 Q758 835 832 842 Q910 839 969 921 Z`)
  fill(V,`M772 906 L830 813 895 914 847 887 832 872 818 888 Z`)
  fill(W,'M809 857 L830 820 851 857 830 881 Z')
  fill(K,'M817 855 L830 835 843 855 830 871 Z')

  g.save();g.translate(831,563);g.rotate(pitch);g.translate(-831,-563)
  // Main mass of white hair. Interior islands use the plate colour.
  fill(L,`M720 246 C767 164 867 130 980 197 C1106 273 1093 511 1230 661
     C1354 797 1508 750 1556 839 C1464 779 1354 854 1236 755
     C1225 855 1399 859 1432 992 L1008 989 Q844 777 875 490 Z`)
  fill(V,`M882 451 Q932 676 1022 821 L1063 954 1006 930 C889 797 848 719 882 451`)
  drift(959,335,.026,1.82)
  fill(W,`M875 208 C1036 176 1055 350 1158 491 C1281 660 1385 654 1551 744
     C1432 711 1303 772 1168 609 C1224 706 1373 771 1441 784
     C1248 777 1217 670 1109 644 C1013 517 962 351 875 208`)
  fill(V,`M1015 312 C1176 516 1128 621 1370 702 C1174 654 1129 500 1015 312`)
  fill(L,`M1042 363 Q1205 586 1311 640 Q1224 617 1042 363`)
  fill(K,`M1274 649 Q1425 711 1490 719 Q1390 715 1274 649`)
  g.restore()
  drift(973,480,.027,4)
  fill(W,`M963 414 C1041 502 1028 586 1109 660 C1220 759 1336 658 1506 969
      C1286 740 1235 870 1112 740 Q1170 841 1313 927 L1151 930 Q967 720 963 414`)
  fill(L,`M1026 539 C1097 747 1232 681 1367 811 C1214 699 1118 803 1026 539`)
  fill(K,`M1106 728 Q1185 836 1337 849 Q1240 862 1106 728`)
  fill(V,`M998 484 C1023 585 997 728 1177 834 C1050 809 979 655 998 484`)
  g.restore()
  drift(939,443,.021,2.09)
  fill(W,`M910 412 C989 461 957 629 1076 772 Q1126 827 1237 954 L1030 966
    C972 813 814 689 910 412`)
  fill(L,`M952 471 C938 592 971 745 1130 896 C1001 801 927 702 952 471`)
  fill(V,`M930 528 C892 688 980 756 1030 876 C944 745 886 692 930 528`)
  fill(K,`M967 529 C983 696 1014 750 1097 809 C1050 793 969 728 967 529`)
  g.restore()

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
  drift(920,398,.09,0);g.translate(920,398);g.rotate(trail-pitch);g.translate(-920,-398)
  stroke(K,6,'M914 392 L915 447 921 479 928 440 928 392')
  stroke(L,2,'M914 392 L915 447 921 479 928 440 928 392')
  for(const y of [428,446,461,475,523]){dot(921,y,6,K);dot(921,y,3.2,W)}
  dot(921,500,18,K);dot(921,500,14,W);dot(921,500,9,V);dot(921,500,5,K)
  if(pendant)pendant(g)
  else{
  fill(K,'M917 522 L926 522 945 614 901 614 Z')
  fill(W,'M918 527 L924 526 937 609 907 609 Z')
  fill(V,'M921 527 L924 530 934 609 926 609 Z')
  fill(K,'M918 540 L917 609 913 609 Z')
  stroke(K,3,'M926 525 Q966 594 937 588')
  }
  g.restore()
  if(pinLayer.has(g))pinLayer.get(g)(g)
  else smallKnot(920,355,61);g.restore()
  g.restore()
}
module.exports.withPin=function withPin(g,renderPin,scene){
  const before=pinLayer.get(g)
  pinLayer.set(g,renderPin)
  try{return scene()}finally{
    if(before)pinLayer.set(g,before)
    else pinLayer.delete(g)
  }
}
