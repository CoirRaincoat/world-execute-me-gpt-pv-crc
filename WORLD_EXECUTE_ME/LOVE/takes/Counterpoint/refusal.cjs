'use strict'
// f0 = song frame 7080. Seven words can be unmade, the eighth is the
// mark on the pendant. Each erase releases just the type being scanned.
const { PI,T,S,E,gate,clamp,mix,seq,rand,fade,grad,line,dot,path,glow,text,star,W,L,R,A }=require('../Refract/paint.cjs')
const { sin,cos,abs,max,min,exp,hypot,floor }=Math
const {slots,voids,pane,jewel}=require('./seam.cjs')
const D=require('../Runtime/type.cjs')
const {glint}=require('../Genesis/atlas.cjs')
const starts=[22,49,78,97,124,151,172,223]
const last=1304
const address=i=>800+(i-3.5)*144
const stroke=f=>starts.slice(1).reduce((a,b,i)=>a+S(starts[i]+3,b+3,f),0)
const tap=(f,c,w)=>exp(-(((f-c)/w)**2))

function view(f){
  const turn=gate(6,97,106,255,f),settle=E(155,275,f),open=E(357,448,f)
  // Follow the line of type. Carry the lateral travel past address 7
  // on the first bounce, then round the glass as the scanner comes back.
  const brake=gate(140,237,250,341,f),returning=gate(258,353,359,435,f)
  const distance=1+.40*E(8,116,f)+.13*E(108,204,f)-.27*settle+.33*E(254,347,f)+2.43*open
  const tilt=-.158*turn+.115*brake-.058*returning
  const yaw=.733*turn-.515*brake+.43*returning
  const bank=-.118*turn+.111*brake-.057*returning
  const x0=800-156*gate(12,66,72,175,f)+504*E(80,231,f)
  const Y=450+19*turn-36*settle+15*open-28*brake+19*returning
  const X=800+17*turn-119*brake+81*returning+28*open
  return (x,y,z=0)=>{
    const dx=x-x0, side=dx*cos(yaw)-z*sin(yaw), depth=dx*sin(yaw)+z*cos(yaw)
    const up=y*cos(tilt)+depth*sin(tilt)
    const d=depth*cos(tilt)-y*sin(tilt)
    const k=distance*2000/max(800,2000+d*distance)
    return [X+k*(side*cos(bank)-up*sin(bank)),Y+k*(up*cos(bank)+side*sin(bank)),k]
  }
}
function xy(p){return [p[0],p[1]]}
function local(g,at,x,z,rot,run){
  const [u,v]=at(x,0,z),a=at(x+cos(rot),0,z+sin(rot)),b=at(x,1,z)
  g.save();g.transform(a[0]-u,a[1]-v,b[0]-u,b[1]-v,u,v);run();g.restore()
}
function tracks(g,f,at){
  // The depth lines all share the movable address plane.
  const climb=S(150,246,f)
  fade(g,gate(5,55,218,288,f),()=>{
    for(let k=-11;k<=13;k++){
      const x=address(k)
      for(const s of [-1,1]){
        const a=at(x,222*s,20),b=at(x,697*s,2200)
        const cm=grad(g,...xy(a),...xy(b),'#a49fe244','#a18ae710','#b897ff00')
        line(g,xy(a),xy(b),cm,1.26)
        if((k+22)%2===0){
          for(let d=0;d<6;d++){
            const t=(d+.8)*253+f*.38
            const [u,v,h]=at(x,s*(222+t*.21),t)
            if(u<0||u>1600||v<0||v>900)continue
            glint(g,u,v,3.6*h,'#f8d6cf77')
          }
        }
      }
    }
    for(let j=0;j<3;j++){
      const P=(x,r)=>xy(at(x,r*222,j*225+28))
      for(let s of [-1,1]){
        line(g,P(-700,s),P(3100,s),j?'#ac93f81d':'#938bdf54',1.5)
        if(j===0)for(let n=-25;n<91;n++){
          const x=address(0)+18*n
          const h=n%8===0?18:n%4===0?8:3
          line(g,P(x,s),P(x,s*(1+h/222)),n%8?'#9d8fef68':'#f4d5e5bb',1.35)
        }
      }
    }
    for(let j=0;j<8;j++){
      const [x,y,k]=at(address(j),-245,0)
      fade(g,1-.9*climb,()=>text(g,'0x0'+j,x,y,18*k,j===7?'#ffaf72':'#ccb6ff','Consolas',500))
    }
  })
}
// The front edge of the reader is a comb in front of the address
// plane. Its notches register to the same pitch as the rear ruler.
function lip(g,f,at){
  fade(g,.82*gate(8,56,156,226,f),()=>{
    const head=stroke(f),z=-304
    for(const s of [-1,1]){
      const pos=(i,d=0)=>xy(at(address(i),s*(275+d),z))
      for(let i=-12;i<19;i++){
        const a=pos(i),b=pos(i+1)
        if(max(a[0],b[0])<0||min(a[0],b[0])>1600)continue
        line(g,a,b,'#cbb9ff61',1.65)
        line(g,pos(i,5),pos(i+1,5),'#c3acff41',1)
        for(let n=0;n<8;n++){
          const p=i+n/8
          line(g,pos(p,5),pos(p,n===0?29:n===4?18:11),n?'#ad99f976':'#ffcb91ba',n?1.3:2.3)
        }
      }
      const [x,y]=pos(head)
      glow(g,x,y,100,26,'#ff814c',.55)
      line(g,pos(head-.28),pos(head+.28),'#ffba83',2.8)
    }
  })
}
function scrap(g,i,age){
  const cut=mix(-186,186,S(0,39,age))
  const ink=grad(g,-72,0,72,0,'#5b54b600','#d9caff','#fff6d9','#9f99fb00')
  fade(g,gate(-2,5,31,46,age),()=>{
    glow(g,0,cut,146,36,'#8679fa',.54)
    line(g,[-97,cut],[97,cut],ink,2)
    glint(g,56,cut,8,'#fffadd')
  })
  // The ink lifts off in the same order as its row was crossed. Detached
  // fragments slip along the wind, rather than shrinking towards a point.
  g.font='600 17px Consolas';g.textBaseline='middle';g.textAlign='center'
  for(let row=0;row<18;row++){
    const y=-165+row*19
    if(y>cut+14||age>69)continue
    for(let col=0;col<7;col++){
      const id=i*331+row*7+col, n=rand(id+85)
      // Invert the smoothstep scan so every row has an exact birth time.
      const lifetime=12+13*n
      const u=age-(.5+sin(Math.asin(y/186)/3))*39
      const stride=max(0,u)
      const alpha=clamp((cut-y+14)/28)*(1-S(0,lifetime,u))
      if(alpha<.01)continue
      const drift=stride*stride
      const x=(col-3)*15.35-1.5*stride-.17*drift+4*sin(stride*.25+id)
      const Y=y+stride*(n-.45)*3-.135*drift*(.6+rand(id+74))
      fade(g,alpha*.90,()=>{
        g.fillStyle=n>.91?'#ffb464':n>.55?'#e7dbff':'#b8a5f0'
        g.fillText('01001001'[(i+col+row)%8],x,Y)
      })
    }
  }
}
function plate(g,i,f,at){
  const age=f-starts[i]
  if(i<7&&age>77)return
  const u=E(-12,36,age),v=E(6,42,age)
  const z=i<7?-53*u+250*v:-30*gate(202,241,250,325,f)
  const rot=i<7?-.19*u+1.43*v:.06*tap(f,251,13)-.09*tap(f,332,17)
  const detaching=E(225,299,f)
  local(g,at,address(i),z,rot,()=>{
    if(i<7){
      const cut=mix(-186,186,S(0,39,age))
      if(age<39){
        g.save();g.beginPath();g.rect(-115,cut,230,255-cut);g.clip()
        pane(g,i,min(f,75));g.restore()
      }
      if(age>=-2)scrap(g,i,age)
    }else{
      fade(g,1-detaching,()=>pane(g,i,min(f,75)))
      if(age>-15){
        const hot=tap(f,252,9)+tap(f,338,8)
        const scan=f<290?mix(-182,-54,E(223,250,f))-128*E(253,283,f):
                              mix(-182,-54,E(297,337,f))-128*E(338,361,f)
        fade(g,gate(217,229,336,362,f),()=>{
          const col=hot>.21?'#ffc686':'#ecdaff'
          line(g,[-68,scan],[68,scan],col,1.6)
          glow(g,0,scan,130,17,'#f1deff',.58)
          glint(g,-68,scan,6,col);glint(g,68,scan,6,col)
        })
        glow(g,0,0,127,112,'#ff6c39',hot*.55)
      }
      fade(g,detaching,()=>jewel(g,0,0,36))
    }
  })
}
function read(g,f,at){
  for(let i=0;i<7;i++){
    const t=f-starts[i]
    if(t<0||t>91)continue
    const p=at(address(i),0,16)
    // The empty address left on the rear glass is a trace, not another bit.
    fade(g,gate(13,30,44,91,t)*.26,()=>{
      text(g,'∅',p[0],p[1],32*p[2],'#b8a6ec','Cambria Math',400)
    })
  }
  const active=starts.reduce((current,m,i)=>f>=m?i:current,0)
  const u=stroke(f)
  const x=address(0)+144*u
  const p=at(mix(x,last,E(166,209,f)),231)
  const intent=gate(3,22,248,268,f)
  fade(g,intent,()=>{
    const size=36+5*S(100,215,f)
    const target=p[1]+69
    const y=(target+831-hypot(831-target,28))*.5
    D.code(g,'me.erase('+active+');',p[0],y,{align:'center',size,shadow:true,reveal:S(3,22,f)})
    const ay=min(p[1],y-52)
    glow(g,p[0],ay,45,18,'#ff8c50',.72)
    path(g,[[p[0],ay-15],[p[0]-8,ay],[p[0]+8,ay]],'#ff955b')
  })
}
function seal(g,f,at){
  if(f<178)return
  const z=-30*gate(202,241,250,325,f)
  const [x,y,k]=at(last,0,z)
  const up=E(183,271,f),angle=.44*E(223,275,f)+.13*E(281,347,f)
  const radius=k*(94+72*up)
  const flash=tap(f,250,9)+tap(f,337,7)
  const tint=grad(g,x-radius,y,x+radius,y,'#705ca9','#d3bbff','#fff2d9','#ff915d')
  const phi=sin(.018*f)*.11
  const a=.7+.23*E(213,325,f)
  // The two lenses are mounted at different depths. The etched byte
  // stays at the height of the pendant between them during the pass.
  const separate=gate(186,258,365,417,f)
  const knot=(arc,r,d=0)=>xy(at(last+r/k*(cos(arc)*cos(phi)-a*sin(arc)*sin(phi)),
                               r/k*(cos(arc)*sin(phi)+a*sin(arc)*cos(phi)),z+d*separate))
  fade(g,S(180,257,f),()=>{
    for(let i=0;i<8;i++){
      const u=E(182+i*3,242+i*3,f)
      const start=-PI*.5+i*T/8+angle
      const r=radius+(i%2?18:-8)*k+flash*24
      const arc=(lo,hi,R,col,w)=>path(g,seq(25,j=>knot(start+mix(lo,hi,j/24)*u,R)),col,w)
      arc(.02,T/8-.013,r,tint,2*k)
      arc(.014,.77,r+6*k,'#b496fc78',k)
      arc(.03,.74,r+(i%2?44:-37)*k,'#a88dd476',1.23)
      for(let n=0;n<9;n++){
        const th=start+(.06+n*.081)*u
        line(g,knot(th,r+9*k),knot(th,r+k*(n===0?21:13)),tint,1.23)
      }
      const mark=knot(start,r)
      dot(g,...mark,3.35*k,3.35*k,i===7?'#ffb96c':'#d9c7fb')
      if(u>.75){
        const q=knot(start+.39,r+35*k)
        text(g,i===7?'1':'0',...q,20*k,i===7?'#ff8350':'#baa2de')
      }
    }
    for(const [factor,depth] of [[.6,96],[1.79,-132]]){
      const r=radius*factor+flash*9
      const rim=dr=>seq(145,i=>knot(T*i/144,r+dr,depth))
      path(g,rim(0),'#b39efb70',1.56)
      path(g,rim(11),'#ffcdb74d',1.15)
      if(depth<0)for(let n=0;n<96;n++){
        const t=T*n/96+angle*.35
        line(g,knot(t,r+11,depth),knot(t,r+(n%12===0?32:n%4===0?22:15),depth),
          n%12?'#d5bbfd62':'#ffce91ad',n%12?1.1:1.8)
      }
    }
  })
  const hit=f<304?f-250:f-337
  if(hit>=0&&hit<=47){
    const r=k*(49+8*hit)
    fade(g,1-S(0,47,hit),()=>{
      dot(g,x,y,r,r,'#ffa671',2*k)
      dot(g,x,y,r-4,r-4,'#fff1b8',.93)
      for(let i=0;i<26;i++){
        const th=i*T/26+.9
        line(g,knot(th,r+4),knot(th,r+7+rand(101+i)*54),'#f5bb96',1.29)
      }
    })
  }
  fade(g,gate(268,292,357,388,f),()=>{
    glow(g,x,y+86*k,215,76,'#17112c',.87)
    text(g,'READ_ONLY',x,y+86*k,26*k,'#ffb387')
    const w=72*k
    line(g,[x-w,y+107*k],[x+w,y+107*k],'#ffc598aa',1.35)
  })
  // The two halves of the byte remain engraved on dark glass.
  fade(g,gate(274,305,336,384,f),()=>{
    // Each retained address is printed on its own short radial marker.
    for(let side of [-1,1])for(let j=0;j<4;j++){
      const a0=PI*(side>0?0:1)+(-.36+.24*j)
      const p=knot(a0,radius*1.38)
      // Keep the high nibble on the opposite side of the last cell.
      const orp=[p[0]+side*(76+j*5),p[1]+side*sin(a0)*47]
      line(g,p,orp,'#d6baffaa',1.32)
      text(g,'0x0'+(j+(side>0?4:0)),orp[0]+side*48,orp[1],22,side>0&&j===3?'#ffae7b':'#aea2db')
    }
  })
}

