// Synthesized lobby ambience shares the existing audio context and mute control.
function createParkAudio(isVisible) {
  let ctx, bus, waves, noise;
  let nextBird=0, nextWhistle=0;
  function sync() {
    if (!ctx) return;
    const active=isVisible() && SoundFX.enabled;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value,ctx.currentTime);
    bus.gain.linearRampToValueAtTime(active ? .32 : 0,ctx.currentTime+.04);
    if (!active && waves) {
      waves.stop(ctx.currentTime+.05);
      waves=null;
    } else if (active && !waves) {
      // A filtered surf loop for the cove, with no network or microphone input.
      waves=ctx.createBufferSource();
      waves.buffer=noise;
      waves.loop=true;
      const filter=ctx.createBiquadFilter();
      filter.type='lowpass';
      filter.frequency.value=740;
      const gain=ctx.createGain();
      gain.gain.value=.31;
      waves.connect(filter).connect(gain).connect(bus);
      waves.start();
    }
  }
  function unlock(event) {
    if (!event.isTrusted || !SoundFX.enabled || !isVisible() || typeof Tone==='undefined') return;
    if (Tone.context.state!=='running') Tone.start().catch(()=>{});
    if (ctx) return;
    ctx=Tone.context.rawContext;
    bus=ctx.createGain();
    bus.gain.value=0;
    bus.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) {
      const swell=Math.sin(Math.PI*i/samples.length);
      samples[i]=(Math.random()*2-1)*swell*swell;
    }
    sync();
  }
  document.addEventListener('click',unlock);
  document.addEventListener('keydown',unlock);
  document.getElementById('park-time').addEventListener('change',unlock);

  function note(freq,end,delay,length,volume) {
    const t=ctx.currentTime+delay;
    const voice=ctx.createOscillator(),env=ctx.createGain();
    voice.frequency.setValueAtTime(freq,t);
    voice.frequency.exponentialRampToValueAtTime(end,t+length);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(volume,t+Math.min(.06,length*.25));
    env.gain.exponentialRampToValueAtTime(.0001,t+length);
    voice.connect(env).connect(bus);
    voice.start(t);
    voice.stop(t+length);
  }
  function update(night,burst) {
    if(!ctx || !waves || ctx.state!=='running') return;
    if(ctx.currentTime>=nextBird) {
      nextBird=ctx.currentTime+8+Math.random()*6;
      if(night) {
        for(let i=0;i<3;i++) note(3136,3050,i*.12,.095,.032);
      } else {
        note(1560,2680,0,.19,.057);
        note(2240,1420,.22,.26,.045);
      }
    }
    if(ctx.currentTime>=nextWhistle) {
      nextWhistle=ctx.currentTime+22;
      for(const pitch of [523,659]) {
        note(pitch*.94,pitch,0,.36,.062);
        note(pitch*.96,pitch,.41,.85,.067);
      }
    }
    if(burst) {
      const crackle=ctx.createBufferSource(),env=ctx.createGain();
      const now=ctx.currentTime;
      crackle.buffer=noise;
      env.gain.setValueAtTime(.072,now);
      env.gain.exponentialRampToValueAtTime(.0001,now+.56);
      crackle.connect(env).connect(bus);
      crackle.start(now,2,.6);
      note(132,47,0,.53,.18);
    }
  }
  return {sync,update};
}

