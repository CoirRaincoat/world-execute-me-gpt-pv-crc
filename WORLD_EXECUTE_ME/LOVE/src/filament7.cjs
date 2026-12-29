// Centre line of one visible length of the Blossom. The endpoints go
// underneath the next length. Units match the 180 x 180 SVG in blossom7.
const {sin,cos,PI}=Math
const R=26.45,cx=-9.058,cy=-30.07,alpha=5.453
const arc=R*(alpha-PI),vert=30.07,diag=Math.hypot(35.508,20.30)
const length=arc+vert+diag
function segment(u){
 const s=u*length
 if(s<=arc){
   const a=alpha-s/R
   return [cx+R*cos(a),cy+R*sin(a)]
 }
 if(s<=arc+vert)return [cx-R,cy+(s-arc)]
 const v=(s-arc-vert)/diag
 return [(cx-R)*(1-v),20.30*v]
}
const hero=326
const finalRoll=4.32+PI
function route(j,u){
 const [x,y]=segment(u),a=(j-2)*PI/3-finalRoll
 return [(x*cos(a)-y*sin(a))*hero/60.52,(x*sin(a)+y*cos(a))*hero/60.52]
}
module.exports={route,hero,finalRoll}