function film(g,f){
  if(f<=3){slots(g,f);return}
  const at=view(f)
  const [x,y,k]=at(last,0)
  if(f>=402)require('./ref-crown.cjs')(g,f,x,y,k)
  if(f>=475)return
  g.save()
  let cut
  if(f>=402){
    const r=1+1380*E(402,474,f),angle=-.44+.93*E(405,466,f)
    cut=seq(9,j=>[x+r*cos(j*PI/4+angle),y+r*sin(j*PI/4+angle)])
    g.beginPath();g.rect(-32,-32,1664,964);g.moveTo(...cut[0])
    for(let j=1;j<cut.length;j++)g.lineTo(...cut[j])
    g.closePath();g.clip('evenodd')
  }
  voids(g,min(80,f))
  tracks(g,f,at)
  seal(g,f,at)
  for(let i=0;i<8;i++)plate(g,i,f,at)
  lip(g,f,at)
  read(g,f,at)
  if(cut){
    fade(g,gate(419,426,443,453,f),()=>{
      for(let j=0;j<8;j++){
        const a=cut[j],b=cut[j+1]
        const q=(t,k)=>[x+k*(mix(a[0],b[0],t)-x),y+k*(mix(a[1],b[1],t)-y)]
        path(g,[a,b,q(1,1.083),q(0,1.083)],j%2?'#cb604863':'#7b527a77')
        for(const k of [1.005,1.057,1.091])line(g,q(0,k),q(1,k),'#ffde9c',k===1.005?3.3:1.1)
        for(let m=1;m<17;m++)line(g,q(m/17,1.058),q(m/17,m%4?1.071:1.088),'#ffe4cca2',1.32)
        glint(g,...q(.5,1.019),4.4,'#ffca85')
      }
    })
  }
  g.restore()
}
module.exports=film
module.exports.view=view
