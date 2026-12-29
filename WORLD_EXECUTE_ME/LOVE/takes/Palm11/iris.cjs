'use strict'
// The locked byte and the earring occupy the same coordinates. Let the
// reader slide out of focus in front of the one continuous rear view.
const {createCanvas}=require('@napi-rs/canvas')
const {S,E}=require('../Refract/paint.cjs')
const read=require('../Counterpoint/refusal.cjs')
const glass=createCanvas(1920,1080),q=glass.getContext('2d')

module.exports=function iris(g,f){
 const [x,y,k]=read.view(f)(1304,0)
 require('./over.cjs')(g,f,x,y,k)
 if(f>=446)return
 q.resetTransform()
 q.clearRect(0,0,1920,1080)
 q.save()
 q.scale(1.2,1.2)
 q.lineJoin=q.lineCap='round'
 read(q,f)
 // Completely exclude the previous aperture and portrait from this layer.
 // The moving reader and its polar ticks survive in the outer penumbra.
 const core=1.13*(1+1380*E(402,474,f))+2
 const outer=core+36+560*S(402,444,f)
 const mask=q.createRadialGradient(x,y,core,x,y,outer)
 mask.addColorStop(0,'#000')
 mask.addColorStop(.35,'#000000c9')
 mask.addColorStop(.73,'#0000003d')
 mask.addColorStop(1,'#00000000')
 q.globalCompositeOperation='destination-out'
 q.fillStyle=mask
 q.fillRect(-2,-2,1604,904)
 q.restore()
 g.drawImage(glass,0,0,1600,900)
}
