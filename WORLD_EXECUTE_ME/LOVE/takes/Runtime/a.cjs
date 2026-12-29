'use strict'
module.exports=function(g,f,D){
 const e=(a,b)=>D.E(a,b,f)
 if(f<443||f>=621)return
 const a=e(443,465)*(1-e(601,620))
 if(a<.01)return
 const step=f<523?0:f<578?1:2
 const hit=[498,553,608][step],dt=[.181,.132,.092][step]
 const along=e(497,560),move=e(548,595)
 const x=82+83*along+115*move,y=526+25*along+32*move
 D.code(g,'predict(t + dt);',x,y,{size:39,alpha:a,reveal:e(445,474),cursor:f<474})
 D.code(g,'dt = '+dt.toFixed(3),x,y+49,{size:31,alpha:a*e(hit-28,hit-19)*(1-e(hit+19,hit+25))})
}
