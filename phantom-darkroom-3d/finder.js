'use strict'
// A view of the host's world, with no story, timers, hit tests or audio of its own.
window.createFinder=function(fail,focus){
  const canvas=document.querySelector('canvas'),photo=document.querySelector('img')
  const bar=document.querySelector('#bar'),lock=document.querySelector('#lock')
  const world=buildStudio(canvas,true),sets=decorateStudio(world),cast=makeCast(world)
  const {camera,bride,panel,flowers}=world
  const tour=studioTour(world,canvas,document.querySelector('#hud'),null,sets.maps)
  let painted=null,scene,angles,night=-1,items=[],dirty=false,raf=0,pans=[]
  const clamp=(n,c,r)=>Math.max(c-r,Math.min(c+r,n))
  function place(o,p){
    o.position.fromArray(p)
    o.rotation.y=p[3]
  }
  function paint(){
    raf=0
    if(!scene||scene.still)return
    try{
      const s=scene,a=s.aim
      let {yaw,pitch}=s
      // Remove the gyro component already present on the host before applying
      // the newest sample. This also preserves mouse adjustments and recentering.
      if(a){
        const input=angles&&a.neutral&&studioAngles(angles,a.neutral)
        if(input){
          yaw+=input.wantedX-a.offsetX
          pitch+=input.wantedY-a.offsetY
        }
        for(const p of pans){yaw+=p.x*1.9;pitch+=p.y*1.6}
        yaw=clamp(yaw,a.home[0],.62)
        pitch=clamp(pitch,a.home[1],.42)
      }
      camera.position.fromArray(s.position)
      camera.rotation.set(pitch,yaw,0,'YXZ')
      if(camera.fov!==s.fov||camera.aspect!==1){
        camera.aspect=1;camera.fov=s.fov;camera.updateProjectionMatrix()
      }
      if(dirty){
        dirty=false
        if(s.night!==night&&s.mode!=='title'){
          night=s.night;items=sets.change(night)
        }
        flowers.visible=s.mode!=='title'
        for(const item of items)item.halo.material.opacity=s.glow?.[0]===item.id?s.glow[1]:0
        place(bride,s.bride)
        panel.visible=!!s.panel
        if(s.panel)place(panel,s.panel)
        cast.apply(s.cast)
        bar.style.transform='scaleX('+(s.progress||0)+')'
      }
      tour.sync(s.night,s.stop,s.search)
      sets.animate(world.reduced.matches?0:s.draw[0])
      world.draw(...s.draw)
      // Sensor-only repaints can change focus before the next host snapshot.
      const onTarget=m=>studioOnTarget(yaw,pitch,m)
      lock.hidden=s.pair?!s.pair.some(onTarget):s.mark?!onTarget(s.mark):!s.locked
      if(s.mark&&s.mode!=='search')focus(!lock.hidden,s.locked)
      painted=s.frame?{frame:s.frame,yaw,pitch}:null
      photo.hidden=true
    }catch(e){fail(e)}
  }
  function request(){if(!raf&&scene&&!scene.still)raf=requestAnimationFrame(paint)}
  canvas.addEventListener('webglcontextlost',()=>fail(new Error('WebGL context lost')))
  window.addEventListener('resize',request)
  return {
    update(s){
      scene=s;dirty=true
      pans=s.aim?pans.filter(p=>p.id>s.aim.panId):[]
      if(s.still){
        painted=null;photo.src=s.still;photo.hidden=false
      }else request()
    },
    sensor(e){angles=e;if(scene?.aim)request()},
    pan(id,x,y){
      if(!scene?.aim)return
      pans.push({id,x,y});request()
    },
    shutter(){return painted},
    reset(){angles=null;pans=[];painted=null},
    close(){cancelAnimationFrame(raf);world.renderer.dispose()}
  }
}
