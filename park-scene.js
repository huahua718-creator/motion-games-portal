/* Animate the model while the HTML entrances stay fixed for aiming and keyboard input. */
window.mountParkScene = async function (stage) {
  const buttons = [...stage.querySelectorAll('[data-park-ride]')];
  const canvas = stage.querySelector('canvas');
  try {
    const T = await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    const scene = new T.Scene();
    scene.fog = new T.Fog('#ceeafa', 30, 68);
    const camera = new T.OrthographicCamera();
    camera.position.set(0, 19, 28);
    camera.lookAt(0, 0, 0);
    scene.add(new T.HemisphereLight(0xfff5db, 0x7289a9, 2.4));
    const sun = new T.DirectionalLight(0xffdcb0, 2.7);
    sun.position.set(-9, 14, 8);
    scene.add(sun);

    const materials = new Map();
    function mesh(parent, geometry, color, x, y, z, metalness = 0) {
      const key = color + ':' + metalness;
      if (!materials.has(key)) {
        materials.set(key, new T.MeshStandardMaterial({ color, metalness, roughness: 0.72 }));
      }
      const item = new T.Mesh(geometry, materials.get(key));
      item.position.set(x, y, z);
      parent.add(item);
      return item;
    }
    function box(parent, color, x, y, z, w, h, d) {
      return mesh(parent, new T.BoxGeometry(w,h,d), color, x,y,z);
    }
    function cylinder(parent, color, x,y,z, top,bottom,height, sides=24) {
      return mesh(parent, new T.CylinderGeometry(top,bottom,height,sides), color,x,y,z);
    }
    function orb(parent,color,x,y,z,r) {
      return mesh(parent,new T.SphereGeometry(r,16,10),color,x,y,z);
    }
    function tube(parent, color, points, radius) {
      const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
      return mesh(parent, new T.TubeGeometry(curve,36,radius,7,false),color,0,0,0);
    }
    function platform(group, color) {
      cylinder(group, '#284d4b',0,-.07,0,2.28,2.47,.28);
      cylinder(group, color,0,.1,0,2.19,2.28,.23);
      cylinder(group, '#f7da9d',0,.24,0,2.04,2.12,.15);
    }
    function beam(parent, color, a, b, radius) {
      const start = new T.Vector3(...a);
      const delta = new T.Vector3(...b).sub(start);
      const mid = start.addScaledVector(delta, .5);
      const rod = cylinder(parent,color,mid.x,mid.y,mid.z,radius,radius,delta.length(),8);
      rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    }

    function buildFlight(group) {
      platform(group,'#368fc4');
      // Use the same closed course and local frame for both rails and the car.
      const turn = Math.PI * 2;
      const forward = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3();
      const frame = new T.Matrix4();
      function course(a) {
        return new T.Vector3(2.32*Math.sin(a), 2.04-.31*Math.cos(a)+.43*Math.sin(2*a), 1.38*Math.cos(a));
      }
      function orient(a) {
        forward.set(2.32*Math.cos(a),.31*Math.sin(a)+.86*Math.cos(2*a),-1.38*Math.sin(a)).normalize();
        side.set(-forward.z,0,forward.x).normalize();
        up.crossVectors(side,forward);
        return frame.makeBasis(forward,up,side);
      }
      const rails = [[],[]];
      for (let i=0;i<48;i++) {
        const a = turn*i/48, p = course(a);
        orient(a);
        rails.forEach((rail,j) => rail.push(p.clone().addScaledVector(side,j ? .21 : -.21)));
        if (i%2===0) {
          const tie = box(group,'#245982',p.x,p.y,p.z,.095,.09,.58);
          tie.setRotationFromMatrix(frame);
        }
        if (i%6===0) {
          cylinder(group,'#327ca7',p.x,p.y/2,p.z,.078,.11,p.y,8);
          cylinder(group,'#fff1d6',p.x,.32,p.z,.15,.18,.28,8);
        }
      }
      for (const rail of rails) {
        const curve = new T.CatmullRomCurve3(rail,true);
        mesh(group,new T.TubeGeometry(curve,120,.062,7,true),'#ff8b29',0,0,0);
      }
      const car = new T.Group();
      group.add(car);
      box(car,'#17374e',0,.1,0,.54,.14,.53);
      const plane = new T.Group();
      car.add(plane);
      plane.position.y = .33;
      orb(plane,'#fff3db',0,0,0,1).scale.set(.81,.23,.24);
      box(plane,'#eb4835',0,.03,0,.44,.11,1.72);
      orb(plane,'#289bcb',.15,.2,0,.24).scale.set(1.2,.83,.81);
      box(plane,'#eb4835',-.63,.22,0,.24,.47,.09).rotation.z=.28;
      box(plane,'#ffae33',-.59,.08,0,.25,.08,.74);
      const propeller = new T.Group();
      propeller.position.set(.81,0,0);
      plane.add(propeller);
      box(propeller,'#2b5a78',0,0,0,.08,.78,.095);
      orb(propeller,'#f4a951',0,0,0,.11);
      return time => {
        const a = turn*(time%7)/7;
        car.position.copy(course(a));
        car.setRotationFromMatrix(orient(a));
        propeller.rotation.x = time * 15;
      };
    }

    function buildMansion(group) {
      const brass='#da9e51', slate='#272739', wine='#772739', trim='#f2ce91';
      platform(group,wine);
      box(group,'#593236',0,1.44,-.24,3.12,2.28,1.78);
      for (const y of [.48,1.57,2.56]) box(group,brass,0,y,-.24,3.32,.11,1.95);
      const roof = cylinder(group,slate,0,3,-.24,.87,1.46,.84,4);
      roof.rotation.y=Math.PI/4;
      roof.scale.set(1.68,1,1);
      box(group,brass,0,3.44,-.24,2.14,.09,1.32);
      box(group,wine,1.05,3.24,-.58,.36,1.09,.4);
      box(group,slate,1.05,3.8,-.58,.46,.15,.48);
      for (const x of [-1.05,1.05]) {
        for (const y of [1,2.05]) {
          box(group,slate,x,y,.7,.68,.92,.13);
          box(group,'#ffb347',x,y,.78,.49,.73,.06);
          box(group,wine,x,y,.82,.06,.75,.05);
          box(group,wine,x,y+.1,.82,.52,.06,.05);
          box(group,trim,x,y-.45,.75,.76,.08,.24);
        }
        cylinder(group,wine,x,2.98,.5,.46,.46,.54,4).rotation.y=Math.PI/4;
        cylinder(group,slate,x,3.51,.5,0,.58,.65,4).rotation.y=Math.PI/4;
        orb(group,brass,x,3.86,.5,.08);
        orb(group,'#ffbe52',x,3,.83,.17);
      }
      box(group,slate,0,1,.71,.97,1.48,.14);
      box(group,wine,0,1.73,1,1.55,.17,.87);
      for (const x of [-.62,.62]) {
        cylinder(group,trim,x,1,1.27,.062,.085,1.4,10);
        cylinder(group,brass,x,1.55,1.27,.13,.08,.19,10);
      }
      box(group,'#b38b70',0,.39,1.14,1.62,.18,1.03);
      const door = new T.Group();
      door.position.set(-.44,.48,.81);
      group.add(door);
      box(door,wine,.44,.59,0,.87,1.17,.09);
      orb(door,brass,.73,.59,.08,.075);
      // Brass lens and bellows over the studio porch.
      box(group,brass,0,2.35,.9,1.25,.91,.37);
      box(group,slate,0,2.35,1.11,1.11,.77,.11);
      cylinder(group,brass,0,2.35,1.25,.34,.34,.23).rotation.x=Math.PI/2;
      cylinder(group,'#192335',0,2.35,1.38,.25,.25,.07).rotation.x=Math.PI/2;
      const glint = orb(group,'#fff4ce',-.08,2.44,1.43,.09);
      return time => {
        const opening = (1+Math.sin(time*.91))/2;
        door.rotation.y = -1.44*opening;
        glint.scale.setScalar(.45+opening);
      };
    }

    function buildDropTower(group) {
      platform(group,'#427c72');
      const steel='#225773', gold='#ffb836';
      box(group,steel,0,2.37,0,.83,4.14,.77);
      for (const x of [-.48,.48]) {
        cylinder(group,'#d5edec',x,2.41,.38,.08,.08,4.2,10);
        for (let i=0;i<5;i++) {
          beam(group,'#59b6ae',[x*.86,.4+i*.79,.4],[-x*.86,1.19+i*.79,.4],.047);
        }
      }
      cylinder(group,steel,0,4.48,0,.85,.71,.26,12);
      cylinder(group,gold,0,4.66,0,.68,.86,.16,12);
      box(group,gold,0,5.07,0,.72,.65,.32);
      for (let i=0;i<4;i++) {
        const h=[.37,.58,.5,.34][i];
        cylinder(group,gold,-.29+i*.19,5.34+h/2,0,.077,.095,h,8);
      }
      cylinder(group,gold,-.44,5.12,0,.1,.12,.47,9).rotation.z=.74;
      const seats = new T.Group();
      group.add(seats);
      cylinder(seats,'#ce4335',0,0,0,1.22,1.09,.26,16);
      cylinder(seats,gold,0,.17,0,1.24,1.24,.1,16);
      for (let i=0;i<10;i++) {
        const a = i*Math.PI/5;
        const seat = box(seats,'#e95237',.87*Math.sin(a),.43,.87*Math.cos(a),.43,.51,.24);
        seat.rotation.y=a;
        orb(seats,'#ffdd94',Math.sin(a),.62,Math.cos(a),.145);
      }
      return time => {
        const t = time%6;
        // Climb, hold, accelerate down, then rebound on the brakes.
        const height = t<3.2 ? .5-.5*Math.cos(Math.PI*t/3.2)
          : t<4.1 ? 1 : t<4.8 ? 1-((t-4.1)/.7)**2
          : t<5.5 ? .095*Math.sin(Math.PI*(t-4.8)/.7) : 0;
        seats.position.y = .62+height*2.87;
      };
    }

    function buildSubmarine(group) {
      platform(group,'#297f8e');
      cylinder(group,'#4bb4bd',0,.36,0,1.98,1.98,.12);
      const pivot = new T.Group();
      group.add(pivot);
      pivot.position.y=3.53;
      for (const z of [-.84,.84]) {
        for (const x of [-1.5,1.5]) {
          beam(group,'#235970',[x,.32,z],[0,3.53,z],.105);
          beam(pivot,'#f7b533',[0,0,z*.62],[x*.77,-2.07,z*.62],.06);
        }
      }
      cylinder(group,'#bc4932',0,3.53,0,.21,.21,2.14).rotation.x=Math.PI/2;
      orb(group,'#ffca55',0,3.53,1.08,.16);
      const hull = new T.Shape();
      hull.moveTo(-1.72,.54);
      hull.quadraticCurveTo(0,-.08,1.72,.54);
      hull.lineTo(1.36,-.19);
      hull.quadraticCurveTo(0,-.66,-1.36,-.19);
      hull.closePath();
      mesh(pivot,new T.ExtrudeGeometry(hull,{depth:.87,bevelEnabled:false}),'#ba4732',0,-2.36,-.435);
      for (const z of [-.45,.45]) {
        tube(pivot,'#ffbe46',[[-1.71,-1.82,z],[0,-2.13,z],[1.71,-1.82,z]],.066);
      }
      for (const x of [-1,-.5,0,.5,1]) {
        cylinder(pivot,'#ffd873',x,-2.36,.46,.15,.15,.07,16).rotation.x=Math.PI/2;
        cylinder(pivot,'#184465',x,-2.36,.51,.1,.1,.06,16).rotation.x=Math.PI/2;
      }
      cylinder(pivot,'#faba3d',0,-1.89,0,.26,.39,.55);
      tube(pivot,'#ffd873',[[0,-1.64,0],[0,-1.32,0],[.09,-1.22,0],[.34,-1.22,0]],.079);
      return time => { pivot.rotation.z = .91*Math.sin(time*1.65); };
    }

    function buildRange(group) {
      platform(group,'#bc654b');
      box(group,'#a7614d',0,1.32,-.62,3.18,2.15,.51);
      box(group,'#29657a',0,1.32,-.32,2.93,1.79,.12);
      const star = new T.Shape();
      for (let i=0;i<10;i++) {
        const a = i*Math.PI/5, r = i%2 ? .16 : .34;
        if (i===0) star.moveTo(0,r);
        else star.lineTo(r*Math.sin(a),r*Math.cos(a));
      }
      star.closePath();
      const shape = new T.ExtrudeGeometry(star,{depth:.09,bevelEnabled:false});
      const targets = [1.16,1.92].map((y,i) => {
        box(group,'#f3c079',0,y-.37,-.12,2.85,.09,.15);
        const slider = new T.Group();
        group.add(slider);
        slider.position.y=y;
        box(slider,'#fff3cf',0,-.23,0,.09,.29,.07);
        mesh(slider,shape,i?'#ffbd21':'#ff5433',0,0,.05);
        return slider;
      });
      for (let i=-5;i<=5;i++) {
        box(group,i%2?'#f6dbab':'#df6650',i*.3,2.94,-.34,.303,.22,1.38).rotation.x=.32;
      }
      for (const x of [-1.48,1.48]) cylinder(group,'#f9d89c',x,1.48,.31,.081,.09,2.48,9);
      box(group,'#cf7557',0,.67,.95,3.18,.25,.37);
      return time => {
        targets[0].position.x = Math.sin(time*1.5);
        targets[1].position.x = Math.cos(time*1.15);
      };
    }
    const rides = [
      ['aero-sol-3d',-6.8,-3.9,buildFlight], ['abyss-submarine',6.8,-3.9,buildSubmarine],
      ['phantom-darkroom',-7.4,4.6,buildMansion], ['titans-hand-3d',0,3.3,buildDropTower],
      ['range-challenge',7.4,3.7,buildRange],
    ];
    const animate = [];
    for (const [,x,z,build] of rides) {
      const group = new T.Group();
      group.position.set(x,0,z);
      group.rotation.y = -.13 * Math.sign(x);
      scene.add(group);
      animate.push(build(group));
    }

    box(scene,'#66a58f',0,-.7,0,24,1.05,16);
    box(scene,'#e6cfa6',0,-.155,.2,21,.075,2.8);
    box(scene,'#e6cfa6',0,-.15,4.5,3,.08,10);
    for (const x of [-6.9,6.9]) box(scene,'#e6cfa6',x,-.15,-1.8,2.15,.08,8);
    for (const [x,z] of [[-10,-6],[10,-6],[-11,2],[11,2],[-3.5,-6],[3.5,-6],[-3.6,6],[3.6,6]]) {
      cylinder(scene,'#866a57',x,.45,z,.115,.17,1.2,8);
      const crown=orb(scene,'#579c77',x,1.24,z,.68);
      crown.scale.y=1.3;
    }
    for (const [x,z] of [[-3.5,.5],[3.5,.5],[-2,6.5],[2,6.5]]) {
      cylinder(scene,'#305763',x,.74,z,.055,.09,1.7,8);
      orb(scene,'#f7bf70',x,1.65,z,.19);
    }
    const wheel = new T.Group();
    wheel.position.set(0,1.70,-5.8);
    wheel.scale.setScalar(.86);
    scene.add(wheel);
    for (const x of [-.63,.63]) {
      tube(wheel,'#e4a082', [[x*1.25,-2,0],[0,0,0]], .09);
    }
    const rotor = new T.Group();
    wheel.add(rotor);
    mesh(rotor,new T.TorusGeometry(1.78,.065,8,44),'#e07562',0,0,0);
    const cabins = [];
    for (let i=0;i<8;i++) {
      const a=i*Math.PI/4, x=Math.cos(a)*1.75, y=Math.sin(a)*1.75;
      tube(rotor,'#f2d8a5', [[0,0,0],[x,y,0]], .027);
      const cabin = new T.Group();
      cabin.position.set(x,y,0);
      rotor.add(cabin);
      box(cabin,i%2?'#4d9bbe':'#efa855',0,-.14,0,.36,.31,.3);
      cabins.push(cabin);
    }
    animate.push(time => {
      rotor.rotation.z = time * .30;
      cabins.forEach(cabin => { cabin.rotation.z = -rotor.rotation.z; });
    });

    function resize() {
      const {clientWidth:w, clientHeight:h} = stage;
      if (!w || !h) return;
      const aspect=w/h, viewWidth=Math.max(23, 13*aspect), viewHeight=viewWidth/aspect;
      Object.assign(camera,{left:-viewWidth/2,right:viewWidth/2,top:viewHeight/2,bottom:-viewHeight/2,near:.1,far:100});
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1,document.documentElement.dataset.quality==='smooth' ? 1 : 1.6));
      renderer.setSize(w,h,false);
      if (isVisible()) renderer.render(scene,camera);
      for(const [id,x,z] of rides) {
        const button=buttons.find(item=>item.dataset.parkRide===id);
        const point=new T.Vector3(x,1.6,z).project(camera);
        button.style.left=((point.x+1)*50)+'%';
        button.style.top=((1-point.y)*50)+'%';
        button.style.width=Math.round(5.15 / viewWidth*w)+'px';
        button.style.height=Math.round(4.45 / viewHeight*h)+'px';
        button.style.zIndex=z>0?'6':'4';
      }
    }
    const gameStage = document.getElementById('game-stage-overlay');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = null;
    let lastDraw = null;
    let elapsed = 0;

    function isVisible() {
      return !document.hidden && !stage.classList.contains('invisible')
        && (!gameStage || gameStage.classList.contains('hidden'));
    }

    function drawFrame(now) {
      frame = null;
      if (!isVisible() || reducedMotion.matches) {
        lastDraw = null;
        return;
      }
      const interval = document.documentElement.dataset.quality === 'smooth' ? 1000 / 30 : 1000 / 60;
      if (lastDraw === null || now - lastDraw >= interval - .75) {
        if (lastDraw !== null) elapsed += Math.min(100, now - lastDraw) / 1000;
        lastDraw = now;
        animate.forEach(update => update(elapsed));
        renderer.render(scene, camera);
      }
      frame = requestAnimationFrame(drawFrame);
    }

    function syncAnimation() {
      if (isVisible() && !reducedMotion.matches) {
        if (frame === null) frame = requestAnimationFrame(drawFrame);
      } else {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastDraw = null;
        if (isVisible()) renderer.render(scene, camera);
      }
    }

    animate.forEach(update => update(0));
    stage.classList.add('park-rendered');
    resize();
    syncAnimation();
    new ResizeObserver(resize).observe(stage);
    const visibility = new MutationObserver(syncAnimation);
    visibility.observe(stage,{attributes:true,attributeFilter:['class']});
    if (gameStage) visibility.observe(gameStage,{attributes:true,attributeFilter:['class']});
    new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']});
    document.addEventListener('visibilitychange', syncAnimation);
    reducedMotion.addEventListener('change', syncAnimation);
  } catch (_) {
    canvas.hidden = true;
  }
};
