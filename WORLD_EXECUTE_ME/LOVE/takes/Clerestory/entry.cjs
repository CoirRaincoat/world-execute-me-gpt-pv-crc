'use strict'
// The tip of the old cursor is the write inhibit. All coordinates are
// relative to this contact, including the pointed arch above it.
const {S,E,gate,rand,fade,glow,path,star,clamp,mix}=require('../Refract/paint.cjs')
const {family}=require('../Runtime/type.cjs')
const {sin,cos,exp,abs,min,PI}=Math
const font='700 48px "'+family+'"'
const gold='#ffc16d', pale='#fff7c9', copper='#ff9155', red='#ff5136', lilac='#baa0fb'
const flashPalette=['#ff6945','#ff8050','#ff9c68','#ffb980','#ffd39a','#ffe3a6','#ffefbf',pale]
const peak=(x,t,w)=>exp(-(((x-t)/w)**2))
function aperture(f){
 const a=E(44,121,f),b=E(115,211,f),d=E(209,257,f)
 const k=.74+.07*E(12,70,f)+.041*peak(f,88,4.7)+.21*E(78,130,f)+.305*E(123,217,f)+1.2*d
 const x=800+241*a-396*b-620*d
 const y=430-83*a+9*b+214*d
 const h=-.04*a-.057*gate(96,157,166,212,f)+.079*b+.175*d
 return {x,y,h,k}
}
const scaleAt=f=>aperture(f).k
const scan=f=>.63*clamp((f-148)/28)+.37*S(148,176,f)
function point(f){
 const {k,x,y,h}=aperture(f)
 const dx=3.5*78*(2*scan(f)-1)*E(127,148,f)
 const dy=9*S(127,148,f)-24*gate(127,137,137,148,f)+79*E(197,209,f)
 return [x+k*(dx*cos(h)-dy*sin(h)),y+k*(dx*sin(h)+dy*cos(h))]
}
function glyph(g,x,y,size,ch,col,a=1,h=0,sx=1){
 if(a<.012||size<2)return
 g.save()
 const scale=size/48,c=scale*cos(h),s=scale*sin(h)
 g.transform(c*sx,s*sx,-s,c,x,y)
 g.fillStyle=col
 g.globalAlpha*=min(1,a)
 g.fillText(ch,0,0)
 g.restore()
}

