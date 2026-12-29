'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const {painter,rig,between,path,seq,circ,rect,E,S,mix,clamp,W,L,V,B,A,H,K,D,T}=require('./draw.cjs')
const {sin,cos,PI,abs,max,min,exp,hypot,atan2,round}=Math
const tr=require('./trace.json'),base=tr.steps[0],labels=['BOS',...tr.tokens.slice(1)]
const entry=createCanvas(1920,1080),paper=entry.getContext('2d');paper.scale(1.2,1.2)
const purple='#6344AC',violet='#A386FF',gold='#FFA478'
const tick=(n,c,i0=0)=>Array.from({length:n},(_,i)=>c(i+i0))
const serif='Bodoni MT'
module.exports=(g,f)=>{
 const {alpha,shape,grad,ball,bg,mark,plate,print,glow,star}=painter(g)
 const e=(a,b)=>E(a,b,f),s=(a,b)=>S(a,b,f)
 const curve=(fn,c,w,a,n=50)=>shape(seq(n,fn),c,w,a)
 const dark=grad(144,37,1510,1000,'#110E22','#271A4C','#171225',K)
 const light=grad(400,80,1450,890,'#F9F6EF','#FFFBF7','#E4DDFD')
 const point=(fn,z)=>p=>fn(p[0],p[1],z)
 const shadow=(p,x,y,r)=>glow(p(x,y,-70),r,'#54469C',.45)
 function disc(p,x,y,z,r,c,w,a,off=0,count=1){
   curve(t=>p(x+cos(off+T*t*count)*r,y+sin(off+T*t*count)*r,z),c,w,a,64)
 }
 function entryView(){
    // The old word matrices bank away into projection stacks. Their next
    // three images are the actual Q, K and V rows after normalization.
    const slide=e(460,491),pitch=e(461,510),spin=e(483,519),dive=e(506,543)
    bg(W)
    if(f<494){
      paper.save();require('./folio.cjs').bridge(paper,461);paper.restore()
      const u=1+.25*slide
      g.save();g.translate(800-442*slide,450-210*slide);g.rotate(-.28*slide)
      g.transform(u*(1-.52*slide),-.24*slide,0,u,0,0)
      g.globalAlpha=1-e(463,488);g.drawImage(entry,-800,-450,1600,900);g.restore()
    }
    const ink=e(467,487)
    const stage=rig(800+460*(1-slide),464-71*(1-slide),.42+.58*slide+2.77*dive,-1.09+1.13*pitch,.27-.45*pitch,-.21+.26*pitch)
    const qx=i=>(i-1)*480
    // Mechanical differential with nested pairs. The first coordinate
    // pair of each head rotates through theta=3, the next through 0.03.
    alpha(ink,()=>{
     for(let j=-10;j<=10;j++){
       const line=stage(-900,62*j,-262),end=stage(900,62*j,-262)
       shape([line,end],B,1,.125)
       if(abs(j)%4===0)for(let i=-4;i<=4;i++)ball(stage(182*i,62*j,-262),3,B,.32)
     }
     for(const j of [0,1,2]){
      const x=qx(j),z=-88+107*e(463+j*4,488+j*3),R=197
      const key=['q','k','v'][j],ch=key.toUpperCase(),arr=base[key][3]
      shadow(stage,x,40,352)
      for(let k=0;k<8;k++){
        const m=base.norm1[3][k],u=Math.sign(m)*min(152,56*abs(m))
        const a=stage(x+u,222+40*(1-slide),z-115-k*13)
        curve(t=>between(a,stage(x+127*cos(T*k/8),127*sin(T*k/8),z),t),m>0?B:A,1.4,.46)
      }
      plate(stage,circ(x,0,R,68),z,44,K,B,K,2)
      disc(stage,x,0,z+3,R-6,L,3.8,1)
      disc(stage,x,0,z+6,R-25,L,1.15,.69)
      for(let i=0;i<48;i++){
        let a=i*T/48+.8*slide
        shape([stage(x+(R-17)*cos(a),(R-17)*sin(a),z+6),stage(x+(R-11+(i%4?0:6))*cos(a),(R-11+(i%4?0:6))*sin(a),z+6)],W,i%4?1.1:2,.7)
      }
      if(j<2)for(let n=0;n<4;n++){
        let raw=base[key+'Raw'][3],a=atan2(raw[2*n+1],raw[2*n]),mag=hypot(raw[2*n],raw[2*n+1])
        let r=73+n*23,angle=(n%2?.03:3)*spin
        disc(stage,x,0,z+8,r,L,1.25,.31)
        disc(stage,x,0,z+9,r,n<2?'#BCA1FF':gold,3+4*min(1,mag*.65),.9,a,angle/T)
        let q=stage(x+cos(a+angle)*r,sin(a+angle)*r,z+9)
        shape([stage(x,0,z+9),q],n<2?L:H,1.45,.61)
        if(n===0)star(q,15,true)
        else ball(q,6,n%2?L:W)
      }else for(let i=0;i<8;i++){
        let a=i*T/8-T/4,r=83+61*clamp(abs(arr[i]))
        shape([stage(x+cos(a)*51,sin(a)*51,z+5),stage(x+cos(a)*r,sin(a)*r,z+5)],arr[i]<0?gold:L,13,.89)
      }
      plate(stage,circ(x,0,47,50),z+22,8,W,V,L)
      print(stage,x,0,z+23,ch,58,K)
      print(stage,x,249,z+2,arr[0].toFixed(3)+'  '+arr[1].toFixed(3),23,B,.82)
     }
     print(stage,0,-285,45,'RoPE (Q, K)',43,K,e(476,492))
    })
    // The red spot is already part of the last lookup frame. The two
    // new tips above are the distinct Q and K rotations.
 }
 const attView=t=>{const join=E(511,551,t),arc=S(526,606,t),away=E(574,615,t);return rig(800-267*(1-join)-1090*away,447+125*(1-join)-115*away-124*E(570,596,t),1.08-.13*join+.31*away,-.71+.55*join+.46*arc,-.47+.28*join-.05*arc,-.13+.22*join-.20*away)}
 const mlpView=t=>{const shift=E(580,620,t),u=E(596,643,t);return rig(1632-830*shift-995*u,489-90*u,.87+.27*shift+.23*u,-.67+.94*shift+.61*u,-.22+.36*u,.142-.27*u)}
 function attention(){
    bg(dark)
    const a=attView(f)
    const dx=103
    glow([760,475],900,V,.20)
    for(const h of [0,1]){
     const X=h?343:-344,zt=h*39
     const meta=base.heads[h]
     const corner=(i,j,z)=>a(X+(j-1.5)*dx,(i-1.5)*dx,zt+z)
     plate(a,rect(X-286,-278,558,574,39),zt-60,25,'#241C40','#3F3082',L,1.35)
     for(let m=0;m<4;m++){
       print(a,X+(m-1.5)*dx,-239,zt-21,labels[m],26,L)
       print(a,X-244,(m-1.5)*dx,zt-21,labels[m],25,m===3?H:L)
     }
     for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       const x=X+(j-1.5)*dx,y=(i-1.5)*dx,prob=meta[i][j]
       const lit=e(514+9*i+2*h+2*j,530+8*i+2*h+2*j)
       if(j>i){
        shape(rect(x-46,y-46,92,92,8).map(point(a,zt-36)),'#9382F643')
        for(let k=-2;k<=2;k++){
         let n=40-abs(k)*13
         shape([a(x+13*k-n,y+13*k+n,zt-29),a(x+13*k+n,y+13*k-n,zt-29)],L,1.25,.31)
        }
        continue
       }
       const high=zt-49+lit*(16+40*Math.sqrt(prob))
       const face=i===3?prob>.3?'#FF9D70':'#884E61':prob>.55?'#DDD0FF':prob>.09?'#A995FF':'#674EAC'
       plate(a,rect(x-46,y-46,92,92,9),high,high-zt+58,face,i===3?'#773340':'#473287',i===3?H:L,1.25)
       const r=38*Math.sqrt(prob)*lit
       disc(a,x,y,high+2,r,i===3?W:'#351966',2.1,.32)
       print(a,x,y,high+3,prob.toFixed(2),25,(prob>.09)?K:W,lit)
       if(i===3){
        const p=a(x,y+45,high+1)
        const arc=t=>{
          const b=between(p,a(X,352,81),t)
          b[1]+=35*sin(PI*t)
          return b
        }
        const u=e(543+2*j,573+2*j)
        curve(t=>arc(t*u),prob>.25?H:V,1.6+prob*6,lit*(1-e(581,596)))
        if(u>0)star(arc(u),8+21*prob,true,e(548,561)*(1-e(574,580)))
       }
     }
     print(a,X,248,zt+1,'head['+h+']',28,W,1-e(552,569))
    }
    print(a,0,-363,-14,'softmax(QK^T / 2 + mask)',43,W,e(524,549)*(1-e(572,582)))
 }
 function gates(){
   bg(dark)
   const view=mlpView(f)
   const left=base.gate[3],mid=base.up[3],out=base.swiglu[3]
   const carry=base.hidden[3]
   const row=(j,n=16)=>((j+.5)-n/2)*(n===16?39:71)
   for(let a of [-1,1])curve(t=>view(-960+1980*t,386*a,0),L,1.7,.57)
   for(let j=0;j<16;j++){
    const y=row(j),col=out[j]<0?gold:L
    for(let t of [0,1]){
      const size=(t?mid:left)[j],z=t?125:-140
      const rail=u=>view(-1160+1190*u,y+64*(t?1:-1)*sin(PI*u),z*(1-u)+z*sin(PI*u)*.6)
      curve(rail,t?L:gold,1.2+1.9*abs(size),.78)
      const q=rail(e(570+.50*j,603+.60*j))
      ball(q,3+4*abs(size),t?L:H)
    }
    const w=abs(out[j]),pos=view(30,y,13)
    plate(view,rect(-24,y-13,113,26,6),0,23,col,B,K)
    const dst=view(781,(j-7.5)*29,0)
    for(let i=0;i<8;i++){
      const strength=abs(tr.model.parameters.Wdown[j][i])*w
      curve(t=>view(73+(711*t),mix(y,row(i,8),t),sin(PI*t)*58),col,1+strength*4,.07+strength*.42,15)
    }
    if(w>.1)star(pos,9+min(20,w*13),out[j]<0,e(598,610))
   }
   for(let i=0;i<8;i++){
     const y=row(i,8),amp=abs(carry[i]),q=view(783,y)
     glow(q,52+26*amp,V,.8);ball(q,7+5*amp,W)
     curve(t=>view(785+641*t,y*(1-t),74*sin(PI*t)),W,1.4+2*amp,.67)
   }
   print(view,14,-343,0,'SwiGLU',42,W)
   for(let a of [-1,1])print(view,-392,342,a*148,a<0?'gate':'up',29,a<0?H:L)
   const x=e(606,636)
   star(view(1282*x,0),19+20*sin(PI*x),true,e(604,610))
 }
 function animate(){
  if(f<535)entryView()
  if(f>507&&f<610){
   g.save()
   if(f<535){
     const r=1060*e(502,535)
     g.beginPath();g.arc(800,460,r,0,T);g.clip()
   }
   attention()
   g.restore()
  }
  if(f>=577&&f<646){
    const edge=1660-1800*e(579,609)
    g.save();g.beginPath();g.moveTo(edge+56,0);g.lineTo(1700,0);g.lineTo(1700,900);g.lineTo(edge-56,900);g.closePath();g.clip()
    gates();shape([[edge+56,0],[edge-56,900]],L,4,.7)
    g.restore()
  }
  if(f>=574&&f<=610){
    for(let h of [0,1]){
     const start=attView(578)(h?343:-344,352,81)
     const t=e(578,608)
     const end=mlpView(f)(0,(2*h-1)*125*(1-t))
     const link=u=>path(start,end,u,h?-38:-156)
     const op=e(574,579)*(1-e(604,610))
     curve(q=>link(t*(.34+.66*q)),h?H:L,2,op)
     star(link(t),24,true,op)
    }
  }
  if(f>=624)require('./correct.cjs')(g,f)
 }
 animate()
}
