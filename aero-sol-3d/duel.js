// The host owns both aircraft, the race clock and every contested object.
function startSkyDuel({
  scene,
  camera,
  renderer,
  gliderGroup,
  propellerRing,
  rings,
  targets,
  obstacles,
  advanceCoast,
  flightAudio,
  feedback,
  leave,
  embedded,
}) {
  const screen = document.getElementById('bigscreen-view');
  for (const child of screen.children) {
    if (child.id !== 'game-canvas-container') child.hidden = true;
  }
  const style = document.createElement('style');
  style.textContent = `
    #bigscreen-view > [hidden], #duel [hidden] {display:none!important}
    #duel {position:absolute;inset:0;z-index:35;color:white;font:bold clamp(14px,2vh,22px) system-ui;pointer-events:none}
    #duel header {display:flex;justify-content:center;align-items:center;gap:1vw;margin:2vh auto}
    #duel header div,#duel time,#duel article,#duel button {border-radius:20px;padding:.65em 1.3em;box-shadow:0 6px 20px #082f4926;border:2px solid #fff9}
    #duel header div {min-width:24%;display:flex;align-items:center;justify-content:space-between;gap:1em}
    #duel strong,#duel time {font:900 1.6em monospace;font-variant-numeric:tabular-nums}
    #duel time {background:#082f49;padding:.4em .7em}
    #duel article {position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);background:#082f49eb;text-align:center;width:min(90%,32em);padding:1.4em}
    #duel h2 {font-size:1.75em;margin:0 0 .35em}
    #duel p {line-height:1.8;margin:0;color:#bae6fd}
    #duel button {cursor:pointer;pointer-events:auto;background:white;color:#164e63;font-size:.9em;margin:.7em .3em 0}
    #duel footer {position:absolute;bottom:3%;width:100%;text-align:center;text-shadow:0 2px 4px #082f49}
    #duel aside {position:absolute;transform:translate(-50%,-50%);padding:.2em .6em;border-radius:12px;border:1px solid white;font-size:.8em}
    #duel-code {pointer-events:auto} #duel-code img {max-height:28vh;width:auto} #duel article {max-height:90vh;overflow:auto;pointer-events:auto}
  `;
  document.head.append(style);
  const hud = document.createElement('section');
  hud.id = 'duel';
  hud.innerHTML = `<header><div>P1 藍機 <strong>0</strong></div><time>90</time><div>P2 紅機 <strong>0</strong></div></header>
    <aside>P1</aside><aside>P2</aside>
    <article><h2></h2><p></p><div id="duel-code"></div><button>再戰一局</button><button>${embedded ? '回入口大廳' : '返回單人模式'}</button></article>
    <footer></footer>`;
  screen.append(hud);
  const panel = hud.querySelector('article');
  const clock = hud.querySelector('time');
  const [retry, exit] = hud.querySelectorAll('button');
  exit.onclick = leave;
  retry.onclick = reset;
  const planes = [gliderGroup, gliderGroup.clone()];
  scene.add(planes[1]);
  const pilots = planes.map((plane, i) => {
    const color = i ? '#d52645' : '#0665dc';
    const tag = hud.querySelectorAll('aside')[i];
    const score = hud.querySelectorAll('strong')[i];
    tag.style.background = score.parentElement.style.background = color;
    plane.scale.setScalar(0.62);
    plane.traverse((mesh) => {
      if (!mesh.isMesh || mesh.material.transparent) return;
      mesh.material = mesh.material.clone();
      mesh.material.color.lerp(new THREE.Color(color), 0.82);
    });
    return {
      plane,
      tag,
      score,
      color,
      number: i + 1,
      prop: plane.children[gliderGroup.children.indexOf(propellerRing)],
      connected: false,
      ready: false,
      id: null,
      points: 0,
      x: 0,
      y: 0,
      fire: false,
      boost: 0,
      roll: 0,
      cooldown: 0,
      nextShot: 0,
      flash: 0,
    };
  });

  const shots = [];
  const pulse = new THREE.SphereGeometry(0.32, 8, 6);
  for (const p of pilots) {
    const material = new THREE.MeshBasicMaterial({ color: p.color });
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(pulse, material);
      mesh.scale.z = 4;
      mesh.visible = false;
      scene.add(mesh);
      shots.push({ mesh, owner: p });
    }
  }
  const rainbow = rings[2];
  rainbow.children[0].material.emissive.setHex(0x111111);
  rainbow.children.forEach((m) => {
    m.material = m.material.clone();
  });
  const items = [...rings, ...targets, ...obstacles];
  let phase, remaining, countdown, previous;
  const now = () => (embedded ? MotionBridge.now() : performance.now());
  function reset() {
    flightAudio.pause(true);
    phase = 'waiting';
    remaining = 90;
    countdown = 3;
    previous = now();
    pilots.forEach((p, i) => {
      Object.assign(p, {
        ready: false,
        points: 0,
        fire: false,
        boost: 0,
        roll: 0,
        cooldown: 0,
        nextShot: 0,
        flash: 0,
      });
      p.plane.position.set(i ? 5 : -5, 1, 0);
      p.plane.rotation.set(0.26, 0, 0);
    });
    shots.forEach((s) => (s.mesh.visible = false));
    for (const group of [rings, targets, obstacles]) {
      group.forEach((o, i) =>
        place(o, -48 - (i * 240) / group.length - (group === rings ? 0 : group === targets ? 20 : 35)),
      );
    }
  }
  function place(o, z) {
    o.visible = true;
    o.position.set(Math.random() * 16 - 8, Math.random() * 8 - 3, z);
    if (rings.includes(o)) {
      const obstacle = obstacles.find((other) => Math.abs(other.position.z - z) < 20);
      if (obstacle && Math.abs(obstacle.position.x - o.position.x) < 6)
        o.position.x = obstacle.position.x > 0 ? -7 : 7;
    }
    if (obstacles.includes(o)) {
      // The obstacle can wrap before a nearby ring. Compare cyclic course distance.
      const nearest = rings.find((ring) => {
        const gap = Math.abs(ring.position.z - z);
        return Math.min(gap, 240 - gap) < 20;
      });
      if (nearest) o.position.x = nearest.position.x > 0 ? -8 : 8;
    }
  }
  function connect(index, id, online) {
    const p = pilots[index];
    if (p.connected === online && p.id === id) return;
    p.connected = online;
    p.id = id;
    p.ready = p.fire = false;
    p.x = p.y = 0;
    if (!online && ['playing', 'countdown'].includes(phase)) {
      phase = 'paused';
      countdown = 3;
      pilots.forEach((player) => (player.ready = player.fire = false));
    }
  }
  function input(id, data) {
    const p = pilots.find((player) => player.id === id && player.connected);
    if (!p) return;
    if (Number.isFinite(data.x)) p.x = Math.max(-1, Math.min(1, data.x));
    if (Number.isFinite(data.y)) p.y = Math.max(-1, Math.min(1, data.y));
    if (data.fire !== undefined) {
      if (data.fire && !p.fire && ['waiting', 'paused', 'finished'].includes(phase)) {
        p.ready = true;
        feedback(p.id, [35]);
      }
      p.fire = data.fire;
    }
    if (phase !== 'playing') return;
    if (data.boost) p.boost = 0.9;
    if (data.roll && !p.cooldown) {
      p.roll = 0.75;
      p.cooldown = 1.5;
    }
  }
  function award(p, value) {
    const delta = value > 0 && remaining <= 15 ? value * 2 : value;
    p.points = Math.max(0, p.points + delta);
    p.flash = 0.65;
    p.delta = delta > 0 ? '+' + delta : delta;
    feedback(p.id, delta > 0 ? [40] : [80, 40, 80]);
  }
  function move(p, dt) {
    for (const timer of ['boost', 'roll', 'cooldown', 'nextShot', 'flash'])
      p[timer] = Math.max(0, p[timer] - dt);
    const pos = p.plane.position;
    const ease = 1 - Math.exp(-dt * (p.boost ? 15 : 6));
    // Separate neutral positions, with the same full range for both pilots.
    const home = p.number === 1 ? -4 : 4;
    const targetX = 10 * p.x + home * (1 - Math.abs(p.x));
    pos.x += (targetX - pos.x) * ease;
    pos.y += (1 + p.y * 5 - pos.y) * ease;
    p.plane.rotation.set(0.26 + p.y * 0.18, -p.x * 0.12, -p.x * 0.55 - (p.roll * Math.PI * 2) / 0.75);
    if (p.fire && !p.nextShot) {
      const shot = shots.find((s) => s.owner === p && !s.mesh.visible);
      if (shot) {
        shot.mesh.position.copy(pos);
        shot.mesh.visible = true;
        p.nextShot = 0.17;
      }
    }
  }
  // A shared pickup goes to the closest pilot. Exact ties split the reward.
  function claim(item, candidates, value) {
    if (!candidates.length) return;
    candidates.sort((a, b) => a.distance - b.distance);
    const winners = new Set(
      candidates.filter((c) => c.distance - candidates[0].distance < 0.00001).map((c) => c.pilot),
    );
    for (const p of winners) award(p, value / winners.size);
    item.visible = false;
  }
  function step(dt) {
    remaining = Math.max(0, remaining - dt);
    pilots.forEach((p) => move(p, dt));
    const travel = dt * 48;
    for (const s of shots) {
      if (!s.mesh.visible) continue;
      s.mesh.position.z -= 145 * dt;
      if (s.mesh.position.z < -135) s.mesh.visible = false;
    }
    for (const o of items) {
      const pos = o.position;
      pos.z += travel;
      if (pos.z > 4) place(o, pos.z - 240);
      if (!o.visible) continue;
      if (targets.includes(o)) {
        const hits = [];
        for (const shot of shots) {
          if (!shot.mesh.visible) continue;
          const distance = shot.mesh.position.distanceTo(pos);
          if (distance < 2.1) {
            hits.push({ pilot: shot.owner, distance });
            shot.mesh.visible = false;
          }
        }
        claim(o, hits, 150);
      } else if (pos.z >= 0 && pos.z < travel) {
        const near = pilots.map((pilot) => {
          const { x, y } = pilot.plane.position;
          return { pilot, distance: Math.hypot(x - pos.x, y - pos.y) };
        });
        if (rings.includes(o))
          claim(
            o,
            near.filter((c) => c.distance < 2.8),
            o === rainbow ? 500 : 100,
          );
        else
          for (const { pilot, distance } of near) {
            if (distance < 2.4 && !pilot.roll) award(pilot, -100);
          }
      }
    }
    if (remaining <= 0) {
      phase = 'finished';
      pilots.forEach((p) => (p.ready = false));
      if (embedded) {
        MotionBridge.reportScore({ playerScores: pilots.map(p => ({ playerId: p.id, score: p.points })) });
      }
    }
  }
  function setText(element, value) {
    if (element.textContent !== String(value)) element.textContent = value;
  }
  function draw() {
    const done = phase === 'finished';
    const playing = phase === 'playing';
    panel.hidden = playing;
    retry.hidden = !done;
    exit.hidden = phase === 'countdown';
    setText(clock, Math.ceil(remaining));
    clock.style.background = remaining <= 15 ? '#c2410c' : '#082f49';
    const [blue, red] = pilots;
    const winner =
      blue.points === red.points ? '平手' : blue.points > red.points ? 'P1 藍機獲勝' : 'P2 紅機獲勝';
    setText(
      panel.querySelector('h2'),
      done
        ? winner
        : phase === 'countdown'
          ? Math.ceil(countdown)
          : phase === 'paused'
            ? '連線中斷 · 比賽暫停'
            : '雙人晴空爭霸賽',
    );
    const status = pilots
      .map(
        (p) => 'P' + p.number + ' ' + (!p.connected ? '等待連線' : p.ready ? '已準備' : '按發射準備'),
      )
      .join('　');
    setText(
      panel.querySelector('p'),
      phase === 'countdown' ? '準備起飛' : (done ? '再戰一局 · ' : '') + status,
    );
    const qr = document.getElementById('duel-code');
    qr.hidden = pilots.every((p) => p.connected) || done;
    setText(
      hud.querySelector('footer'),
      remaining <= 15 && playing
        ? '最後衝刺 · 得分 ×2'
        : '金環 +100　彩虹環 +500　氣球 +150　雷雲 −100　｜　最後 15 秒得分加倍',
    );
    for (const p of pilots) {
      setText(p.score, p.points.toLocaleString());
      p.tag.hidden = !playing;
      const point = p.plane.position.clone().project(camera);
      p.tag.style.left = (point.x + 1) * 50 + '%';
      p.tag.style.top = (1 - point.y) * 50 + (p.number === 1 ? -6 : 6) + '%';
      setText(
        p.tag,
        'P' + p.number + (p.flash ? ' ' + p.delta : p.roll ? ' 翻滾' : p.boost ? ' 加速' : ''),
      );
    }
  }
  function frame() {
    requestAnimationFrame(frame);
    const time = now();
    let elapsed = (time - previous) / 1000;
    previous = time;
    if (embedded && MotionBridge.isPaused()) {
      flightAudio.pause();
      pilots.forEach((p) => (p.fire = false));
      return;
    }
    if (phase !== 'playing' && phase !== 'countdown' && pilots.every((p) => p.connected && p.ready)) {
      if (phase === 'finished') reset();
      phase = 'countdown';
      elapsed = 0;
    }
    if (phase === 'countdown') {
      countdown -= elapsed;
      if (countdown <= 0) {
        phase = 'playing';
        if (embedded) MotionBridge.beginRound();
        elapsed = -countdown;
      }
    }
    // Bound simulation steps so fast pulses cannot skip a balloon at low FPS.
    const before = remaining;
    while (phase === 'playing' && elapsed > 0) {
      const dt = Math.min(1 / 90, elapsed, remaining);
      step(dt);
      elapsed -= dt;
    }
    camera.position.set(0, 1, Math.max(15, 23 / camera.aspect));
    camera.lookAt(0, 1, 0);
    const played = before - remaining;
    const weather = advanceCoast(played, played * 48, pilots.some(p => p.boost > 0), 90 - remaining);
    if (phase === 'playing') flightAudio.play(weather);
    else flightAudio.pause();
    pilots.forEach((p) => (p.prop.rotation.z = time * 0.018));
    rainbow.children.forEach((mesh, i) =>
      mesh.material.color.setHSL((time / 1400 + i * 0.4) % 1, 1, 0.55),
    );
    renderer.render(scene, camera);
    draw();
  }
  reset();
  frame();
  function showPortalCode(url) {
    const code = document.getElementById('duel-code');
    if (!url || !window.QRCode || code.childElementCount) return;
    code.style.cssText =
      'width:fit-content;margin:1em auto;background:white;border-radius:12px;padding:12px';
    new QRCode(code, { text: url, width: 156, height: 156 });
  }
  return { connect, input, showPortalCode };
}

