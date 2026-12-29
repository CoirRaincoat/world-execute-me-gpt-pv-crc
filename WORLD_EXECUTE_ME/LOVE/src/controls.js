const canvas=document.querySelector('#slices')
const ctx=canvas.getContext('2d')
const angle=document.querySelector('#angle')
const degree=document.querySelector('#degree')
let next=0,drag=false
function show(){
  next=0
  let value=Number(angle.value)
  // Use smoothstep timing for the pose, set the actual camera angle separately.
  const t=.5-Math.sin(Math.asin(1-2*value/90)/3)
  ctx.setTransform(1.2,0,0,1.2,0,0)
  project(ctx,.65+t*5.77,0,{angle:value})
  degree.textContent=value.toFixed(1)+'°'
  angle.setAttribute('aria-valuetext',degree.textContent)
}
function request(){if(!next)next=requestAnimationFrame(show)}
angle.addEventListener('input',request)
function scrub(e){
  const r=canvas.getBoundingClientRect()
  angle.value=String(Math.min(90,Math.max(0,90*(e.clientX-r.left)/r.width)))
  request()
}
canvas.addEventListener('pointerdown',e=>{
  drag=true
  canvas.setPointerCapture(e.pointerId)
  scrub(e)
})
canvas.addEventListener('pointermove',e=>{if(drag)scrub(e)})
canvas.addEventListener('lostpointercapture',()=>{drag=false})
for(const button of document.querySelectorAll('[data-angle]')){
  button.addEventListener('click',()=>{
    angle.value=button.dataset.angle
    request()
  })
}
show()
