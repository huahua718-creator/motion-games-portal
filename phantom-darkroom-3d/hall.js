'use strict'
// Each stop defines its visual landmark, camera pose, clue ID and optional
// waypoints. Return journeys retrace the same unobstructed path.
function studioTour(world,canvas,hud,step,maps){
  const {camera,v,reduced}=world
  const plans=[
    [
      ['賓客席',-2.57,1.05,3.06,-1.14,4.02,.95,-.08,0],
      ['禮金桌',2.49,1.32,-3.19,1.14,-2.07,-.88,-.04,1],
      ['主禮台',0,4.15,-8.5,0,-6.1,0,0]
    ],[
      ['梳妝台',-2.27,1.41,-4,-2.02,-2.14,0,-.055,2],
      ['屏風前',1.26,1.08,2.04,.86,3.62,-.248,-.16,3]
    ],[
      ['左琴席',-3.95,1.4,-3.24,-3.95,-.38,0,-.32,4,[[0,-.38]]],
      ['右琴席',3.95,1.4,-3.24,3.95,-1.32,0,-.04,5,[[0,-.38],[3.95,-.38]]],
      ['指揮台',0,1.44,-5.08,0,-3.35,0,0,9]
    ],[
      ['沖洗盤',-2.02,1.17,3.98,-1.68,5.62,.2,-.09,6],
      ['晾片架',2.22,2.03,3.49,1.98,5.3,-.13,.09,7]
    ],[
      ['鏡陣',0,1.36,0,0,3.18,0,0]
    ]
  ]
  let zones=[],home,chapter=0
  function stop([name,x,y,z,px,pz,yaw,pitch,clue,via=[]]){
    const tag=document.createElement('span')
    tag.className='place';tag.textContent='◇  '+name;tag.hidden=true;hud.append(tag)
    return {name,p:v(x,y,z),px,pz,yaw,pitch,clue,via,tag}
  }
  let publish
  try{if(parent!==window)publish=parent.publishStudio}catch{} // Standalone cross-origin embeds
  let at,focus=null,route,lastStep=0,stamp=0,marks=[],published=false,interval=1000/60
  const preview=document.createElement('canvas')
  preview.width=preview.height=512
  const ctx=preview.getContext('2d',{alpha:false})
  function clear(){
    marks=[];focus=null
    zones.forEach(z=>z.tag.hidden=true)
  }
  function reset(index){
    chapter=index
    for(const z of zones)z.tag.remove()
    home=stop(['回到入口',0,0,0,...maps[index].entry,0,0])
    zones=[...plans[index].map(stop),home]
    at=home;route=null;clear()
  }
  reset(0)
  function move(z,yaw,pitch){
    const via=z===home?[...at.via].reverse():z.via
    const points=[camera.position.clone().setY(1.6),...via.map(([x,z])=>v(x,1.6,z)),v(z.px,1.6,z.pz)]
    let len=0
    const path=points.slice(1).map((to,i)=>{
      const from=points[i],start=len
      len+=from.distanceTo(to)
      return {from,to,start,end:len}
    })
    route={z,path,yaw,pitch,turn:z.yaw-yaw,t:0,len}
    lastStep=0;clear()
  }
  function tick(dt,offsetX,offsetY){
    const r=route,{z,path,len}=r
    r.t=Math.min(1,r.t+dt/(reduced.matches?.15:.55+len*.23))
    const u=r.t*r.t*(3-2*r.t)
    if(u*len-lastStep>.88){step();lastStep=u*len}
    const segment=path.find(s=>s.end>=u*len)||path[path.length-1]
    const {from,to,start,end}=segment
    camera.position.copy(from).lerp(to,(u*len-start)/Math.max(.001,end-start))
    if(!reduced.matches)camera.position.y+=.016*Math.sin(u*len*3.57)*Math.sin(u*Math.PI)
    if(r.t===1){route=null;at=z}
    return [r.yaw+(r.turn+offsetX)*u,r.pitch+(z.pitch+offsetY-r.pitch)*u]
  }
  function project(search){
    clear()
    if(!search||route)return
    camera.updateMatrixWorld()
    const n=Math.min(innerWidth,innerHeight)
    for(const z of zones){
      // Return marker stays just above the current view, never behind the player.
      if(at===home ? z===home : z!==home)continue
      if(z===home){
        const a=at.yaw
        z.p.set(camera.position.x-Math.sin(a),1.6+Math.tan(at.pitch+.315),camera.position.z-Math.cos(a))
      }
      const q=z.p.clone().project(camera)
      if(q.z>1||q.z<0)continue
      const x=q.x*innerWidth/2/n,y=-q.y*innerHeight/2/n
      const distance=Math.hypot(x,y)
      if(distance<.093&&(!focus||distance<focus.distance))focus={z,distance}
      if(z===home&&at.clue===7&&Math.abs(y)>.125&&Math.abs(x)<.13)continue
      marks.push({x,y,z})
      const off=Math.abs(q.x)>.81
      z.tag.textContent=(off&&x<0?'‹  ':'◇  ')+z.name+(off&&x>0?'  ›':'')
      z.tag.hidden=false
      z.tag.style.left=(50+Math.max(-39,Math.min(39,50*q.x)))+'%'
      z.tag.style.top=(50-Math.max(-43,Math.min(43,50*q.y)))+'%'
    }
    for(const {z} of marks)z.tag.classList.toggle('selected',z===focus?.z)
  }
  function homePose(){return [at.yaw,at.pitch]}
  function advance(yaw,pitch){
    if(!focus||route)return false
    move(focus.z,yaw,pitch)
    return true
  }
  let localId,expires=0,lastStill=null,lastFilter=''
  function local(id,on){
    localId=id;expires=on?performance.now()+3500:0
  }
  function isLocal(id){return id===localId&&performance.now()<expires}
  function sync(index,stop,search){
    if(chapter!==index)reset(index)
    at=zones[stop]||home
    project(search)
  }
  function review(id,img,label,developing,index){
    if(!published||!id||performance.now()-stamp<150)return
    const filter=img.hidden?'hidden':getComputedStyle(img).filter
    const still=img.hidden?'':img.src
    const direct=isLocal(id)
    if(direct&&lastStill===still&&lastFilter===filter&&performance.now()-stamp<1600)return
    lastStill=still;lastFilter=filter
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
    publish(window,id,preview,'看大螢幕　·　快門 '+label,developing?'顯影':'繼續',nights[index].room,direct?{still:preview.toDataURL('image/jpeg',.66)}:null)
  }
  function send(id,status,button,progress,locked,saveFrame,snapshot){
    if(!publish||!id)return
    const now=performance.now(),elapsed=now-stamp
    const direct=isLocal(id)
    if(elapsed<(direct?1000/30:interval)-1)return
    lastStill=null
    if(direct){
      stamp=now
      const state=snapshot()
      Object.assign(state,{stop:zones.indexOf(at),search:!route&&['search','enter'].includes(state.mode),progress,locked})
      publish(window,id,preview,status,button,nights[chapter].room,state)
      published=true
      if(!saveFrame)return true
      if(state.mode!=='chase'){saveFrame();return true}
    }
    // Carry timing error across frames instead of losing a refresh on every
    // rounding boundary (e.g. 16.6 ms vs 16.7 ms on a 60 Hz screen).
    if(!direct)stamp=elapsed>interval*2?now:stamp+interval
    const n=Math.min(canvas.width,canvas.height)
    ctx.drawImage(canvas,(canvas.width-n)/2,(canvas.height-n)/2,n,n,0,0,512,512)
    saveFrame?.(preview)
    if(direct)return true
    ctx.font='18px serif';ctx.textAlign='center'
    for(const {x,y,z} of marks){
      if(Math.abs(y)>.6)continue
      const px=Math.max(58,Math.min(454,256+x*512)),py=Math.max(64,Math.min(412,256+y*512))
      ctx.fillStyle=z===focus?.z?'#88562af0':'#0c0b09aa';ctx.fillRect(px-56,py-18,112,36)
      ctx.fillStyle='#f1dbad';ctx.fillText((x<-.42?'‹  ':'◇  ')+z.name+(x>.42?'  ›':''),px,py+6)
    }
    if(progress!==null&&progress!==undefined){
      ctx.fillStyle='#000a';ctx.fillRect(106,432,300,5)
      ctx.fillStyle='#f5d199';ctx.fillRect(106,432,300*progress,5)
    }
    if(locked){
      ctx.lineWidth=3;ctx.strokeStyle='#f9d491';ctx.strokeRect(215,215,82,82)
    }
    publish(window,id,preview,status,button,nights[chapter].room)
    published=true
    return true
  }
  function end(){
    if(published)publish(window)
    published=false
  }
  addEventListener('pagehide',end)
  return {sync,local,isLocal,setLean(on){interval=1000/(on?30:60)},homePose,reset,tick,project,advance,send,review,end,clear,back:(a,b)=>move(home,a,b),
    get destination(){return focus?.z.name},
    get moving(){return !!route},get at(){return at.clue},get entrance(){return at===home}}
}