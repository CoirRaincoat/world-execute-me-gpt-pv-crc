'use strict'
const {rect,circ,S,E,L,H}=require('../Legato/draw.cjs')
const {exp,abs}=Math

// All lands, slots and bevels are die coordinates. At the beginning of
// the turn, the laminated edge hides the packages on the lower plane.
module.exports=function substrate(P,cam,f){
  const {plate,shape,grad,glow,alpha}=P
  const trace=(p,pts,z,c,w,a=1,close=false)=>
    shape(pts.map(([x,y])=>p(x,y,z)),c,w,a,close)
  const land=(p,x,y,z,r,c,a)=>{
    trace(p,circ(x,y,r,16),z,'#120D2B',0,.87*a)
    trace(p,circ(x,y,r,16),z,c,1.5,a,true)
    trace(p,circ(x,y,r*.38,12),z,c,0,.66*a)
  }
  const shade=(p,x,y,u,v,z,...colors)=>
    grad(...p(x,y,z).slice(0,2),...p(u,v,z).slice(0,2),...colors)
  const reveal=S(157,177,f)*(1-E(238,275,f))
  const read=E(174,184,f)*(1-S(211,241,f))

  // Mirrored daughter banks sit lower than the active matrix. Shallow
  // gold contacts face inward and keep the two decoder inputs separate.
  for(const s of [-1,1]){
    const base=s===1?728:-511
    const p=(u,v,z=0)=>cam(base+s*u,v,z)
    const outline=rect(0,-245,625,394,17)
    alpha(.51+.23*reveal,()=>{
      plate(p,outline,-15,26,shade(p,0,-244,355,148,-15,'#392967','#20183F','#100E24'),
        '#110D26','#6552A8',1.45)
      trace(p,rect(6,-239,609,382,13),-14,L,1,.29,true)
      for(let row=0;row<4;row++){
        const y=(row-2)*97
        const selected=s===1&&row===2
        const live=selected?read:0
        const ports=s===1?[-22,22]:[0]
        for(const off of ports){
          const tone=selected&&off<0?H:L
          const v=y+off
          trace(p,rect(9,v-9,22,18,4),-12,'#0E0C23',0,.95)
          trace(p,rect(10,v-8,20,16,3),-8,tone,1.35,.38+.4*live,true)
          trace(p,[[19,v],[32,v],[43,v-off*.5],[55,v-off*.5]],-7,tone,2,.52+.36*live)
          land(p,19,v,0,5.7,tone,.89)
          if(live)glow(p(19,v,0),36,off<0?'#FF7A48':'#8059E1',.4*live)
        }
        for(let j=0;j<4;j++){
          const x=48+143*j,wide=112,top=j%2===0?-2:-7
          const q=p(x,y,top)
          if(q[0]<-300||q[0]>1900)continue
          const c=(u,v,z=0)=>p(x+u,y+v,z)
          // Each side of the package has its own row of plated leads.
          for(let k=0;k<6;k++){
            const v=k*10-25
            for(const h of [-1,1]){
              const a=h<0?0:wide
              trace(c,[[a,v],[a+h*6,v],[a+h*10,v+2],[a+h*15,v+2]],-11,
                k===1||k===4?'#F0B794':L,2.4,.45)
              trace(c,[[a,v],[a+h*6,v]],top-3,L,3.4,.58)
            }
          }
          plate(c,rect(0,-35,wide,70,8),top,13,
            shade(c,0,-35,63,35,top,'#51417C','#38285F','#271D49'),'#19122F','#8069C1',1.3)
          trace(c,rect(5,-30,102,60,5),top+.6,L,1,.3,true)
          land(c,13,-21,top+1,3.3,L,.75)
          // Low-contrast register grooves and a short alternating strip of contacts.
          const flip=(j+row)%2
          for(let k=0;k<4;k++){
            const v=-16+k*10
            trace(c,[[26,v],[86-10*((k+flip)%3),v]],top+1,'#140D2C',3.5,.58)
            trace(c,[[26,v+2],[86-10*((k+flip)%3),v+2]],top+1,L,1.4,.46)
          }
          for(let k=0;k<3;k++)
            trace(c,rect(93,-16+12*k,5,7,1),top+1,k===flip?H:L,0,.48)
        }
        for(const v of [-40,40]){
          trace(p,[[43,y+v],[495,y+v]],-13,L,1,.31)
          land(p,40,y+v,-12,2.7,L,.51)
        }
      }
    })
  }

  // The layers share the exact same footprint. Only the grazing view
  // shows the fine copper-coloured bonding seam on the edge.
  const die=rect(-478,-264,958,482,30)
  plate(cam,die,-25,11,'#241A40','#110C23','#635084',1.3)
  plate(cam,die,-10,15,'#211738','#1D1336','#A27B8C',1.35)
  const glaze=shade(cam,-415,-264,186,218,0,'#37285F','#221742','#1A1237','#2B1D4C')
  plate(cam,die,0,10,glaze,'#35275C','#8874CE',2)
  const line=(ps,z,c,w,a,closed=false)=>trace(cam,ps,z,c,w,a,closed)
  line(rect(-472,-258,946,470,27),.5,'#0F0C29',3,.72,true)
  line(rect(-470,-256,942,466,26),1,L,1.1,.38,true)
  for(const s of [-1,1]){
    const x=s<0?-447:449
    for(const y of [-237,191]){
      land(cam,x,y,2,9.3,'#BEABEE',.7)
      line(circ(x,y,12.6,24),2,L,1.2,.27,true)
    }
    // A narrow bevel interrupted by four row taps.
    const u=s<0?-465:467
    for(let j=0;j<4;j++){
      const y=(j-2)*97
      for(let i=0;i<4;i++){
        const yy=y-34+i*8
        line([[u,yy],[u-s*8,yy+5]],1.5,L,2.3,.37)
      }
      line([[u,y+8],[u,y+38],[u-s*6,y+44],[u-s*18,y+44]],1.5,L,1.4,.41)
      land(cam,u-s*18,y+44,2,2.7,L,.58)
    }
  }
  // Recessed sockets cast a small shadow below the raised cells. Keep
  // the centre of every column open for the descending read-out leads.
  for(let i=0;i<8;i++){
    const x=(i-3.5)*110
    const dt=f-(187+4*(7-i))
    const reflection=exp(-((dt/7)**2))
    for(let j=0;j<4;j++){
      const y=(j-2)*97
      const bed=rect(x-47,y-41,94,68,11)
      line(bed,1,'#100C27',0,.66)
      line(bed,1,'#7861AB',1,.38,true)
    }
    if(reflection>.01)glow(cam(x,0,2),132,'#E66B52',.24*reflection)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const u=x+s*(17+8*j)
        line(rect(u-2.8,201,5.6,12,1),1.3,'#161028',0,.92)
        line(rect(u-2.4,202,4.8,9,1),2,j===1?'#EBAA8A':'#BAA8E7',0,.64)
        line([[u-2,202],[u+2,202]],2.1,'#F8DBCF',1.2,.64)
      }
    }
  }
}
