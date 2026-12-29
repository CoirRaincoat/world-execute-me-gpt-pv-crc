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
const scaleAt=f=>.74+.07*E(12,70,f)+.047*peak(f,88,4.7)+.05*E(82,135,f)+.14*E(171,210,f)
const scan=f=>.63*clamp((f-148)/28)+.37*S(148,176,f)
function point(f){
 if(f>=209)return [1073,518]
 const k=scaleAt(f)
 const x=3.5*78*(2*scan(f)-1)*E(127,148,f)
 const y=9*S(127,148,f)-24*gate(127,137,137,148,f)+79*E(197,209,f)
 return [800+k*x,430+k*y]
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

// The circuit has two concentric conductors. Each is a continuous run
// from the apex down to a port under the stored bit. Time is measured
// by distance along the wire instead of by segment index.
function route(offset){
 const r=649.259259+offset, cx=109.259259
 const arc=Math.acos(cx/r)
 const wire=[]
 function add(x,y,a){
   const prev=wire[wire.length-1]
   const d=prev?prev.d+Math.hypot(x-prev.x,y-prev.y):0
   wire.push({x,y,a,d})
 }
 for(let j=0;j<=70;j++){
   const h=arc*(1-j/70)
   add(r*cos(h)-cx,160-r*sin(h),PI/2-h)
 }
 const w=540+offset, foot=299+offset*.34
 for(let j=1;j<=10;j++)add(w,mix(160,foot,j/10),PI/2)
 for(let j=1;j<=10;j++)add(w-j*10,foot+j*10,3*PI/4)
 for(let j=1;j<=34;j++)add((w-100)*(1-j/34),foot+100,PI)
 return wire
}
const ribs=[-77,-46,-20,0,27,69].map(route)
function vault(g,f){
 const hit=peak(f,89,4.4), read=peak(f,201,8)
 const onset=S(10,48,f)
 const entry=E(198,229,f)
 const asleep=gate(154,183,187,210,f)
 for(const s of [-1,1]){
   for(let i=0;i<ribs.length;i++){
     const w=ribs[i]
     const main=i===3
     const lit=main||i===1
     const tr=w.map(p=>[s*p.x,p.y])
     path(g,tr,main?'#9464a236':lit?'#9266ba33':'#6f51b624',main?31:15)
     path(g,tr,main?'#ffb27d96':'#c4a7fc53',main?1.75:1)
     for(let j=0;j<w.length;j++){
       if(s<0&&(j===0||j===w.length-1))continue
       const {x,y,a,d}=w[j]
       const u=d/w[w.length-1].d
       const light=peak(u,(f-85-i)*.036+.34,.1)+peak(u,1-(f-187+i)*.042,.15)
       const on=.23+.7*S(.03,.86,onset-.4*abs(.48-u))
       const ch=main?(j%9===0?'+':'='):i===1?(s>0?'}':'{'):i===0?(j%5===0?'1':'0'):i===2?':':i===4?'|':j%4===0?'*':'.'
       const intensity=(lit?.88:.53)*(1-.71*asleep)*on+.9*light+.17*entry
       const col=light>.25||main&&j%9===0?pale:main?gold:i===0?copper:lilac
       glyph(g,s*x,y,(main?26:i===1?19:14)+5*light,ch,col,intensity,s*a)
       if(j%7===0)glow(g,s*x,y,64,69,copper,.45*light+.09*read)
     }
   }
   // The pair of leads changing state is physically joined to the vault.
   const segment=[[0,283],[39,321],[347,321],[427,241],[427,-111],[372,-166],[308,-166]]
   const tap=segment.map(([x,y])=>[s*x,y])
   path(g,tap,'#ffab883d',1.1)
   for(let k=0;k<tap.length-1;k++){
     const [x,y]=tap[k],[dx,dy]=[tap[k+1][0]-x,tap[k+1][1]-y]
     const n=Math.ceil(Math.hypot(dx,dy)/13)
     for(let j=0;j<n;j++){
       const u=j/n,t=(k+u)/6
       const light=peak(t,(f-90)*.04,.17)+peak(t,1-(f-186)*.05,.2)
       const a=.52*(1-.72*asleep)
       glyph(g,x+u*dx,y+u*dy,16,j===0?'+':'>',light>.3?pale:gold,a+light,Math.atan2(dy,dx))
     }
   }
 }
 glow(g,0,0,553,104,copper,.32*hit)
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
 const top=-341+219*(.3*fall+.7*fall*fall)-174*recoil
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
 // A thin copper path continues to the base of the former cursor.
 fade(g,wake*(1-.64*off)*out,()=>{
   const wire=[[0,403],[0,283],[xe,283],[xe,yc+108*height]]
   path(g,wire,'#dc693855',10)
   path(g,wire,'#ffbd67b3',2.3)
   for(let j=-1;j<=1;j++){
     if(!j)continue
     for(let i=0;i<9;i++)glyph(g,j*17,292+i*14,13,'|',gold,.83)
   }
 })
 fade(g,tap,()=>{
   glow(g,0,yc,471,189,'#08051d',.9)
   for(const s of [-1,1]){
     const y=yc+s*79
     const begin=xe-pitch*(7*clamp((f-113)/24)+.8), end=xe+pitch*.8
     const left=[[-493,160*s],[-420,160*s],[begin,y],[end,y],[420,160*s],[493,160*s]]
     path(g,left,'#b897e96b',1.7)
     for(let j=-20;j<=20;j++){
       const t=(j+20)/40, x=mix(begin,end,t)
       const live=peak(t,(f-148)*.033,.105)+peak(t,1-(f-188)*.055,.14)
       glyph(g,x,y,20,j%5===0?'+':'=',live>.36?pale:gold,.61*(1-.72*off)+live)
     }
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
      for(let s of [-1,1])glyph(g,x,y+s*60,16,'|',gold,.76)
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
 if(f>210){
   const a=require('./cathedral.cjs').arch(f)
   g.translate(a.x,a.y)
   g.rotate(a.roll)
   g.scale(a.k,a.k)
   g.translate(0,-160)
 }else{
   g.translate(800,430)
   g.scale(k,k)
 }
 vault(g,f)
 glow(g,0,15,468,536,'#0c0821',.68*gate(32,53,187,228,f))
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
module.exports=entry
