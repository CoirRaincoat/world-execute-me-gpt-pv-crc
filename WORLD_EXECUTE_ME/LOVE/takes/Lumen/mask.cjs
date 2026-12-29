'use strict'
// Rasterise the same type used in the closing pull-back. The aperture,
// the incandescent silhouette and the final argument share one baseline.
const {createCanvas}=require('@napi-rs/canvas')
const pitch=16, cols=45, rows=19, w=cols*pitch, h=rows*pitch
const cv=createCanvas(w,h),g=cv.getContext('2d')
const size=526,font='bold '+size+'px Consolas'
g.font=font;g.textBaseline='alphabetic'
const m=g.measureText('me'), x=(w-m.width)/2, y=h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
g.fillStyle='white';g.fillText('me',x,y)
const a=g.getImageData(0,0,w,h).data
const mask=Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>{
 let area=0
 for(let j=0;j<pitch;j++)for(let i=0;i<pitch;i++)area+=a[((r*pitch+j)*w+c*pitch+i)*4+3]
 return area>255*.44*pitch*pitch
}))
module.exports={cols,rows,mask,pitch,font,size,baseline:y-h/2,advance:m.width/2,cv}



