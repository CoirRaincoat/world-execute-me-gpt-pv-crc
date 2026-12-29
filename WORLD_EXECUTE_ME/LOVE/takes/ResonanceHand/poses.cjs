'use strict'
const {PNG}=require('pngjs'),fs=require('fs'),path=require('path')
const {createCanvas}=require('@napi-rs/canvas')
const pack={}
function get(name) {
 if(pack[name])return pack[name]
 const raw=PNG.sync.read(fs.readFileSync(path.join(__dirname,name+'.png')))
 const {width:w,height:h,data}=raw
 const a=w/3,b=h/3
 const sheet=createCanvas(w,h),g=sheet.getContext('2d')
 const pic=g.createImageData(w,h)
 pic.data.set(data);g.putImageData(pic,0,0)
 const list=Array.from({length:9},(_,id)=>{
   const x0=Math.round(id%3*a),y0=Math.round(Math.floor(id/3)*b)
   const at=(xx,yy)=>4*(Math.round(y0+yy*b/418)*w+Math.round(x0+xx*a/418))
   function center(l,r,t,b,fn){
     let u=0,v=0,c=0
     for(let y=t;y<b;y++)for(let x=l;x<r;x++){
       const i=at(x,y)
       if(data[i+3]>150&&fn(data[i],data[i+1],data[i+2])){u+=x;v+=y;c++}
     }
     return c?[+(u/c).toFixed(1),+(v/c).toFixed(1)]:[0,0]
   }
   const jewel=center(141,282,151,261,(r,g,b)=>r>181&&r>g*1.65&&b<118)
   const logo=center(150,271,90,190,(r,g,b)=>g>185&&r>198&&b>180)
   const palm=[]
   for(let u=2;u<146;u++)for(let v=115;v<362;v++){
     const k=at(u,v)
     if(data[k+3]>170&&data[k+1]<150&&data[k+2]<175&&data[k]<171)palm.push([u,v])
   }
   const left=palm[0]||[0,0],top=palm.filter(([x,y])=>x<=Math.min(139,left[0]+55)).sort((a,b)=>a[1]-b[1])[0]
   const wrist=center(28,179,195,380,(r,g,b)=>r>147&&g>122&&b>108)
   return {id:name+(1+id),x0,y0,a,b,jewel,logo,left,top,wrist,sheet}
 })
 return pack[name]=list
}
module.exports={get}
if(require.main===module){
 for(const name of process.argv.slice(2)){
   const list=get(name)
   const page=createCanvas(3*448,3*348),g=page.getContext('2d')
   g.fillStyle='#ffeddd';g.fillRect(0,0,page.width,page.height)
   for (const [i,item] of list.entries()){
     const {x0,y0,a,b,sheet,id,jewel,logo,left,top,wrist}=item
     console.log(id, 'heart',jewel.join(','),'pin',logo.join(','),'left',left.join(','),'high',top?.join(','),'cuff',wrist.join(','))
     g.save();g.translate(i%3*448,Math.floor(i/3)*348);g.drawImage(sheet,x0,y0+150*b/418,268*a/418,245*b/418,0,0,380,348)
     g.fillStyle='black';g.font='17px Consolas';g.fillText(id,5,24)
     g.restore()
   }
   fs.mkdirSync('studies',{recursive:true})
   fs.writeFileSync('studies/'+name+'.jpg',page.toBuffer('image/jpeg',94))
 }
}