// One point cloud for the marquee and rides, one reusable pool for pyrotechnics.
function createParkShow(T,scene,stage,sky,sun,ground,rides,rail,camera,reducedMotion,audio) {
  const mode=document.getElementById('park-time');
  const host=document.getElementById('host-app');
  const settings={
    day:   [0xfff5db,0x7289a9,2.4,0xffdcb0,2.7,0xffffff,0xceeafa],
    sunset:[0xffd0bf,0x976ca1,1.82,0xff9954,2.35,0xffbc91,0xffbea8],
    night: [0xacc7ff,0x956ab4,1.32,0x94baff,1.18,0x717ac4,0x222957]
  };
  let phase='',start=0,previousBurst=-1;
  function applyPhase(name,time) {
    if(stage.classList.contains('invisible')) delete host.dataset.parkTime;
    else if(host.dataset.parkTime!==name) host.dataset.parkTime=name;
    if(name===phase) return;
    phase=name;
    start=time;
    previousBurst=-1;
    const [top,bottom,ambient,light,intensity,tint,fog]=settings[name];
    sky.color.setHex(top);
    sky.groundColor.setHex(bottom);
    sky.intensity=ambient;
    sun.color.setHex(light);
    sun.intensity=intensity;
    ground.material.color.setHex(tint);
    scene.fog.color.setHex(fog);
  }

  function points(capacity,depthTest) {
    const geometry=new T.BufferGeometry();
    for(const key of ['position','color']) {
      const attr=new T.BufferAttribute(new Float32Array(capacity*3),3);
      geometry.setAttribute(key,attr.setUsage(T.DynamicDrawUsage));
    }
    const material=new T.ShaderMaterial({
      uniforms:{diameter:{value:16}},transparent:true,depthWrite:false,depthTest,
      blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec3 color;
        varying vec3 shade;
        uniform float diameter;
        void main(){
          shade=color;
          gl_PointSize=diameter;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 shade;
        void main(){
          float r=length(gl_PointCoord-.5)*2.;
          float halo=pow(max(0.,1.-r),3.);
          float core=1.-smoothstep(.08,.24,r);
          gl_FragColor=vec4(shade*(halo+core)+vec3(core*.25),1.);
        }`
    });
    const cloud=new T.Points(geometry,material);
    cloud.frustumCulled=false;
    scene.add(cloud);
    return cloud;
  }
  const bulbs=[];
  function lamp(x,y,z,offset,warm=false) {
    bulbs.push({x,y,z,offset,warm});
  }
  for(let i=0;i<48;i++) {
    const a=i*Math.PI/24;
    lamp(1.53*Math.cos(a),1.7+1.53*Math.sin(a),-5.65,a*3);
  }
  for(let i=-6;i<=6;i++) lamp(i*.27,2.4,9.12,i*.6);
  for(const s of [-1,1]) {
    for(const z of [-1.3,5.8]) lamp(s*3.86,1.61,z+.26,0,true);
    for(let i=0;i<12;i++) lamp(s*.49,.55+i*.35,3.12,i*.47);
  }
  const v=new T.Vector3();
  for(const [id,x,z] of rides) {
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      lamp(x+2.24*Math.cos(a),.23,z+2.24*Math.sin(a),a*2+x);
    }
    function local(x1,y1,z1,offset,warm=false) {
      v.set(x1,y1,z1).applyAxisAngle(new T.Vector3(0,1,0),-.13*Math.sign(x));
      lamp(x+v.x,y1,z+v.z,offset,warm);
    }
    if(id==='aero-sol-3d') rail.forEach((p,i)=>local(p.x,p.y+.08,p.z,i*.31));
    if(id==='phantom-darkroom') for(const px of [-1.05,1.05]) {
      for(const py of [1,2.05,3]) local(px,py,.98,0,true);
    }
    if(id==='range-challenge') for(let i=-5;i<=5;i++) local(i*.3,2.69,.4,i*.68);
    if(id==='abyss-submarine') for(const s of [-1,1]) {
      for(let i=0;i<10;i++) local(s*1.5*i/10,3.53-3.21*i/10,.97,i*.45);
    }
  }
  const lights=points(bulbs.length,true);
  const sparks=points(2*40*5,false);
  const warmWhite=[1,.71,.25];
  const colors=[[1,.27,.41],[1,.76,.24],[.16,1,.96],[.51,.4,1],[1,.41,.87]];
  const lamps=lights.geometry.attributes;
  bulbs.forEach(({x,y,z},i)=>lamps.position.setXYZ(i,x,y,z));
  let smooth=false;
  function resize() {
    smooth=document.documentElement.dataset.quality==='smooth';
    const scale=stage.querySelector('canvas').width/(camera.right-camera.left);
    lights.material.uniforms.diameter.value=Math.max(6,scale*.53);
    sparks.material.uniforms.diameter.value=Math.max(5,scale*.31);
  }
  // All sparks move in the camera plane above the park. Reuse the same buffers.
  function fireworks(t) {
    const period=smooth?6:4.5;
    const sequence=Math.floor(t/period);
    const age=t%period;
    const count=smooth?18:40,trail=smooth?2:5;
    const {position,color}=sparks.geometry.attributes;
    let n=0;
    for(let j=0;j<(smooth?1:2);j++) {
      const life=age-j*.57;
      if(life<0 || life>2.45) continue;
      const sign=(sequence+j)%2?1:-1;
      const x=sign*(sequence%3===0?10.8:4.3);
      const y=camera.top-1.57-j*.32;
      const rgb=colors[(sequence*2+j)%colors.length];
      for(let k=0;k<trail;k++) {
        const a=life-k*.037;
        if(a<0) continue;
        const strength=(1-k/trail)*Math.min(1,Math.max(0,(2.25-a)*1.1));
        if(!strength) continue;
        if(a<.48) {
          position.setXYZ(n,x,y-3.3*(1-a/.48),0);
          color.setXYZ(n++,strength,strength*.75,strength*.32);
          continue;
        }
        const dt=a-.48;
        const radius=1.53*(1-Math.exp(-3*dt));
        for(let i=0;i<count;i++) {
          const angle=2*Math.PI*i/count+sequence*.7;
          const r=radius*(i%3===0 ? .63 : 1);
          position.setXYZ(n,x+r*Math.cos(angle),y+r*Math.sin(angle)-.69*dt*dt,0);
          color.setXYZ(n++,rgb[0]*strength,rgb[1]*strength,rgb[2]*strength);
        }
      }
    }
    sparks.geometry.setDrawRange(0,n);
    sparks.visible=n>0;
    if(n) position.needsUpdate=color.needsUpdate=true;
    if(age>=.48 && previousBurst!==sequence) {
      previousBurst=sequence;
      return age<.75;
    }
    return false;
  }
  sparks.quaternion.copy(camera.quaternion);
  function update(time) {
    const cycle=time%120;
    const automatic=cycle<45?'day':cycle<60?'sunset':cycle<110?'night':'sunset';
    applyPhase(mode.value==='auto'?automatic:mode.value,time);
    const t=time-start;
    lights.visible=phase!=='day';
    if(lights.visible) {
      for(let i=0;i<bulbs.length;i++) {
        const {offset,warm}=bulbs[i];
        const angle=offset-t*2.15;
        const rgb=warm?warmWhite:colors[Math.floor((t*.62+i/12)%colors.length)];
        const power=warm?1: (.64+.32*Math.cos(angle))*(phase==='night'?1:.62);
        lamps.color.setXYZ(i,rgb[0]*power,rgb[1]*power,rgb[2]*power);
      }
      lamps.color.needsUpdate=true;
    }
    sparks.visible=false;
    const burst=phase==='night' && !reducedMotion.matches && fireworks(t);
    audio.update(phase==='night',burst);
  }
  return {resize,update};
}
