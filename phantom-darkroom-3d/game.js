'use strict';
(()=>{
const $=id=>document.getElementById(id),bridge=MotionBridge,canvas=$('view')
let world
try { world=buildStudio(canvas) } catch(error) {
  $('text').textContent='無法開啟 3D 場景。請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。'
  console.error(error);return
}
const {camera,renderer,flowers,bride,v,reduced}=world
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), pi=Math.PI
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
let mode='title',clock=0,start=0,yaw=0,pitch=0,freeze=false,muted=false
let last=bridge.now(),locked=0,charge=0,photo='',miss=0,lap=0,player=null
let flight=-10
let warning='',until=0,angle=0,tilt=0,remoteAt=-1,gyro=false,orient=null
let nextStorm=0,storm=-10,thundered=false,voices=0,fade=0,gameStart=0
const held=new Set(),origin=v(),point=v(),target=v()
let ac,master,music,buffers={},sources=new Set()
function audio(){
  if(!ac){
    ac=new AudioContext()
    master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:1
    for(const [name,base64] of Object.entries(sounds)){
      const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
      ac.decodeAudioData(bytes.buffer).then(buf=>{
        buffers[name]=buf
        if(name==='thirteenth')music=play(name,.33,0,true)
      })
    }
  }
  if(ac.state==='suspended')ac.resume()
}
function play(name,volume=.45,x=0,loop=false){
  if(!buffers[name])return
  const src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
  src.buffer=buffers[name];src.loop=loop;pan.pan.value=clamp(x,-1,1)
  gain.gain.value=volume;src.connect(gain).connect(pan).connect(master);src.start()
  if(!loop){sources.add(src);src.onended=()=>sources.delete(src)}
  return gain
}
function rumble(){
  if(!ac)return
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain()
  src.buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const data=src.buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*2
  const t=ac.currentTime
  f.type='lowpass';f.frequency.setValueAtTime(310,t);f.frequency.exponentialRampToValueAtTime(54,t+2.65)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.95,t+.09)
  gain.gain.exponentialRampToValueAtTime(.001,t+2.96)
  src.connect(f).connect(gain).connect(master);src.start()
}
function syncAudio(){
  if(!ac)return
  if(halted())ac.suspend()
  else ac.resume()
}
function sound(){
  muted=!muted;audio();master.gain.setTargetAtTime(muted?0:1,ac.currentTime,.03)
  $('sound').textContent=muted?'音效　關':'音效　開'
}
const live=()=>['search','storm','shadow','turn','chase','walk','follow','rush','held','choice','duet','ready','rest','bat','spirit','open'].includes(mode)
const halted=()=>freeze||bridge.isPaused()||document.hidden
function go(name){
  mode=name;start=clock;until=0;locked=0
  if(!live()||mode==='held')stopWalking()
  $('screen').hidden=live()
  $('hud').hidden=!live()
  $('pause').hidden=!live()
  $('footer').hidden=true
  $('gyro').hidden=!live()||!('ontouchstart' in window)||bridge.isEmbedded()
  $('mission').textContent=nightName()+'　·　'+titleOf()
  $('photo').style.filter=''
  $('screen').scrollTop=0
  $('stick').hidden=night===0
  $('shoot').textContent='快門'
  tour.clear();remotePose=null
  if(night!==0)tour.end()
  $('spot').textContent=night===0?'輕轉環視　·　快門走近或拍照':bridge.isEmbedded()?'手機左下搖桿行走':navigator.maxTouchPoints?'左手移動　·　右手環視':'WASD 行走　·　拖曳環視'
  $('bar').hidden=true
  if(music)music.gain.setTargetAtTime(ending===2?0:mode==='duet'?.05:live()?.33:.15,ac.currentTime,.4)
}
function page(name,label,title,sub,text,next,pic=false,help=''){
  go(name)
  $('screen').className='paper';$('eyebrow').textContent=label;$('title').textContent=title
  $('sub').textContent=sub;$('sub').hidden=!sub;$('text').textContent=text
  $('next').textContent=next;$('help').textContent=help
  $('extra').hidden=name!=='end'
  $('extra').textContent='儲存照片'
  $('photo').hidden=!pic
  if(pic)$('photo').src=photo
}
const sets=decorateStudio(world),cast=makeCast(world)
const tour=weddingTour(world,canvas,$('hud'),footstep)
let remotePose=null,grace=null

// Keep the same physical neutral direction throughout the night, including
// after reading a clue. Walking changes only the virtual facing direction.
let neutral=null,offsetX=0,offsetY=0
function resetView(){
  neutral=null;offsetX=offsetY=0
  const [a,b]=tour.homePose()
  yaw=a;pitch=b
}
const soundBus={get ctx(){return ac},get output(){return master},get muted(){return muted},clips:buffers}
function bell(side=0){
  if(!ac||muted)return
  const pan=ac.createStereoPanner();pan.pan.value=side;pan.connect(master)
  for(const hz of [660,1324,2020]){
    const o=ac.createOscillator(),g=ac.createGain()
    o.frequency.value=hz;g.gain.value=65/hz
    g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.75)
    o.connect(g).connect(pan);o.start();o.stop(ac.currentTime+1.8)
  }
}
const musicBox=createScore(soundBus,bell)
let night=0,pending=[],chosen,marked=false,advance,correct=1,focus=0,film=[],ending=-1
let shaken=0,attempt=0,lastShake=-1,attackYaw=0,attackPitch=0,side=1,beat=-1,shotAt=-10
let hits=0,cracks=0,remaining=0,wave=0,duration=0,aimRadius=.14
const nightName=()=> '第'+'一二三四五'[night]+'夜　／　'+nights[night].room
const titleOf=()=>night===4?'封印 '+hits+' / 2　鏡面裂痕 '+cracks+' / 3':
  mode==='search'?'失物 '+(exhibits[night].length-pending.length)+' / '+exhibits[night].length:'追查主人'
