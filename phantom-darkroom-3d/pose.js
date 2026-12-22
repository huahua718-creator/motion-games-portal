'use strict'
function studioAngles(e,neutral){
  const pi=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
  // Heading of the phone's rear camera in world coordinates, independent of
  // the roll of the screen. Suppress compass noise when pointed vertically.
  const alpha=e.alpha*pi/180,beta=e.beta*pi/180,gamma=(e.gamma||0)*pi/180
  const x=-Math.sin(gamma),y=Math.sin(beta)*Math.cos(gamma)
  const a=alpha+Math.atan2(-x,y),b=Math.asin(clamp(-Math.cos(beta)*Math.cos(gamma),-1,1))
  if(Math.hypot(x,y)<.16)return
  neutral||={a,b}
  const wantedX=clamp(wrap(a-neutral.a)*1.45,-.62,.62)
  const wantedY=clamp((b-neutral.b)*1.35,-.42,.42)
  return {neutral,wantedX,wantedY}
}

function studioOnTarget(yaw,pitch,mark){
  const dx=mark.yaw-yaw
  return Math.hypot(Math.atan2(Math.sin(dx),Math.cos(dx))*Math.cos(pitch),
    (mark.pitch-pitch)*mark.vertical)<mark.radius
}
