'use strict'
// Same-origin game iframe supplies only the square photo crop, never the desktop.
function studioPublisher(host){
  let call,stream,owner,connection,last='',sent=0,retry=0
  function stopVideo(){
    const old=call
    call=null
    old?.close()
    stream?.getTracks().forEach(t=>t.stop())
    stream=null;retry=0
  }
  function stop(){
    stopVideo()
    if(owner)host.sendToPlayer(owner,{type:'STUDIO_VIEW',off:true})
    connection=owner=stream=null
    last='';retry=0
  }
  return (source,id,canvas,status,button,room,scene)=>{
    if(source!==document.getElementById('game-iframe').contentWindow)return
    const p=host.players.get(id)
    if(!canvas||host.activeGame?.id!=='phantom-darkroom-3d'||!p?.conn?.open||!host.acceptsGameInput(p))return stop()
    if(owner!==p||connection!==p.conn)stop()
    owner=p;connection=p.conn
    const now=performance.now()
    const key=room+status+button
    if(scene){
      if(call||stream)stopVideo()
      if(!scene.still&&connection.dataChannel?.bufferedAmount>4096)return
      // PeerJS packs arrays by realm. Normalize the game iframe's objects first.
      const state=window.structuredClone?structuredClone(scene):JSON.parse(JSON.stringify(scene))
      host.sendToPlayer(p,{type:'STUDIO_VIEW',status,button,room,scene:state})
      sent=now;last=''
      return
    }
    if(key!==last||now-sent>1300){
      host.sendToPlayer(p,{type:'STUDIO_VIEW',status,button,room})
      sent=now;last=key
    }
    if(call?.open||!canvas.captureStream||now<retry)return
    retry=now+9500
    try{
      call?.close()
      if(!stream){
        // The canvas is already paced by the game render loop.
        stream=canvas.captureStream(60)
        const track=stream.getVideoTracks()[0]
        if('contentHint' in track)track.contentHint='motion'
      }
      const c=call=host.peer.call(p.conn.peer,stream,{metadata:{studio:true}})
      const sender=c.peerConnection?.getSenders().find(s=>s.track?.kind==='video')
      if(sender){
        const settings=sender.getParameters()
        if(settings.encodings?.length){
          settings.degradationPreference='maintain-framerate'
          settings.encodings[0].maxBitrate=2400000
          sender.setParameters(settings).catch(()=>{})
        }
      }
      const lost=()=>{if(call===c)call=null}
      c.on('close',lost);c.on('error',lost)
    }catch(e){console.warn('取景器連線失敗',e)}
  }
}

