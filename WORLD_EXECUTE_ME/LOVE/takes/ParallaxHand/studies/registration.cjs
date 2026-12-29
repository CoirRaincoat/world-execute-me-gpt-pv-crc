'use strict'
// Report the bounds and the gold cuff of each drawing without rewriting the artwork.
const {PNG}=require('pngjs')
const {readFileSync}=require('fs')
const {width:w,height:h,data:a}=PNG.sync.read(readFileSync(process.argv[2]||'reach.png'))
const seg=new Uint8Array(w*h)
console.log(w,h)
for(let j=0;j<3;j++){
 const y0=Math.round(j*h/3),y1=Math.round((j+1)*h/3)
 let ranges=[],empty=true
 for(let x=0;x<w;x++){
   let found=false
   for(let y=y0;y<y1;y++){
     if(a[4*(y*w+x)+3]>110) {found=true;break}
   }
   if(found&&empty)ranges.push([x])
   if(!found&&!empty)ranges.at(-1).push(x)
   empty=!found
 }
 if(!empty)ranges.at(-1).push(w)
 for(let [l,r] of ranges.filter(([x,y])=>y-x>50)){
  let t=h,b=0,u=0,m=0,d=0,n=0
  const F=[]
  for(let x=l;x<r;x++){
   for(let y=y0;y<y1;y++){
     const p=4*(y*w+x)
     if(a[p+3]>120){
      if(y<t){t=y;u=x}
      b=Math.max(b,y)
      if(a[p]>110&&a[p]<187&&a[p+2]>a[p]+8&&x>r-101&&y>y0+195&&y<y0+310){
        m+=x;d+=y;n++
      }
     }
   }
  }
  for(let x=l+3;x<r-20;x+=24)for(let y=t;y<=b;y++)if(a[4*(w*y+x)+3]>120){F.push([x,y].join('/'));break}
  console.log(l,t,r,b,'top',u,t,'dia',Math.round(m/n),Math.round(d/n),n,'edge',F.join(' '))
 }
}
