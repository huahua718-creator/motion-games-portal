// A mirrored pair of articulated wings frames the nine-cell projector.
function buildStormOwl() {
  const body = new THREE.Group();
  const wings = [];
  const nodes = [];
  const cells = [];
  const shell = [];
  const panel = new THREE.Group();
  body.add(panel);
  const armor = (color) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.48,
      metalness: 0.18,
      flatShading: true,
    });
  const glow = (color) => new THREE.MeshBasicMaterial({ color, fog: false });
  const midnight = armor(0x191731);
  const violet = armor(0x514086);
  const silver = armor(0xc6d7fc);
  const gold = glow(0xffba48);
  const white = glow(0xfff2c0);
  const plasma = glow(0xff3264);
  const charge = glow(0x85edff);
  const ice = glow(0x53e5ff);
  const safe = glow(0x48ffb0);
  const dark = glow(0x102333);

  function mesh(parent, geometry, material, x, y, z) {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }

  function plate(parent, material, points, z, depth = 0.32) {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 1,
    });
    return mesh(parent, geometry, material, 0, 0, z);
  }

  function shellPlate(...args) {
    shell.push(plate(...args));
  }

  function halo(parent, material, radius, thickness, x, y, z, sides = 32) {
    return mesh(parent, new THREE.TorusGeometry(radius, thickness, 6, sides), material, x, y, z);
  }

  mesh(body, new THREE.IcosahedronGeometry(1, 1), midnight, 0, 0.6, 0).scale.set(6.6, 7, 3);
  halo(body, gold, 7.25, 0.12, 0, 3, -2.8, 16);
  halo(body, charge, 7.76, 0.065, 0, 3, -2.8, 16);
  for (const side of [-1, 1]) {
    const half = new THREE.Group();
    half.scale.x = side;
    body.add(half);
    const wing = new THREE.Group();
    wing.position.set(5, 1, -0.8);
    half.add(wing);
    wings.push(wing);
    // Each feather has a dark underside, a metal leading edge and a live filament.
    for (let i = 5; i >= 0; i--) {
      const x = 21 - i * 1.83;
      const y = 10.2 - i * 3.8;
      const root = 3 - i * 1.16;
      const z = 0.22 * (5 - i);
      plate(
        wing,
        midnight,
        [
          [0, root + 1],
          [8, root + 0.7],
          [x, y],
          [x - 3, y - 3.6],
          [6, root - 2.5],
          [0, root - 1],
        ],
        z,
      );
      plate(
        wing,
        i % 2 ? violet : silver,
        [
          [2, root + 0.35],
          [8, root + 0.35],
          [x - 0.6, y - 0.4],
          [x - 3, y - 2.3],
          [7, root - 1.3],
        ],
        z + 0.47,
      );
      plate(
        wing,
        charge,
        [
          [8, root - 0.35],
          [x - 1, y - 0.9],
          [x - 3, y - 1.42],
        ],
        z + 0.96,
        0.08,
      );
    }
    shellPlate(
      wing,
      gold,
      [
        [0, 4],
        [7, 5],
        [20.7, 10.4],
        [13, 5.6],
        [7, 3.6],
        [0, 2.5],
      ],
      2.4,
    );
    shellPlate(
      half,
      violet,
      [
        [3, 5],
        [11, 6],
        [13, 3],
        [10, -5],
        [6, -7],
        [3, -4],
      ],
      1,
    );
    shellPlate(
      half,
      gold,
      [
        [4, -2],
        [10, -5],
        [5, -8],
        [2, -5],
      ],
      1.5,
    );
    plate(
      half,
      midnight,
      [
        [0, 7.4],
        [4, 8],
        [9, 12],
        [6.3, 4],
        [5, 1],
        [0, 0.4],
      ],
      2.2,
    );
    plate(
      half,
      silver,
      [
        [0.2, 6.3],
        [4.5, 7.6],
        [8.4, 11.4],
        [6, 5.9],
        [4.8, 2.5],
        [1, 1.1],
      ],
      2.7,
    );
    plate(
      half,
      midnight,
      [
        [0.4, 5.5],
        [5.8, 6.8],
        [4.5, 3.4],
        [1.5, 2.3],
      ],
      3.2,
    );
    shellPlate(
      half,
      gold,
      [
        [0, 5.5],
        [1.2, 7.1],
        [4.3, 7.3],
        [8.5, 11.5],
        [6, 6.4],
        [1, 4.7],
      ],
      3.7,
    );
    plate(
      half,
      plasma,
      [
        [1.1, 4.65],
        [5.1, 5.84],
        [3.68, 3.83],
        [1.86, 3.49],
      ],
      3.73,
    );
    plate(
      half,
      white,
      [
        [2.5, 4.94],
        [3.28, 5.18],
        [2.87, 3.73],
      ],
      4.15,
      0.09,
    );
    shellPlate(
      half,
      violet,
      [
        [0.3, -2],
        [3, -3],
        [3.6, -6],
        [0.35, -10],
      ],
      0.8,
    );
    plate(
      half,
      charge,
      [
        [0.6, -3],
        [1.6, -4],
        [0.5, -9.4],
      ],
      1.27,
    );

    for (const row of [2, 0]) {
      const node = new THREE.Group();
      node.position.set(side * 8.1, (row - 1) * 3.35, 3.2);
      body.add(node);
      mesh(node, new THREE.CylinderGeometry(2.16, 2.16, 0.8, 8), midnight, 0, 0, 0).rotation.x =
        Math.PI / 2;
      halo(node, gold, 2, 0.13, 0, 0, 0.55, 8);
      halo(node, ice, 1.55, 0.12, 0, 0, 0.69, 8);
      const crystal = mesh(node, new THREE.OctahedronGeometry(1.31), ice, 0, 0, 0.86);
      const facets = [];
      for (let j = 0; j < 3; j++) {
        const arc = new THREE.TorusGeometry(1.8, 0.18, 5, 12, 1.72);
        const segment = mesh(node, arc, white, 0, 0, 0.78);
        segment.rotation.z = (j * Math.PI * 2) / 3;
        facets.push(segment);
      }
      node.userData = { alive: true, hp: 3, maxHp: 3, row, col: side + 1, crystal, facets };
      nodes.push(node);
    }
  }
  plate(
    body,
    gold,
    [
      [0, 5.15],
      [1.32, 3.7],
      [0, 1.72],
      [-1.32, 3.7],
    ],
    4.1,
  );
  plate(
    body,
    white,
    [
      [0, 5],
      [0, 2],
      [-1.17, 3.7],
    ],
    4.54,
    0.05,
  );
  plate(
    body,
    gold,
    [
      [0, 9],
      [1.31, 7],
      [0, 5.8],
      [-1.31, 7],
    ],
    3.6,
  );
  plate(
    body,
    plasma,
    [
      [0, 8.4],
      [0.75, 7],
      [0, 6.4],
      [-0.75, 7],
    ],
    4.05,
  );
  mesh(panel, new THREE.BoxGeometry(7.6, 4.95, 0.65), midnight, 0, -1, 3.42);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = (col - 1) * 2.39,
        y = (row - 1) * 1.54 - 1;
      const tile = mesh(panel, new THREE.BoxGeometry(2.16, 1.32, 0.24), violet, x, y, 3.94);
      mesh(panel, new THREE.BoxGeometry(1.77, 0.97, 0.16), dark, x, y, 4.13);
      const gem = mesh(panel, new THREE.OctahedronGeometry(0.42), charge, x, y, 4.28);
      cells.push({ tile, gem });
    }
  }

  const core = new THREE.Group();
  body.add(core);
  core.position.set(0, -1, 4.2);
  const ember = glow(0xff572b);
  const heart = mesh(core, new THREE.OctahedronGeometry(1.65), white, 0, 0, 0.4);
  const corona = mesh(core, new THREE.IcosahedronGeometry(2.15, 1), ember, 0, 0, 0);
  corona.material.wireframe = true;
  halo(core, plasma, 2.38, 0.18, 0, 0, 0, 12);
  const locks = [0, 1].map((i) => {
    const lock = mesh(core, new THREE.TorusGeometry(2.78, 0.16, 6, 24, 2.82), gold, 0, 0, 0.2);
    lock.rotation.z = i * Math.PI + 0.16;
    return lock;
  });
  const shock = halo(body, plasma, 1, 0.048, 0, -1, 5);
  // Tapered slipstreams trail the folded wings during a charge.
  const trails = new THREE.Group();
  body.add(trails);
  const streak = new THREE.MeshBasicMaterial({
    color: 0xffbd66, transparent: true, opacity: 0.72, depthWrite: false,
  });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const length = 16 + i * 3;
      const jet = mesh(trails, new THREE.ConeGeometry(0.21, length, 5), streak,
        side * (11 + i * 1.5), i * 3 - 4, -length / 2 - 4);
      jet.rotation.x = -Math.PI / 2;
    }
  }
  trails.visible = false;
  const gates = new THREE.Group();
  const mint = new THREE.MeshBasicMaterial({
    color: 0x45ffbf,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fog: false,
  });
  const ink = mint.clone();
  ink.color.setHex(0x00364a);
  for (let i = 0; i < 2; i++) {
    const gate = new THREE.Group();
    gates.add(gate);
    for (const [material, thickness, order] of [
      [ink, 0.22, 8],
      [mint, 0.11, 9],
    ]) {
      for (const side of [-1, 1]) {
        mesh(
          gate,
          new THREE.BoxGeometry(6.2, thickness, 0.05),
          material,
          0,
          side * 1.29,
          0,
        ).renderOrder = order;
        mesh(
          gate,
          new THREE.BoxGeometry(thickness, 2.62, 0.05),
          material,
          side * 3.05,
          0,
          0,
        ).renderOrder = order;
        const arrow = mesh(
          gate,
          new THREE.BoxGeometry(0.64, thickness, 0.05),
          material,
          side * 0.23,
          0.1,
          0,
        );
        arrow.rotation.z = side * 0.72;
        arrow.renderOrder = order;
      }
    }
  }
  gates.visible = false;
  core.visible = shock.visible = false;
  function pose(time, power, pattern, fight) {
    const { stage, mode, elapsed, breaks } = fight;
    const exposed = stage === 2;
    const dive = mode === 'dive';
    const charging = mode === 'charge';
    trails.visible = dive;
    panel.visible = !exposed;
    core.visible = exposed;
    gates.visible = !!pattern;
    mint.opacity = 0.88 + 0.12 * Math.sin(time * 9);
    if (pattern)
      pattern.safeCells.forEach(({ col, row }, i) => {
        gates.children[i].position.set((col - 1) * 7.6, 1 + (row - 1) * 3.4, -4);
      });
    if (exposed) {
      const t = mode === 'shed' ? Math.min(1, elapsed / 0.95) : 1;
      shell.forEach((piece, i) => {
        piece.visible = t < 1;
        piece.position.x = t * (10 + (i % 4) * 3);
        piece.position.y = t * ((i % 4) * 6 - 6) - 12 * t * t;
        piece.rotation.z = t * (i % 2 ? 1 : -1);
      });
      violet.color.setHex(0xad2149);
      silver.color.setHex(0xff733e);
      core.rotation.z = time * 1.7;
      core.scale.setScalar(charging ? 0.94 + 0.24 * power + 0.05 * Math.sin(time * 12) : 0.72);
      corona.rotation.y = time * 3;
      heart.rotation.y = -time * 2;
      heart.material = charging ? white : dark;
      locks.forEach((part, i) => (part.visible = i >= breaks));
      shock.visible = mode === 'blast' || charging;
      if (shock.visible) shock.scale.setScalar(charging ? 3 + 6 * (1 - power) : 3 + elapsed * 46);
    }
    for (const wing of wings) wing.rotation.y = dive ? 0.86 * Math.min(1, elapsed * 3) : 0;
    charge.color.setHex(exposed ? 0xff9a29 : 0x70deff).lerp(plasma.color, power);
    for (const wing of wings) wing.rotation.z = -0.15 + 0.08 * Math.sin(2 * time) + power * 0.34;
    for (const node of nodes) {
      const data = node.userData;
      node.rotation.z = time * 0.8;
      data.crystal.rotation.y = time * 2;
      data.facets.forEach((segment, i) => (segment.visible = i < data.hp));
    }
    cells.forEach(({ tile, gem }, i) => {
      const open = pattern?.safeCells.some((cell) => cell.row * 3 + cell.col === i);
      tile.material = !pattern ? violet : open ? safe : plasma;
      gem.visible = !open;
      gem.material = pattern ? white : charge;
    });
  }
  function dispose() {
    const resources = new Set([safe, plasma, charge, violet, white]);
    for (const root of [body, gates])
      root.traverse((item) => {
        if (item.isMesh) {
          resources.add(item.geometry);
          resources.add(item.material);
        }
      });
    resources.forEach((resource) => resource.dispose());
  }
  return { body, nodes, core, gates, pose, dispose };
}
