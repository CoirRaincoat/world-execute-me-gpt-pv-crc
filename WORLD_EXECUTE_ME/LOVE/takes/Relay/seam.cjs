'use strict'
// The same two optical tables straddle three cameras. f is relative to
// the crossing, so the motion at the cut is still the incoming motion.
const {PI,T,K,L,V,R,A,W,clamp,mix,S,E,gate,seq,rand,fade,grad,line,dot,path,glow,text,star}=require('../Refract/paint.cjs')
const {cos,sin,abs,exp,max,min}=Math
function voids(g,f){
  g.fillStyle=grad(g,80,60,1480,950,'#100d20','#21163e','#16122f','#0c0a1a');g.fillRect(-1,-1,1602,902)
  const dx=26*sin(f*.009)
  glow(g,342+dx,561,930,675,'#9b3852',.20)
  glow(g,1195-dx,362,920,720,'#6755dd',.42)
  glow(g,823,440,775,414,'#473677',.36)
  // Optically thin ellipses, ruled in 1/128 revolutions, on a plane
  // behind the information medium. Their fields continue off screen.
  g.save();g.translate(815+dx,445);g.rotate(-.28)
  for(const [r,h] of [[1280,280],[920,444],[932,452],[940,460],[650,843]]){
    dot(g,0,0,r,h,'#a794ee27',1.15)
    for(let j=0;j<128;j++){
      const t=j*T/128+f*.0007,u=r*cos(t),v=h*sin(t)
      const s=j%8?1.008:1.023
      line(g,[u,v],[s*u,s*v],j%8?'#b3aae233':'#c5b8ff5c',1.2)
    }
  }
  g.restore()
  for(let i=0;i<425;i++){
    const z=rand(i+33)**2,x=((i*37.56+rand(i)*230+dx*(1+1.7*z))%1850+1850)%1850-125
    const y=rand(736+i)*932-16+z*9*cos(i*39+f*.01)
    fade(g,.12+.28*z,()=>{
      if(i%7===0)text(g,'01:.⁺'[i%5],x,y,9+z*10,L)
      else dot(g,x,y,.62+1.07*z,.62+1.07*z,i%4?L:A)
    })
  }
}
function strings(g,f){
  voids(g,f)
  const touch=gate(-36,22,26,34,f),hit=gate(23,27,31,52,f),draw=gate(-23,17,22,34,f)
  const l=[368,492],r=[1232,408]
  const wave=u=>Math.sin(PI*u)*(Math.sin(u*PI*3+f*.049)*12*(1-S(-64,9,f))+36*touch-76*hit)
  for(let j=0;j<8;j++){
    const y=u=>492-84*u+(j-3.5)*16*sin(PI*u)+wave(u)
    const c=j%3===1?'#ffa780':'#c7b8fa'
    const p=seq(129,i=>[368+864*i/128,y(i/128)])
    path(g,p,grad(g,...l,...r,'#ff6845','#ffca9f88','#9b89fa84','#d6ddff'),1.4)
    for(let k=2;k<39;k++){
      const u=(k+.3*sin(f*.023+j))/40,x=368+864*u
      fade(g,.65*sin(PI*u),()=>text(g,((73>>j)&1)+'',x,y(u)-5,11,c))
    }
  }
  for(const [x,y,hot] of [[...l,true],[...r,false]]){
    const c=hot?A:L
    glow(g,x,y,209,170,hot?'#ff4c33':'#8165ef',.29)
    if(hot){
      glow(g,x,y,190-96*draw,156-81*draw,'#ff4225',.64*draw)
      glow(g,x,y,247,7,'#ffb571',.48*draw)
    }
    for(let j=0;j<3;j++){
      const r=68+j*39+touch*(j+1)*-7-(hot?draw*(14+j*10):0)
      dot(g,x,y,r*.36,r,c+'95',1.4,0,T,-.09)
      if(j===1)dot(g,x,y,r*.36+5,r+9,c+'47',1,0,T,-.09)
    }
    for(let k=-6;k<=6;k++) line(g,[x+7*k-12,y+24*k],[x+7*k-5,y+24*k],c+'84',1.1)
    star(g,x,y,hot?25+10*hit:23,hot)
  }
  glow(g,800,450+wave(.5),315,69,'#ffb472',touch*.23)
  glow(g,800,450+wave(.5),93,110,'#ff8a51',hit*.72)
}
function jewel(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r/36,r/36)
  glow(g,0,0,101,106,'#f63f2b',.55)
  g.beginPath();g.moveTo(0,-18);g.bezierCurveTo(24,-49,58,-12,18,19)
  g.lineTo(0,36);g.lineTo(-18,19);g.bezierCurveTo(-58,-12,-24,-49,0,-18);g.closePath()
  g.fillStyle=grad(g,-19,-31,16,28,'#fff7ca','#ff7244','#dd2d3e');g.fill()
  g.strokeStyle='#ffda9b';g.lineWidth=1.6;g.stroke()
  path(g,[[-31,-9],[-14,-15],[0,-10],[12,-16],[31,-9],[0,33],[-31,-9]],'#fff6d194',1.3)
  path(g,[[-14,-15],[0,33],[12,-16],[0,-10]],'#ffb47882')
  glow(g,-16,-16,13,9,'#fffae1',.98)
  g.restore()
}
function pane(g,i,f){
  const warm=i===7, c=warm?'#ffb776':'#ab9af1'
  const y=2.3*sin(f*.022+i*.91),w=60,h=180
  g.save();g.translate(0,y)
  const p=[[-w,-h+13],[-w+13,-h],[w-8,-h],[w,-h+8],[w,h-15],[w-15,h],[-w+6,h],[-w,h-6],[-w,-h+13]]
  path(g,p.map(([x,y])=>[x-5,y+9]),'#0d091eab')
  path(g,p,grad(g,-68,-148,61,164,'#6c58ae85','#241b49bd','#453361aa',warm?'#a44642a9':'#262353ac'))
  path(g,p,grad(g,-55,-180,38,172,c+'e0','#6358a4ae',c+'6d',c),1.9)
  g.save();g.clip()
  const sk=64*sin(i*.5+.013*f)
  path(g,[[-60,-142+sk],[60,-210+sk],[60,-156+sk],[-60,-90+sk]],'#edeaff0e')
  path(g,[[-60,-83+sk],[60,-149+sk]],'#edeaff28',1.2)
  g.restore()
  for(const s of [-1,1]){
    line(g,[-48,s*124],[48,s*124],c+'70',1.3)
    for(let j=-3;j<=3;j++)line(g,[j*13,s*169],[j*13,s*(j?163:157)],c+'98',1.25)
    line(g,[s*50,-114],[s*50,113],c+'31',1)
  }
  text(g,'0'+i,0,-143,19,c)
  text(g,warm?'1':'0x'+(1<<(7-i)).toString(16).toUpperCase().padStart(2,'0'),0,143,warm?24:18,warm?'#fff6d3':L)
  for(let k=-5;k<=5;k++){
    if(Math.abs(k)<3)continue
    fade(g,.38,()=>text(g,' 0x'+('0'+(73>>Math.abs(k+i)%8).toString(16)).slice(-2)+' ',0,k*20,14,c))
  }
  if(warm){
    line(g,[0,-120],[0,-31],'#ffdfb4c0',1.4)
    dot(g,0,-30,5,5,'#ffd5a7',1.5)
    jewel(g,0,0,36)
  }else{
    const bit='01001001'[i]
    const receipt=gate(12,29,33,52,f+886-[526,582,637,693,748,803,814][i])
    glow(g,0,0,54,61,bit==='1'?'#ff9c73':'#9b83ff',.18+.6*receipt)
    dot(g,0,0,39,39,c+'70',1.6)
    dot(g,0,0,43,43,'#f2e7ff84',1.5,-PI*.5,PI*(-.49+1.98*receipt))
    text(g,bit,0,2,60,bit==='1'?'#ffcf97':'#eee7ff','Consolas',600)
  }
  g.restore()
}
function slots(g,f){
  voids(g,f)
  for(let i=0;i<8;i++){
    g.save();g.translate(800+(i-3.5)*144,450)
    pane(g,i,f);g.restore()
  }
}
module.exports={voids,strings,jewel,slots,pane}
