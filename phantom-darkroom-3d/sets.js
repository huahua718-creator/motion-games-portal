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
  // Reception table, twelve place settings and the empty chair.
  const hall=rooms[0]
  box(hall,wood,0,.84,-5.22,4.75,.16,1.22)
  box(hall,ivory,0,.94,-5.22,4.82,.04,1.28)
  box(hall,velvet,0,.69,-4.58,4.82,.53,.04)
  for(let d of [-1,1]){
    for(let x=-2;x<=2.01;x+=.8){
      cyl(hall,ivory,x,.98,-5.22+d*.36,.192,.03)
      cyl(hall,gold,x+.21,1.02,-5.22+d*.16,.014,.14)
      cyl(hall,gold,x+.21,1.14,-5.22+d*.16,.057,.12,.027)
    }
    box(hall,wood,d*2,.44,-5.22,.17,.88,.84)
  }
  box(hall,wood,0,1.01,-6.13,1.02,1.78,.17)
  box(hall,velvet,0,1.45,-6.01,.84,.72,.13)
  frame(hall,0,1.45,-5.93,.86,.73,gold,.035)
  for(let i=0;i<42;i++)oval(hall,ivory,-4.5+Math.sin(i*7)*.35+i*.091,.025,-1.8-i*.073,.052,.012,.034)
  const vanity=rooms[1]
  lookingGlass(vanity,0,-5.92,0,2.64,2.63,2.47)
  box(vanity,wood,0,.91,-5.38,3.6,.18,1.12)
  for(let d of [-1,1]){
    box(vanity,wood,d*1.35,.43,-5.38,.73,.89,.94)
    for(let j=0;j<3;j++){
      box(vanity,bronze,d*1.35,.17+j*.27,-4.9,.68,.24,.04)
      oval(vanity,gold,d*1.35,.17+j*.27,-4.85,.045,.04,.05)
    }
    for(let i=0;i<5;i++){
      cyl(vanity,i%2?ruby:silver,d*(1.18+i*.13),1.1,-5.2-i%2*.17,.08,.19)
      oval(vanity,gold,d*(1.18+i*.13),1.24,-5.2-i%2*.17,.04,.057,.04)
    }
    cyl(vanity,velvet,d*.75,.6,-4.13,.37,.18)
    cyl(vanity,wood,d*.75,.28,-4.13,.09,.56,.22)
    lookingGlass(vanity,d*4.72,3.21,-d*pi/3,1.55,3.54)
  }
  const recital=rooms[2]
  for(let d of [-1,1]){
    const p=group(recital,d*2.6,0,-5.21);p.rotation.y=-d*.26
    box(p,black,0,.96,0,3.08,1.88,1)
    box(p,wood,0,1.98,0,3.22,.14,1.03)
    frame(p,0,1.52,.515,2.78,.65,gold,.036)
    box(p,wood,0,.89,.68,3,.14,.66)
    for(let i=0;i<35;i++){
      const x=(i-17)*.082
      keys.push(box(scene,ivory,0,0,0,.078,.055,.4))
      const k=keys.at(-1)
      k.position.copy(p.localToWorld(v(x,1,.746)));k.rotation.y=p.rotation.y
      if(![2,6].includes(i%7))box(p,black,x+.04,1.047,.69,.047,.063,.21)
    }
    for(let e of [-1,1])cyl(p,wood,e*1.38,.44,.88,.07,.88)
    box(p,velvet,0,.48,1.41,1.29,.18,.41)
    for(let j of [-1,1])box(p,wood,j*.52,.21,1.41,.08,.42,.33)
  }
  const lab=rooms[3]
  for(const d of [-1,1]){
    box(lab,wood,d*2.7,.94,-5.18,3.9,.14,1.12)
    for(let i=0;i<3;i++){
      const x=d*(1.4+i*1.12)
      box(lab,black,x,1.07,-5.15,.97,.16,.71)
      box(lab,silver,x,1.16,-5.15,.9,.01,.65)
      cyl(lab,wood,x,.44,-5.15,.09,.94)
    }
    for(let i=0;i<2;i++){
      const z=d*(4.3+i*1.3)
      line(lab,black,.018,[-5.8,3.73,z],[0,3.32,z],[5.8,3.73,z])
      for(let j=-7;j<=7;j++){
        const x=j*.68,y=3.31+.41*(x/5.8)**2
        const a=group(lab,x,y,z);a.rotation.z=.14*Math.sin(j*2+d)
        box(a,ivory,0,-.32,0,.48,.65,.012)
        box(a,world.portraits[(j+7)%2],0,-.29,0,.425,.53,.019)
        box(a,wood,0,.015,0,.053,.17,.04)
      }
    }
    cyl(lab,ruby,d*2.3,3.38,-3.6,.14,.34,.42)
    glow(lab,d*2.3,3.15,-3.6,0xff1306,3,.93)
  }
  const panel=world.panel=group(scene)
  frame(panel,0,0,0,1.27,2.44,gold,.06)
  box(panel,mirror,0,0,-.05,1.26,2.42,.035)
  glow(panel,0,0,.02,0xc8e3ff,2.42,.28)
  panel.visible=false
  const gallery=rooms[4]
  for(let d of [-1,1]){
    for(let i=-2;i<=2;i++)lookingGlass(gallery,d*4.97,i*2.36,-d*pi/2,1.83)
    for(let i=-1;i<=1;i++)lookingGlass(gallery,i*2.76,d*5.91,d>0?pi:0,2.29,4.45,2.38)
  }
  rooms.forEach(r=>batch(r,true))
  // Mirror glints shift in the opposite direction to the lens.
  for(const m of mirrors){
    m.g.rotation.y=m.yaw
    m.ref=glow(m.g,0,0,.18,0x74b9df,1,.34)
    m.ref.scale.set(m.w*.65,m.h*1.16,1)
  }
  const locations=[
    [-4.94,1.32,-1.78],[1.2,1.24,-4.61],
    [-1.02,1.41,-5.01],[4.92,1.18,.05],
    [-2.1,1.54,-4.58],[2.27,1.51,-4.52],
    [-2.44,1.43,-4.77],[2.71,2.4,4.26],null,[4.92,1.24,.04]
  ]
  const items=exhibits.flat().map(item=>{
    const [x,y,z]=locations[item.id],o=group(scene,x,y,z),id=item.id
    o.rotation.y=Math.atan2(-x,-z)
    if(id===0){
      o.add(flowers);flowers.position.set(-.13,-.14,0)
      flowers.rotation.set(.36,.4,-.91,'YXZ')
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
      if(id===7)box(o,wood,0,.52,0,.04,.86,.035)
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
      moon.intensity=3.4;g.visible=false
      const {renderer}=world,oldRatio=renderer.getPixelRatio()
      renderer.setPixelRatio(1);renderer.setSize(512,512,false)
      for(const [j,a] of [0,pi,pi/2,-pi/2].entries()){
        probe.rotation.y=a;renderer.render(scene,probe)
        pen.drawImage(renderer.domElement,j%2*512,Math.floor(j/2)*512)
      }
      renderer.setPixelRatio(oldRatio);world.resize()
      g.visible=true;moon.intensity=prev
      const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace
      reflections.set(n,texture)
    }
    silverMap.value=reflections.get(n)
  }
  const palette=[0x86d9ff,0xceb3fa,0x89b5db,0xff3423,0x91bddf]
  rooms.forEach((g,i)=>g.visible=i===0);mirrors.forEach(m=>m.g.visible=false);keys.forEach(k=>k.visible=false);items.forEach(i=>i.o.visible=false)
  function change(n){
    flowers.visible=true
    rooms.forEach((g,i)=>g.visible=n===i)
    for(const item of items)item.o.visible=false
    if(n===1||n===4)reflectRoom(n)
    for(const k of keys)k.visible=n===2
    mirrors.forEach(m=>m.g.visible=m.p.visible)
    moon.color.set(palette[n]);ambient.color.set(n===3?0xff4a33:0xadc8e0)
    glass.emissive.set(n===3?0x400406:0x88cfee)
    lamps.forEach(({o})=>o.color.set(n===3?0xfe2412:0xffa05b))
    scene.fog.color.set(n===3?0x2b0909:0x101e29)
    scene.fog.density=n===3?.078:.045
    for(const item of items)item.o.visible=exhibits[n]?.some(e=>e.id===item.id)||false
    return items.filter(i=>i.o.visible)
  }
  function animate(t){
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
  return {change,animate,printer}
}