function studioReceiver(controller){
  const root=document.createElement('div')
  root.id='studio-camera'
  root.innerHTML=`<style>
#studio-camera{position:fixed;inset:0;z-index:2147483640;background:radial-gradient(ellipse,#212624,#070909 74%);color:#eddfc4;display:flex;align-items:center;justify-content:center;gap:3vmin;touch-action:none;user-select:none;font:14px system-ui}
#studio-camera [hidden],#studio-camera[hidden]{display:none}#studio-camera .finder{width:min(95dvh,74vw);aspect-ratio:1;position:relative;background:#080d10;outline:1px solid #ac9465;box-shadow:0 0 0 5px #111414,0 0 0 6px #483f31;overflow:hidden}
#studio-camera video{width:100%;height:100%;pointer-events:none}
#studio-camera .readout{position:absolute;inset:auto 3% 4%;text-align:center;font-size:clamp(12px,3vmin,16px);text-shadow:0 1px 3px #000;background:#080d10a6;padding:5px}
#studio-camera .label{position:absolute;top:4%;left:5%;font:12px monospace;letter-spacing:2px;text-shadow:0 1px 3px black}
#studio-camera .label:after{display:block;margin-top:3px;content:"串流";font-size:10px;color:#dbceb4}
#studio-camera[data-render="local"] .label:after{content:"本機 3D";color:#b3e3d3}
#studio-camera .lens{position:absolute;inset:42%;border:1px solid #f9e9b37a;display:grid;place-items:center}
#studio-camera .dial{display:flex;align-items:center;flex-direction:column;gap:3vmin}
#studio-camera button{font:14px system-ui;color:inherit;background:#171b1a;border:1px solid #74684e;border-radius:30px;min-height:42px;padding:0 12px}
#studio-camera .release{width:clamp(62px,17vmin,94px);aspect-ratio:1;background:#eee1c7;color:#36271b;border:6px double #322c24;border-radius:50%;padding:0}
#studio-camera button:active{transform:scale(.92)}
#studio-camera .waiting{position:absolute;inset:18% 5% auto;text-align:center;text-shadow:0 1px 4px black}
@media(max-aspect-ratio: 6/5){#studio-camera{flex-direction:column;gap:5vmin}#studio-camera .finder{width:min(94vw,72dvh)}#studio-camera .dial{flex-direction:row;gap:1vmin}#studio-camera button{padding:0 7px;font-size:13px}}
</style><div class="finder"><video muted autoplay playsinline></video><div class="label">靈異像館</div><div class="lens">＋</div><div class="waiting">正在連接取景器</div><div class="readout"></div></div>
<div class="dial"><button>體感</button><button>校正</button><button class="release">快門</button><button>選單</button></div>`
  document.body.append(root)
  const video=root.querySelector('video'),finder=root.querySelector('.finder'),note=root.querySelector('.waiting')
  const [motion,reset,shoot,menu]=root.querySelectorAll('button')
  let call,drag,gyro=controller.useGyro,received=0,dismissed=false,sample=null,raf=0
  // Use the display clock on this device only. WebRTC captureTime, where
  // available, has already been mapped into the receiver's time domain.
  let captureTime=0,frameCallback=0,checked=0,slowFrames=0,lean=false
  function presented(now,metadata){
    captureTime=metadata.captureTime||0
    // Do not let a congested decoder accumulate an ever older preview.
    if(captureTime&&now-checked>250&&!document.hidden&&!video.paused){
      checked=now
      const lag=now-captureTime
      if(lag>0&&lag<1000){
        slowFrames=Math.max(0,Math.min(6,slowFrames+(lag>155?2:lag<95?-1:0)))
        const next=lean?slowFrames>0:slowFrames>=6
        if(next!==lean){lean=next;send({lean})}
      }
    }
    frameCallback=video.requestVideoFrameCallback(presented)
  }
  if(video.requestVideoFrameCallback)frameCallback=video.requestVideoFrameCallback(presented)
  const send=studio=>{
    if(controller.allowed&&!controller.roomPaused&&controller.activeGameId==='phantom-darkroom-3d')
      controller.sendToHost({type:'SENSOR_FRAME',playerId:controller.playerId,studio})
  }
  const frame=document.createElement('iframe')
  frame.title='本機 3D 取景'
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none'
  let hostTip=''
  let renderer=null,direct=false,lastScene=0,panId=0
  function fallback(error){
    if(error)console.warn('改用串流取景',error)
    direct=false;root.dataset.render='stream';send({local:false})
    const old=renderer;renderer=null
    frame.remove();old?.close()
  }
  frame.onload=()=>{
    if(!frame.isConnected)return
    try{
      renderer=frame.contentWindow.createFinder(fallback,(locked,hostLock)=>{
        const readout=root.querySelector('.readout')
        const tip=locked===hostLock?hostTip:locked?'現在！按下快門':'對準目標'
        if(readout.textContent!==tip)readout.textContent=tip
      })
      lastScene=performance.now()
      send({local:true,lean:false})
    }catch(e){fallback(e)}
  }
  frame.src='phantom-darkroom-3d/finder.html'
  video.after(frame)
  let lastSend=-Infinity
  function flush(){
    raf=0
    if(!sample||!gyro||document.hidden||root.hidden)return
    // Coalesce intermediate samples when the radio cannot drain the data channel.
    if(controller.conn?.dataChannel?.bufferedAmount>1024){
      raf=requestAnimationFrame(flush);return
    }
    lastSend=performance.now()
    send({angles:sample})
    sample=null
  }
  function sensor(e){
    if(root.hidden||!gyro||e.alpha==null||e.beta==null||document.hidden)return
    received=performance.now()
    renderer?.sensor({alpha:e.alpha,beta:e.beta,gamma:e.gamma||0})
    sample=[e.alpha,e.beta,e.gamma||0]
    // Allow 120 Hz in local mode. Keep just the newest sample under backpressure.
    if(received-lastSend>=(direct?8:14)){
      if(raf)cancelAnimationFrame(raf)
      flush()
    }else if(!raf)raf=requestAnimationFrame(flush)
  }
  window.addEventListener('deviceorientation',sensor)
  function label(){motion.textContent=gyro?'關體感':'開體感'}
  label()
  motion.onclick=async()=>{
    gyro=gyro?false:await controller.requestGyroPermission()
    dismissed=true;label();renderer?.reset();send({calibrate:true})
    if(!gyro){sample=null;note.textContent='可拖曳環視'}
  }
  reset.onclick=()=>{renderer?.reset();send({reset:true})}
  const resume=document.createElement('button')
  resume.textContent='返回取景器'
  resume.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483640;color:#eddfc4;background:#171b1a;padding:14px'
  menu.onclick=()=>{root.hidden=true;document.body.append(resume)}
  resume.onclick=()=>{
    root.hidden=false;resume.remove();send({calibrate:true})
    video.play().catch(()=>{})
  }
  shoot.onpointerdown=e=>{
    e.preventDefault()
    if(gyro&&sample){cancelAnimationFrame(raf);raf=0;send({angles:sample});sample=null}
    const age=performance.now()-captureTime
    const previewAge=direct?0:captureTime&&age>0&&age<750&&!video.paused?Math.round(age):null
    // Serialize the last painted pose with the action, independently of sensor traffic.
    const shot=direct&&renderer?.shutter()
    controller.sendAction('TRIGGER_DOWN',false,previewAge,shot?{...shot}:null)
    controller.triggerLocalFeedback([25])
    finder.animate([{opacity:.35},{opacity:1}],150)
  }
  shoot.onpointerup=shoot.onpointercancel=()=>controller.sendAction('TRIGGER_UP')
  finder.onpointerdown=e=>{
    dismissed=true
    if(drag)return
    finder.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
    video.play().catch(()=>{})
  }
  finder.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    drag.d+=Math.hypot(x,y)
    if(drag.d>6){
      const pan=[x/finder.clientWidth,y/finder.clientHeight]
      renderer?.pan(++panId,...pan)
      send({pan,panId})
    }
    drag.x=e.clientX;drag.y=e.clientY
  }
  finder.onpointercancel=()=>drag=null
  finder.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    drag=null
  }
  const timer=setInterval(()=>{
    if(!controller.connected||controller.activeGameId!=='phantom-darkroom-3d')return controller.finder?.close()
    if(renderer&&!controller.roomPaused&&!document.hidden&&!root.hidden){
      if(performance.now()-lastScene>6000)fallback()
      else send({local:true})
    }else lastScene=performance.now()
    note.textContent=controller.roomPaused?'已暫停':!direct&&(video.readyState<2||video.paused)?'請看大螢幕，對準後按快門':!gyro&&!dismissed?'點「開體感」轉動手機，或拖曳環視':gyro&&!received&&performance.now()>2500?'未收到體感，可拖曳環視':''
  },900)
  return {
    get gyroEnabled(){return gyro&&!root.hidden},
    status({status,button,room,scene}){
      hostTip=status
      if(scene&&renderer){
        lastScene=performance.now()
        renderer.update(scene)
        if(!direct){
          direct=true;root.dataset.render='local'
          call?.close();call=null;video.srcObject=null
          frame.style.opacity='1';note.textContent=''
        }
      }else if(direct){direct=false;root.dataset.render='stream';frame.style.opacity='0'}
      const key=JSON.stringify([room,status,button,direct,scene?.mode])
      if(this.key===key)return
      this.key=key
      root.querySelector('.label').textContent=room
      const live=!['開始','繼續','顯影'].includes(button)
      root.querySelector('.lens').hidden=!live
      reset.style.visibility=live?'visible':'hidden'
      shoot.textContent=button
      if(!direct||!scene?.mark||scene.mode==='search')root.querySelector('.readout').textContent=status
    },
    answer(c){
      if(direct)return c.close()
      call?.close();call=c
      c.on('stream',s=>{
        if(call!==c)return
        for(const receiver of c.peerConnection?.getReceivers()||[]){
          if(receiver.track?.kind!=='video')continue
          // Both hints are optional, and older browsers expose read-only fields.
          try{if('jitterBufferTarget' in receiver)receiver.jitterBufferTarget=0}catch{}
          try{if('playoutDelayHint' in receiver)receiver.playoutDelayHint=0}catch{}
        }
        captureTime=0;video.srcObject=s;video.muted=true;video.play().catch(()=>{})
        note.textContent=''
      })
      c.on('close',()=>{if(call===c)video.srcObject=null})
      c.answer()
    },
    close(){
      fallback()
      if(frameCallback)video.cancelVideoFrameCallback(frameCallback)
      cancelAnimationFrame(raf);clearInterval(timer);removeEventListener('deviceorientation',sensor)
      call?.close();video.srcObject=null;root.remove();controller.finder=null
      resume.remove()
    }
  }
}
