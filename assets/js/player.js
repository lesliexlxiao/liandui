// 动作详情页的 3D 播放器：循环动画 + 语音讲解同步
import * as E from './engine.js';

const ROOT = new URL('../../', import.meta.url).href; // 站点根目录（兼容 GitHub Pages 子路径）

export async function mountPlayer(el, ex, narration) {
  const $ = (s) => el.querySelector(s);
  const stageEl = $('.stage'), loadEl = $('.load'), phEl = $('.ph'), capEl = $('.cap');
  const playBtn = $('[data-act=play]'), voiceBtn = $('[data-act=voice]'), scrub = $('input[type=range]');
  if (!window.THREE) { loadEl.textContent = '3D 引擎没有加载成功，请刷新重试。'; return () => {}; }
  let stage;
  try {
    const mod = (await import(`./moves/${ex.id}.js`)).default;
    stage = E.createStage(stageEl, mod.view);
    const data = await E.loadBodyData(ROOT + 'assets/models/female.json');
    const fig = E.createFigure(stage.scene, data, { main: ex.main, aux: ex.aux, side: mod.colorSide });
    const update = mod.build({ scene: stage.scene, fig, E });
    update(0);
    var ctx = { mod, update };
  } catch (err) {
    console.error(err); stage?.dispose();
    loadEl.textContent = '这个动作的 3D 动画还没做好。'; return () => {};
  }
  loadEl.hidden = true;
  if (matchMedia('(pointer: coarse)').matches) { const h = el.querySelector('.hint'); if (h) h.textContent = '左右拖动旋转 · 双指缩放'; }
  const { mod, update } = ctx;
  const phases = mod.phases || ['准备', '发力', '顶峰', '还原'];
  // 节奏：动作文件可以自定义循环时长和 a 随时间的变化（例如绕环要匀速、慢一些）
  const CYC = mod.cycle || E.CYCLE, act = mod.timing?.activation || E.activation, pIdx = mod.timing?.phaseIndex || E.phaseIndex;

  // 视角
  el.querySelectorAll('[data-view]').forEach((b) => {
    const v = mod.views?.[b.dataset.view];
    if (!v) { b.hidden = true; return; }
    b.onclick = () => { stage.setView({ yaw: v[0], pitch: v[1] }); el.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
  });
  stage.onFreeView(() => el.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', 'false')));
  let speed = 1;
  el.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => { speed = +b.dataset.speed; el.querySelectorAll('[data-speed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));

  // 循环播放
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !reduce, clock = reduce ? CYC * 0.4 : 0, label = '';
  const syncPlay = () => { playBtn.textContent = playing ? '暂停' : '播放'; playBtn.setAttribute('aria-pressed', String(!playing)); };
  syncPlay();
  scrub.addEventListener('input', () => { if (narr) { audio.currentTime = Math.min((scrub.value / 1000) * meta.duration, meta.duration - 0.05); return; } playing = false; syncPlay(); clock = (scrub.value / 1000) * CYC; });

  // 语音讲解
  const audio = new Audio(); audio.preload = 'none';
  let narr = false, meta = null, seg = -1;
  // 卧推类讲解从顶端开始（先下放、再推起），而动画 a=0 是底端，所以反过来对应
  const INVERT = new Set(['push-up', 'smith-bench-press', 'incline-db-press', 'incline-db-fly', 'db-bench-press', 'barbell-bench-press']).has(ex.id);
  const MODE_A = INVERT ? { prep: () => 1, scap: () => 1, con: (k) => 1 - k, hold: () => 0, ecc: (k) => k } : { prep: () => 0, scap: () => 0, con: (k) => k, hold: () => 1, ecc: (k) => 1 - k };
  const MODE_L = INVERT ? { prep: 2, scap: 2, con: 3, hold: -2, ecc: 1, loop: -1 } : { prep: 0, scap: 1, con: 1, hold: 2, ecc: 3, loop: -1 };
  const syncVoice = () => { const on = narr && !audio.paused; voiceBtn.textContent = on ? '停止讲解' : audio.currentTime > 0 && !audio.ended ? '继续讲解' : '语音讲解'; voiceBtn.setAttribute('aria-pressed', String(on)); };
  if (!narration?.length) voiceBtn.hidden = true;
  voiceBtn.onclick = async () => {
    if (narr && !audio.paused) { audio.pause(); narr = false; playing = true; syncPlay(); syncVoice(); return; }
    try {
      if (!audio.src) audio.src = ROOT + `assets/audio/${ex.id}.m4a`;
      if (audio.ended) audio.currentTime = 0;
      const p = audio.play(); // 先在点击当下开始播放，再取时间轴（iPhone 要求）
      if (!meta) meta = await (await fetch(ROOT + `assets/audio/${ex.id}.json`)).json();
      await p; narr = true; playing = false; playBtn.textContent = '暂停'; syncVoice();
    } catch (e) { console.warn('语音讲解播放失败', e); capEl.textContent = '声音没能播放：请检查是否静音，再点一次“语音讲解”。'; }
  };
  audio.addEventListener('ended', () => { narr = false; seg = -1; playing = true; clock = 0; syncPlay(); syncVoice(); capEl.textContent = '讲解结束。可以再听一遍，或拖动进度条一帧一帧看。'; });
  audio.addEventListener('pause', () => { if (narr && !audio.ended) { playBtn.textContent = '播放'; syncVoice(); } });
  audio.addEventListener('play', () => { if (narr) playBtn.textContent = '暂停'; });
  playBtn.onclick = () => { if (narr) { audio.paused ? audio.play() : audio.pause(); syncVoice(); return; } playing = !playing; syncPlay(); };
  const onHide = () => { if (document.hidden && narr) audio.pause(); };
  document.addEventListener('visibilitychange', onHide);

  function narrState(tm) {
    const G = meta.segments; let i = G.findIndex((g) => tm < g.end + 0.35); if (i < 0) i = G.length - 1;
    const g = G[i], k = E.clamp((tm - g.start) / (g.end - g.start), 0, 1), mode = narration[i]?.mode || 'loop';
    if (i !== seg) { capEl.textContent = narration[i]?.text || ''; seg = i; }
    if (mode === 'loop') { const t = (k * 0.999) % 1; return { a: act(t), opt: {}, label: phases[pIdx(t)] }; }
    return { a: MODE_A[mode](k), opt: mode === 'scap' ? { scap: Math.min(1, k * 1.4) } : mode === 'prep' ? { scap: 0 } : {}, label: mode === 'scap' ? '沉肩' : MODE_L[mode] === -2 ? '底部停住' : phases[MODE_L[mode]] };
  }

  let last = performance.now(), raf = 0, alive = true;
  const loop = (now) => {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(now - last, 100); last = now;
    let a, opt = {}, lb;
    if (narr && meta) { const s = narrState(audio.currentTime); a = s.a; opt = s.opt; lb = s.label; scrub.value = Math.round((audio.currentTime / meta.duration) * 1000); }
    else { if (playing) { clock = (clock + dt * speed) % CYC; scrub.value = Math.round((clock / CYC) * 1000); } const t = clock / CYC; a = act(t); lb = phases[pIdx(t)]; }
    update(a, opt);
    if (lb !== label) { phEl.textContent = lb; label = lb; }
    stage.render();
  };
  raf = requestAnimationFrame(loop);
  return () => { alive = false; cancelAnimationFrame(raf); audio.pause(); document.removeEventListener('visibilitychange', onHide); stage.dispose(); };
}