// The grid is dense near the lens. Each stroke of the incoming zero
// is made of zeroes which remain individually addressable on rejection.
const incoming=[],stored=[]
for(let j=-10;j<=10;j++)for(let i=-8;i<=8;i++){
 const x=i*10,y=j*11
 const outside=(abs(x)/78)**2.35+(abs(y)/113)**2.35
 const inside=(abs(x)/45)**2.4+(abs(y)/78)**2.4
 if(outside<=1&&inside>=1)incoming.push({x,y,i,j,id:incoming.length})
 if((j<=-5&&j>=-9&&i>=-6&&i<=0&&abs(i+j+11)<=2)
    ||abs(i-.5)<=1.5||j>=8&&abs(i)<=6)stored.push({x,y,i,j,id:stored.length})
}
function strike(g,f){
 if(f<28||f>143)return
 const enter=E(36,58,f)
 const fall=clamp((f-48)/39)
 const recoil=E(88,120,f)
 const press=peak(f,88,4.7)
 const top=-305+183*(.3*fall+.7*fall*fall)-174*recoil
 const y=top-14
 const strength=enter*(1-S(97,126,f))
 const stop=gate(61,80,103,130,f)
 const hit=peak(f,89,4)
 for(const s of [-1,1]){
   // The enable contact is interrupted at the crossing. Both end stops
   // arrive before the last row of zeroes touches the conductor.
   const z=164*(1-stop)
   fade(g,gate(36,59,104,133,f),()=>{
     const rail=[[s*512,-44],[s*329,-44],[s*306,-21],[s*z,-21]]
     path(g,rail,'#e5755566',6)
     path(g,rail,hit>.35?pale:gold,2.1)
     for(let j=0;j<19;j++){
       const t=j/19, x=mix(z+6,301,t)
       const flash=peak(x,(f-87)*22,57)
       glyph(g,s*x,-35,22,j===0?'|':'=',flash>.2?pale:copper,.73+flash)
     }
     for(let j=0;j<10;j++)glyph(g,s*(345+j*16),-61,22,s>0?'<':'>',gold,.45+.49*stop)
     glyph(g,s*(z+16),-20,46,'|',pale)
     glow(g,s*(z+18),-20,120,93,copper,.17+.54*stop)
   })
   for(let j=0;j<18;j++){
     const yy=-455+((j*23+4*f)%414)
     const power=peak(yy,y,131)
     glyph(g,s*131,yy,22,'>',power>.52?copper:lilac,strength*(.14+.8*power),PI/2)
   }
 }
 glow(g,0,y,228,210,'#0d0924',.7*strength)
 glow(g,0,y,188,213,red,.53*strength)
 glow(g,0,-22,558,24,copper,.85*hit)
 glow(g,0,-22,278,5,pale,.97*hit)
 for(const {x,j,i,y:dy,id} of incoming){
   const a=rand(120+id), b=rand(221+id)
   const t=S(93+a*7,125+a*16,f)
   const side=i<0?-1:i>0?1:j%2?-1:1
   const xx=x*(1+.23*press)+side*t*(177+b*328)
   const yy=y+dy*(1-.12*press)+t*(-121+392*a)+11*press
   const opacity=enter*(1-S(.17,.96,t))
   const tone=flashPalette[min(7,Math.round(7*press)+(id%4===0?2:0))]
   glyph(g,xx,yy,18+3*press+7*t,'0',tone,opacity,side*t*(a-.5)*7,1.02)
 }
}

