// One audio graph per big screen. All three arrangements share an eight-bar
// clock, so a change of scenery can happen on any beat without a restart.
function setupFlightAudio(state, effects, duel) {
  const button = document.getElementById('btn-toggle-mute');
  const originalParent = button.parentElement;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx;
  try {
    ctx = new Audio();
  } catch {
    button.hidden = true;
    return { play() {}, pause() {}, refreshButton() {} };
  }
  effects.ctx = ctx;
  const output = ctx.createGain();
  output.connect(ctx.destination);
  effects.output = output;
  output.gain.value = state.muted ? 0 : 1;

  const layers = [
    ['islands', 'surf'],
    ['canyon', 'wind'],
    ['storm', 'rain'],
  ].map((names) => {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(output);
    return { names, gain, level: 0 };
  });
  const buffers = new Map();
  const voices = new Set();
  let startTime = null;
  let offset = 0;
  let lastFlash = -1;

  function sourceFor(name, destination) {
    const source = ctx.createBufferSource();
    source.buffer = buffers.get(name);
    source.connect(destination);
    voices.add(source);
    source.onended = () => voices.delete(source);
    return source;
  }

  function startLayer(layer, name) {
    if (startTime === null || !buffers.has(name)) return;
    const source = sourceFor(name, layer.gain);
    source.loop = true;
    const when = Math.max(ctx.currentTime, startTime);
    source.start(when, (offset + when - startTime) % source.buffer.duration);
  }

  async function load(name, layer) {
    try {
      const response = await fetch('./audio/' + name + '.mp3');
      if (!response.ok) throw new Error(response.statusText);
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      buffers.set(name, buffer);
      if (layer) startLayer(layer, name);
    } catch (error) {
      console.warn('Flight audio unavailable:', name, error);
    }
  }
  for (const layer of layers) {
    for (const name of layer.names) load(name, layer);
  }
  load('thunder');

  function pause(reset = false) {
    if (startTime !== null) {
      offset += Math.max(0, ctx.currentTime - startTime);
      startTime = null;
      for (const layer of layers) {
        layer.level = 0;
        layer.gain.gain.setTargetAtTime(0, ctx.currentTime, .012);
      }
      for (const voice of voices) voice.stop(ctx.currentTime + .06);
      voices.clear();
    }
    if (reset) offset = 0;
  }

  function play({ dusk, storm, seconds, strike }) {
    const newFlash = strike !== lastFlash;
    lastFlash = strike;
    if (state.muted || ctx.state !== 'running' || document.hidden) return;
    if (startTime === null) {
      startTime = ctx.currentTime + .03;
      for (const layer of layers) {
        for (const name of layer.names) startLayer(layer, name);
      }
    }
    const weights = [(1 - dusk) * (1 - storm), dusk * (1 - storm), storm];
    layers.forEach((layer, i) => {
      const level = .73 * Math.sqrt(weights[i]);
      if (level === layer.level) return;
      layer.level = level;
      layer.gain.gain.setTargetAtTime(level, ctx.currentTime, .09);
    });
    if (newFlash && storm > .08 && buffers.has('thunder')) {
      // Use the shader's side and discharge age, including on a slow frame.
      const delay = .26 + (strike % 3) * .13 - (seconds - strike * 5.6);
      if (delay < -.15) return;
      const pan = ctx.createStereoPanner();
      pan.pan.value = strike % 2 ? .62 : -.62;
      pan.connect(layers[2].gain);
      const thunder = sourceFor('thunder', pan);
      thunder.playbackRate.value = [.91, 1.05, .98][strike % 3];
      thunder.start(ctx.currentTime + Math.max(0, delay));
    }
  }

  function refreshButton() {
    const locked = ctx.state !== 'running' && !state.muted;
    const label = locked || state.muted ? '開啟聲音' : '靜音';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.textContent = locked ? '🔈 開啟聲音' : state.muted ? '🔇' : '🔊';
    if (duel || locked) {
      document.body.append(button);
      button.style.cssText = 'position:fixed;z-index:60;right:12px;bottom:12px;font-weight:700;background:#fff;color:#075985';
    } else {
      originalParent.append(button);
      button.style.cssText = '';
    }
    button.hidden = state.role !== 'bigscreen';
  }
  function unlock(event) {
    if (event.target === button || state.muted || state.role !== 'bigscreen') return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  button.addEventListener('click', () => {
    state.muted = !state.muted && ctx.state === 'running';
    output.gain.setTargetAtTime(state.muted ? 0 : 1, ctx.currentTime, .012);
    if (state.muted) pause();
    else ctx.resume().catch(() => {});
    refreshButton();
  });
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('pagehide', () => pause());
  ctx.onstatechange = refreshButton;
  refreshButton();
  return { play, pause, refreshButton };
}
