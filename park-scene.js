/* The park is rendered on resize. The HTML entrances handle aim, touch and keyboard input. */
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
    function gate(group,color,z) {
      [ -1.3, 1.3 ].forEach(x => {
        cylinder(group,'#fff1d6',x,1.15,z,.14,.19,1.9,12);
        orb(group,color,x,2.18,z,.21);
      });
      tube(group,color,[[-1.3,1.85,z],[-.92,2.55,z],[0,2.85,z],[.92,2.55,z],[1.3,1.85,z]],.15);
    }
    function buildFlight(group) {
      platform(group,'#368fc4');
      gate(group,'#ed9368',1.02);
      const rail = [[-2.3,.37,.8],[-1.2,1.15,.2],[0,2,-.1],[.9,3.15,-.8],[2.3,3.3,-1.15]];
      for (const delta of [-.19,.19]) tube(group,'#f6aa51',rail.map(([x,y,z])=>[x,y,z+delta]),.085);
      for (const [x,y,z] of rail.slice(1)) box(group,'#326b99',x,y/2,z,.16,y,.17);
      const plane = new T.Group();
      group.add(plane);
      plane.position.set(.82,3.4,-.72);
      plane.rotation.z = .28;
      box(plane,'#fff3db',0,0,0,1.45,.28,.38);
      box(plane,'#eb654e',0,.03,0,.42,.09,1.65);
      orb(plane,'#53b7de',.28,.19,0,.22);
      box(plane,'#efaa51',-.63,.2,0,.24,.48,.09);
    }
    function buildMansion(group) {
      platform(group,'#735c9d');
      box(group,'#575073',0,1.46,-.12,2.18,2.4,1.85);
      cylinder(group,'#302944',0,3.19,-.12,0,1.66,1.23,4).rotation.y=Math.PI/4;
      for (const x of [-1.38,1.38]) {
        cylinder(group,'#6c5d8c',x,1.57,-.23,.48,.57,2.58,10);
        cylinder(group,'#382b54',x,3.15,-.23,0,.66,1,10);
        orb(group,'#e2a951',x,3.74,-.23,.09);
      }
      box(group,'#30263e',0,.96,.84,.68,1.36,.12);
      for (const x of [-.67,.67]) box(group,'#ffc876',x,2.04,.83,.31,.56,.11);
      box(group,'#a681b8',0,.42,1.12,1.35,.17,.68);
    }
    function buildCity(group) {
      platform(group,'#427c72');
      for (const [x,z,high] of [[-.88,-.55,1.9],[.76,-.66,2.8],[.1,.15,1.45]]) {
        box(group,'#78aeb0',x,.29+high/2,z,.73,high,.72);
        box(group,'#f5cf84',x,.34+high,z,.82,.13,.81);
        for (let y=.72;y<high+.07;y+=.32) box(group,'#e6f4d4',x,y,z+.369,.44,.12,.035);
      }
      const hand = new T.Group();
      group.add(hand);
      hand.position.set(.5,1.45,1);
      hand.rotation.z=-.32;
      box(hand,'#f0975e',0,0,0,.77,.78,.37);
      for (let i=0;i<4;i++) {
        const x=-.28+i*.18, h=[.53,.79,.72,.51][i];
        cylinder(hand,'#f8b876',x,.35+h/2,0,.085,.105,h,9);
        orb(hand,'#ffcc89',x,.35+h,0,.088);
      }
      cylinder(hand,'#f8b876',-.47,.1,0,.1,.12,.44,9).rotation.z=.7;
    }
    function buildSubmarine(group) {
      platform(group,'#297f8e');
      cylinder(group,'#4bb4bd',0,.36,.08,1.73,1.73,.12);
      const hull = orb(group,'#f0bb4f',0,1.34,0,1);
      hull.scale.set(1.51,.67,.73);
      cylinder(group,'#ef9852',.34,2.05,0,.34,.49,.48);
      tube(group,'#f2d58a',[[.34,2.25,0],[.34,2.91,0],[.16,3.01,0],[-.28,3.01,0]],.085);
      for (const x of [-.63,0,.67]) {
        orb(group,'#dd9348',x,1.4,.64,.26);
        orb(group,'#4297bf',x,1.4,.78,.184);
      }
      for (const x of [-1.72,1.65]) tube(group,'#db7967',[[x,.29,-.5],[x,1.25,-.62],[x*.82,1.87,-1],[x*.76,2.04,-.6]],.15);
    }
    function buildRange(group) {
      platform(group,'#bc654b');
      box(group,'#a7614d',0,1.32,-.62,2.70,2.15,.51);
      box(group,'#efc987',0,1.32,-.32,2.34,1.79,.12);
      for (const [x,y,r] of [[-.65,1.24,.33],[.58,1.39,.36],[0,1.95,.27]]) {
        for (const [size,color,z] of [[r,'#fff2cc',-.20],[r*.76,'#d85449',-.15],[r*.48,'#ffebad',-.10],[r*.22,'#353e4d',-.05]]) {
          cylinder(group,color,x,y,z,size,size,.065,24).rotation.x=Math.PI/2;
        }
      }
      for (let i=-5;i<=5;i++) {
        box(group,i%2?'#f6dbab':'#df6650',i*.253,2.57,-.26,.258,.22,1.52).rotation.x=.32;
      }
      for (const x of [-1.3,1.3]) cylinder(group,'#f9d89c',x,1.35,.52,.081,.09,2.22,9);
      box(group,'#cf7557',0,.67,.95,2.68,.25,.37);
    }
    const rides = [
      ['aero-sol-3d',-6.8,-3.9,buildFlight], ['abyss-submarine',6.8,-3.9,buildSubmarine],
      ['phantom-darkroom',-7.4,3.7,buildMansion], ['titans-hand-3d',0,3.3,buildCity],
      ['range-challenge',7.4,3.7,buildRange],
    ];
    for (const [id,x,z,build] of rides) {
      const group = new T.Group();
      group.position.set(x,0,z);
      group.rotation.y = -.13 * Math.sign(x);
      scene.add(group);
      build(group);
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
    mesh(wheel,new T.TorusGeometry(1.78,.065,8,44),'#e07562',0,0,0);
    for (let i=0;i<8;i++) {
      const a=i*Math.PI/4, x=Math.cos(a)*1.75, y=Math.sin(a)*1.75;
      tube(wheel,'#f2d8a5', [[0,0,0],[x,y,0]], .027);
      box(wheel,i%2?'#4d9bbe':'#efa855',x,y-.14,0,.36,.31,.3);
    }

    function render() {
      const {clientWidth:w, clientHeight:h} = stage;
      if (!w || !h) return;
      const aspect=w/h, viewWidth=Math.max(23, 13*aspect), viewHeight=viewWidth/aspect;
      Object.assign(camera,{left:-viewWidth/2,right:viewWidth/2,top:viewHeight/2,bottom:-viewHeight/2,near:.1,far:100});
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1,document.documentElement.dataset.quality==='smooth' ? 1 : 1.6));
      renderer.setSize(w,h,false);
      renderer.render(scene,camera);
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
    render();
    stage.classList.add('park-rendered');
    new ResizeObserver(render).observe(stage);
    const quality = new MutationObserver(render);
    quality.observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']});
  } catch (_) {
    canvas.hidden = true;
  }
};