const still=name=>'stills/'+name+'.webp'
function sheets(list,label,done,button='繼續',i=0){
  const [art,title,body,cue]=list[i],more=i+1<list.length
  page('read',label+'　'+(i+1)+' / '+list.length,title,'',body,more?'翻頁':button)
  $('screen').className='cinema'
  $('screen').style.setProperty('--still','url("'+still(art)+'")')
  musicBox.play(cue)
  advance=more?()=>sheets(list,label,done,button,i+1):done
}
function visit(index){
  night=index
  const pages=passages[index].slice()
  if(index===2 && marked)pages[0]=markedPassage
  sheets(pages,nightName(),begin,'進入'+nights[night].room)
}
function begin(){
  tour.reset();resetView();remotePose=grace=null
  musicBox.stop();stopWalking();yaw=pitch=angle=tilt=0;chosen=null;pathItem=null
  cast.reset();bride.visible=false;world.panel.visible=false;pending=sets.change(night)
  gameStart=clock;flight=-10;nextStorm=clock+3.2;storm=-10;thundered=true;voices=clock+8
  const [x,z]=sets.maps[night].entry
  camera.position.set(x,1.6,z);camera.rotation.set(0,0,0)
  if(night===4){
    hits=cracks=wave=0;remaining=2
    go('ready');duration=3.5;voices=Infinity;nextStorm=Infinity
    hint('「你說過，要讓這場婚禮永遠留在照片裡。」',1.95)
  }else go('search')
}
function hunt(){
  musicBox.stop();focus=0
  if(pending.length){go('search');if(night===0)tour.back(yaw,pitch);return}
  correct=Math.random()<.5?-1:1
  if(night===2){
    anchorActors();go('duet');beat=-1;voices=Infinity;nextStorm=Infinity
  }else if(night===3){
    attempt=1;voices=Infinity;go('walk');musicBox.play('crack')
  }else{
    if(night===0)tour.back(yaw,pitch)
    if(night===1)musicBox.play('hum')
    stormCycle()
  }
}
function examine(){
  const print=sets.printer(chosen.id,marked)
  if(!print)return hint('底片載入中，請稍候')
  if(night===0)chosen.halo.material.opacity=0
  else chosen.o.visible=false
  pending=pending.filter(i=>i!==chosen)
  photo=print.toDataURL('image/jpeg',.94)
  const secret=night===1 && marked && !revealed
  page('read',nightName()+'　·　'+titleOf(),chosen.title,'',chosen.text,secret?'檢視指紋':pending.length?'繼續尋找':'追查主人',true,'按住照片放大　·　快門繼續')
  if(secret)advance=()=>{
    revealed=true;musicBox.play('hum')
    page('read','第二夜　／　隱藏印記','郵戳下的指紋','',imprint,pending.length?'繼續尋找':'追查主人',true)
    advance=hunt
  }
  else advance=hunt
}
function develop(buffered=false){
  if(!buffered)capture()
  charge=0;film.push(photo)
  page('develop',nightName(),'底片曝光','',night===0?'我只拍了一次。背後卻又響了一聲快門。':'影像正在相紙上浮現。','顯影　0 / 4',true,'連按四次快門、空白鍵，或甩動控制器。')
  $('photo').style.filter='sepia(.7) brightness(.12)'
  if(night===0)musicBox.play('echo')
}
function testify(i=0){
  const pages=nights[night].clue,more=i+1<pages.length
  page('read',nightName()+'　·　相紙背面　'+(i+1)+' / '+pages.length,nights[night].title,'',pages[i],more?'翻讀相紙':'下一夜',true)
  if(night===2&&i===2)bell()
  advance=more?()=>testify(i+1):()=>visit(night+1)
}
function finish(id,failed=false){
  ending=id
  const e=endings[id],cards=e.cards.slice()
  if(id===1)cards.unshift(badStarts[Number(failed)])
  sheets(cards,'第十三張底片　／　終幕',()=>{
    page('end','第十三張底片　／　結局',e.title,'',e.summary,'重讀來信',false,'五夜探索完成　·　按快門重新開始')
    $('screen').className='cinema'
    $('screen').style.setProperty('--still','url("'+still(['farewell','trapped','home'][id])+'")')
    $('extra').textContent=id===2?'保存兄妹合照':'保存結局照'
    if(id===2)musicBox.play('theme')
    bridge.reportScore({gameId:'phantom-darkroom-3d',gameTitle:'靈異像館 3D',score:Math.max(500,[8300,5000,10000][id]-miss*40-cracks*350),detail:'第十三張底片 · '+e.title})
  },'尾聲')
}
async function savePicture(){
  const img=new Image(),id=ending
  img.src=still(['farewell','trapped','home'][id]);await img.decode()
  const paper=document.createElement('canvas');paper.width=960;paper.height=960
  const c=paper.getContext('2d')
  c.fillStyle='#efe7d4';c.fillRect(0,0,960,960);c.drawImage(img,40,40,880,484)
  c.fillStyle='#382719';c.font='42px serif';c.fillText('第十三張底片　／　'+endings[id].title,48,600)
  c.font='28px serif'
  const note=id===2?'1926 年 10 月 13 日　今天，哥哥終於答應和我一起拍照了。—— 艾琳':endings[id].summary
  note.match(/.{1,29}/gu).forEach((s,i)=>c.fillText(s,48,665+43*i))
  for(const [i,src] of film.entries()){
    const shot=new Image();shot.src=src;await shot.decode();c.drawImage(shot,48+176*i,757,154,154)
  }
  const a=document.createElement('a');a.href=paper.toDataURL();a.download='靈異像館3D-'+endings[id].title+'.png';a.click()
}
let revealed=false
function breakFree(){
  if(mode!=='held'||halted()||clock-lastShake<.105)return
  lastShake=clock;bridge.vibrate(player,[20])
  if(++shaken===10)escapeThief()
}
function escapeThief(){
  musicBox.stop();stormCycle();orient=null;remoteAt=-1
  hint('「對不起……我又沒能阻止你。」',2.9)
}
function nextWave(){
  attackYaw=yaw;attackPitch=clamp(pitch,-.28,.28)
  const p=camera.position
  if(sets.nav.range(p,yaw,4)<2.7)attackYaw=Math.atan2(p.x,p.z)
  side=wave%2?1:-1
  go(!remaining?'open':wave++%2?'spirit':'bat')
  duration=(remaining?4.2:3.25)-hits*.56
  if(remaining){
    play(hits?'stairs':'breath',.42,side*.75)
    if(hits)hint(['「哥哥，我不想再等了！」','「就是現在！快按下快門！」','「求求你，快替我們拍照……」'][remaining-1],.92)
  }
  else{storm=clock;rumble()}
}
function resolve(hit){
  const opened=mode==='open'
  if(!hit){
    cracks++;bridge.vibrate(player,[80,45,80]);play('curtain',.53)
    if(cracks>=3){finish(1,true);return}
    if(opened)remaining=1
  }else if(opened){
    if(++hits===2){
      anchorActors();correct=Math.random()<.5?-1:1
      go('choice');bell(correct*.65);shotAt=clock+.74
      hint('叮——「哥哥，看看他真正被關在哪裡。」',2.8);return
    }
    remaining=3
  }else remaining--
  go('rest');duration=1.07
  hint(hit?(opened?'第一道封印已破':'敵影消散'):'鏡面受損　'+cracks+' / 3',1)
}
function act(remote=false){
  if(halted()||!live()&&mode!=='develop'&&mode!=='title'&&clock-start<.24)return
  audio()
  if(mode==='title'||mode==='end'){
    lap++;miss=0;ending=-1;film=[];marked=revealed=false;shotAt=-10;cast.reset()
    visit(0);return
  }
  if(mode==='read')return advance()
  if(mode==='held')return breakFree()
  if(mode==='develop'){
    charge++;$('photo').style.filter='sepia(.5) brightness('+(.15+charge*.215)+')'
    $('next').textContent='顯影　'+charge+' / 4';bridge.vibrate(player,[25])
    if(charge>=4){
      if(night===4)finish(ending)
      else testify()
    }
    return
  }
  if(!live()||clock-shotAt<.34||clock===start)return
  if(['walk','follow','rush','ready','rest'].includes(mode))return
  if(mode==='duet' && clock-start<4.9)return hint('先聽完兩邊的聲音')
  if(night===0&&tour.moving)return
  if(night===0&&mode==='search'){
    if(tour.advance(yaw,pitch)){until=0;return}
    if(!covered())return hint(tour.at===3?'對準 ◇ 再按快門':'對準失物拍照，或抬頭找 ◇ 返回',.85)
  }
  shotAt=clock;shutter();locate()
  // A brief grace period accounts for preview transport and display latency.
  if(remote===true&&night===0&&mode==='chase'&&!covered()&&grace&&clock-grace.time<.22){
    photo=grace.image;grace=null;return develop(true)
  }
  if(!covered()){miss++;hint('鏡頭偏了，對準框心再拍',.65);return}
  if(mode==='search')examine()
  else if(mode==='chase')develop()
  else if(mode==='duet'){
    if(side!==correct){miss++;play('chuckle',.55,side*.6);hint('「你還是這麼容易相信別人。」再聽一次',3);start=clock;beat=-1}
    else develop()
  }else if(mode==='choice'){
    ending=side===correct?(marked?2:0):1;develop()
  }else if(['bat','spirit','open'].includes(mode))resolve(true)
  else hint('等雷聲落下，找到背影，等它回頭。')
}
let localX=0,localY=0,padX=0,padY=0,padAt=-10,gait=0,stepSound=0,velocityX=0,velocityZ=0
if(navigator.maxTouchPoints)$('help').textContent='輕轉環視　·　對準 ◇ 按快門走近'
const releaseStick=studioStick($('stick'),'移動',(x,y)=>{localX=x;localY=y})
if(bridge.isEmbedded()&&!navigator.maxTouchPoints)$('stick').style.visibility='hidden'
function stopWalking(){
  releaseStick();held.clear();padAt=remoteAt=-10;padX=padY=velocityX=velocityZ=0;orient=null
  camera.position.y=1.6
}
function footstep(){
  if(!ac||muted)return
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  src.buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*.14),ac.sampleRate)
  const data=src.buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()-.5
  filter.type='lowpass';filter.frequency.value=[285,195,380,490,620][night]
  const now=ac.currentTime
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.33,now+.014)
  gain.gain.exponentialRampToValueAtTime(.001,now+.14)
  src.connect(filter).connect(gain).connect(master);src.start()
}
function walk(dt){
  const key=code=>Number(held.has(code))
  const x=localX+(clock-padAt<.26?padX:0)+key('KeyD')-key('KeyA')
  const z=localY+(clock-padAt<.26?padY:0)+key('KeyS')-key('KeyW')
  const k=2.58/Math.max(1,Math.hypot(x,z)),c=Math.cos(yaw),s=Math.sin(yaw)
  const smooth=1-Math.exp(-dt*22)
  velocityX+=((x*c+z*s)*k-velocityX)*smooth
  velocityZ+=((z*c-x*s)*k-velocityZ)*smooth
  const p=camera.position,ox=p.x,oz=p.z
  sets.nav.move(p,velocityX*dt,velocityZ*dt)
  const distance=Math.hypot(p.x-ox,p.z-oz)
  gait+=distance*4.6;stepSound+=distance
  if(stepSound>.73){stepSound=0;footstep()}
  p.y=1.6+(reduced.matches?0:Math.sin(gait)*.022*Math.min(1,distance/Math.max(.001,dt)*.6))
}
function anchorActors(){
  // Keep the player's position. The violinists stand in front of the two pianos.
  // In the circular gallery the last pair always appears toward its centre.
  const p=camera.position
  if(night===2){
    pairPoints=[v(-3.95,0,-1.23),v(3.95,0,-1.23)]
    if(p.z<.42)pairPoints=[v(-3.95,0,.19),v(3.95,0,.19)]
  }else{
    const d=Math.hypot(p.x,p.z),a=d>.8?Math.atan2(p.x,p.z):yaw
    pairPoints=[-1,1].map(sign=>polar(v(),a-sign*.39,0,Math.min(5,d+3.25)).setY(0))
  }
}
let pairPoints=[],pathAt=-1,pathGoal=null,pathItem=null
function clearView(p){return sets.nav.visible(camera.position,p)}
function reachable(item){
  if(night===0&&(tour.moving||tour.at!==item.id))return false
  return camera.position.distanceTo(item.o.position)<3.45&&clearView(item.o.position)
}
function guideTo(item){
  const p=item.o.position
  if(!clearView(p)){
    if(clock>=pathAt||pathItem!==item){
      pathGoal=sets.nav.waypoint(camera.position,p);pathAt=clock+.52;pathItem=item
    }
    sight(pathGoal)
    return (Math.abs(angle)>.24?direction():'向前走')+'　·　繞過隔間'
  }
  return (Math.abs(angle)>.25?direction():'走近一點')+'　·　'+item.title
}
function hint(text,seconds=1.35){warning=text;until=clock+seconds}
function stormCycle(){
  go('storm');nextStorm=clock+1.35;thundered=true
}
function spawn(){
  const p=camera.position
  const valid=sets.nav.nodes.filter(a=>{
    const r=Math.hypot(a.x-p.x,a.z-p.z)
    return r>2.65&&r<7.8&&sets.nav.visible(p,a)
  })
  const behind=valid.filter(a=>Math.abs(wrap(Math.atan2(p.x-a.x,p.z-a.z)-yaw))>1.12)
  // Leave room for the bride's lateral drift inside the forward viewing arc.
  const choices=night===0?valid.filter(a=>{
    const depth=p.z-a.z
    const lateral=Math.abs(a.x-p.x)
    return depth>4&&lateral>depth*.16&&lateral+.82<(depth-.4)*.63
  }):behind.length?behind:valid
  if(!choices.length){stormCycle();hint('走出角落，聽聽下一聲雷。');return}
  const {x,z}=choices[Math.floor(Math.random()*choices.length)]
  origin.set(x,.08,z);bride.position.copy(origin)
  const bearing=wrap(Math.atan2(camera.position.x-x,camera.position.z-z)-yaw)
  play('breath',.22,-Math.sin(bearing))
  go('shadow')
}
function sight(p){
  point.copy(p).sub(camera.position)
  angle=wrap(Math.atan2(-point.x,-point.z)-yaw)
  tilt=Math.atan2(point.y,Math.hypot(point.x,point.z))-pitch
  return Math.hypot(angle*Math.cos(pitch),tilt)
}
function covered(){
  if(mode==='search'&&(!chosen||!reachable(chosen)))return false
  if(['chase','shadow','duet','choice'].includes(mode)&&!clearView(target))return false
  return Math.hypot(angle*Math.cos(pitch),tilt)<aimRadius
}
function locate(){
  if(mode==='search'){
    let min=Infinity
    for(const item of pending){
      const d=sight(item.o.position)+(reachable(item)?0:.42)
      if(d<min){min=d;chosen=item}
    }
    target.copy(chosen.o.position)
  }else if(['chase','turn','shadow'].includes(mode))target.copy(bride.position).y+=1.25
  else if(['duet','choice'].includes(mode)){
    const pair=cast.roles[night].o,other=cast.twins[night].o
    side=sight(target.copy(pair.position).setY(1.33))<sight(target.copy(other.position).setY(1.33))?-1:1
    target.copy((side<0?pair:other).position).y+=1.24
  }
  sight(target)
}
function polar(p,a,b,r){
  return p.set(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)).multiplyScalar(r).add(camera.position)
}
function direction(){
  if(Math.abs(angle)>.17)return angle>0?'← 左轉':'右轉 →'
  return tilt>0?'↑ 向上':'↓ 向下'
}
function pair(age,t){
  for(const d of [-1,1]){
    const right=d===correct
    const a=d===-1?cast.roles[night]:cast.twins[night]
    const pos=pairPoints[d===-1?0:1]
    a.show(pos.x,.09,pos.z,t+d,.92)
    if(mode==='choice'&&right){
      const rot=a.o.rotation.y
      world.panel.visible=true;world.panel.position.set(pos.x-.21*Math.sin(rot),1.24,pos.z-.21*Math.cos(rot))
      world.panel.rotation.y=rot
      a.o.position.z+=.065*Math.sin(t*6)
    }
  }
  locate()
  const guide=covered()?'按快門':direction()
  if(mode==='choice')return '最後一張　·　'+(side===correct?'鏡中，敲打玻璃':'鏡外，「拍下我。」')+'　'+guide
  const n=Math.floor(age/1.55)%6
  if(beat!==n){
    beat=n
    if(n<4){
      const d=n<2?-1:1,ring=(n%2===0)===(d===correct)
      const source=pairPoints[d===-1?0:1]
      const pan=clamp(((source.x-camera.position.x)*Math.cos(yaw)-(source.z-camera.position.z)*Math.sin(yaw))*.36,-.92,.92)
      if(ring)bell(pan)
      else play('cue',.59,pan)
    }
  }
  function heard(d){
    const seq=d===correct?['鐘','人聲']:['人聲','鐘']
    return seq.slice(0,clamp(n+(d<0?1:-1),0,2)).join(' → ')||'…'
  }
  const dx=pairPoints[1].x-pairPoints[0].x,dz=pairPoints[1].z-pairPoints[0].z
  const order=dx*Math.cos(yaw)-dz*Math.sin(yaw)>=0?1:-1
  return '左 '+heard(-order)+'　｜　右 '+heard(order)+(n>=3?'　·　'+guide:'')
}
function thiefScene(age,dt,t){
  const sister=cast.roles[1]
  if(mode==='walk'){
    const f=clamp(age/2.6)
    const a=yaw+.67-.38*f
    polar(target,a,0,sets.nav.range(camera.position,a,4.3-1.6*f))
    sister.show(target.x,.055*Math.sin(age*9),target.z,t,.94,1.46*(1-clamp((age-2.6)/.88)),true)
    attackYaw=a;attackPitch=-.05
    if(age>3.48)go('follow')
    return age<2.6?'「為什麼……每一次都不聽我的話？」':'「把相機給我！」'
  }
  if(mode==='held'){
    polar(target,yaw,pitch,.64)
    sister.show(target.x,target.y-1.81,target.z,t,1,0,true)
    return (shaken<5?'「拜託你……」':'「別讓我再看著你死一次……」')+'　甩動或連按快門 '+(10-shaken)+' 次'
  }
  const rush=mode==='rush',p=rush?clamp(age/(1.18-attempt*.1)):0
  if(!rush){
    attackYaw+=wrap(yaw-attackYaw)*(1-Math.exp(-dt*2.6))
    attackPitch+=(pitch-attackPitch)*(1-Math.exp(-dt*2.6))
    if(age>2.2-.22*attempt){
      attackYaw=yaw;attackPitch=pitch;go('rush')
      play('silk',.47)
    }
  }
  const r=Math.min(rush?3.45-2.7*p*p:Math.max(3.45,4.7-age*.88),Math.max(.52,sets.nav.range(camera.position,attackYaw,4.7)))
  polar(target,attackYaw,attackPitch,r)
  sister.show(target.x,target.y-1.48-.24*p,target.z,t,.98,0,true)
  const d=sight(target)
  if(rush){
    cast.halo(target,r*.23)
    if(p>=1){
      if(d>.23){
        if(attempt===3)escapeThief()
        else{attempt++;go('follow')}
      }else{
        go('held');shaken=0;held.clear();remoteAt=-1;musicBox.play('sob');bridge.vibrate(player,[160])
      }
    }
    return ['','「不要再拍了！」','「你會死的！」','「哥哥！」'][attempt]+'　快轉開鏡頭！'
  }
  return '她在追你　'+attempt+' / 3　·　紅圈出現再閃避'
}
function fight(age,t){
  const open=mode==='open',waiting=['ready','rest'].includes(mode)
  const f=clamp(age/duration)
  if(!open)cast.roles[4].show(0,.36,-2.84,t,.44)
  if(f>=1){
    if(waiting)nextWave()
    else resolve(false)
    return ''
  }
  if(waiting)return '先拍紅圈敵影，再拍金環　·　三次失守會被困住'
  const drift=reduced.matches?0:Math.sin(f*(open?4:7))
  const a=attackYaw+side*((open?.25:.49-.29*f)+.103*drift)
  const r=Math.min(open?4.5:5.35-3.62*f,Math.max(.65,sets.nav.range(camera.position,a,5.35)))
  polar(target,a,attackPitch+.135*drift,r)
  if(open||mode==='spirit'){
    const a=cast.roles[open?4:3]
    a.show(target.x,target.y-1.3,target.z,t,open?1:.69)
  }else cast.attack(target,t)
  sight(target);cast.halo(target,r*aimRadius,open)
  $('bar').hidden=false;$('progress').style.width=100*(1-f)+'%'
  return (open?'金環現形':mode==='bat'?'拍散蝙蝠':'收服怨靈')+'　·　'+(covered()?'快門！':direction())
}
function renderPlay(dt){
  const age=clock-start,t=reduced.matches?0:clock
  let alpha=0,near=0,tip=''
  cast.reset();world.panel.visible=false;sets.animate(t)
  aimRadius=mode==='search'?.104:.141
  $('bar').hidden=true
  if(night===0)tour.project(mode==='search')
  const isHunt=['turn','shadow','chase'].includes(mode)
  if(isHunt){
    if(mode==='chase'){
      const d=reduced.matches?0:Math.max(0,age-1.23)
      bride.position.copy(origin)
      bride.position.x+=.82*Math.sin(d*1.46)
      bride.position.z+=.4*Math.sin(d*2.2)
      if(!sets.nav.free(bride.position.x,bride.position.z,.26))bride.position.copy(origin)
      bride.position.y+=.14*Math.sin(d*2.6)
    }
    const face=Math.atan2(camera.position.x-bride.position.x,camera.position.z-bride.position.z)
    const u=mode==='shadow'?0:mode==='turn'?clamp(age/1.32):1
    const rot=pi*(1-u*u*(3-2*u))
    bride.rotation.y=face+rot
    alpha=mode==='shadow'?.54*clamp(age/1.65):.54+.42*u
    if(mode==='chase')alpha*=clamp((8-age)/.75)
    if(night!==0){
      const p=bride.position
      cast.roles[night].show(p.x,p.y,p.z,t,alpha,rot)
      alpha=0
    }
  }
  if(mode==='search'||isHunt){
    const prev=chosen
    locate()
    const aim=covered(),dist=Math.hypot(angle,tilt)
    if(mode==='search'){
      if(chosen!==prev)focus=0
      near=clamp(1-dist/.42)*clamp((4.45-camera.position.distanceTo(target))/1.5)*(clearView(target)?1:0)
      for(const item of pending)item.halo.material.opacity=chosen===item?near*(night===0?.045:.45):0
      if(night===1&&!marked){
        focus=aim&&dist<.06?focus+dt:0;locked=focus*.6
        if(focus>=1){marked=true;locked=0;hint('郵戳下，有一道熟悉的指紋。',1.5);bell()}
      }
      if(night!==0)tip=aim?chosen.title+(night===1&&!marked?(dist<.06?'　·　穩住一秒檢視指紋':'　·　對準中央檢視指紋'):'　·　按快門'):
        !reachable(chosen)&&(age>8||dist<.21)?guideTo(chosen):age<8?'尋找 '+pending.map(i=>i.title).join('、'):direction()+'　·　'+chosen.title
      if(night===0){
        const here=pending.find(i=>i.id===tour.at)
        const dest=tour.destination
        tip=tour.moving?'沿著地毯移動中…':dest?dest+'　·　按快門'+(tour.at===3?'走近':'返回'):
          aim?chosen.title+'　·　按快門拍照':tour.at===3?'對準 ◇ 按快門走近':
          here?'查看桌面　·　'+(Math.abs(angle)>.1?(angle>0?'← 左轉':'右轉 →'):direction())+'　·　抬頭返回':'抬頭對準 ◇ 按快門返回'
      }
    }else if(mode==='shadow'){
      locked=age>1.15&&aim?locked+dt:0
      tip=aim?'穩住鏡頭，等它回頭':age<3?'尋找薄霧中的背影':direction()+'　·　有個人影'
      if(age>15&&!clearView(target))stormCycle()
      if(locked>.6){go('turn');play('curtain',.3);hint(nights[night].voice,2.2)}
    }else if(mode==='turn'){
      tip='它在回頭……'
      if(age>1.32)go('chase')
    }else{
      tip=aim?'現在！按下快門':direction()+'　·　跟上它'
      if(age>8){stormCycle();hint('它消失了。等下一聲雷。')}
    }
    $('bar').hidden=!locked;$('progress').style.width=clamp(locked/.6)*100+'%'
  }else if(mode==='storm')tip=night===0?'等雷聲落下，留意前方走道':'等雷聲落下，留意身後'
  else if(mode==='duet'||mode==='choice')tip=pair(age,t)
  else if(night===3)tip=thiefScene(age,dt,t)
  else tip=fight(age,t)
  if(!live())return
  $('mission').textContent=nightName()+'　·　'+titleOf()
  $('focus').classList.toggle('lock',covered()&&['search','chase','duet','choice','open','bat','spirit'].includes(mode))
  $('focus').classList.toggle('alert',mode==='rush')
  $('hud').classList.toggle('danger',mode==='rush'||mode==='held'||cracks>=2&&night===4)
  const msg=clock<until?warning:tip
  if($('tip').textContent!==msg)$('tip').textContent=msg
  const s=clock-storm
  world.draw(clock,Math.exp(-5*s)+.45*Math.exp(-16*Math.abs(s-.24)),alpha,mode==='search'&&chosen?.id===0?near*.12:0,mode!=='held',mode==='search'?clock-flight:-1)
  if(night===0){
    const button=tour.moving?'移動中':tour.destination?(tour.at===3?'走近':'返回'):'快門'
    if($('shoot').textContent!==button)$('shoot').textContent=button
    tour.send(player,msg,button)
    if(mode==='chase'&&player&&bridge.isEmbedded()&&covered()&&(!grace||clock-grace.time>.08)){
      grace={time:clock,image:exposure()}
    }
  }
}
function capture(){
  renderer.render(world.scene,camera)
  photo=exposure()
}
function exposure(){
  const n=Math.min(canvas.width,canvas.height),print=document.createElement('canvas')
  print.width=print.height=720
  const pen=print.getContext('2d')
  pen.filter='brightness(1.11) sepia(.22)'
  pen.drawImage(canvas,(canvas.width-n)/2,(canvas.height-n)/2,n,n,0,0,720,720)
  return print.toDataURL('image/jpeg',.92)
}
function shutter(){
  play('shutter',.76)
  bridge.vibrate(player,[35])
  $('flash').animate([{opacity:reduced.matches?.14:.78},{opacity:0}],{duration:330})
}
function frame(){
  requestAnimationFrame(frame)
  const now=bridge.now(),dt=clamp((now-last)/1000,0,.12);last=now
  if(halted()){if(localX||localY||padX||padY||held.size||orient||velocityX||velocityZ)stopWalking();if(ac?.state==='running'){startedAudio=true;ac.suspend()};return}
  if(ac?.state==='suspended'&&startedAudio){startedAudio=false;ac.resume()}
  clock+=dt
  if(!live()&&mode!=='title'){
    if(night===0&&bridge.isEmbedded())tour.review(player,$('photo'),$('next').textContent,mode==='develop')
    return
  }
  if(mode==='title'){
    camera.position.set(0,1.64,6.42)
    camera.rotation.set(-.018,-.05+(reduced.matches?0:.032*Math.sin(clock*.32)),0,'YXZ')
    bride.position.set(camera.aspect<1?.61:1.58,0,2.15)
    bride.rotation.y=-.52;flowers.visible=false
    world.draw(clock,0,.84+.048*Math.sin(clock),0,false)
    tour.send(player,'第十三張底片　·　打開來信','開始')
    return
  }
  if(night===0){
    if(tour.moving){
      const pose=tour.tick(dt,offsetX,offsetY)
      yaw=pose[0];pitch=pose[1]
      if(!tour.moving&&mode==='storm')nextStorm=clock+1.35
    }
  }else if(mode!=='held')walk(dt)
  const keys=(a,b)=>Number(held.has(a))-Number(held.has(b))
  if(mode!=='held'&&!tour.moving){
  yaw+=dt*(keys('ArrowLeft','ArrowRight'))*1.72
  pitch+=dt*(keys('ArrowUp','ArrowDown'))*1.14
  if(night!==0&&clock-remoteAt<.35){yaw+=dx*dt;pitch+=dy*dt}
  }
  if(night===0&&!tour.moving){
    const [a,b]=tour.homePose()
    yaw=clamp(yaw,a-.62,a+.62)
    pitch=clamp(pitch,b-.42,b+.42)
  }
  pitch=clamp(pitch,-1.22,1.27);yaw=wrap(yaw)
  camera.rotation.set(pitch,yaw,0,'YXZ')
  if(clock>=nextStorm&&!(night===0&&tour.moving)){
    if(mode==='search'&&flight<gameStart)flight=clock
    storm=clock;nextStorm=clock+12+Math.random()*9;thundered=false
  }
  if(clock-storm>.57&&!thundered){
    thundered=true;rumble()
    if(mode==='storm')spawn()
  }
  if(clock>voices){
    play(Math.random()<.5?'veil':'curtain',.32,Math.random()*1.8-.9)
    voices=clock+13+Math.random()*7
  }
  renderPlay(dt)
}
function pause(){
  if(!live())return
  freeze=!freeze;stopWalking();$('pause').textContent=freeze?'繼續':'暫停'
  $('tip').textContent='已暫停　·　按繼續返回相館'
  syncAudio()
}
let drag=null,dx=0,dy=0,startedAudio=false
// Local phone play and a paired controller supply motion through different paths.
let lastMotion=-1,previousAcceleration=null
addEventListener('devicemotion',event=>{
  if(!gyro||bridge.isEmbedded()||halted()||!['held','develop'].includes(mode)){
    previousAcceleration=null;return
  }
  const a=event.accelerationIncludingGravity
  if(a?.x==null||a.y==null||a.z==null)return
  const jerk=previousAcceleration?Math.hypot(a.x-previousAcceleration.x,a.y-previousAcceleration.y,a.z-previousAcceleration.z):0
  previousAcceleration={x:a.x,y:a.y,z:a.z}
  if(jerk>9 && clock-lastMotion>.19){
    lastMotion=clock
    if(mode==='held')breakFree()
    else act()
  }
})
canvas.onpointerdown=e=>{
  if(!live()||halted()||drag||tour.moving)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,d:0,id:e.pointerId}
}
canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||halted())return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  drag.d+=Math.hypot(x,y);drag.x=e.clientX;drag.y=e.clientY
  if(mode==='held'){
    if(Math.abs(x)>5&&Math.sign(x)!==drag.dir){drag.dir=Math.sign(x);breakFree()}
    return
  }
  yaw+=x*1.85/Math.min(innerHeight,innerWidth*.94)
  pitch+=y*1.72/innerHeight
}
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.d<6&&(night!==0||mode!=='search'))act()
  drag=null
}
canvas.onpointercancel=()=>drag=null
$('next').onclick=$('shoot').onclick=act
$('next').textContent='打開來信';$('next').disabled=false

