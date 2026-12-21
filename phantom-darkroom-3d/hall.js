'use strict'
// Each destination is on the clear central aisle. Poses keep the table in
// view without solving the final focus adjustment for the player.
function weddingTour(world,canvas,hud,step){
  const {camera,v,reduced}=world
  const zones=[
    ['賓客席',-2.57,1.05,3.06,-1.14,4.02, .95,-.08],
    ['禮金桌', 2.49,1.32,-3.19,1.14,-2.07,-.88,-.04],
    ['主禮台',0,4.15,-8.5,0,-6.1,0,0],
    ['回到入口',0,1.2,9.6,0,8.6,0,0]
  ].map(([name,x,y,z,px,pz,yaw,pitch],id)=>{
    const tag=document.createElement('span')
    tag.className='place';tag.textContent='◇  '+name;tag.hidden=true;hud.append(tag)
    return {name,p:v(x,y,z),px,pz,yaw,pitch,id,tag}
  })
  let publish
  try{if(parent!==window)publish=parent.publishStudio}catch{} // Standalone cross-origin embeds
  let at=3,focus=null,route,lastStep=0,stamp=0,marks=[],published=false
  const preview=document.createElement('canvas')
  preview.width=preview.height=512
  const ctx=preview.getContext('2d',{alpha:false})
  function clear(){
    marks=[];focus=null
    zones.forEach(z=>z.tag.hidden=true)
  }
  function reset(){at=3;route=null;clear()}
  function move(z,yaw,pitch){
    const from=camera.position.clone(),len=Math.hypot(from.x-z.px,from.z-z.pz)
    route={z,from,yaw,pitch,turn:Math.atan2(Math.sin(z.yaw-yaw),Math.cos(z.yaw-yaw)),t:0,len}
    lastStep=0;clear()
  }
  function tick(dt,offsetX,offsetY){
    const r=route,{z,from,len}=r
    r.t=Math.min(1,r.t+dt/(reduced.matches?.15:.55+len*.23))
    const u=r.t*r.t*(3-2*r.t)
    if(u*len-lastStep>.88){step();lastStep=u*len}
    camera.position.set(from.x+(z.px-from.x)*u,1.6+(reduced.matches?0:.016*Math.sin(u*len*3.57)*Math.sin(u*Math.PI)),from.z+(z.pz-from.z)*u)
    if(r.t===1){route=null;at=z.id}
    return [r.yaw+(r.turn+offsetX)*u,r.pitch+(z.pitch+offsetY-r.pitch)*u]
  }
  function project(search){
    clear()
    if(!search||route)return
    camera.updateMatrixWorld()
    const n=Math.min(innerWidth,innerHeight)
    for(const z of zones){
      // Return marker stays just above the current view, never behind the player.
      if(at===3 ? z.id===3 : z.id!==3)continue
      if(z.id===3){
        const a=zones[at].yaw
        z.p.set(camera.position.x-Math.sin(a),1.83,camera.position.z-Math.cos(a))
      }
      const q=z.p.clone().project(camera)
      if(q.z>1||q.z<0||Math.abs(q.x)>.94||Math.abs(q.y)>.94)continue
      const x=q.x*innerWidth/2/n,y=-q.y*innerHeight/2/n
      const distance=Math.hypot(x,y)
      if(distance<.093&&(!focus||distance<focus.distance))focus={z,distance}
      marks.push({x,y,z})
      z.tag.hidden=false
      z.tag.style.left=(50+50*q.x)+'%'
      z.tag.style.top=(50-50*q.y)+'%'
    }
    for(const {z} of marks)z.tag.classList.toggle('selected',z===focus?.z)
  }
  function homePose(){return [zones[at].yaw,zones[at].pitch]}
  function advance(yaw,pitch){
    if(!focus||route)return false
    move(focus.z,yaw,pitch)
    return true
  }
  function review(id,img,label,developing){
    if(!published||!id||performance.now()-stamp<150)return
    stamp=performance.now()
    ctx.fillStyle='#100f0d';ctx.fillRect(0,0,512,512)
    if(img.hidden){
      ctx.fillStyle='#ecd9af';ctx.font='26px serif';ctx.textAlign='center'
      ctx.fillText('第 十 三 張 底 片',256,251)
      ctx.font='18px serif';ctx.fillText('請看大螢幕',256,294)
    }else if(img.naturalWidth){
      ctx.filter=getComputedStyle(img).filter
      ctx.drawImage(img,44,22,424,424)
      ctx.filter='none'
    }
    publish(window,id,preview,'看大螢幕　·　快門 '+label,developing?'顯影':'繼續')
  }
  function send(id,status,button){
    if(window===parent||!id||performance.now()-stamp<42)return
    stamp=performance.now()
    if(!publish)return
    const n=Math.min(canvas.width,canvas.height)
    ctx.drawImage(canvas,(canvas.width-n)/2,(canvas.height-n)/2,n,n,0,0,512,512)
    ctx.font='18px serif';ctx.textAlign='center'
    for(const {x,y,z} of marks){
      if(Math.abs(x)>.49||Math.abs(y)>.48)continue
      const px=Math.max(58,Math.min(454,256+x*512)),py=256+y*512
      ctx.fillStyle=z===focus?.z?'#88562af0':'#0c0b09aa';ctx.fillRect(px-56,py-18,112,36)
      ctx.fillStyle='#f1dbad';ctx.fillText(z.tag.textContent,px,py+6)
    }
    publish(window,id,preview,status,button)
    published=true
  }
  function end(){
    if(published)publish(window)
    published=false
  }
  addEventListener('pagehide',end)
  return {homePose,reset,tick,project,advance,send,review,end,clear,back:(a,b)=>move(zones[3],a,b),
    get destination(){return focus?.z.name},
    get moving(){return !!route},get at(){return at}}
}