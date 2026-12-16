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
    const sky = new T.HemisphereLight(0xfff5db, 0x7289a9, 2.4);
    scene.add(sky);
    let coasterRail;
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
      coasterRail = rails[1];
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
      glint.userData.animated=true;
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
      ['phantom-darkroom',-7.4,4.6,buildMansion], ['titans-hand-3d',0,2.6,buildDropTower],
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

    // Bake rigid pieces once. Each moving group keeps its own transform.
    const painted = new T.MeshStandardMaterial({vertexColors:true, roughness:.82});
    function batch(group) {
      const parts = group.children.filter(part => part.isMesh && !part.userData.animated && !part.material.map);
      if (parts.length < 2) return;
      const positions=[], normals=[], colors=[], indices=[];
      for (const part of parts) {
        part.updateMatrix();
        const geometry=part.geometry.clone().applyMatrix4(part.matrix);
        const {position,normal}=geometry.attributes;
        const offset=positions.length/3;
        const {r,g,b}=part.material.color;
        for (let i=0;i<position.count;i++) {
          positions.push(position.getX(i),position.getY(i),position.getZ(i));
          normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
          colors.push(r,g,b);
        }
        const index=geometry.index;
        for (let i=0;i<(index ? index.count : position.count);i++) indices.push(offset+(index ? index.getX(i) : i));
      }
      group.remove(...parts);
      const merged=new T.BufferGeometry();
      for (const [name,data] of [['position',positions],['normal',normals],['color',colors]]) {
        merged.setAttribute(name,new T.Float32BufferAttribute(data,3));
      }
      merged.setIndex(indices);
      group.add(new T.Mesh(merged,painted));
    }
    const park=new T.Group();
    scene.add(park);
    const cream='#fff1c5', red='#de4143', gold='#ffb631', teal='#175768';
    const palette=[red,gold,'#26adad','#e879aa','#556dcc'];
    function pebble(parent,color,x,y,z,r) {
      return mesh(parent,new T.DodecahedronGeometry(r),color,x,y,z);
    }
    function loop(points) {
      return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true);
    }
    const railway=loop([[-10,10],[0,10],[10,10],[12.6,9],[13.15,6],[13.15,-5],
      [12.5,-7.8],[10,-8.9],[0,-8.9],[-10,-8.9],[-12.5,-7.8],[-13.15,-5],[-13.15,6],[-12.6,9]]);
    // Keep the arc-length lookup finer than the coach spacing, even on tight corners.
    railway.arcLengthDivisions=1440;
    const walks=[-1,1].map(s=>loop([[0,7.55],[s*3,7.45],[s*7.5,7.65],[s*10.8,6.5],
      [s*11,3.4],[s*10,.38],[s*6,.12],[s*3.35,.7],[s*3,4.65]]));
    // A single ground texture carries the paths, rail ties and soft contact shadows.
    function panel(width,height,draw,w,h,x,y,z,tilt) {
      const art=document.createElement('canvas');
      art.width=width; art.height=height;
      draw(art.getContext('2d'));
      const map=new T.CanvasTexture(art);
      map.colorSpace=T.SRGBColorSpace;
      const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
      plane.rotation.x=tilt;
      plane.position.set(x,y,z);
      park.add(plane);
      return plane;
    }
    const ground=panel(1792,1408,ctx=>{
      ctx.scale(64,64);
      ctx.translate(14,11);
      ctx.fillStyle='#76bd78';
      ctx.fillRect(-14,-11,28,22);
      ctx.fillStyle='#ffffff0c';
      for(let x=-14;x<14;x++) for(let z=-11;z<11;z++) if((x+z)%2) ctx.fillRect(x,z,1,1);
      function stroke(color,width) {
        ctx.lineWidth=width;
        ctx.strokeStyle=color;
        ctx.stroke();
      }
      function trace(path) {
        const points=path.getSpacedPoints(240);
        ctx.moveTo(points[0].x,points[0].z);
        for(const p of points) ctx.lineTo(p.x,p.z);
        ctx.closePath();
      }
      ctx.beginPath();
      for(const walk of walks) trace(walk);
      ctx.moveTo(-10,0); ctx.lineTo(10,0);
      ctx.moveTo(0,7); ctx.lineTo(0,11);
      for(const x of [-6.8,0,6.8]) {ctx.moveTo(x,0);ctx.lineTo(x,-5);}
      stroke('#589962',1.7); stroke('#ca8755',1.56); stroke('#ffe1a1',1.36);
      ctx.setLineDash([.04,.46]); stroke('#f3d194',1.3); ctx.setLineDash([]);
      for(const [x,z,r,color] of [[-6.8,-3.9,3.2,'#8fcbd2'],[6.8,-3.9,3.34,'#34b9d1'],
        [-7.4,4.6,2.85,'#827496'],[0,2.6,2.76,'#cf9b66'],[7.4,3.7,2.95,'#f5ab78']]) {
        ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);
        stroke('#ffe9bb',.24);ctx.fillStyle=color;ctx.fill();
        const shadow=ctx.createRadialGradient(x,z,1.9,x,z,2.82);
        shadow.addColorStop(0,'#22354488');shadow.addColorStop(1,'#22354400');
        ctx.fillStyle=shadow;ctx.fill();
      }
      ctx.beginPath();trace(railway);stroke('#a87c58',.94);
      ctx.setLineDash([.13,.22]);stroke('#603e32',.86);ctx.setLineDash([]);
      for(const shift of [-.25,.25]) {
        ctx.beginPath();
        for(let i=0;i<=360;i++) {
          const p=railway.getPointAt(i/360),d=railway.getTangentAt(i/360);
          ctx.lineTo(p.x+d.z*shift,p.z-d.x*shift);
        }
        stroke('#353f49',.1);stroke('#e1dbb8',.045);
      }
    },28,22,0,-.12,0,-Math.PI/2);
    box(park,'#397961',0,-.54,0,28,.8,22);

    function tree(x,z,h,pine=false) {
      cylinder(park,'#598e57',x,-.1,z,h*.39,h*.39,.03,10);
      cylinder(park,'#945338',x,h*.22,z,.09,.15,h*.62,7);
      if(pine) {
        for(let i=0;i<2;i++) cylinder(park,i?'#459c71':'#217560',x,h*(.52+i*.31),z,0,h*(.36-i*.09),h*.68,8);
      } else {
        pebble(park,'#38995c',x,h*.59,z,h*.41);
        pebble(park,'#8cc94c',x-.12,h*.82,z,h*.33);
      }
    }
    function flowers(x,z) {
      for(let i=-2;i<=2;i++) {
        pebble(park,'#338253',x+i*.32,.07,z,.31);
        pebble(park,i%2?gold:'#fe6582',x+i*.32,.32,z,.135);
      }
    }
    for(const s of [-1,1]) {
      for(let i=0;i<9;i++) tree(s*(1.6+i*1.16),-7.57+.38*Math.sin(i*2),1.23+(i%3)*.42,i%2);
      for(const [x,z,h] of [[11.8,-5,2.4],[11.7,-2,1.8],[3.1,-3,1.7],[12,1,1.5],[9.6,8.45,1.35],[5.8,8.95,1.05]]) tree(s*x,z,h,x>11);
      for(const [x,z] of [[2.91,-1.52],[7.5,8.9],[2.9,-5.8],[11.4,-.5],[4.25,1.5],[1.9,6.25]]) flowers(s*x,z);
      for(const z of [-1.3,5.8]) {
        const x=s*3.86;
        cylinder(park,teal,x,.64,z,.046,.078,1.53,8);
        pebble(park,cream,x,1.51,z,.2);
        cylinder(park,teal,x,1.75,z,.03,.25,.18,8);
      }
    }
    // Frame the wheel with strings of pennants.
    for(const s of [-1,1]) {
      for(const x of [1.8,4.5]) {
        cylinder(park,teal,x*s,1.37,-5.6,.032,.056,2.95,7);
        pebble(park,gold,x*s,2.91,-5.6,.1);
      }
      tube(park,cream,[[s*1.8,2.83,-5.6],[s*3.15,2.46,-5.6],[s*4.5,2.83,-5.6]],.023);
      for(let i=-3;i<=3;i++) {
        cylinder(park,palette[(i+3)%5],s*(3.15+i*.36),2.26+i*i*.027,-5.6,.2,0,.42,4);
      }
    }
    // Entrance arch, striped ticket kiosks and a hand-lettered marquee.
    for(const s of [-1,1]) {
      const x=s*2.16;
      cylinder(park,red,x,.74,8.8,.53,.58,1.68,10);
      for(let i=0;i<5;i++) cylinder(park,cream,x,.12+i*.27,8.8,.56-i*.006,.56-i*.006,.12,10);
      box(park,teal,x,.87,9.31,.68,.6,.12);
      box(park,gold,x,.57,9.38,.87,.1,.32);
      cylinder(park,gold,x,1.6,8.8,.73,.73,.13,10);
      cylinder(park,red,x,2.02,8.8,0,.8,.78,10);
      pebble(park,gold,x,2.45,8.8,.13);
      beam(park,teal,[x,2.46,8.8],[x,3.11,8.8],.032);
      box(park,'#00aebb',x+.28,2.95,8.8,.56,.32,.04);
      for(let i=0;i<3;i++) {
        const bx=s*(2.92+.28*i);
        beam(park,cream,[s*3.2,0,8.75],[bx,1.32+(i%2)*.5,8.75],.015);
        pebble(park,palette[i],bx,1.32+(i%2)*.5,8.75,.26).scale.y=1.3;
      }
    }
    tube(park,red,[[-2.2,1,8.8],[-1.28,1.72,8.8],[0,1.96,8.8],[1.28,1.72,8.8],[2.2,1,8.8]],.15);
    box(park,gold,0,1.82,8.92,3.65,.94,.31);
    panel(768,160,ctx=>{
      ctx.fillStyle='#a52836';ctx.fillRect(0,0,768,160);
      ctx.fillStyle='#fff5c4';ctx.font='900 116px "Microsoft JhengHei", sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('動感嘉年華',384,87);
    },3.52,.78,0,1.83,9.32,-.5);
    for(let i=-6;i<=6;i++) pebble(park,cream,i*.27,2.34,9.05,.074);

    function stall(x,z,color,ice) {
      box(park,color,x,.41,z,1.66,.79,1.06);
      box(park,cream,x,.85,z,1.89,.14,1.23);
      for(const s of [-1,1]) {
        cylinder(park,teal,x+s*.68,.19,z+.55,.26,.26,.15,12).rotation.x=Math.PI/2;
        cylinder(park,cream,x+s*.68,1.22,z,.05,.05,.94,8);
      }
      for(let i=-3;i<=3;i++) {
        const paint=i%2?color:cream;
        box(park,paint,x+i*.3,1.76,z,.3,.12,1.52).rotation.x=.21;
        cylinder(park,paint,x+i*.3,1.53,z+.7,.15,.15,.13,8).rotation.x=Math.PI/2;
      }
      if(ice) {
        cylinder(park,'#cf8745',x,2.13,z,.29,.07,.66,8);
        pebble(park,'#fe8bb1',x,2.57,z,.36);
        pebble(park,cream,x,2.91,z,.21);
      } else {
        cylinder(park,red,x,2.19,z,.44,.3,.68,10);
        for(let i=-2;i<=2;i++) pebble(park,i%2?cream:gold,x+i*.17,2.61+.13*(i%2===0),z,.2);
      }
    }
    stall(-11,-.93,red,false);
    stall(11,-.93,'#18afb6',true);

    // Airfield clouds and windsock, pirate cove, manor fence, temple and fairground.
    for(const x of [-9.8,-4]) for(let i=-1;i<=1;i++) pebble(park,'#fffbec',x+i*.46,.51,-4.7,.73-.2*Math.abs(i));
    cylinder(park,teal,-10.12,1.1,-3,.04,.06,2.42,8);
    for(let i=0;i<5;i++) cylinder(park,i%2?cream:red,-10.12-i*.24,2.29-i*.05,-3,.23-.027*i,.2-.027*i,.25,8).rotation.z=1.78;
    for(const x of [3.93,9.93]) {
      beam(park,'#96552f',[x,0,-4.3],[x+.29,1.92,-4.3],.13);
      for(let i=0;i<7;i++) {
        const a=i*Math.PI*2/7;
        const leaf=pebble(park,i%2?'#49af53':'#198557',x+.29+.47*Math.sin(a),1.89,-4.3+.47*Math.cos(a),1);
        leaf.scale.set(.23,.12,.82);leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.34;
      }
      for(let i=0;i<3;i++) pebble(park,'#a4a599',x+i*.26-.37,.15,-3.52+.12*i,.36-i*.05);
    }
    for(let i=0;i<6;i++) box(park,'#b97640',6.8,.04,-1.89+i*.26,1.32,.14,.22);
    for(const s of [-1,1]) {
      const x=-7.4+s*2.34;
      beam(park,'#423046',[x,0,4.6],[x,2.35,4.6],.105);
      for(const d of [-1,1]) {
        beam(park,'#423046',[x,1.05,4.6],[x+d*.56,1.78,4.6],.078);
        beam(park,'#423046',[x+d*.56,1.78,4.6],[x+d*.67,2.24,4.6],.05);
      }
      for(let i=0;i<6;i++) {
        const px=-7.4+s*(1.39+i*.24);
        cylinder(park,'#312f44',px,.37,6.1,.04,.04,.89,6);
        cylinder(park,'#312f44',px,.87,6.1,0,.095,.21,5);
      }
      box(park,'#312f44',-7.4+s*2,.59,6.1,1.36,.07,.08);
      for(const z of [1.74,3.68]) {
        const h=z<3?1.97:1.32;
        cylinder(park,'#dfb680',s*2.02,h/2,z,.23,.31,h,8);
        for(const y of [.15,h]) box(park,'#ac744d',s*2.02,y,z,.79,.26,.79);
        box(park,'#54dbcf',s*2.02,h*.66,z+.3,.21,.21,.06).rotation.z=.78;
      }
      const pole=7.4+s*2.06;
      cylinder(park,red,pole,1.17,4,.054,.073,2.55,8);
      for(let i=0;i<3;i++) pebble(park,palette[i],pole+.23*(i-1),2.3+.39*(i%2),4,.25).scale.y=1.32;
      cylinder(park,cream,pole,.46,4,.39,.29,1,10);
      cylinder(park,red,pole,.9,4,.42,.42,.18,10);
    }

    // Pre-sample by distance so all coaches follow the same track through bends.
    function sampler(curve,count) {
      const points=curve.getSpacedPoints(count);
      const length=curve.getLength();
      return (object,distance)=>{
        const u=((distance%length+length)%length)*count/length;
        const i=Math.floor(u),a=points[i],b=points[i+1];
        object.position.lerpVectors(a,b,u-i);
        object.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
      };
    }
    const onTrack=sampler(railway,720);
    const train=palette.slice(0,4).map((color,i)=>{
      const car=new T.Group();
      scene.add(car);
      box(car,teal,0,.22,0,.79,.22,1.48);
      for(const x of [-.39,.39]) for(const z of [-.46,.46]) {
        cylinder(car,'#382c3e',x,.14,z,.22,.22,.13,10).rotation.z=Math.PI/2;
        cylinder(car,gold,x*1.2,.14,z,.109,.109,.05,10).rotation.z=Math.PI/2;
      }
      if(!i) {
        box(car,red,0,.72,-.4,.83,1,.66);
        box(car,'#134057',0,.94,-.4,.85,.4,.42);
        box(car,teal,0,1.28,-.4,1.04,.15,.85);
        cylinder(car,red,0,.58,.37,.37,.37,.98,12).rotation.x=Math.PI/2;
        cylinder(car,teal,0,1.04,.56,.22,.12,.58,10);
        cylinder(car,gold,0,1.31,.56,.24,.24,.1,10);
        pebble(car,cream,0,.61,.88,.16);
      } else {
        box(car,color,0,.47,0,.84,.4,1.4);
        for(const x of [-.36,.36]) for(const z of [-.59,.59]) cylinder(car,cream,x,.88,z,.04,.04,.61,6);
        for(const z of [-.32,.32]) pebble(car,'#ffc18e',0,.81,z,.21);
        box(car,color,0,1.2,0,1,.18,1.48);
      }
      return car;
    });
    const steam=Array.from({length:4},()=>pebble(scene,cream,0,0,0,.22));
    steam.forEach(p=>p.userData.animated=true);
    animate.push(time=>{
      const distance=17+time*2.26;
      train.forEach((car,i)=>onTrack(car,distance-i*1.71));
      steam.forEach((p,i)=>{
        if(!p.visible) return;
        const age=(time*.84+i/4)%1;
        onTrack(p,distance+.56-age*1.9);
        p.position.y=1.45+age*1.37;
        p.scale.setScalar(.24+Math.sin(age*Math.PI)*.8);
      });
    });

    // Two instanced draws for the whole crowd, including the swinging legs.
    const crowdSize=30;
    const crowdMaterial=new T.MeshStandardMaterial({roughness:.85});
    const bodies=new T.InstancedMesh(new T.DodecahedronGeometry(1),crowdMaterial,crowdSize*3);
    const legs=new T.InstancedMesh(new T.BoxGeometry(1,1,1),crowdMaterial,crowdSize*2);
    for(const parts of [bodies,legs]) {
      parts.frustumCulled=false;
      parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(parts);
    }
    const lengths=walks.map(path=>path.getLength());
    const routes=walks.map(path=>sampler(path,360));
    const guest=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
    for(let i=0;i<crowdSize;i++) {
      bodies.setColorAt(i*3,new T.Color(palette[i%5]));
      bodies.setColorAt(i*3+1,new T.Color(['#ffa973','#ffd29d','#a66749'][i%3]));
      bodies.setColorAt(i*3+2,new T.Color(i%3?'#473042':palette[(i+2)%5]));
      for(let j=0;j<2;j++) legs.setColorAt(i*2+j,new T.Color('#193960'));
    }
    function pose(parts,k,x,y,z,w,h,d,angle=0) {
      part.position.set(x,y,z);
      part.scale.set(w,h,d);
      part.rotation.x=angle;
      part.updateMatrix();
      parts.setMatrixAt(k,matrix.multiplyMatrices(guest.matrix,part.matrix));
    }
    function walkGuests(time) {
      for(let i=0;i<bodies.count/3;i++) {
        const side=i%2, lane=Math.floor(i/2)%2;
        const distance=(((Math.floor(i/4)*3)%8)*.125+(lane ? .065:0)+side*.037)*lengths[side];
        routes[side](guest,distance+(lane?-1:1)*time*(.69+.1*side));
        guest.translateX(lane ? .27:-.27);
        if(lane) guest.rotation.y+=Math.PI;
        const step=Math.sin(time*8+i);
        guest.position.y=-.11+.035*Math.abs(step);
        guest.scale.setScalar(i%4===2 ? .76:1);
        guest.updateMatrix();
        pose(bodies,3*i,0,.35,0,.195,.225,.16);
        pose(bodies,3*i+1,0,.62,0,.18,.186,.18);
        pose(bodies,3*i+2,0,.72,-.025,.197,.118,.19);
        for(let j=0;j<2;j++) {
          const s=j?1:-1;
          pose(legs,2*i+j,s*.079,.129,s*step*.066,.1,.25,.1,-s*step*.6);
        }
      }
      bodies.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=true;
    }
    animate.push(walkGuests);
    function setDetail() {
      const smooth=document.documentElement.dataset.quality==='smooth';
      const count=smooth?8:crowdSize;
      bodies.count=count*3;
      legs.count=count*2;
      steam.forEach(p=>p.visible=!smooth);
      animate.forEach(update=>update(elapsed));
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
      const aspect=w/h, viewWidth=Math.max(29, 14*aspect), viewHeight=viewWidth/aspect;
      Object.assign(camera,{left:-viewWidth/2,right:viewWidth/2,top:viewHeight/2-.42,bottom:-viewHeight/2-.42,near:.1,far:100});
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1,document.documentElement.dataset.quality==='smooth' ? 1 : 1.6));
      renderer.setSize(w,h,false);
      show.resize();
      setDetail();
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
      ambience.sync();
      show.update(elapsed);
      if (isVisible() && !reducedMotion.matches) {
        if (frame === null) frame = requestAnimationFrame(drawFrame);
      } else {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastDraw = null;
        if (isVisible()) renderer.render(scene, camera);
      }
    }

    scene.traverse(node=>{ if(node.isGroup) batch(node); });
    const ambience=createParkAudio(isVisible);
    const show=createParkShow(T,scene,stage,sky,sun,ground,rides,coasterRail,camera,reducedMotion,ambience);
    animate.push(show.update);
    const mode=document.getElementById('park-time');
    try {
      const saved=localStorage.getItem('motionclass_park_time');
      if ([...mode.options].some(option=>option.value===saved)) mode.value=saved;
    } catch (_) {}
    mode.hidden=false;
    mode.addEventListener('change',()=>{
      try { localStorage.setItem('motionclass_park_time',mode.value); } catch (_) {}
      show.update(elapsed);
      if(isVisible()) renderer.render(scene,camera);
    });
    document.getElementById('btn-sound-toggle').addEventListener('click',ambience.sync);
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
