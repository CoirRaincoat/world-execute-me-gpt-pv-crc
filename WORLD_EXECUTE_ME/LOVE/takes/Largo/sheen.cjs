'use strict'
// The index of the light front and its reflections are measured on the
// projected iris, so camera travel changes both their size and their tilt.
const {painter,S,T,W,L,H,clamp,seq}=require('./draw.cjs')
const {cos,sin,PI,abs,exp}=Math
const gold='#FF9863',ice='#AAA0FF'
const bell=(a,w)=>exp(-((a/w)**2))
function prism(d,x,y,a,len,half,c,light){
  const u=len*cos(a),v=len*sin(a),r=half*sin(a),s=half*cos(a)
  const p=[x-u,y-v],q=[x+u,y+v]
  d.shape([p,[x-r,y+s],q],c,0,.49*light)
  d.shape([p,[x+r,y-s],q],W,0,.9*light)
}

function wave(g,frame,cx,cy,project){
  if(frame<=904||frame>=944)return
  const d=painter(g),t=clamp((frame-904)/33)
  const power=S(904,908,frame)*(1-S(917,939,frame))
  const radius=.024+1.47*(1-(1-t)**1.52)
  const spread=S(904,927,frame)
  d.alpha(power,()=>{
    g.globalCompositeOperation='screen'
    d.glow([cx,cy],176+310*spread,'#A38DFC',.46*bell(frame-910,8))
    // Two narrow reflected edges and a wider bevel, with a grazing highlight
    // sliding across each face. All rays share the exact same surface.
    const at=(a,offset=0,z=0)=>{
       const roll=sin(a-.32+.27*t)
       return project(a,radius*(1+offset+.012*sin(2*a-t)),radius*(z+49*roll))
    }
    const rim=(s,z=0)=>seq(144,u=>at(T*u,s,z))
    const outer=rim(.012,2)
    d.shape(outer,ice,15,.085)
    d.shape(outer,ice,6,.16)
    d.shape(outer,W,1.65,.69)
    d.shape(rim(.020,6),'#9DE2FF',1.36,.57)
    d.shape(rim(.004,-3),'#FF8C80',1.8,.58)
    d.shape(rim(-.042,-16),L,1.15,.45)
    for(let i=0;i<12;i++){
       const a=T*i/12+.31*t-.24
       const spec=(.5+.5*cos(2*a-.55-t*3.8))**3
       const warm=cos(a)<0
       const tone=warm?gold:ice
       const surface=(u,n)=>at(a+u*PI/6,n*(.065+.072*spec),n*28)
       const arc=seq(12,u=>surface(u,0))
       const shoulder=seq(12,u=>surface(u,-1))
       d.shape([...arc,...shoulder.reverse()],tone,0,.036+.13*spec)
       d.shape([arc[0],arc[7],shoulder[2]],warm?H:L,0,.032+.12*spec)
       d.shape(arc,warm?H:L,3.2,.79*spec)
       if(spec>.17)d.glow(arc[6],76,tone,.43*spec)
       // Brief slivers of glass travel with the outer wave, then leave it.
       const slip=.5+.5*sin(i*73.15+1.82)
       const rate=.03+spread*(.04+.13*slip)
       const [x,y]=at(a+.06,rate,112*slip-48)
       const flash=bell(frame-912-13*slip,5)
       prism(d,x,y,a+.4+.85*t,4+14*slip,1.2+3*slip,tone,.82*flash)
    }
  })
}

function edge(g,frame,index,[x,y],angle,hit,hot){
  const t=frame-hit
  if(t<=-3||t>=15)return
  const d=painter(g),tint=hot?gold:ice,pearl=hot?'#FFF1CE':'#F0EBFF'
  const intensity=S(-3,0,t)*(1-S(0,10,t))
  const peak=bell(t-.32,2.5)
  const split=clamp(t/15)
  const k=.83+.17*cos(index*2.37)
  const tangent=angle+PI/2
  d.alpha(k,()=>{
    g.globalCompositeOperation='screen'
    d.glow([x,y],71+32*peak,tint,.72*intensity)
    d.glow([x,y],30,pearl,.92*intensity)
    prism(d,x,y,tangent-.07,22+67*peak,1.5+1.35*peak,pearl,intensity)
    prism(d,x,y,angle-.07,12+25*peak,1.5+1.4*peak,tint,intensity)
    d.ball([x,y],2.4+2.3*peak,W,intensity)
    const leave=S(0,2,t)*(1-S(4,15,t))
    if(leave<.01)return
    for(const side of [-1,1]){
       const r=.5+.5*cos(index*11.4+side)
       const drift=(1-(1-split)**1.7)*(53+52*r)
       const a=angle+side*(.95+r*.51+.16*split)
       const X=x+drift*cos(a),Y=y+drift*sin(a)
       prism(d,X,Y,a+.82*split,4+5*r,1.5+1.4*r,tint,leave)
       d.glow([X,Y],17,tint,.62*leave)
    }
  })
}
module.exports={wave,edge}