// Direct QR sessions use a separate room namespace from single-player flights.
function hostSkyDuel(room, config, createGame) {
  const slots = [null, null];
  const game = createGame((id, pattern) => {
    const conn = slots.find((s) => s?.id === id)?.conn;
    if (conn?.open) conn.send({ pattern });
  });
  const code = document.getElementById('duel-code');
  const link = new URL(location.pathname, location.origin);
  link.search = new URLSearchParams({ duel: '1', role: 'controller', room });
  code.innerHTML =
    '<div style="background:white;padding:12px;display:inline-block;border-radius:12px;margin-top:12px"></div><br><a target="_blank" rel="noopener">兩支手機掃同一碼加入</a>';
  const label = code.querySelector('a');
  label.href = link.href;
  const peer = new Peer('sky-duel-' + room, config);
  peer.on('open', () => {
    label.textContent = '兩支手機掃同一碼加入';
    if (!code.firstChild.childElementCount && window.QRCode)
      new QRCode(code.firstChild, { text: link.href, width: 164, height: 164 });
  });
  peer.on('error', (err) => {
    if (err.type !== 'peer-unavailable') label.textContent = '連線失敗，請重新整理再試';
  });
  peer.on('disconnected', () =>
    setTimeout(() => {
      if (peer.disconnected && !peer.destroyed) peer.reconnect();
    }, 2000),
  );
  peer.on('connection', (conn) => {
    conn.on('open', () => {
      const id = conn.metadata?.id;
      if (typeof id !== 'string' || !id) return conn.close();
      let i = slots.findIndex((s) => s?.id === id);
      if (i < 0) i = slots.indexOf(null);
      if (i < 0) {
        conn.send({ full: true });
        setTimeout(() => conn.close(), 500);
        return;
      }
      const old = slots[i];
      if (old?.conn) game.connect(i, id, false);
      const slot = (slots[i] = { id, conn, last: Date.now() });
      old?.conn?.close();
      game.connect(i, id, true);
      conn.send({ seat: i + 1 });
      const lost = () => {
        if (slots[i] !== slot || !slot.conn) return;
        slot.conn = null;
        game.connect(i, id, false);
      };
      conn.on('close', lost);
      conn.on('error', lost);
      conn.on('data', (data) => {
        if (slots[i] !== slot || !slot.conn) return;
        slot.last = Date.now();
        if (data.ping) conn.send({ pong: true });
        else game.input(id, data);
      });
    });
  });
  setInterval(() => {
    for (const slot of slots) {
      if (slot?.conn && Date.now() - slot.last > 6000) slot.conn.close();
    }
  }, 1000);
}

