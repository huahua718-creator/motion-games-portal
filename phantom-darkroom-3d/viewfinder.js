'use strict'
// Same-origin game iframe supplies only the square photo crop, never the desktop.
function studioPublisher(host){
  let call,stream,owner,connection,last='',sent=0,retry=0
  function stop(){
    const old=call
    call=null
    old?.close()
    stream?.getTracks().forEach(t=>t.stop())
    if(owner)host.sendToPlayer(owner,{type:'STUDIO_VIEW',off:true})
    connection=owner=stream=null
    last='';retry=0
  }
  return (source,id,canvas,status,button,canReturn=false)=>{
    if(source!==document.getElementById('game-iframe').contentWindow)return
    const p=host.players.get(id)
    if(!canvas||host.activeGame?.id!=='phantom-darkroom-3d'||!p?.conn?.open||!host.acceptsGameInput(p))return stop()
    if(owner!==p||connection!==p.conn)stop()
    owner=p;connection=p.conn
    const now=performance.now()
    const key=status+button+canReturn
    if(key!==last||now-sent>1300){
      host.sendToPlayer(p,{type:'STUDIO_VIEW',status,button,canReturn})
      sent=now;last=key
    }
    if(!canvas.captureStream||now<retry)return
    if(call?.open)return
    retry=now+9500
    try{
      call?.close()
      stream ||= canvas.captureStream(24)
      const c=call=host.peer.call(p.conn.peer,stream,{metadata:{studio:true}})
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
#studio-camera .lens{position:absolute;inset:42%;border:1px solid #f9e9b37a;display:grid;place-items:center}
#studio-camera .dial{display:flex;align-items:center;flex-direction:column;gap:3vmin}
#studio-camera button{font:14px system-ui;color:inherit;background:#171b1a;border:1px solid #74684e;border-radius:30px;min-height:42px;padding:0 12px}
#studio-camera .release{width:clamp(62px,17vmin,94px);aspect-ratio:1;background:#eee1c7;color:#36271b;border:6px double #322c24;border-radius:50%;padding:0}
#studio-camera button:active{transform:scale(.92)}
#studio-camera .waiting{position:absolute;inset:18% 5% auto;text-align:center;text-shadow:0 1px 4px black}
@media(max-aspect-ratio: 6/5){#studio-camera{flex-direction:column;gap:5vmin}#studio-camera .finder{width:min(94vw,72dvh)}#studio-camera .dial{flex-direction:row;gap:1vmin}#studio-camera button{padding:0 7px;font-size:13px}}
</style><div class="finder"><video muted autoplay playsinline></video><div class="label">Ⅰ　婚宴大廳</div><div class="lens">＋</div><div class="waiting">正在連接取景器</div><div class="readout"></div></div>
<div class="dial"><button>體感</button><button>校正</button><button>回入口</button><button class="release">快門</button><button>選單</button></div>`
  document.body.append(root)
  const video=root.querySelector('video'),finder=root.querySelector('.finder'),note=root.querySelector('.waiting')
  const [motion,reset,back,shoot,menu]=root.querySelectorAll('button')
  let call,drag,gyro=controller.useGyro,last=0,received=0,dismissed=false
  const send=studio=>{
    if(controller.allowed&&!controller.roomPaused&&controller.activeGameId==='phantom-darkroom-3d')
      controller.sendToHost({type:'SENSOR_FRAME',playerId:controller.playerId,studio})
  }
  function sensor(e){
    if(root.hidden||!gyro||e.alpha==null||e.beta==null||document.hidden)return
    received=performance.now()
    if(received-last<28)return
    last=received
    send({angles:[e.alpha,e.beta,e.gamma||0]})
  }
  window.addEventListener('deviceorientation',sensor)
  function label(){motion.textContent=gyro?'關體感':'開體感'}
  label()
  motion.onclick=async()=>{
    gyro=gyro?false:await controller.requestGyroPermission()
    dismissed=true;label();send({calibrate:true})
    if(!gyro)note.textContent='可拖曳環視'
  }
  back.onclick=()=>send({back:true})
  reset.onclick=()=>send({reset:true})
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
    controller.sendAction('TRIGGER_DOWN')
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
    if(drag.d>6)send({pan:[x/finder.clientWidth,y/finder.clientHeight]})
    drag.x=e.clientX;drag.y=e.clientY
  }
  finder.onpointercancel=()=>drag=null
  finder.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    const r=finder.getBoundingClientRect()
    if(drag.d<=6)send({tap:video.readyState>=2&&!video.paused?[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]:[.5,.5]})
    drag=null
  }
  const timer=setInterval(()=>{
    if(!controller.connected||controller.activeGameId!=='phantom-darkroom-3d')return controller.finder?.close()
    note.textContent=controller.roomPaused?'已暫停':video.readyState<2||video.paused?'請看大螢幕，對準後點取景區':!gyro&&!dismissed?'點「開體感」轉動手機，或拖曳環視':gyro&&!received&&performance.now()>2500?'未收到體感，可拖曳環視':''
  },900)
  return {
    status({status,button,canReturn}){
      const live=button==='快門'
      root.querySelector('.lens').hidden=!live
      back.style.visibility=canReturn?'visible':'hidden'
      reset.style.visibility=live?'visible':'hidden'
      shoot.textContent=button
      root.querySelector('.readout').textContent=status
    },
    answer(c){
      call?.close();call=c
      c.on('stream',s=>{
        if(call!==c)return
        video.srcObject=s;video.muted=true;video.play().catch(()=>{})
        note.textContent=''
      })
      c.on('close',()=>{if(call===c)video.srcObject=null})
      c.answer()
    },
    close(){
      clearInterval(timer);removeEventListener('deviceorientation',sensor)
      call?.close();video.srcObject=null;root.remove();controller.finder=null
      resume.remove()
    }
  }
}
