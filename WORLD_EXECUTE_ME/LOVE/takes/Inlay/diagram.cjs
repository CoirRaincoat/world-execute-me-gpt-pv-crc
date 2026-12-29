'use strict'
const {rect,S,E,L,H}=require('../Legato/draw.cjs')
const words=['s','t','I',' '].map(c=>c.charCodeAt(0))

// A single translucent drawing plane. Adjacent words are represented by
// their hex values and eight strokes of varying length, high bit first.
module.exports=function diagram({shape,print},cam,f){
  const path=(pts,col,width,a,close=false,z=0)=>
    shape(pts.map(([x,y])=>cam(x,y,z)),col,width,a,close)
  const violet='#9F8BFC'
  const visible=1-.64*E(223,254,f)
  // An offset drawing underneath the active array. Its two paired
  // buses bend inwards behind the decode plane as the lens levels.
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const u=i*8
      const rail=[[s*1290,-247+u],[s*(964+u*.38),-247+u],[s*(916+u*.38),-199+u],[s*813,-199+u]]
      const foot=rail.map(([x,y])=>[x,14-y])
      for(const p of [rail,foot])path(p,violet,i%3?1.4:2.6,(i%3?.38:.55)*visible,false,-114)
    }
  }
  const panel=rect(-478,-264,958,482,28)
  path(panel,'#302057',0,.78)
  path(panel,violet,2,.71,true)
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const corner=[[468,138],[468,182],[443,207],[393,207]]
    path(corner.map(([x,y])=>[sx*x,sy*y-46*(sy<0)]),L,1.4,.49)
  }
  for(const sx of [-1,1]){
    for(let j=0;j<4;j++){
      const y=(j-2)*97
      const p=(x,v)=>[sx*x,y+v]
      path([p(472,-32),p(458,-32),p(448,-22),p(448,-9),p(455,-2)],L,1.45,.48*visible)
      path([p(465,-38),p(453,-38),p(441,-26)],L,1.1,.39*visible)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*110
    path([[x,-243],[x,200]],L,1,.12*visible)
    path([[x,198],[x,207]],L,1.6,.52*visible)
  }
  for(let j=0;j<4;j++){
    const y=(j-2)*97
    const selected=j===2?S(179,189,f)*(1-E(215,240,f)):0
    const code=words[j].toString(16).padStart(2,'0')
    const row=j===2?H:L
    path([[-454,y+43],[456,y+43]],L,1,.12*visible)
    // Code slices lie behind the diagram. Keeping the brackets at the
    // same depth as their strokes preserves the gaps in the side view.
    const depth=-58
    const line=(pts,w,a)=>path(pts,L,w,a*visible,false,depth)
    line([[-1176,y-21],[-798,y-21],[-769,y+8],[-744,y+8]],1.5,.33)
    line([[-1176,y-13],[-803,y-13],[-774,y+16],[-743,y+16]],1,.24)
    print(cam,-699,y+9,depth,'['+code+']',23,L,.36*visible,'Consolas','normal')
    for(let k=0;k<8;k++){
      const bit=words[j]>>(7-k)&1,x=-649+17*k
      line([[x-4,y+(bit?21:12)],[x+4,y-(bit?5:-4)]],bit?3:1.75,bit?.52:.36)
    }
    line([[-519,y+8],[-475,y+8]],1.6,.45)
    // The letter's eight bits return down a second, recessed path.
    line([[-1150,y+9],[-1020,y+9],[-991,y+38],[-732,y+38],[-721,y+27]],1.4,.35)
    line([[-1150,y+17],[-1023,y+17],[-996,y+44],[-726,y+44],[-708,y+27]],1.9,.29)
    line([[-713,y-10],[-697,y-26],[-539,y-26],[-523,y-10]],1.25,.39)
    line([[-689,y-18],[-547,y-18]],1.3,.27)
    for(let n=0;n<8;n++){
      const x=-649+n*17
      line([[x,y+22],[x,y+28],[x+5,y+33]],1.4,.44)
    }
    for(const side of [-1,1]){
      const tilt=side===1?16:0
      path([[749,y+side*16],[812+tilt,y+side*16],[830+tilt,y+side*34],[1060,y+side*34],[1090,y+side*4],[1260,y+side*4]],L,1.7,.47*visible,false,-68)
      path([[749,y+side*10],[816+tilt,y+side*10],[834+tilt,y+side*28],[1056,y+side*28],[1086,y-side*2],[1260,y-side*2]],violet,1.25,.4*visible,false,-68)
      const v=y+side*22
      path([[743,v],[770,v],[794,v+side*12],[1260,v+side*12]],
        row,1.7,(.28+.44*selected)*visible)
      path([[763,v+side*6],[787,v+side*18],[1260,v+side*18]],L,1,.19*visible)
    }
  }
}
