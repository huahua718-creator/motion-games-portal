'use strict'
function decorateStudio(world){
  const {T,scene,group,mesh,box,oval,cyl,frame,line,glow,material,wood,gold,black,bronze,velvet,glass,ambient,moon,lamps,batch,flat,flowers,bride,camera,v,membrane}=world
  const pi=Math.PI,ivory=material(0xffecd3),ruby=material(0x781b16),silver=material(0x99b5c9)
  const rooms=nights.map(()=>group(scene)),printer=makePrinter()
  const mirror=material(0x203446);mirror.emissive.set(0x101e2b);mirror.shininess=70
  const rim=(p,m,x,y,z,r,w)=>mesh(p,new T.TorusGeometry(r,w,8,48),m,x,y,z)
  const mirrors=[],keys=[]
  function lookingGlass(p,x,z,yaw,w=2,h=3.9,y=2.02){
    const g=group(p,x,y,z);g.rotation.y=yaw
    box(g,mirror,0,0,0,w,h,.065)
    frame(g,0,0,.06,w,h,bronze,.15)
    frame(g,0,0,.14,w,h,gold,.035)
    for(let d of [-1,1]){
      for(let j=0;j<4;j++)box(g,gold,d*(w/2-.05*j),h/2-.04*j,.145,.08,.08,.04).rotation.z=.78
      box(g,wood,d*(w/2+.09),0,0,.09,h+.4,.22)
    }
    oval(g,gold,0,h/2+.05,0,.18,.13,.06)
    for(let j=1;j<=2;j++)frame(g,0,0,.05,w-j*.11,h-j*.11,j===1?bronze:black,.018)
    mirrors.push({g:group(scene,x,y,z),yaw,w,h,p})
  }
  const {maps,ticks}=buildFloors(world,rooms,lookingGlass,keys,mirror)
  const panel=world.panel=group(scene)
  frame(panel,0,0,0,1.27,2.44,gold,.06)
  box(panel,mirror,0,0,-.05,1.26,2.42,.035)
  glow(panel,0,0,.02,0xc8e3ff,2.42,.28)
  panel.visible=false
  rooms.forEach(r=>batch(r,true))
  // Mirror glints shift in the opposite direction to the lens.
  for(const m of mirrors){
    m.g.rotation.y=m.yaw
    m.ref=glow(m.g,0,0,.18,0x74b9df,1,.34)
    m.ref.scale.set(m.w*.65,m.h*1.16,1)
  }
  // The linen surface is at 0.95 m. Build the props from that plane,
  // keeping the photographic target at the centre of each arrangement.
  function tabletop(o,y,w,d){
    const base=group(o,0,.95-y,0)
    const shade=new T.MeshBasicMaterial({color:0x170c08,transparent:true,opacity:.26,depthWrite:false})
    for(let i=0;i<3;i++)oval(base,shade,0,.002+i*.001,0,w*(1-i*.16),.001,d*(1-i*.14))
    return base
  }
  function bouquet(o,y){
    o.rotation.y=-1.56
    const base=tabletop(o,y,.44,.185)
    base.add(flowers)
    flowers.position.set(-.09,.113,0)
    flowers.rotation.set(0,0,-1.29)
    flowers.scale.setScalar(.86)
    // A handwritten dedication threaded through the knot.
    const card=document.createElement('canvas');card.width=384;card.height=228
    const c=card.getContext('2d')
    c.fillStyle='#e5cc99';c.fillRect(0,0,384,228)
    c.strokeStyle='#965335';c.lineWidth=4;c.strokeRect(10,10,364,208)
    c.fillStyle='#512415';c.font='italic 38px serif'
    c.fillText('給我最親愛的艾琳',30,94);c.fillText('— 薇拉',190,168)
    const map=new T.CanvasTexture(card);map.colorSpace=T.SRGBColorSpace
    const tag=mesh(base,flat,new T.MeshPhongMaterial({map}),-.21,.009,-.17)
    tag.rotation.set(-pi/2,0,-.32);tag.scale.set(.24,.142,1)
    line(base,ruby,.009,[-.09,.11,-.04],[-.13,.022,-.09],[-.12,.013,-.15])
    for(let j=0;j<9;j++){
      const a=j*2.4
      oval(base,j%3?ivory:ruby,.14+.29*Math.sin(a),.008,.21*Math.cos(a),.024,.006,.014).rotation.y=a
    }
  }
  function seating(o,y){
    o.rotation.y=-1.27
    const base=tabletop(o,y,.43,.16)
    box(base,wood,0,.025,0,.72,.05,.24)
    box(base,gold,0,.034,.122,.71,.009,.006)
    const board=group(base,0,.36,0);board.rotation.x=-.13
    box(board,wood,0,0,0,.65,.65,.036)
    frame(board,0,0,.019,.606,.606,bronze,.03)
    frame(board,0,0,.035,.584,.584,gold,.009)
    const mat=material(0xffedd2)
    const sheet=mesh(board,flat,mat,0,0,.022)
    sheet.scale.setScalar(.582)
    o.userData.mat=mat
    box(base,wood,0,.067,.094,.66,.044,.045)
    for(let j=0;j<3;j++){
      const env=group(base,-.49+j*.035,.008+.011*j,.09)
      env.rotation.y=.23*j
      box(env,ruby,0,0,0,.21,.01,.125)
      cyl(env,gold,0,.006,0,.023,.003)
    }
  }
  const locations=[
    [-2.48,1.08,3.06],[2.49,1.31,-3.19],
    [-1.86,1.4,-4.03],[3.41,1.29,4.15],
    [-3.93,1.5,-3.24],[3.98,1.49,-3.23],
    [-3.52,1.34,-6.23],[3.62,1.89,3.49],null,[-4,1.48,6.82]
  ]
  const items=exhibits.flat().map(item=>{
    const [x,y,z]=locations[item.id],o=group(scene,x,y,z),id=item.id
    o.rotation.y=({0:1.18,1:-.78,2:0,3:Math.PI,4:0,5:0,6:0,7:Math.PI,9:Math.PI})[id]
    if(id===0){
      bouquet(o,y)
    }else if(id===1){
      seating(o,y)
    }else if(id===2){
      oval(o,gold,0,.07,0,.22,.28,.026);oval(o,mirror,0,.07,.02,.197,.25,.026)
      cyl(o,gold,0,-.265,0,.032,.31)
    }else if(id===4){
      for(let d of [-1,1])oval(o,wood,0,d*.12,0,d<0?.177:.147,.166,.076)
      box(o,black,0,.24,.04,.046,.62,.047)
      for(let i=0;i<4;i++)box(o,gold,i*.011-.016,.15,.091,.003,.74,.003)
      o.rotation.z=-.32
    }else if(id===6){
      cyl(o,gold,0,-.08,0,.094,.38,.23)
      cyl(o,gold,0,.19,0,.046,.23)
      cyl(o,black,0,-.15,0,.167,.085,.2)
      oval(o,gold,0,.32,0,.071,.055,.071)
    }else{
      if(id===7)box(o,wood,0,.52,0,.04,.72,.035)
      const mat=new T.MeshPhongMaterial({color:0xffefd3,emissive:0x302319,side:T.DoubleSide})
      const sheet=mesh(o,flat,mat,0,0,.025)
      sheet.scale.setScalar(id===7?.93:.76)
      o.rotation.x=-.23
      o.userData.mat=mat
    }
    return {...item,o,halo:glow(o,0,0,.12,0xffd28b,1.65,0)}
  })
  // Capture the room without its looking glasses. Reflection vectors are in
  // world space so the four walls stay aligned when the lens turns.
  const reflections=new Map()
  const silverMap={value:null}
  mirror.onBeforeCompile=shader=>{
    shader.uniforms.roomView=silverMap
    shader.fragmentShader='uniform sampler2D roomView;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 plane=abs(r.x)>abs(r.z)?vec2(r.z,r.y):vec2(r.x,r.y);
      vec2 tile=abs(r.x)>abs(r.z)?vec2(r.x>0.?1.:0.,0.):vec2(r.z>0.?1.:0.,1.);
      if((abs(r.x)>abs(r.z)&&r.x<0.)||(abs(r.x)<=abs(r.z)&&r.z>0.)) plane.x*=-1.;
      vec2 st=clamp(.5+.5*plane/max(.001,max(abs(r.x),abs(r.z))),.002,.998);
      vec3 interior=texture2D(roomView,(tile+st)*.5).rgb;
      totalEmissiveRadiance+=interior*vec3(.38,.56,.69);
    `)
  }
  function reflectRoom(n){
    if(!reflections.has(n)){
      const g=rooms[n],atlas=document.createElement('canvas')
      atlas.width=atlas.height=1024
      const pen=atlas.getContext('2d'),probe=new T.PerspectiveCamera(90,1,.05,40)
      probe.position.set(0,1.65,0)
      const prev=moon.intensity
      moon.intensity=3.4;mirror.visible=false
      const {renderer}=world,oldRatio=renderer.getPixelRatio()
      renderer.setPixelRatio(1);renderer.setSize(512,512,false)
      for(const [j,a] of [0,pi,pi/2,-pi/2].entries()){
        probe.rotation.y=a;renderer.render(scene,probe)
        pen.drawImage(renderer.domElement,j%2*512,Math.floor(j/2)*512)
      }
      renderer.setPixelRatio(oldRatio);world.resize()
      mirror.visible=true;moon.intensity=prev
      const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace
      reflections.set(n,texture)
    }
    silverMap.value=reflections.get(n)
  }
  const palette=[0x93cbfe,0xe09fd7,0x909cfe,0x6a2e21,0x80bcff]
  const fog=[0x111d2b,0x351931,0x171126,0x230508,0x06142a]
  const lights=[0xffac63,0xffad86,0xffc478,0xff260f,0x77ccff]
  const spaces=maps.map(walkingSpace)
  let current=0
  function change(n){
    current=n
    flowers.visible=true
    rooms.forEach((g,i)=>g.visible=n===i)
    for(const item of items)item.o.visible=false
    for(const k of keys)k.visible=n===2
    mirrors.forEach(m=>m.g.visible=m.p.visible)
    moon.color.set(palette[n]);ambient.color.set(n===3?0x9a4b4b:0xadc8e0)
    glass.emissive.set(n===1?0xb48bd4:0x88cfee)
    lamps.forEach(({o},i)=>{
      const [x,y,z,power]=maps[n].lights[i]
      o.position.set(x,y,z);o.color.set(lights[n]);lamps[i].base=power
    })
    scene.fog.color.set(fog[n]);scene.background.set(fog[n])
    scene.fog.density=[.045,.054,.041,.077,.052][n]
    if(n===1||n===4)reflectRoom(n)
    for(const item of items)item.o.visible=exhibits[n]?.some(e=>e.id===item.id)||false
    return items.filter(i=>i.o.visible)
  }
  function animate(t){
    ticks.forEach(fn=>fn(t))
    for(const k of keys)if(k.visible)k.position.y=1-.028*Math.max(0,Math.cos(t*5-k.position.x*4))**16
    for(const m of mirrors)if(m.g.visible){
      const local=m.g.worldToLocal(camera.position.clone())
      m.ref.position.x=Math.tanh(local.x*.29)*m.w*.3
    }
    for(const {id,o} of items)if(o.visible && o.userData.mat && !o.userData.mat.map){
      const print=printer(id,false)
      if(!print)continue
      const map=new T.CanvasTexture(print);map.colorSpace=T.SRGBColorSpace
      Object.assign(o.userData.mat,{map,emissiveMap:map,needsUpdate:true})
    }
  }
  change(0)
  items.forEach(i=>i.o.visible=false)
  return {change,animate,printer,maps,spaces,get nav(){return spaces[current]}}

}