function joinSkyDuel(room, config) {
  const id = (sessionStorage.skyDuelId ||= crypto.getRandomValues(new Uint32Array(4)).join('-'));
  const text = document.getElementById('ctrl-conn-text');
  document.getElementById('ctrl-btn-shake').textContent = '翻滾';
  document.getElementById('ctrl-btn-boost').textContent = '加速轉向';
  document.querySelector('[data-ctrl-mode="C"] div').textContent = '觸控搖桿';
  document.querySelector('#ctrl-panel-A .text-slate-600').textContent =
    '左右轉動、抬高手機升高，甩動翻滾';
  document.querySelector('#ctrl-joystick-base').style.borderRadius = '24px';
  document.getElementById('ctrl-room-badge').textContent = room;
  for (const name of ['btn-switch-to-bigscreen', 'btn-ctrl-join-manual', 'btn-ctrl-debug-toggle'])
    document.getElementById(name).style.display = 'none';
  const bar = document.createElement('div');
  bar.style.cssText =
    'padding:8px 12px;color:white;background:#334155;font-weight:bold;font-size:14px;flex:none';
  document.getElementById('controller-view').prepend(bar);
  const send = (data) => {
    if (conn?.open && !full) conn.send(data);
  };
  let conn,
    full = false,
    previousX = null,
    boosting = false;
  let lastMotion = 0;
  let lastTrigger = false;
  document.querySelector('#controller-view main').style.overflowY = 'auto';
  function connect() {
    bar.textContent = '正在加入晴空爭霸賽…';
    const peer = new Peer(undefined, config);
    let last = Date.now(),
      stopped = false;
    const timer = setInterval(() => {
      if (Date.now() - last > 8000) retry();
      else send({ ping: true });
    }, 1000);
    function retry() {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      conn = null;
      peer.destroy();
      if (!full) setTimeout(connect, 1200);
    }
    peer.on('error', retry);
    peer.on('open', () => {
      conn = peer.connect('sky-duel-' + room, { metadata: { id }, reliable: true });
      conn.on('close', retry);
      conn.on('error', retry);
      conn.on('data', (msg) => {
        last = Date.now();
        if (msg.full) {
          full = true;
          bar.textContent = '房間已滿，請返回選單';
          text.textContent = '未加入';
          return;
        }
        if (msg.seat) {
          bar.style.background = msg.seat === 1 ? '#0665dc' : '#d52645';
          bar.textContent = (msg.seat === 1 ? 'P1 藍機' : 'P2 紅機') + '　按發射準備 · 比賽時按住連射';
          text.textContent = '已連線';
          document.getElementById('ctrl-conn-dot').style.background = '#10b981';
        }
        if (msg.pattern) navigator.vibrate?.(msg.pattern);
      });
    });
  }
  connect();
  return (data) => {
    if (data.event === 'join-room') {
      previousX = null;
      boosting = false;
      send({ fire: false, x: 0, y: 0 });
    }
    if (data.event === 'sensor-data') {
      const tilt = data.type === 'orientation';
      if (tilt) {
        const now = performance.now();
        if (data.fire === lastTrigger && !data.shakeTriggered && now - lastMotion < 30) return;
        lastMotion = now;
        lastTrigger = data.fire;
      }
      send({
        x: tilt ? data.gamma / 35 : data.x,
        y: tilt ? data.beta / 25 : data.y,
        fire: data.fire,
        boost: data.boost && !boosting,
        roll: data.shakeTriggered,
      });
      boosting = !!data.boost;
    }
    if (data.event === 'gesture-data') {
      const pinch = data.gesture === 'Air_Pinch_Boost';
      const swipe = previousX !== null && Math.abs(data.pointer.x - previousX) > 0.2;
      send({
        x: data.pointer.x * 2 - 1,
        y: 1 - data.pointer.y * 2,
        fire: data.gesture === 'Closed_Fist',
        roll: swipe && data.gesture === 'Open_Palm',
        boost: pinch && !boosting,
      });
      previousX = data.pointer.x;
      boosting = pinch;
    }
    if (data.action === 'release') {
      if (previousX !== null) send({ fire: false });
      previousX = null;
      boosting = false;
      return;
    }
    if (data.action) send({ boost: data.action === 'boost', roll: data.action === 'roll' });
  };
}
