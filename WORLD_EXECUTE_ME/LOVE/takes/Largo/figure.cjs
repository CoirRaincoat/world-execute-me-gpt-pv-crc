'use strict'
// The same white-dress profile and pin as the moon-sea shot, framed to the
// waist. A second set of trailing locks continues the close-up past its crop.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const dragon=require('../../src/dragon.cjs')
const blossom=require('../../src/blossom7.cjs')
const {sin,PI}=Math
const {E,S}=require('./draw.cjs')
const sheet=createCanvas(1280,1376),h=sheet.getContext('2d')
const paths=new Map()
const path=d=>{
 if(!paths.has(d))paths.set(d,new Path2D(d))
 return paths.get(d)
}
const fill=(c,d)=>{h.fillStyle=c;h.fill(path(d))}
const line=(c,w,d)=>{h.strokeStyle=c;h.lineWidth=w;h.stroke(path(d))}
const grad=(x,y,a,b,...stops)=>{
 const g=h.createLinearGradient(x,y,a,b)
 for(const [p,c] of stops)g.addColorStop(p,c)
 return g
}
function halo(c,x,y,r,color,amount){
 const q=c.createRadialGradient(x,y,0,x,y,r)
 q.addColorStop(0,color);q.addColorStop(.43,color+'60');q.addColorStop(1,color+'00')
 c.save();c.globalAlpha*=amount;c.fillStyle=q;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
const heart='M0 -11 C13 -35 39 -17 25 4 C18 15 7 20 0 27 C-7 20 -18 15 -25 4 C-39 -17 -13 -35 0 -11 Z'
function pendant(c,light){
 c.save()
 c.fillStyle='#412858';c.fillRect(918,521,6,25)
 c.translate(921,556)
 c.lineWidth=8;c.strokeStyle='#432144';c.stroke(path(heart))
 c.fillStyle='#FF5124';c.fill(path(heart))
 halo(c,0,0,68,'#FF8E53',.27+.5*light)
 halo(c,-4,-3,14,'#FFF9C3',.3+.61*light)
 c.restore()
}
function breeze(x,y,a,fn){
 h.save();h.translate(x,y);h.rotate(a);h.translate(-x,-y);fn();h.restore()
}
function drape(t,wind){
 const shade=grad(602,800,1046,1121,[0,'#E7DFFF'],[.39,'#A899EA'],[1,'#5851A8'])
 // Shoulder and the long cold-shoulder sleeve belong to the same shape.
 fill(shade,'M561 833 Q669 748 876 761 L1100 878 1079 1350 587 1347 Q641 1210 562 1060 Q498 960 561 833')
 fill('#EEE9FF','M748 807 Q534 830 516 926 Q500 985 553 1045 C653 1188 566 1229 570 1330 L655 1330 Q636 1197 689 1058 Z')
 fill('#BEB3FF','M588 848 C489 946 576 1045 632 1081 Q548 980 606 905')
 fill('#8170C4','M647 1019 C636 1161 604 1170 591 1304 Q580 1209 647 1019')
 line('#FCF3FD',5,'M560 886 C438 994 678 1034 556 1306')
 breeze(789,842,-.03*wind+.017*sin(t*1.6),()=>{
   fill('#E6E3FF','M704 853 C666 968 791 1112 697 1320 L1145 1320 C896 1150 974 919 864 852 Z')
   fill('#9C89DA','M711 916 C747 1068 933 1090 1012 1231 C877 1109 745 1112 711 916')
   fill('#C0B4F4','M762 1023 C900 1190 701 1223 680 1322 C750 1225 872 1164 762 1023')
   line('#F7F4FF',4,'M756 989 C821 1128 985 1078 1092 1280')
 })
}
function mane(t,wind){
 // Each strand has its own lag, drawing broad arcs through the apparent fall.
 const a=-wind*.13+.048*sin(t*1.7)
 breeze(1040,489,a,()=>{
   fill('#9585DE','M1008 415 C1265 669 1338 670 1480 568 C1382 733 1162 669 1008 415')
   line('#D0C1FF',3,'M1085 493 C1270 732 1435 561 1531 466')
   fill('#CAC0F9','M1072 535 C1190 783 1494 505 1527 685 C1479 551 1216 840 1072 535')
   line('#BBAAFF',2.6,'M1210 676 C1376 696 1464 550 1561 640')
 })
 breeze(1020,602,-wind*.08+.056*sin(t*1.65-1.4),()=>{
   fill('#A48CEB','M989 521 C1239 917 1394 605 1517 862 C1409 723 1268 953 989 521')
   fill('#ECEBFF','M956 547 C1190 853 1421 715 1535 947 C1408 797 1130 918 956 547')
   line('#C1B4FF',3.2,'M1089 686 C1285 894 1431 691 1547 854')
 })
 breeze(1005,736,-wind*.12+.046*sin(t*1.82-2.4),()=>{
   fill('#CFC6FF','M969 607 Q1081 827 1333 873 C1602 922 1416 1147 1329 1201 C1491 1011 1387 1007 1195 971 Z')
   fill('#8B7FD6','M1061 736 C1286 951 1559 864 1329 1201 Q1443 971 1165 942 Z')
   fill('#FAF1FF','M1082 811 C1298 947 1498 769 1552 1036 C1474 871 1357 1047 1082 811')
   fill('#F7F5FF','M978 785 C1085 997 1486 893 1311 1230 C1412 929 984 1123 978 785')
   line('#E6DAFF',3.2,'M1110 941 C1558 930 1306 1195 1153 1304')
 })
}
module.exports=function figure(g,f,{x,y,height,wind=0,light=1}){
 if(height<=0)return
 const t=(f-914)/31,beat=t*1.66+.83+.82*wind
 const nod=-.045-.078*E(929,970,f)+.065*E(979,1020,f)-.014*sin(1.24*t)
 const ink='#352461',white='#FFFCF6',silver='#D4CCFF',lilac='#9B85E6'
 h.resetTransform();h.clearRect(0,0,sheet.width,sheet.height)
 h.save();h.translate(-332,10);h.lineJoin='round';h.lineCap='round'
 mane(t,wind);drape(t,wind)
 h.save()
 h.clip(path('M438 -8 L1353 -8 L1493 491 C1377 605 1310 554 1203 545 Q1319 654 1462 619 Q1392 653 1284 645 C1377 680 1464 659 1545 749 Q1442 698 1309 722 Q1450 781 1512 857 Q1344 808 1265 823 C1366 861 1445 894 1490 968 Q1344 894 1163 864 L1110 931 799 914 628 899 506 959 Z'))
 dragon.withPin(h,blossom.pin,()=>dragon(h,beat,[white,silver,lilac,ink],c=>pendant(c,light)))
 h.restore()
 // Continue the shoulder past the edge of the portrait into the translucent drape.
 const silk=grad(616,804,573,1230,[0,white],[.46,'#E7E4FB'],[1,'#A598E0'])
 fill(silk,'M638 774 C544 854 507 884 512 964 C518 1025 588 1059 590 1135 Q598 1204 562 1321 L686 1323 C718 1164 663 962 724 836 L690 801 Z')
 fill('#B9ACF0','M669 775 C571 894 580 1046 678 1111 C594 1036 601 890 669 775')
 line('#F8F1FF',3,'M566 853 C442 1029 727 1033 568 1309')
 const sleeve=grad(699,904,1013,890,[0,'#FFFAF2'],[.29,'#E8DEFD'],[.53,'#C9BAED'],[1,'#9483D8'])
 fill(sleeve,'M699 909 Q823 774 957 874 C1057 913 919 1016 1116 1244 C898 1168 690 1140 699 909')
 fill('#A193DC','M708 922 Q835 827 954 878 C871 862 784 925 708 922')
 fill('#EEE6FF','M702 889 Q798 767 967 868 L976 888 Q820 813 699 924 Z')
 fill('#8370C6','M702 913 Q815 797 963 881 Q824 807 702 920 Z')
 fill('#B6A7DF','M709 923 C726 1083 851 1167 965 1186 C809 1134 777 1060 709 923')
 fill('#9A8CDA','M739 954 Q773 1030 840 1089 Q754 1051 739 954')
 line(ink,5,'M789 878 L825 822 873 878 829 912 Z')
 fill(white,'M792 878 L825 822 873 878 829 912 Z')
 fill('#8068CE','M802 876 L826 837 859 876 829 899 Z')
 fill(ink,'M810 873 L826 847 849 874 827 887 Z')
 line('#FFFAF3',3,'M829 909 L815 993 841 1079')
 line('#7568AE',3,'M830 909 L843 996 841 1079')
 fill('#FFF6FF','M826 984 L840 962 851 984 838 1004 Z')
 fill('#A99AE3','M1078 773 C1184 927 1265 862 1347 972 Q1288 911 1147 959 Z')
 breeze(952,674,-wind*.04+.02*sin(t*2.1),()=>{
   fill('#E6DFFF','M902 649 C897 876 1226 897 1113 1196 C1150 1016 936 989 902 649')
   fill('#BEB0F2','M912 664 Q931 877 1152 967 Q983 863 912 664')
   fill('#E7DEFD','M1068 746 C1175 979 1370 848 1419 1070 Q1409 927 1218 930 Q1114 921 1068 746')
   line('#FAF9FF',4,'M960 782 Q1000 845 1180 886 Q1360 929 1360 1074')
 })
 h.globalCompositeOperation='source-atop'
 h.fillStyle=grad(538,401,1330,714,[0,'#FFF5E724'],[.36,'#DFCDFA00'],[1,'#49389176'])
 h.fillRect(332,-10,1280,1376)
 if(light<1){
   h.globalAlpha=.92*(1-light);h.fillStyle='#5B489E';h.fillRect(332,-10,1280,1376);h.globalAlpha=1
 }
 const q=1220-870*S(914,997,f)
 h.globalAlpha=.65*sin(PI*S(914,997,f))
 h.fillStyle=grad(470,q,370,q+200,[0,'#FFFDE900'],[.46,'#FFFEEA'],[1,'#FFEFFF00'])
 h.fillRect(332,-10,1280,1376);h.globalAlpha=1
 h.globalCompositeOperation='destination-in'
 h.fillStyle=grad(1175,750,1514,750,[0,'#FFFFFF'],[.55,'#FFFFFFDD'],[1,'#FFFFFF00'])
 h.fillRect(332,-10,1280,1376)
 h.fillStyle=grad(850,700,930,1248,[0,'#FFFFFF'],[.33,'#FFFFFFD7'],[.62,'#FFFFFF59'],[1,'#FFFFFF00'])
 h.fillRect(332,-10,1280,1376)
 h.restore()
 const k=height/1260
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(nod)
 g.translate(-972,-(25+67*sin(nod)))
 halo(g,790,429,419,'#A289FF',.17+.22*light)
 halo(g,828,368,218,'#EEE9FF',.14+.14*light)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.drawImage(sheet,332,-10);g.restore()
}
