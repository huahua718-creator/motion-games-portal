// Endless coastal course. Distances are in the same world units as the rings.
function buildCoast(scene, camera) {
  let seed = 773;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pixels = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < pixels.length; i++) pixels[i] = random() * 256;
  const noise = new THREE.DataTexture(pixels, 256, 256, THREE.RGBAFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.magFilter = THREE.LinearFilter;
  noise.minFilter = THREE.LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const uniforms = {
    grain: { value: noise },
    seconds: { value: 0 },
    distanceFlown: { value: 0 },
    dusk: { value: 0 },
    storm: { value: 0 },
  };
  // One depth-tested background pass. Project the sea onto the flight world's waterline.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(390, 40, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `
      varying vec3 ray;
      void main(){
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 ray;
      uniform sampler2D grain;
      uniform float seconds, distanceFlown, dusk, storm;
      float n(vec2 p){ return texture2D(grain,p/256.).r; }
      float billow(vec2 p){
        return .52*n(p)+.26*n(p*2.13)+.14*n(p*4.3)+.08*n(p*8.6);
      }
      // Project cloud layers along the view ray. The storm has an open eye
      // in the flight corridor and faster-moving wisps at the periphery.
      vec3 thunderheads(vec2 uv){
        vec2 v=uv*vec2(1.,1.48);
        float radius=length(v);
        float drift=distanceFlown*.0019;
        vec2 p=v*vec2(3.3,4.7)/(1.+.26*radius);
        vec2 flow=vec2(-seconds*.042,drift*.31);
        float base=billow(p+flow+vec2(4.,13.));
        vec2 curl=vec2(base,billow(p.yx*.78-flow))*1.7;
        float detail=billow(p*2.1+curl+flow*1.6);
        float mist=billow(p*5.1+curl*2.2+vec2(-drift*.3,drift*.67));
        float depth=base*.57+detail*.32+mist*.11;
        float rim=smoothstep(.33,.61,depth);
        vec3 col=mix(vec3(.044,.045,.15),vec3(.29,.34,.6),rim);
        float edge=smoothstep(.535,.69,depth);
        col+=vec3(.32,.45,.59)*edge;
        col+=vec3(.16,.074,.28)*smoothstep(.15,.76,-v.y);
        col+=vec3(.09,.17,.29)*exp(-7.*abs(v.y+.25))*detail;
        col=mix(vec3(.51,.62,.84),col,smoothstep(.07,.56,radius+.22*(depth-.5)));

        // A short, localised discharge on alternating sides of the route.
        float age=mod(seconds,5.6);
        float eventId=floor(seconds/5.6);
        float flash=exp(-age*4.8);
        if(flash>.004){
          float side=mod(eventId,2.)*2.-1.;
          float x=uv.x*side;
          float y=uv.y;
          float offset=.48+.22*n(vec2(eventId,3.));
          float jag=.14*(n(vec2(y*14.,eventId))-.5)+.055*(n(vec2(y*47.,6.))-.5);
          float arc=abs(x-offset+jag-y*.18);
          float branch=abs(x-offset+jag+(y-.19)*.7-.034);
          if(y<.19 && y>-.05) arc=min(arc,branch*1.8);
          float glow=exp(-4.*length(vec2(x-offset,y-.28)));
          float bolt=(exp(-arc*340.)+exp(-arc*53.)*.42)*smoothstep(-.17,.06,y)*(1.-smoothstep(.38,.64,y));
          col+=flash*(glow*vec3(.31,.46,.82)+bolt*vec3(1.55,1.9,2.4));
        }
        return col;
      }
      void main(){
        vec3 dir=normalize(ray);
        vec2 uv=dir.xy/max(.15,-dir.z);
        if(storm>=1.){
          gl_FragColor=vec4(thunderheads(uv),1.);
          return;
        }
        vec2 sun=vec2(.46-.38*dusk,.31-.105*dusk);
        float r=length(uv-sun);
        vec3 gold=mix(vec3(1.,.69,.36),vec3(1.,.29,.12),storm);
        vec3 horizon=mix(vec3(1.,.87,.72),vec3(1.,.42,.17),dusk);
        vec3 high=mix(mix(vec3(.035,.35,.75),vec3(.32,.1,.53),dusk),vec3(.15,.075,.42),storm);
        vec3 mid=mix(vec3(.25,.72,.96),vec3(.98,.34,.27),dusk);
        vec3 col=mix(horizon,mid,smoothstep(.0,.31,uv.y));
        col=mix(col,high,smoothstep(.22,.77,uv.y));
        col=mix(col,vec3(1.,.71,.39),(.4+.6*dusk)*exp(-r*4.));
        if(uv.y>0.){
          vec2 p=vec2(uv.x,uv.y*2.9)*4.5+vec2(seconds*.045,13.);
          float density=billow(p+billow(p*.65)*1.35);
          float edge=.51+.13*smoothstep(.15,.7,uv.y);
          float cloud=smoothstep(edge,edge+.075,density);
          vec3 shade=mix(vec3(.66,.76,.94),vec3(.44,.31,.64),dusk);
          float light=smoothstep(.46,.62,billow(p-vec2(.18,.36)));
          vec3 cloudColor=mix(vec3(1.,.99,.93),shade,light);
          cloudColor=mix(cloudColor,vec3(1.,.795,.58),exp(-3.*r));
          col=mix(col,cloudColor,cloud*.88);
          col=mix(col,vec3(1.,.68,.29),(.18+.4*dusk)*exp(-r*4.));
          col+=gold*.32*exp(-r*13.);
          col=mix(col,vec3(1.,1.,.91),1.-smoothstep(.057+dusk*.045,.06+dusk*.045,r));
          // Two distant ridgelines with aerial perspective.
          for(int i=0;i<2;i++){
            float f=float(i);
            float ridge=(.025+.16*abs(uv.x))*(.2+billow(vec2(uv.x*8.,11.+f))*1.2);
            ridge+=.025*n(vec2(uv.x*36.,20.+f))-.045*f;
            col=mix(col,mix(vec3(.37,.52,.74),horizon,.55-.35*f),1.-smoothstep(ridge,ridge+.004,uv.y));
          }
          col=mix(mix(vec3(.45,.61,.74),horizon,.47),col,smoothstep(0.,.065,uv.y));
        } else {
          float depth=(cameraPosition.y+8.5)/max(.0001,-dir.y);
          vec2 world=cameraPosition.xz+dir.xz*depth;
          world.y-=distanceFlown;
          vec2 q=world*vec2(.29,1.28);
          float wave=n(q+seconds*.47)*.55+n(q*2.3-seconds*.66)*.3+n(q*5.)*.15;
          float sand=billow(world*.043);
          vec3 sea=mix(vec3(.025,.32,.63),vec3(.02,.82,.81),smoothstep(.0,.52,-uv.y)+.32*(sand-.5));
          sea=mix(sea,mix(vec3(.27,.13,.33),vec3(.78,.28,.19),sand),dusk);
          float path=abs(uv.x-sun.x+(wave-.5)*.48);
          sea+=vec3(.22,.48,.54)*((wave-.5)*.51+(sand-.5)*.35);
          sea+=gold*(.52*exp(-path*6.)+.92*smoothstep(.42,.64,wave)*exp(-path*10.));
          sea+=vec3(.62,.91,1.)*smoothstep(.73,.84,wave);
          col=mix(sea,mix(vec3(.45,.61,.74),horizon,.47),1.-smoothstep(0.,.11,-uv.y));
        }
        if(storm>0.) col=mix(col,thunderheads(uv),storm);
        gl_FragColor=vec4(col,1.);
      }`,
    }),
  );
  sky.renderOrder = 100;
  scene.add(sky);
  scene.fog = new THREE.FogExp2(0xffe1cc, 0.0068);
  const ambient = new THREE.HemisphereLight(0xfffaff, 0x7f9ace, 0.84);
  const sunlight = new THREE.DirectionalLight(0xffe5ba, 1.04);
  sunlight.position.set(45, 56, 18);
  scene.add(ambient, sunlight);

  // Batch each island's static, flat-shaded details into one draw call.
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const rock = new THREE.DodecahedronGeometry(1, 0);
  const box = new THREE.BoxGeometry();
  const spire = new THREE.ConeGeometry(1, 1, 8);
  const column = new THREE.CylinderGeometry(0.76, 1, 1, 9);
  const transform = new THREE.Object3D();
  function sculpture(draw) {
    const positions = [],
      colors = [];
    const vertex = new THREE.Vector3();
    function part(geo, tint, x, y, z, w, h, d, angle = 0, tilt = 0) {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, d);
      transform.rotation.set(0, angle, tilt);
      transform.updateMatrix();
      const color = new THREE.Color(tint);
      const attr = geo.attributes.position;
      for (let i = 0; i < (geo.index?.count ?? attr.count); i++) {
        vertex
          .fromBufferAttribute(attr, geo.index ? geo.index.getX(i) : i)
          .applyMatrix4(transform.matrix);
        positions.push(vertex.x, Math.max(-8.5, vertex.y), vertex.z);
        colors.push(color.r, color.g, color.b);
      }
    }
    draw(part);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, material);
  }
  const coasts = [],
    rotors = [];
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const height = [12, 7, 18, 10, 6, 15, 8, 22][i % 8];
    const isBeacon = i % 5 === 0;
    const isMill = i % 5 === 1;
    const island = sculpture((part) => {
      // Beach and shallows, basalt pillars, layered grass and pine canopies.
      part(rock, 0x4eaead, 0, -8.52, 0, 18, 0.36, 15);
      part(rock, 0xe5b577, 0, -8.35, 0, 15, 1.1, 13);
      for (let j = 0; j < 18; j++) {
        const angle = 2.4 * j;
        const radius = Math.sqrt(j) * 2.65;
        const x = Math.cos(angle) * radius,
          z = Math.sin(angle) * radius;
        const h = height * (1 - radius * 0.066) * (0.75 + random() * 0.45);
        const y = h - 8.5;
        const size = 3.2 + random() * 2;
        part(column, j % 2 ? 0x64708b : 0x484e70, x, y - h * 0.5 - 1, z, size, h + 2, size, angle);
        part(column, 0x267561, x, y - 0.5, z, size * 0.85, 1.6, size * 0.85, angle);
        part(rock, j % 3 ? 0x79b94d : 0xb6ca55, x, y + 0.13, z, size * 0.85, 1.05, size * 0.85, angle);
        if (j > 2 && j % 3 !== 0) {
          const tree = 1.4 + random() * 3.7;
          part(spire, 0x125861, x, y + tree * 0.56, z, tree * 0.32, tree, tree * 0.32);
          part(spire, 0x2c9271, x, y + tree * 0.86, z, tree * 0.24, tree * 0.79, tree * 0.24);
        }
      }
      if (isBeacon || isMill) {
        const y = height - 8;
        part(column, 0xfff6da, 0, y + 3.15, 0, 1.9, 9, 1.9);
        if (isBeacon) {
          part(column, 0xeb5039, 0, y + 4.3, 0, 1.8, 2, 1.8);
          part(column, 0x303452, 0, y + 7.8, 0, 2, 0.55, 2);
          part(column, 0xffdb67, 0, y + 9, 0, 1.3, 2, 1.3);
          part(spire, 0xdc463c, 0, y + 10.7, 0, 2, 1.9, 2);
        } else part(spire, 0xd74d3c, 0, y + 8.6, 0, 2.1, 2.6, 2.1);
      }
    });
    if (isMill) {
      const blades = sculpture((part) => {
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          part(box, 0xfff5d9, -Math.sin(a) * 3, Math.cos(a) * 3, 0, 0.74, 6, 0.21, 0, a);
          part(box, 0xef603c, -Math.sin(a) * 5.5, Math.cos(a) * 5.5, 0.12, 0.76, 0.72, 0.1, 0, a);
        }
        part(rock, 0xffb742, 0, 0, 0.12, 0.75, 0.75, 0.75);
      });
      blades.position.set(0, height - 1, 2.1);
      island.add(blades);
      rotors.push(blades);
    }
    island.position.set(side * (33 + random() * 13), 0, -43 - i * 33);
    scene.add(island);
    coasts.push(island);
  }

  // Wind-swept trails at the edge of the flight corridor.
  const streaks = new THREE.BufferGeometry();
  const lines = [];
  for (let i = 0; i < 65; i++) {
    const x = (i % 2 ? 1 : -1) * (10 + random() * 20),
      y = random() * 31 - 10,
      z = random() * 120;
    lines.push(x, y, z, x, y, z + 1 + random() * 4);
  }
  streaks.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const winds = new THREE.LineSegments(
    streaks,
    new THREE.LineBasicMaterial({
      color: 0xfff7dd,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  );
  scene.add(winds);
  // Duplicate the streak field to keep the loop seamless.
  const second = winds.clone();
  scene.add(second);
  let drift = 0;
  function sailPanel(bottom, top) {
    const shape = new THREE.Shape();
    shape.moveTo(0, bottom);
    shape.lineTo(1 - bottom, bottom);
    shape.lineTo(1 - top, top);
    shape.lineTo(0, top);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }
  const sailPanels = [sailPanel(0, 0.32), sailPanel(0.32, 0.47), sailPanel(0.47, 1)];
  const sailMaterial = material.clone();
  sailMaterial.side = THREE.DoubleSide;
  const sails = [];
  for (let i = 0; i < 10; i++) {
    const boat = sculpture((part) => {
      part(rock, 0x983e39, 0, 0.24, 0, 1.4, 0.73, 3.1);
      part(box, 0xfff9ea, 0, 3.4, 0, 0.1, 7, 0.1);
      for (const side of [-1, 1]) {
        for (const [index, panel] of sailPanels.entries()) {
          part(
            panel,
            index === 1 ? 0xff6545 : 0xfff9e6,
            side * 0.15,
            0.97,
            0,
            side === 1 ? 2.8 : 1.8,
            side === 1 ? 5.85 : 4.7,
            1,
            side === 1 ? 0 : Math.PI,
          );
        }
      }
    });
    boat.material = sailMaterial;
    boat.position.set((i % 2 ? 1 : -1) * (15 + random() * 6), -8.5, -22 - i * 42);
    boat.rotation.y = (random() - 0.5) * 1.5;
    scene.add(boat);
    sails.push(boat);
  }
  // Layered sandstone walls on both sides of the playable corridor.
  const mesas = [];
  const strata = [0x512d4a, 0x874154, 0xb55442, 0xe38251, 0x9b443e, 0xca6541, 0xffb865];
  const shelf = new THREE.CylinderGeometry(0.98, 1, 1, 7);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const cliff = sculpture((part) => {
      for (let j = 0; j < 6; j++) {
        const angle = random() * 1.4;
        const width = j === 0 ? 24 : 4 + random() * 8;
        const x = side * (j === 0 ? 14 : random() * 13 - 6);
        const z = j === 0 ? 0 : random() * 34 - 17;
        const height = j === 0 ? 33 + random() * 32 : 10 + random() * 34;
        let y = -8.5;
        const bands = [.3, .16, .18, .04, .13, .15, .04];
        bands.forEach((fraction, k) => {
          const h = height * fraction;
          const radius = width * (1 - k * .045 + (k === 6 ? .075 : 0));
          part(shelf, strata[k], x, y + h / 2, z, radius, h + .05, radius, angle);
          y += h;
        });
        if (j && random() > .4) {
          part(column, 0xb95742, x, y + 2, z, width * .43, 5, width * .5, angle);
          part(shelf, 0xff9a55, x, y + 4.7, z, width * .4, .65, width * .5, angle);
        }
      }
    });
    cliff.position.set(side * (36 + random() * 6), -8.5, -i * 20);
    scene.add(cliff);
    mesas.push(cliff);
  }

  const rainGeometry = new THREE.BufferGeometry();
  const drops = [];
  for (let i = 0; i < 780; i++) {
    const x = random() * 88 - 44;
    const y = random() * 69 - 34;
    const z = random() * 95 - 82;
    drops.push(x, y, z, x - .29, y - 1.6, z + .8);
  }
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(drops, 3));
  const rainMaterial = new THREE.LineBasicMaterial({
    color: 0xb9eaff, transparent: true, opacity: .38, depthWrite: false
  });
  const rain = new THREE.LineSegments(rainGeometry, rainMaterial);
  const upperRain = rain.clone();
  scene.add(rain, upperRain);
  const daylight = new THREE.Color(0xfff6df);
  const sunset = new THREE.Color(0xffb16d);
  const electric = new THREE.Color(0xaacbff);
  const skyFog = new THREE.Color(0xc7e6fa);
  const canyonFog = new THREE.Color(0xffac79);
  const stormFog = new THREE.Color(0x677ba9);
  // Route time is supplied by each mode. Waiting and pauses never advance it.
  return function advanceCoast(dt, travel, boost = false, routeTime = 0, loop = false) {
    sky.position.copy(camera.position);
    uniforms.seconds.value += dt;
    uniforms.distanceFlown.value += travel * 0.65;
    const smooth = THREE.MathUtils.smoothstep;
    const returnToDay = loop ? smooth(routeTime, 82, 90) : 0;
    const dusk = smooth(routeTime, 24, 36) * (1 - smooth(returnToDay, 0, .5));
    const storm = smooth(routeTime, 54, 66) * (1 - returnToDay);
    uniforms.dusk.value = dusk;
    uniforms.storm.value = storm;
    const canyon = smooth(routeTime, 24, 36) * (1 - smooth(routeTime, 54, 66));
    const islandScale = 1 - smooth(routeTime, 24, 36) + returnToDay;
    const flash = storm * Math.exp(-4.8 * (uniforms.seconds.value % 5.6));
    sunlight.color.copy(daylight).lerp(sunset, dusk).lerp(electric, storm);
    sunlight.position.set(45, 56 - canyon * 38, 18);
    sunlight.intensity = 1.04 - .29 * storm + .45 * flash;
    scene.fog.color.copy(skyFog).lerp(canyonFog, dusk).lerp(stormFog, storm);
    scene.fog.density = .0068 + .0013 * canyon + .003 * storm;

    for (const cliff of mesas) {
      cliff.position.z += travel * .72;
      if (cliff.position.z > 45) cliff.position.z -= 520;
      cliff.visible = canyon > .005;
      cliff.scale.y = canyon;
      cliff.position.y = -8.5 * (1 - canyon);
    }
    rain.visible = upperRain.visible = storm > .02;
    rain.position.y = -(uniforms.seconds.value * 42 % 69);
    upperRain.position.y = rain.position.y + 69;
    rainMaterial.opacity = .39 * storm;
    for (const island of coasts) {
      island.visible = islandScale > .005;
      island.scale.y = islandScale;
      island.position.y = -8.5 * (1 - islandScale);
      island.position.z += travel * 0.63;
      if (island.position.z > 48) island.position.z -= 528;
    }
    for (const rotor of rotors) rotor.rotation.z += dt * 1.05;
    for (const boat of sails) {
      boat.visible = islandScale > .005;
      boat.scale.setScalar(islandScale);
      boat.position.z += travel * 0.65;
      boat.rotation.z = 0.09 * Math.sin(uniforms.seconds.value * 1.6 + boat.position.x);
      if (boat.position.z > 30) boat.position.z -= 420;
    }
    drift = (drift + travel * (boost ? 1.7 : 1)) % 120;
    winds.position.z = drift - 108;
    second.position.z = winds.position.z - 120;
    winds.material.opacity = boost ? 0.56 : 0.16;
    const seconds = uniforms.seconds.value;
    return { dusk, storm, seconds, strike: Math.floor(seconds / 5.6) };
  };
}
