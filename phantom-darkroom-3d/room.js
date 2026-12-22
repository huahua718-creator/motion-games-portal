'use strict';
function buildStudio(canvas,mobile=false) {
  const T=THREE, PI=Math.PI, tau=2*PI, v=(...a)=>new T.Vector3(...a)
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=!mobile
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(61,1,.04,50)
  camera.rotation.order='YXZ'
  scene.background=new T.Color(0x080f15)
  scene.fog=new T.FogExp2(0x101e29,.045)
  function place(parent,obj,x=0,y=0,z=0){
    parent.add(obj);obj.position.set(x,y,z);return obj
  }
  const group=(p,...a)=>place(p,new T.Group(),...a)
  const tex=surfaces.map(url=>new T.TextureLoader().load(url))
  function material(color,i,repeat=1){
    const map=tex[i]
    if(map){map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat);map.anisotropy=4}
    return new T.MeshPhongMaterial({color,map:map||null,shininess:14,specular:0x161616})
  }
  const wood=material(0xc69c86,0,2), paper=material(0xb7a58a,1,3), floor=material(0xcbbab0,2,5)
  const rug=material(0xe5cec1,3),door=material(0xffffff,5),velvet=material(0xb58983,8)
  const portraits=[material(0xffead8,6),material(0xffead8,7)]
  const gold=material(0xb08545),bronze=material(0x57351c),black=material(0x161114),wax=material(0xffe4bd)
  gold.specular.set(0xffdea2);gold.shininess=33
  const glass=material(0x162d42,4)
  glass.emissiveMap=tex[4];glass.emissive.set(0x88cfee)
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,12),flat=new T.PlaneGeometry()
  function mesh(p,g,m,...a){return place(p,new T.Mesh(g,m),...a)}
  function box(p,m,x,y,z,w,h,d){let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
  function oval(p,m,x,y,z,w,h,d){let o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
  function cyl(p,m,x,y,z,r,h,r2=r){return mesh(p,new T.CylinderGeometry(r,r2,h,20),m,x,y,z)}
  function line(p,m,r,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),14,r,6,false),m)}
  function frame(p,x,y,z,w,h,m=gold,b=.06){
    for(let d of [-1,1]){
      box(p,m,x+d*w/2,y,z,b,h+b,b)
      box(p,m,x,y+d*h/2,z,w,b,b)
    }
  }
  function picture(p,x,y,i,w=1.28,h=1.72){
    box(p,portraits[i],x,y,.115,w,h,.1)
    frame(p,x,y,.18,w+.06,h+.06,bronze,.16)
    frame(p,x,y,.275,w,h,gold,.04)
    frame(p,x,y,.26,w+.21,h+.21,gold,.035)
    for(const d of [-1,1])for(const e of [-1,1])oval(p,gold,x+d*(w+.11)/2,y+e*(h+.1)/2,.29,.075,.075,.042)
  }
  const grad=document.createElement('canvas');grad.width=grad.height=128
  const c=grad.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [u,a] of [[0,1],[.1,.62],[.32,.22],[.7,.04],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
  const glowMap=new T.CanvasTexture(grad)
  function glow(p,x,y,z,color,size,opacity){
    const s=place(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
    s.scale.setScalar(size);return s
  }
  const flames=[], lamps=[],flame=new T.MeshBasicMaterial({color:0xfff3b8})
  function candle(p,x,y,z,height=.27){
    cyl(p,bronze,x,y+.03,z,.095,.06,.125)
    cyl(p,wax,x,y+height/2,z,.045,height)
    cyl(p,black,x,y+height,z,.008,.055)
    const f=oval(p,flame,x,y+height+.078,z,.029,.081,.026)
    const halo=glow(p,x,f.position.y,z,0xff7622,1.4,.71)
    flames.push({f,halo})
  }
  function lamp(p,x,y,z,base){
    const o=place(p,new T.PointLight(0xff9e52,base,5.9,1.55),x,y,z)
    lamps.push({o,base})
  }
  // The five rooms share the light pool, not the architecture.
  for(let j=0;j<5;j++)lamp(scene,0,3,0,3)
  const wing=new T.Shape()
  wing.moveTo(0,0);wing.lineTo(.14,.064);wing.lineTo(.32,.04)
  wing.quadraticCurveTo(.227,.015,.21,-.069)
  wing.quadraticCurveTo(.132,-.018,.11,-.097)
  wing.quadraticCurveTo(.05,-.05,0,-.105)
  const membrane=new T.ShapeGeometry(wing),fur=new T.MeshBasicMaterial({color:0x08070b,side:T.DoubleSide})
  const bats=Array.from({length:5},(_,i)=>{
    const b=group(scene)
    oval(b,fur,0,-.032,0,.032,.071,.048)
    const wings=[-1,1].map(d=>{const w=mesh(b,membrane,fur);w.scale.x=d;return w})
    b.scale.setScalar(.8+.14*i)
    return {b,wings}
  })
  function fly(age){
    bats.forEach(({b,wings},i)=>{
      const t=(age-.16*i)/2.35
      b.visible=t>=0&&t<1&&!reduced.matches
      if(!b.visible)return
      b.position.set(4.85-t*10.4,4.8-2.5*Math.sin(PI*t)+.26*Math.sin(t*12+i),-5.8+t*7.4-i*.31)
      b.rotation.y=-.59;b.rotation.z=.5*Math.cos(PI*t)
      wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(age*30+i)*.93)
    })
  }
  // Batch fixed geometry by material, keeping all moving parts independent.
  function batch(root,shadow){
    root.updateWorldMatrix(true,true)
    const inverse=root.matrixWorld.clone().invert(),buckets=new Map()
    root.traverse(o=>{
      if(!o.isMesh||o.material===flame)return
      if(!buckets.has(o.material))buckets.set(o.material,[])
      buckets.get(o.material).push(o)
    })
    for(const [mat,list] of buckets){
      const pieces=list.map(o=>{
        const geo=o.geometry.clone()
        geo.applyMatrix4(inverse.clone().multiply(o.matrixWorld))
        o.removeFromParent();return geo
      })
      const obj=mesh(root,T.mergeGeometries(pieces),mat)
      obj.receiveShadow=true;obj.castShadow=shadow
      pieces.forEach(g=>g.dispose())
    }
  }

  const ambient=place(scene,new T.HemisphereLight(0xadc8e0,0x644136,.55))
  const moon=place(scene,new T.DirectionalLight(0x86d9ff,1.18),2.8,4.8,-6)
  moon.target.position.set(-2,0,2);scene.add(moon.target)
  const torch=place(scene,new T.SpotLight(0xffefcd,0,13,.39,.83,1.35))
  scene.add(torch.target)
  torch.castShadow=true;torch.shadow.mapSize.set(512,512);torch.shadow.bias=-.0006;torch.shadow.normalBias=.014
  const cloud=new T.BufferGeometry(),dust=[]
  for(let j=0;j<630;j++)dust.push(Math.random()*11-5.5,Math.random()*5,Math.random()*12-6)
  cloud.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const motes=place(scene,new T.Points(cloud,new T.PointsMaterial({color:0xffebbd,size:.015,transparent:true,opacity:.45,depthWrite:false})))
  const flowers=group(scene),petal=material(0xfaf2de),leaf=material(0x385339)
  const dried=material(0xaf7961),outer=material(0x88523e)
  petal.emissive.set(0x18150f)
  for(let i=0;i<9;i++){
    const b=group(flowers),angle=i*PI/4
    b.rotation.y=angle;b.rotation.z=i?.49:0
    cyl(b,leaf,0,.18,0,.012,.36)
    const stem=group(flowers)
    stem.rotation.y=angle
    cyl(stem,leaf,.021,-.145,0,.01,.29).rotation.z=.14
    for(let j=0;j<12;j++){
      const k=group(b,0,.34,0);k.rotation.y=j*2.4
      oval(k,i?(j<6?outer:dried):petal,.057-j*.004,.045+j*.002,0,.023,.056,.043-j*.0016).rotation.z=-.68+j*.045
    }
    oval(b,gold,0,.41,0,.039,.042,.039)
    oval(b,leaf,.036,.22,0,.048,.15,.041).rotation.z=-.44
  }
  for(let i=-1;i<=1;i+=2)oval(flowers,velvet,i*.09,0,0,.106,.065,.044).rotation.z=i*.35
  cyl(flowers,velvet,0,0,0,.058,.15)
  batch(flowers,true)
  const findGlow=glow(flowers,0,.27,0,0xffe3a8,1.56,0)
  const bride=group(scene),body=group(bride)
  // Cross-sections in atlas pixels: height from crown, half-width, rear and front depth.
  // The veil, cheekbones, sleeves and bouquet project beyond the core dress.
  const sections=[
    [10,5,753,779],[16,30,732,806],[28,48,716,835],[50,63,701,844],
    [74,66,692,849],[108,78,682,848],[126,85,676,837],[141,91,673,821],
    [153,96,670,814],[160,98,669,780],[174,105,666,777],[186,111,665,780],
    [208,115,661,794],[237,122,656,818],[250,124,655,817],[277,125,654,810],
    [313,126,655,814],[332,126,654,817],[350,125,654,822],[385,127,652,829],
    [422,130,649,845],[470,132,645,865],[482,132,644,870],[509,133,641,865],
    [536,134,639,866],[560,135,636,890],[580,137,631,887],[605,139,629,874],
    [633,140,627,846],[710,147,623,856],[800,154,616,864],[887,159,606,871],
    [949,164,598,877],[987,174,587,883],[1017,170,587,881]
  ]
  const fabric=new T.MeshPhongMaterial({
    map:new T.TextureLoader().load(bridalAtlas),color:0xa7bac3,transparent:true,
    specular:0x0b1218,shininess:9,emissive:0x91b5cd
  })
  fabric.map.colorSpace=T.SRGBColorSpace
  fabric.map.anisotropy=4
  const points=[],coords=[],faces=[],profile=[],N=96
  const smooth=(a,b,x)=>{const u=T.MathUtils.clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
  const ringCount=202
  for(let k=0;k<=ringCount;k++){
    const y=10+1007*k/ringCount
    let j=1
    while(j<sections.length-1&&sections[j][0]<y)j++
    const low=sections[j-1],high=sections[j]
    const [,width,back,front]=low.map((n,i)=>T.MathUtils.lerp(n,high[i],(y-low[0])/(high[0]-low[0])))
    for(let i=0;i<=N;i++){
      const a=i/N*tau,lateral=Math.sin(a),forward=Math.cos(a)
      const skirt=smooth(355,730,y)
      const fold=(.028*Math.cos(a*17+y*.003)+.018*Math.sin(a*9-y*.004))*skirt
      const x=lateral*width*(1+fold)
      const z0=(back+front)*.5
      let z=z0+forward*(front-back)*.5*(1+fold)
      if(forward>0){
        // Recess the waist between the arms and project the hands and lilies.
        const inset=smooth(222,328,y)*(1-smooth(366,467,y))
        z-=inset*18*Math.exp(-(((Math.abs(x)-57)/17)**2))
        const bouquet=smooth(380,472,y)*(1-smooth(574,635,y))
        z-=bouquet*52*smooth(19,58,Math.abs(x))*forward
        if(y>95&&y<155)z-=smooth(1,29,Math.abs(x))*12*forward
      }
      const unit=.00188
      points.push(x*unit,(1017-y)*unit,(z-757)*unit)
      // Map both longitudinal views and the side profile across the curved surface.
      const center=forward>=0?300:1241
      coords.push((center+(forward>=0?x:-x))/1536,1-y/1024)
      profile.push(z/1536,Math.abs(lateral),lateral,forward)
      const n=k*(N+1)+i
      if(k&&i<N)faces.push(n-N-1,n,n+1,n-N-1,n+1,n-N)
    }
  }
  const form=new T.BufferGeometry()
  form.setAttribute('position',new T.Float32BufferAttribute(points,3))
  form.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  form.setAttribute('section',new T.Float32BufferAttribute(profile,4))
  form.setIndex(faces);form.computeVertexNormals()
  mesh(body,form,fabric)
  const timeValue={value:0},turnValue={value:0},sideValue={value:0}
  fabric.onBeforeCompile=shader=>{
    shader.uniforms.profileView=sideValue;shader.uniforms.hour=timeValue;shader.uniforms.look=turnValue
    shader.vertexShader='attribute vec4 section; varying vec4 slice; uniform float hour, look;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      slice=section;
      float chin=smoothstep(1.47,1.64,position.y);
      float neck=chin*look;
      float bow=chin*(.074+.038*sin(hour*.87)-.18*abs(look));
      transformed.yz=mat2(cos(bow),sin(bow),-sin(bow),cos(bow))*
        (position.yz-vec2(1.58,0.)) + vec2(1.58,0.);
      transformed.xz=mat2(cos(neck),-sin(neck),sin(neck),cos(neck))*transformed.xz;
      float veil=1.-smoothstep(-.16,.0,position.z);
      float trail=pow(1.-clamp(position.y/1.82,0.,1.),2.);
      transformed.x+=sin(hour*1.24+position.y*4.6)*(.065*trail+.018*veil);
      transformed.z+=trail*(.034*cos(hour*1.9+position.x*12.)-.089);
      transformed.y+=.013*trail*sin(hour*1.7+position.x*26.);
    `)
    shader.fragmentShader='uniform float profileView; varying vec4 slice;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 frontSample=texture2D(map,vMapUv);
      vec4 sideSample=texture2D(map,vec2(slice.x,vMapUv.y));
      float edge=smoothstep(.67,.93,slice.y);
      float sideOn=smoothstep(.76,.985,profileView);
      float crown=smoothstep(.79,.88,vMapUv.y);
      edge=mix(edge,1.,sideOn*(.74+.26*crown));
      vec3 tint=mix(frontSample.rgb,sideSample.rgb,edge);
      float value=max(tint.r,max(tint.g,tint.b));
      float hem=smoothstep(.012,.16,vMapUv.y);
      float wisps=smoothstep(.0004,.0045,value);
      diffuseColor.a*=mix(1.,wisps,max(smoothstep(.945,.999,slice.y),1.-hem))*(.12+.88*hem);
      if(diffuseColor.a<.008) discard;
      diffuseColor.rgb*=tint;
      totalEmissiveRadiance*=tint;
    `)
  }
  const aura=glow(bride,0,1,-.26,0x80d6ff,2.55,.22)
  const brideLight=place(bride,new T.PointLight(0xb6ebff,.35,2.7),0,1.47,.83)
  let lean=false
  function setLean(on){if(lean!==on){lean=on;resize()}}
  function resize(){
    const smooth=mobile||MotionBridge.isSmooth()||lean
    renderer.setPixelRatio(mobile?Math.min(devicePixelRatio,1.25,512/Math.max(innerWidth,innerHeight)):Math.min(devicePixelRatio,smooth?.8:1.35,Math.sqrt((lean?1050000:2100000)/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    torch.castShadow=!smooth
    camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?76:60;camera.updateProjectionMatrix()
  }
  resize();addEventListener('resize',resize)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let lastDraw
  function draw(t,light,alpha,near,beam,flight=-1){
    lastDraw=[t,light,alpha,near,beam,flight]
    fly(flight)
    const flash=light*(reduced.matches?.28:1)
    ambient.intensity=.47+flash*2.5;moon.intensity=1.15+flash*6
    glass.emissiveIntensity=1.4+flash*3
    torch.position.copy(camera.position);torch.position.y-=.13
    torch.target.position.copy(camera.position).add(camera.getWorldDirection(v()).multiplyScalar(5))
    torch.intensity=beam?(alpha>0?11:20-80*near):0
    findGlow.material.opacity=near*(.37+.08*Math.sin(t*4))
    const s=reduced.matches?0:t
    bride.visible=alpha>.005
    fabric.opacity=alpha
    timeValue.value=s
    const facing=Math.atan2(camera.position.x-bride.position.x,camera.position.z-bride.position.z)
    const offset=bride.rotation.y-facing
    sideValue.value=Math.abs(Math.sin(offset))
    turnValue.value=-.256*Math.sin(offset)+.03*Math.sin(s*.74)
    aura.material.opacity=alpha*.19
    brideLight.intensity=alpha*.31
    body.position.y=.046+.023*Math.sin(s*1.24)
    body.rotation.z=.014*Math.sin(s*.77)
    motes.position.y=.18*Math.sin(s*.53);motes.rotation.y=.053*s
    lamps.forEach(({o,base},i)=>o.intensity=base*(1+.056*Math.sin(s*15+i)+.063*Math.sin(s*6.2-i)))
    flames.forEach(({f,halo},i)=>{if(!f.parent.visible)return;f.rotation.z=.14*Math.sin(s*11+i);halo.material.opacity=.73+.1*Math.cos(s*7+i*3)})
    renderer.render(scene,camera)
  }
  return {get lastDraw(){return lastDraw},setLean,floor,paper,rug,door,picture,candle,torch,tex,T,group,mesh,place,box,oval,cyl,frame,line,glow,material,wood,gold,black,bronze,velvet,glass,ambient,moon,lamps,batch,flat,portraits,membrane,scene,camera,renderer,flowers,bride,resize,draw,v,reduced}
}
