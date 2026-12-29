'use strict'
// The byte being erased is I. Five bits lift off the sleeve and three
// from the shoulder. The skin, cuff and earring retain their outlines.
const {S,clamp,fade,glow,path,text}=require('../Refract/paint.cjs')
const {hypot,min,max,floor,sin,PI}=Math
const byte='01001001'
const onset=[655,663,671,681,690,675,690,706]
const add=([x,y],[dx,dy],t)=>[x+dx*t,y+dy*t]
const span=([x,y],[u,v])=>hypot(x-u,y-v)
const norm=([x,y])=>{const k=max(.01,hypot(x,y));return [x/k,y/k]}

// Sample the actual cel contour before changing its alpha. Following the
// first solid strip from inside avoids catching isolated strands of hair.
function contour(g){
  const w=g.canvas.width,h=g.canvas.height,rgba=g.canvas.data()
  const alpha=([x,y])=>{
    x=floor(x*w/1600);y=floor(y*h/900)
    return x<0||x>=w||y<0||y>=h ? 0 : rgba[4*(x+w*y)+3]
  }
  return function(base,out,s){
    let run=0,solid=false,previous=0
    for(let d=-36*s;d<170*s;d++){
      const a=alpha(add(base,out,d))
      if(a>=124){
        if(++run>8*s)solid=true
      }else{
        if(solid && alpha(add(base,out,d+5*s))<108 &&
            alpha(add(base,out,d+12*s))<112)
          return add(base,out,d-1+(previous-124)/(previous-a))
        run=0;solid=false
      }
      previous=a
    }
    return null
  }
}

function sites(g,f,p){
  const {tip,wrist,elbow,shoulder,jewel}=p
  const L=span(wrist,elbow)
  const s=min(1.38,max(.78,(span(wrist,tip)+L)/510))
  const along=norm([elbow[0]-wrist[0],elbow[1]-wrist[1]])
  const surface=contour(g),marks=[]
  for(let i=0;i<8;i++){
    const age=f-onset[i]
    if(age<=0)continue
    const torso=i>=5
    const out=torso?norm([-1,-.16]):[-along[1],along[0]]
    const t=torso?[out[1],-out[0]]:along
    const base=torso?add(shoulder,t,[68,21,-23][i-5]*s):
      add(wrist,along,L*[.22,.32,.45,.56,.69][i])
    const edge=surface(base,out,s)
    if(!edge||span(edge,jewel)<80*s||edge[1]>898||edge[0]>1598)continue
    const one=byte[i]==='1'
    const unit=[7,10,7,8,9,10,8,10][i]*s
    const steps=one?[.46,1.64,2.23,.86]:[.85,1.57,.57]
    const columns=[]
    for(let j=0;j<steps.length;j++){
      const q=surface(add(base,t,(j-(steps.length-1)/2)*unit),out,s)
      if(!q||span(q,edge)>3.6*unit||span(q,jewel)<70*s)continue
      const u=S(2+j,10+j,age)*(1-S(720+i,754+i,f))
      const depth=unit*steps[j]*u
      if(depth<.2)continue
      const corner=(a,b)=>add(add(q,t,a*unit),out,b*unit)
      const cut=-depth/unit
      columns.push([corner(-.54,1.3),corner(-.54,cut),corner(.54,cut),corner(.54,1.3)])
    }
    marks.push({i,age,edge,out,t,s,one,unit,columns,torso})
  }
  return marks
}

function chip(g,f,m){
  const {i,age,edge,out,t,s,one,unit,torso}=m
  const u=clamp((age-6)/46),a=S(0,.16,u)*(1-S(.53,1,u))*(1-S(725,753,f))
  if(a<=.001)return
  const curve=sin(PI*u)*(i%2?1:-1)
  const v=1-(1-u)*(1-u)
  const d=(torso?101:90)+(i%3)*13
  const pos=add(add(edge,out,d*s*v),t,curve*9*s)
  // The digits lean out from the cut, then lift in the same current.
  fade(g,a,()=>{
    g.translate(pos[0]-28*s*u*u,pos[1]-s*(torso?89:55)*u*u)
    g.rotate(.13*curve-.18*u)
    const size=(one?29:25)*s*(1-.24*u)
    text(g,byte[i],0,0,size,one?'#ad4228':'#40215d')
    fade(g,1-S(.28,.78,u),()=>{
      g.fillStyle=one?'#dd6741':'#7d5491'
      g.fillRect(-.58*size,(.4+u)*size,unit*.53,unit*.53)
    })
  })
}

function dust(g,f,p){
  if(f<=655||f>=761)return
  const marks=sites(g,f,p)
  g.save()
  g.lineJoin='miter'
  g.globalCompositeOperation='source-atop'
  for(const m of marks){
    const {age,edge,out,s,one,columns}=m
    const q=add(edge,out,-9*s)
    const heat=S(0,5,age)*(1-S(10,26,age))
    glow(g,...q,44*s,44*s,one?'#ff7636':'#a775fc',heat*.7)
    fade(g,heat*(1-S(4,10,age)),()=>text(g,byte[m.i],...q,22*s,'#fff2cf'))
    fade(g,S(2,9,age)*(1-S(720,751,f)),()=>{
      for(const c of columns)path(g,c,'#ffcf9a',1.4*s)
    })
  }
  g.globalCompositeOperation='destination-out'
  for(const mark of marks)for(const c of mark.columns)path(g,c,'#000')
  g.globalCompositeOperation='source-over'
  for(const mark of marks)chip(g,f,mark)
  g.restore()
}
module.exports={dust,sites}
