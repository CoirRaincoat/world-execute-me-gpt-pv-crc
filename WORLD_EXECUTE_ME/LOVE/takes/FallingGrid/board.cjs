'use strict'
const {S,cue}=require('../../src/space5.cjs')
const {PI,sin,cos,hypot,atan2}=Math
const deg=PI/180

// Coordinates in the original 1600 x 900 drawing. One large square is the
// final centre offset of a lobe. The tiny subdivisions are quarter squares.
module.exports=function board(g,f){
 // Reveal the paper through the open centre of the descending wheel.
 // Only the drafting lines change opacity. The drawing pivots still wait
 // for the actual anchors to arrive, as in the grey-line shot.
 const fade=1-S(741,758,f)
 if(f<=625 || !fade)return
 let alpha=fade
 const form=cue(674,733,f,.48,.43), pivot=(1-form)*.34*sin(PI*(f-648)/70)
 const x=276-144*form, y=-38*form
 const radius=39+155*S(650,684,f)-65*form
 const tip=240
 const extend=S(666,700,f), align=S(678,715,f), lock=S(705,734,f)
 g.save()
 g.translate(800,450)
 // Keep the incoming ivory sheet, including its original light falloff.
 // Fade the graphite alone. The scale is quieter than the compass strokes.
 g.strokeStyle='#808080';g.lineCap='butt'
 function pen(w,a,dashes=[]){
   g.globalAlpha=.365*alpha*a;g.lineWidth=w;g.setLineDash(dashes);g.beginPath()
 }
 function ray(a,b,c,d){g.moveTo(a,b);g.lineTo(c,d)}
 function cross(a,b,r){ray(a-r,b,a+r,b);ray(a,b-r,a,b+r)}
 function arc(a,b,r,lo,hi){g.moveTo(a+r*cos(lo),b+r*sin(lo));g.arc(a,b,r,lo,hi)}
 // Fade upward from the landing area. This avoids laying a new texture
 // over the space above the wheel when its outer rim is still visible.
 if(f<648){
   const wash=g.createLinearGradient(0,-450,0,450)
   for(let i=0;i<=8;i++){
     const t=i/8, k=S(635-11*t,648-11*t,f)
     wash.addColorStop(t,'rgba(128,128,128,'+k+')')
   }
   g.strokeStyle=wash
 }
 for(const bold of [false,true]){
   pen(bold?1.9:1.12,bold ? .53*S(625,644,f) : .32*S(631,651,f))
   for(let i=-25;i<=25;i++)if((i%4===0)===bold){
     ray(i*33,-480,i*33,480)
     ray(-840,i*33-38,840,i*33-38)
   }
   g.stroke()
 }
 pen(2.15,.52*S(632,654,f))
 for(let a=-6;a<=6;a++)for(let b=-3;b<=3;b++)cross(132*a,132*b-38,6)
 g.stroke()
 // Cut-mark subdivisions on the horizontal reference through both centres.
 pen(1.48,.73*S(639,665,f))
 for(let i=-121;i<=121;i++){
   if(i%5===0)continue
   const r=i%5===2?5:3.5
   ray(6.6*i,-38-r,6.6*i,-38+r)
 }
 g.stroke()
 // Rejoin the existing compass pass without shifting the heart animation.
 if(f<=652){g.restore();return}
 alpha=fade*S(652,679,f)
 // At 55:61 the diagonals touch the final cubic at the very tip. Extend
 // through it like the pencil overshoot on a working drawing.
 for(const side of [-1,1]){
   g.save();g.scale(side,1)
   const a=atan2(61,55),u=cos(a),v=sin(a)
   pen(1.65,.69*extend)
   ray(-230*u,tip+230*v,1030*u,tip-1030*v);g.stroke()
   pen(1.24,.54*extend,[9,7])
   ray(0,-38,925,-38-925);ray(0,-38,925,-38+925);g.stroke()
   g.restore()
 }
 // Use the actual centres of the moving dials. The compass opens to the
 // distance from the needle to the point at which the threads will meet.
 g.save()
 g.rotate(pivot)
 const r=hypot(x,tip-y), end=atan2(tip-y,-x)
 for(const side of [-1,1]){
   g.save();g.scale(side,1)
   const start=-54*deg, travel=start+(end-start)*extend
   pen(2.05,.93*extend)
   arc(x,y,r,start,travel);g.stroke()
   pen(1.25,.85*extend)
   arc(x,y,r+15,start,Math.min(travel,63*deg));g.stroke()
   pen(1.65,.92*extend)
   for(let j=-54;j<=63 && j*deg<travel;j+=2){
      const z=j*deg,h=j%10===0?19:8
      ray(x+(r+15)*cos(z),y+(r+15)*sin(z),x+(r+15-h)*cos(z),y+(r+15-h)*sin(z))
   }
   g.stroke()
   pen(1.62,.9*align,[12,5,2,5])
   ray(x,y-235,x,y+203);ray(x,y,0,tip);g.stroke()
   pen(2.4,.98)
   cross(x,y,15);arc(x,y,6,0,2*PI);g.stroke()
   pen(1.88,.97*extend)
   arc(x,y,radius,0,2*PI);g.stroke()
   g.restore()
 }
 g.restore()
 pen(2.05,.97*align)
 cross(0,tip,22);arc(0,tip,11,0,2*PI)
 ray(-316*lock,tip,316*lock,tip)
 g.stroke()
 g.restore()
}