$('sound').onclick=sound;$('pause').onclick=pause
$('extra').onclick=savePicture
$('exit').hidden=!bridge.isEmbedded();$('exit').onclick=()=>bridge.exitToLobby()
$('gyro').onclick=async()=>{
  try{
    if(!window.DeviceOrientationEvent)throw Error()
    if(!gyro){
      const orientation=DeviceOrientationEvent.requestPermission?.()
      window.DeviceMotionEvent?.requestPermission?.().catch(()=>{})
      if(orientation && await orientation!=='granted')throw Error()
    }
    gyro=!gyro;orient=null;if(night===0)resetView();$('gyro').textContent=gyro?'關閉體感':'體感'
    hint(gyro?'轉動手機環視':'拖曳環視')
  }catch{hint('無法使用體感，請拖曳環視')}
}
addEventListener('deviceorientation',e=>{
  if(!gyro||!live()||mode==='held'||halted()||e.alpha==null||e.beta==null){orient=null;return}
  orient=rotatePhone(e,orient)
})
function rotatePhone(e,orient){
  // Heading of the phone's rear camera in world coordinates, independent of
  // the roll of the screen. Suppress compass noise when pointed vertically.
  const alpha=e.alpha*pi/180,beta=e.beta*pi/180,gamma=(e.gamma||0)*pi/180
  const x=-Math.sin(gamma),y=Math.sin(beta)*Math.cos(gamma)
  const a=alpha+Math.atan2(-x,y),b=Math.asin(clamp(-Math.cos(beta)*Math.cos(gamma),-1,1))
  if(night===0){
    if(Math.hypot(x,y)<.16)return null
    neutral||={a,b}
    const xAngle=clamp(wrap(a-neutral.a)*1.45,-.62,.62)
    const yAngle=clamp((b-neutral.b)*1.35,-.42,.42)
    if(!tour.moving){
      yaw+=xAngle-offsetX;pitch+=yAngle-offsetY
    }
    offsetX=xAngle;offsetY=yAngle
    return {a,b}
  }
  if(orient){
    const step=wrap(a-orient.a)
    if(Math.abs(step)<.65 && Math.hypot(x,y)>.16)yaw+=step
    pitch+=b-orient.b
  }
  return {a,b}
}
addEventListener('keydown',e=>{
  if(['Space','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  held.add(e.code)
  if(e.code==='Space'||e.code==='Enter')act()
  if(e.code==='Escape'||e.code==='KeyP')pause()

  if(e.code==='KeyM')sound()
})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('blur',()=>{stopWalking();drag=null})
document.addEventListener('visibilitychange',()=>{stopWalking();syncAudio()})
function phone(m){
  if(!m)return
  if((m.reset||m.calibrate)&&!tour.moving){resetView();return}
  if(!tour.moving&&Array.isArray(m.pan)&&m.pan.length===2&&m.pan.every(Number.isFinite)){yaw+=clamp(m.pan[0],-1,1)*1.9;pitch+=clamp(m.pan[1],-1,1)*1.6}
  if(Array.isArray(m.angles)&&m.angles.length===3&&m.angles.every(Number.isFinite)){
    const [alpha,beta,gamma]=m.angles
    remotePose=rotatePhone({alpha,beta,gamma},remotePose)
  }
}
const leader=id=>!player||!id||player===id
bridge.init({
  onGameStart(info){player=info?.playerId||null;world.resize()},
  onPlayers(players){if(!players.some(p=>p.playerId===player))player=players[0]?.playerId||null},
  onQualityChange:world.resize,
  onSensor(m){
    if(!live()||mode==='held'||!leader(m.playerId)||halted())return
    if(night===0)return phone(m.studio)
    if(m.walk&&Number.isFinite(m.walk.x)&&Number.isFinite(m.walk.y)){
      padX=clamp(m.walk.x,-1,1);padY=clamp(m.walk.y,-1,1);padAt=clock
    }
    if(!m.pointer)return
    const axis=n=>Math.sign(n)*Math.pow(clamp((Math.abs(n)-.10)/.4),1.55)
    dx=axis(.5-m.pointer.nx)*2.2;dy=axis(.5-m.pointer.ny)*1.46;remoteAt=clock
  },
  onAction(m){
    if(!leader(m.playerId)||halted())return
    if(m.action==='TRIGGER_DOWN'||m.action==='BTN_A')act(true)
    if(m.action==='SHAKE'||m.action==='BTN_B'){
      if(mode==='develop'||mode==='held')act()

    }
    if(m.action==='RECENTER'&&mode!=='held'){if(night===0)resetView();else pitch=0;remoteAt=-1}
  }
})

frame()
})()
