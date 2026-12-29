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
  const panel=rect(-478,-264,958,482,28)
  path(panel,'#302057',0,.78)
  path(panel,violet,2,.71,true)
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const corner=[[468,138],[468,182],[443,207],[393,207]]
    path(corner.map(([x,y])=>[sx*x,sy*y-46*(sy<0)]),L,1.4,.49)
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
    for(const side of [-1,1]){
      const v=y+side*22
      path([[743,v],[770,v],[794,v+side*12],[1260,v+side*12]],
        row,1.7,(.28+.44*selected)*visible)
      path([[763,v+side*6],[787,v+side*18],[1260,v+side*18]],L,1,.19*visible)
    }
  }
}