// Read out the byte from the low end. The high zeroes never overwrite
// the stored one. The blocked sweep leaves each bit legible. Gold follows the return read.
function readout(g,f){
 const open=E(105,144,f), wake=E(30,56,f)
 const contact=peak(f,88,5), back=peak(f,100,7), relight=peak(f,201,7)
 const off=gate(150,181,185,209,f)
 const tail=E(210,242,f)
 const pitch=78
 const xe=3.5*pitch*open
 const yc=mix(131,88,open)-38*tail
 const height=1-.59*open+.085*back
 const out=1-S(213,240,f)
 const keep=peak(f,178,6)
 const one=(1-.15*off+.56*keep)*out
 const tap=gate(115,140,206,242,f)
 // Open bus. The cursor and selected digit share the read head.
 const u=gate(112,141,205,228,f)
 fade(g,u,()=>{
   const origin=xe-pitch*7
   glow(g,0,yc,555,225,'#08041d',.82)
   glow(g,0,yc,408,110,'#120a22',.79)
   const nz=E(195,214,f),amber=peak(f,177,9)
   glyph(g,origin-87,yc,80,'>',lilac,.85*(1-nz))
   const xs=xe+65
   glow(g,xs,yc+1,26,65,copper,.46*amber)
   glyph(g,xs,yc,95,'|',amber>.27?gold:pale,.84*(1-nz))
   const read=E(142,151,f)*(1-S(191,211,f))
   for(let j=0;j<8;j++){
     const x=xe-pitch*j
     const a=peak(f,175-j*3.8,4),b=peak(f,187+j*2.15,3.5)
     glyph(g,x,yc+87,17,'D'+j,b>.2?gold:lilac,read*(.44+.38*a+.43*b))
     glyph(g,x,yc-80,19,'·',lilac,read*(.37+.6*b))
   }
 })
 for(let j=7;j>0;j--){
   const x=xe-pitch*j-29*(1-open), y=yc
   const on=S(112+2.75*j,121+2.75*j,f)
   // Seven surviving fragments from the rejected 0 load the high bits.
   const born=95+1.24*j,end=121+2.75*j
   if(f>born&&f<end){
     const w=E(born,end,f)
     const sx=(j-4)*18
     const bend=sin(w*PI)
     const px=mix(sx,x,w)-(23*j-60)*bend
     const py=mix(-115-6*j,y,w)-153*bend*(.47+.077*j)
     const a=S(born,born+6,f)*(1-on)
     glow(g,px,py,41,47,copper,.35*a)
     glyph(g,px,py,18+65*w,'0',w>.8?pale:gold,a,-.54*bend)
   }
   // The attempted clear only darkens the cells. No second write.
   const a=on*(1-.61*gate(147+3.75*(7-j),153+3.75*(7-j),184+2.15*j,190+2.15*j,f))
   const moving=peak(f,120+j*2.75,5)
   const pulse=peak(f,187+2.15*j,3.2)
   if(on<.01)continue
   fade(g,a*out,()=>{
      const r=(1+.07*moving+.13*pulse)*(.34+.66*on)
      const light=moving+pulse
      glow(g,x,y,110,105,copper,.38*light)
      glyph(g,x,y,105*r,'0',pulse>.21?pale:moving>.41?gold:'#decaff',.96)
      
   })
 }
 // The erase stroke advances across existing bits and stalls at bit 0.
 for(let j of [0,1]){
   const t=j?clamp((f-187)/15):scan(f)
   const a=gate(0,.17,.94,1,t)
   const x=pitch*3.5*(j?1-2*t:2*t-1)
   glow(g,x,yc,45,180,j?gold:red,a*.76)
   glow(g,x,yc,5,97,pale,a)
 }
 const brightness=wake*one
 glow(g,xe,yc,144+53*back,162+43*back,copper,brightness*(.31+.34*back+.39*relight+.31*keep))
 const solid=S(117,143,f)
 // Give the tiny glyphs a shared warm edge so that a downsampled frame
 // retains the narrow vertical stroke between consecutive rows of ones.
 fade(g,.29*(1-solid)*brightness*S(37,53,f),()=>{
   g.translate(xe,yc)
   g.scale(height*(.11+.89*wake),height*(1-.05*contact))
   path(g,[[-65,-71],[-15,-114],[24,-114],[24,84],[64,84],[64,114],[-64,114],[-64,84],[-14,84],[-14,-75],[-65,-41]],gold)
 })
 if(solid<.999)for(const {x,y,id} of stored){
   const a=(1-solid)*brightness*S(32+abs(y)*.079,51+abs(y)*.042,f)
   const xx=xe+x*height*(.11+.89*wake)
   const yy=yc+y*height*(1-.05*contact)
   glyph(g,xx,yy,height*18.5,'1',id%5===1?gold:pale,a)
 }
 glyph(g,xe,yc,114*(1+.06*relight+.15*keep),'1',pale,solid*brightness)
}

function entry(g,f){
 if(f<10||f>=248)return
 const hit=peak(f,88,4.7)
 const k=scaleAt(f)
 g.save()
 g.textBaseline='middle'
 g.textAlign='center'
 g.font=font
 const a=aperture(f)
 g.translate(a.x,a.y)
 g.rotate(a.h)
 g.scale(k,k)
 glow(g,0,15,610,615,'#0c0821',.78*gate(26,51,187,228,f))
 glow(g,0,54,413,429,'#0f071d',.64*gate(34,62,188,228,f))
 strike(g,f)
 readout(g,f)
 g.restore()
 if(f>=54&&f<210){
   const [x,y]=point(f)
   const r=20+14*hit+9*peak(f,178,4)-5*gate(112,139,162,181,f)-8*S(197,206,f)
   star(g,x,y,r,true)
 }
}
entry.point=point
entry.aperture=aperture
module.exports=entry
