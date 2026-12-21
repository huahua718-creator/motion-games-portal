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
  // Contact planes are the vanity, stationery box, piano bench, score rail,
  // steel tray, drying clip and conductor's lectern, respectively.
  const locations=[
    [-2.48,1.08,3.06],[2.49,1.31,-3.19],
    [-2.27,1.41,-4.09],[1.26,1.096,2.04],
    [-3.95,.72,-2],[3.95,1.48,-3.235],
    [-2.02,1.239,3.98],[2.22,2.03,3.49],null,[0,1.37,-5.175]
  ]
  const shadow=new T.MeshBasicMaterial({color:0x170a06,transparent:true,opacity:.39,depthWrite:false})
  function sheet(p,w,h,x,y,z,draw,torn=false){
    const paper=document.createElement('canvas');paper.width=600;paper.height=500
    const c=paper.getContext('2d')
    const patina=c.createRadialGradient(316,220,55,300,235,390)
    patina.addColorStop(0,'#eadcb8');patina.addColorStop(.86,'#cdb17f');patina.addColorStop(1,'#7f5435')
    c.fillStyle=patina;c.fillRect(0,0,600,500)
    c.strokeStyle='#855c39';c.lineWidth=3;c.strokeRect(15,14,570,472)
    for(let i=0;i<190;i++){
      c.fillStyle='#6830121c'
      c.fillRect((i*317)%600,(i*113)%500,1+i%6,2+i%3)
    }
    c.fillStyle='#38201b';c.textAlign='center';c.font='bold 40px serif'
    draw(c)
    if(torn)for(let x=0;x<600;x+=3)c.clearRect(x,450+17*Math.sin(.08*x)+13*Math.sin(.57*x),3,100)
    const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.MeshPhongMaterial({map,color:0xb7afa7,side:T.DoubleSide,alphaTest:.5,shininess:3,specular:0x050505})
    const page=mesh(p,flat,m,x,y,z);page.scale.set(w,h,1)
    return page
  }
  function vanity(o){
    oval(o,shadow,0,-.446,0,.34,.004,.156)
    box(o,wood,0,-.365,0,.58,.17,.29)
    box(o,bronze,0,-.291,0,.59,.02,.3)
    box(o,gold,0,-.36,.15,.08,.054,.012)
    for(const d of [-1,1]){
      cyl(o,bronze,d*.266,-.119,0,.019,.32)
      oval(o,gold,d*.265,.04,0,.035,.035,.035)
    }
    oval(o,bronze,0,.04,0,.26,.314,.033)
    oval(o,gold,0,.04,.012,.245,.3,.032)
    oval(o,mirror,0,.04,.03,.224,.277,.025)
    for(const [x,y] of [[-.18,.16],[.13,.24],[.15,-.15],[-.084,-.203]]){
      line(o,black,.005,[-.054,.026,.057],[x*.41,y*.45,.056],[x*.54+.024,y*.69,.05],[x,y,.042])
    }
    line(o,silver,.003,[-.052,.03,.06],[.027,.12,.058],[.14,.104,.052],[.196,.137,.044])
    for(let i=0;i<12;i++)oval(o,ivory,-.22+i*.03,-.26,.095+.028*Math.sin(i*.55),.019,.019,.019)
  }
  function letter(o){
    oval(o,shadow,0,-.122,0,.47,.003,.29)
    for(let i=0;i<3;i++){
      box(o,i===1?bronze:wood,0,-.106+i*.04,0,.85-i*.03,.04,.48).rotation.y=.06*i
    }
    const g=group(o);g.rotation.y=-.14
    box(g,ivory,0,-.001,0,.66,.009,.39)
    sheet(g,.655,.39,0,.006,0,c=>{
      c.fillText('攝影師　親啟',255,254)
      c.font='34px serif';c.fillText('第十三號相館',255,328)
      c.strokeStyle='#8d2822';c.lineWidth=7;c.beginPath();c.arc(467,109,74,0,2*pi);c.stroke()
      c.fillStyle='#8d2822';c.font='bold 26px serif';c.fillText('10 月 13 日',467,118)
      c.fillStyle='#44201639';c.fillRect(287,0,5,500)
    }).rotation.x=-pi/2
    oval(g,ruby,-.244,.015,.107,.046,.013,.046)
    cyl(g,gold,-.244,.029,.107,.018,.004)
  }
  function violin(o){
    box(o,wood,0,-.112,0,1.24,.116,.424)
    box(o,velvet,0,-.054,0,1.18,.028,.396)
    box(o,wood,0,.095,-.194,1.24,.422,.048).rotation.x=-.16
    box(o,velvet,0,.095,-.164,1.17,.36,.027).rotation.x=-.16
    for(const d of [-1,1])box(o,gold,.39*d,-.11,.216,.083,.056,.016)
    const maple=material(0x963b18),varnish=material(0xb95c25)
    oval(o,maple,-.32,.015,0,.169,.067,.167)
    oval(o,maple,-.025,.015,0,.136,.06,.137)
    oval(o,varnish,-.17,.016,0,.165,.06,.104)
    box(o,bronze,.266,.04,0,.54,.046,.067)
    box(o,black,.117,.082,0,.646,.018,.054)
    oval(o,maple,.509,.06,0,.065,.048,.055)
    for(const d of [-1,1]){
      for(let j=0;j<2;j++)oval(o,black,.415+.055*j,.05,.069*d,.017,.015,.029)
      line(o,black,.006,[-.297,.076,d*.087],[-.25,.078,d*.062],[-.177,.07,d*.077])
    }
    box(o,ivory,-.26,.102,0,.012,.049,.107)
    box(o,black,-.4,.088,0,.137,.017,.071)
    sheet(o,.225,.142,-.158,.091,.056,c=>{
      c.font='bold 62px serif';c.fillText('路易',300,180);c.fillText('1926.10.12',300,310)
    }).rotation.set(-pi/2,0,-.23)
    for(let i=-1;i<2;i++)line(o,silver,.002,[-.4,.1,i*.013],[-.26,.13,i*.013],[.47,.1,i*.013])
    line(o,gold,.003,[-.4,.1,.024],[-.26,.13,.024],[-.14,.156,.09],[-.07,.094,.161])
  }
  function score(o){
    box(o,wood,0,-.309,-.042,1.31,.05,.206)
    box(o,gold,0,-.28,.045,1.29,.017,.016)
    for(const d of [-1,1]){
      const page=group(o,d*.254,0,0);page.rotation.y=-d*.12
      sheet(page,.51,.576,0,0,0,c=>{
        c.fillText(d<0?'婚 禮 曲':'路易　1926',300,74)
        for(let j=0;j<4;j++){
          c.fillStyle='#372119'
          for(let i=0;i<5;i++)c.fillRect(39,124+j*85+i*10,522,2)
          for(let i=0;i<(d>0&&j===3?3:11);i++){
            const x=59+i*45,y=124+j*85+(i*3+j)%5*10
            c.beginPath();c.ellipse(x,y,9,6,-.35,0,pi*2);c.fill();c.fillRect(x+7,y-28,2,28)
          }
        }
        if(d>0){c.fillStyle='#882617';c.font='30px serif';c.fillText('先響鐘　再開口',368,459)}
      })
    }
    cyl(o,gold,0,-.025,.031,.007,.52)
  }
  function order(o){
    o.rotation.x=-.27
    sheet(o,.63,.726,0,0,.006,c=>{
      c.fillText('第十三號相館',300,77);c.font='32px serif'
      ;['委託人　黑爵士','見證者肖像　十二張','已收取','相館主人肖像　一張','尚未交件'].forEach((t,i)=>c.fillText(t,300,146+i*49))
      c.strokeStyle='#912d21';c.lineWidth=6;c.strokeRect(417,313,120,80)
      c.beginPath();c.moveTo(72,407);c.bezierCurveTo(229,303,47,467,305,395);c.stroke()
    },true)
    box(o,bronze,0,.336,.024,.19,.056,.025)
    for(const d of [-1,1])oval(o,gold,d*.069,.337,.041,.012,.012,.008)
    box(o,wood,0,-.397,.018,1.12,.04,.081)
  }
  function bellProp(o){
    oval(o,shadow,0,-.201,0,.306,.004,.255)
    cyl(o,bronze,0,-.181,0,.213,.048,.226)
    cyl(o,gold,0,-.038,0,.114,.25,.203)
    cyl(o,bronze,0,.126,0,.054,.11,.114)
    for(const [y,r] of [[-.16,.202],[-.114,.191],[.065,.133]])rim(o,gold,0,y,0,r,.009).rotation.x=pi/2
    rim(o,gold,0,.23,0,.082,.022)
    for(let i=0;i<3;i++)cyl(o,black,0,-.075+i*.034,0,.197-.012*i,.028,.208-.012*i)
    line(o,black,.019,[.165,-.042,.065],[.277,-.167,.093],[.344,-.18,.178],[.449,-.198,.132])
    sheet(o,.31,.185,-.32,-.199,.135,c=>{
      c.font='bold 59px serif';c.fillText('奧斯卡',300,175);c.fillText('午夜十二時',300,303)
    }).rotation.set(-pi/2,0,.21)
  }
  function filmStrip(o){
    const negative=new T.MeshPhongMaterial({color:0x60362c,transparent:true,opacity:.76,side:T.DoubleSide})
    box(o,negative,0,.052,0,.392,1.12,.008)
    for(let i=0;i<3;i++){
      const y=.414-i*.36
      box(o,world.portraits[i%2],0,y,.008,.292,.32,.009)
      frame(o,0,y,.017,.30,.333,bronze,.009)
      for(const d of [-1,1])for(let j=0;j<6;j++)box(o,ivory,d*.174,y+.144-j*.057,.011,.022,.026,.004)
    }
    for(const d of [-1,1])oval(o,gold,d*.029,.102,.017,.009,.006,.004)
    line(o,ruby,.009,[-.123,-.312,.02],[-.081,-.34,.022],[-.022,-.318,.02])
    rim(o,gold,.037,-.369,.02,.023,.005)
    for(const x of [-.134,.071,.166])oval(o,silver,x,-.512,.004,.009,.023,.01)
  }
  const props=[null,null,vanity,letter,violin,score,bellProp,filmStrip,null,order]
  const items=exhibits.flat().map(item=>{
    const [x,y,z]=locations[item.id],o=group(scene,x,y,z),id=item.id
    if(id===0)bouquet(o,y)
    else if(id===1)seating(o,y)
    else props[id](o)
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
