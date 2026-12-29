const portrait=require('./dragon.cjs')
const scene=require('./sequence-v6.cjs')
const {pin}=require('./blossom7.cjs')
module.exports=function middle(g,f){portrait.withPin(g,pin,()=>scene(g,f))}
