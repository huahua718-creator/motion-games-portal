'use strict'
function makeCast(world){
  const {T,scene,group,mesh,place,oval,glow,camera,membrane,bride}=world
  const map=new T.TextureLoader().load(castImage);map.colorSpace=T.SRGBColorSpace
  // Loft elliptical cross-sections from the two silhouettes. Keep a separate
  // central seam for each view, so no triangle interpolates across the atlas.
  function form(i){
    const pts=[],uv=[],faces=[],segments=40
    const profiles=contours.slice(i*2,i*2+2)
    for(let j=0;j<2;j++){
      const rows=profiles[j],h=rows.at(-1)[0]-rows[0][0]
      rows.forEach(([y,l,r],row)=>{
        const f=row/144,w=(r-l)*.98/h
        for(let s=0;s<=segments;s++){
          const a=(s/segments+j-.5)*Math.PI,x=Math.sin(a),z=Math.cos(a)
          const depth=f<.14?.11:Math.min(.169,.034+w*.5)
          const nose=.033*Math.exp(-((x*6)**2)-(((f-.083)*47)**2))
          const fold=i===0&&f>.43?.017*Math.cos(16*a)*(f-.43):0
          pts.push(x*(w+fold),(1-f)*1.96,z*(depth+fold+(j?0:nose)))
          uv.push(((l+r)/2+(j?-x:x)*(r-l)*.484)/1774,1-y/887)
          const n=pts.length/3-1
          if(row&&s)faces.push(n-segments-2,n-1,n,n-segments-2,n,n-segments-1)
        }
      })
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces);geo.computeVertexNormals();return geo
  }
  const forms=[0,1,2,3].map(form)
  function actor(i){
    const o=group(scene),mat=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0xacc9dd,color:0xbecfda,transparent:true,shininess:5})
    const body=mesh(o,forms[i],mat),aura=glow(o,0,1,-.14,0x6ebeff,2.55,.2)
    const time={value:0},twist={value:0}
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{hour:time,turn:twist})
      shader.vertexShader='uniform float hour,turn;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float angle=turn*smoothstep(1.42,1.78,position.y);
        transformed.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*position.xz;
        transformed.x+=.028*cos(hour*1.7+position.y*4.)*max(0.,1.-position.y);
        transformed.z+=.012*sin(hour*2.)*smoothstep(.9,1.6,position.y);`)
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
        diffuseColor.a*=smoothstep(.0003,.005,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
        if(diffuseColor.a<.025) discard;`)
    }
    const eyes=i===0?[-1,1].map(d=>glow(o,.032*d,1.812,.128,0xffba36,.095,1)):[]
    return {o,show(x,y,z,t,opacity=1,turn=0,angry=false){
      this.pose=[x,y,z,t,opacity,turn,angry]
      o.visible=true;o.position.set(x,y+.045*Math.sin(t*1.84),z)
      o.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z)+turn
      mat.opacity=opacity;body.rotation.z=.016*Math.sin(t*1.37)
      mat.emissive.set(angry?0xffba86:0xacc9dd)
      aura.material.opacity=opacity*.19
      eyes.forEach(e=>e.visible=angry)
      time.value=t;twist.value=-Math.sin(turn)*.52
    }}
  }
  const roles=[null,actor(0),actor(1),actor(2),actor(3)],twins=[null,null,actor(1),null,actor(3)]
  const bat=group(scene),fur=new T.MeshPhongMaterial({color:0x28121b,side:T.DoubleSide,emissive:0x37131b})
  oval(bat,fur,0,0,0,.06,.116,.046)
  const wings=[-1,1].map(d=>{const w=mesh(bat,membrane,fur);w.scale.x=d;glow(bat,d*.024,.068,.054,0xff2506,.058,1);return w})
  const ring=mesh(scene,new T.TorusGeometry(1,.024,8,60),new T.MeshBasicMaterial({color:0xff4433}))
  let circle,attackPose
  function reset(){
    circle=attackPose=null
    for(const a of [...roles,...twins])if(a)a.o.visible=false
    bat.visible=ring.visible=false
  }
  function halo(position,r,gold=false){
    circle=[position.toArray(),r,gold]
    ring.visible=true;ring.position.copy(position);ring.quaternion.copy(camera.quaternion)
    ring.scale.setScalar(r);ring.material.color.set(gold?0xffce5a:0xff4332)
  }
  function attack(p,t){
    attackPose=[p.toArray(),t]
    bat.visible=true;bat.position.copy(p);bat.scale.setScalar(1.65);bat.quaternion.copy(camera.quaternion)
    wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*28)*.93)
  }
  reset()
  const actors=[...roles,...twins].filter(Boolean)
  function snapshot(){
    return {poses:actors.map(a=>a.o.visible?a.pose:null),circle,attackPose}
  }
  function apply(state){
    reset()
    state.poses.forEach((p,i)=>{if(p)actors[i].show(...p)})
    if(state.circle)halo(world.v(...state.circle[0]),state.circle[1],state.circle[2])
    if(state.attackPose)attack(world.v(...state.attackPose[0]),state.attackPose[1])
  }
  return {roles,twins,reset,halo,attack,snapshot,apply}
}
