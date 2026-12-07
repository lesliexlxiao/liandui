// 练对：单页应用（hash 路由），适配 GitHub Pages 静态托管
import { EXERCISES, BY_ID, MUSCLE_NAMES, GROUPS } from './data/meta.js';
import { WORKOUTS } from './data/workouts.js';
import { ALTS } from './data/alts.js';
import { ARTICLES } from './data/articles.js';
import { SERIES, CHAPTERS, TERMS } from './data/climb-book.js';
import { TRAIN_ROUTES, render as renderTrain, leaveTrain } from './train.js';
import { bodyMap, BACKSIDE } from './bodymap.js';
import { mountPlayer } from './player.js';

let CONTENT = {}, NARRATION = {};
try { ({ CONTENT, NARRATION } = await import('./data/content.js')); } catch (e) { console.warn('content.js 未加载', e); }

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ICON = {
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};
const viewOf = (e) => (BACKSIDE.has(e.main[0]) ? 'b' : 'f');
const card = (e) => `<a class="ex" href="#/exercise/${e.id}"><div class="pic">${bodyMap({ main: e.main, aux: e.aux, views: viewOf(e) })}<span class="tag3d">3D</span></div>
  <div class="bd"><span class="nm">${e.n}</span><span class="en">${e.en}</span><span class="meta">${GROUPS[e.group]} · ${e.eq} · ${e.lv}</span></div></a>`;
const artRow = (a) => `<a class="art" href="#/learn/${a.id}"><b>${a.title}</b><p>${a.sub}</p><span class="rt mono">${a.min} 分钟</span></a>`;

/* ---------- 动作库 ---------- */
const F = { g: new Set(), m: new Set(), eq: new Set(), lv: new Set(), q: '' };
function library(group) {
  if (group && GROUPS[group]) { F.g.clear(); F.g.add(group); }
  const usedM = Object.keys(MUSCLE_NAMES).filter((k) => EXERCISES.some((e) => e.main.includes(k) || e.aux.includes(k)));
  const cnt = (k) => EXERCISES.filter((e) => e.main.includes(k) || e.aux.includes(k)).length;
  app.innerHTML = `<div class="page"><div class="lib">
   <aside class="side">
    <div class="mapbox"><div id="map"></div><p class="hint">点肌肉筛选，可多选</p></div>
    <div class="fgroup"><h3>部位</h3><div class="chips" id="f-g">${Object.entries(GROUPS).map(([k, n]) => `<button type="button" class="chip" data-k="${k}">${n}</button>`).join('')}</div></div>
    <div class="fgroup"><h3>肌肉</h3><div class="chips" id="f-m">${usedM.map((k) => `<button type="button" class="chip" data-k="${k}">${MUSCLE_NAMES[k]} <span class="n">${cnt(k)}</span></button>`).join('')}</div></div>
    <div class="fgroup"><h3>器械</h3><div class="chips" id="f-eq">${['自重', '哑铃', '杠铃', '器械', '弹力带'].map((k) => `<button type="button" class="chip" data-k="${k}">${k}</button>`).join('')}</div></div>
    <div class="fgroup"><h3>难度</h3><div class="chips" id="f-lv">${['入门', '进阶'].map((k) => `<button type="button" class="chip" data-k="${k}">${k}</button>`).join('')}</div></div>
   </aside>
   <section class="sec">
    <label class="search"><span class="muted">${ICON.search}</span><input id="q" type="search" placeholder="搜索动作，比如“划船”" value="${esc(F.q)}"></label>
    <div class="result"><span id="rc"></span><button type="button" id="clr">清除筛选</button></div>
    <div class="grid" id="list"></div>
   </section></div></div>`;
  const sets = { 'f-g': F.g, 'f-m': F.m, 'f-eq': F.eq, 'f-lv': F.lv };
  const sync = () => {
    document.getElementById('map').innerHTML = bodyMap({ main: [...F.m], sel: [...F.m], interactive: true });
    for (const [id, s] of Object.entries(sets)) document.querySelectorAll(`#${id} .chip`).forEach((b) => b.classList.toggle('on', s.has(b.dataset.k)));
    const q = F.q.trim().toLowerCase();
    const res = EXERCISES.filter((e) => (!F.g.size || F.g.has(e.group)) && (!F.m.size || [...e.main, ...e.aux].some((k) => F.m.has(k))) && (!F.eq.size || F.eq.has(e.eq)) && (!F.lv.size || F.lv.has(e.lv)) && (!q || (e.n + e.en).toLowerCase().includes(q)));
    document.getElementById('rc').textContent = `${res.length} 个动作`;
    document.getElementById('clr').hidden = !(F.g.size || F.m.size || F.eq.size || F.lv.size || q);
    document.getElementById('list').innerHTML = res.length ? res.map(card).join('') : '<div class="empty" style="grid-column:1/-1">没有符合条件的动作。目前收录了 ${EXERCISES.length} 个动作，试试换个条件或清除筛选。</div>';
  };
  const tog = (s, k) => { s.has(k) ? s.delete(k) : s.add(k); sync(); };
  const map = document.getElementById('map');
  map.addEventListener('click', (ev) => { const m = ev.target.closest('.m'); if (m) tog(F.m, m.dataset.m); });
  map.addEventListener('keydown', (ev) => { const m = ev.target.closest('.m'); if (m && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tog(F.m, m.dataset.m); } });
  for (const [id, s] of Object.entries(sets)) document.getElementById(id).addEventListener('click', (ev) => { const b = ev.target.closest('.chip'); if (b) tog(s, b.dataset.k); });
  document.getElementById('q').addEventListener('input', (ev) => { F.q = ev.target.value; sync(); });
  document.getElementById('clr').onclick = () => { Object.values(sets).forEach((s) => s.clear()); F.q = ''; document.getElementById('q').value = ''; sync(); };
  sync();
}

/* ---------- 动作详情 ---------- */
let unmount = null;
// 上一个 / 下一个：从部位训练进来按训练清单走，否则按同部位的动作顺序走
function exNav(id, wid) {
  const w = WORKOUTS.find((x) => x.id === wid);
  if (w && w.items.some(([x]) => x === id)) {
    const list = w.items.map(([x]) => x), i = list.indexOf(id), item = w.items[i];
    return { list, i, link: (x) => `#/exercise/${x}/in/${w.id}`, title: w.name, back: `#/workouts/${w.id}`, backText: '回到训练清单', sets: item[1], tip: item[2] };
  }
  const e = BY_ID[id], list = EXERCISES.filter((x) => x.group === e.group).map((x) => x.id);
  return { list, i: list.indexOf(id), link: (x) => `#/exercise/${x}`, title: GROUPS[e.group], back: `#/library/${e.group}`, backText: '回到动作库' };
}
let keyNav = null;
function exercise(id, wid) {
  const e = BY_ID[id]; if (!e) return notFound();
  const nv = exNav(id, wid), prev = nv.list[nv.i - 1], next = nv.list[nv.i + 1];
  const navBar = `<nav class="exnav" aria-label="切换动作">
    <a class="exnav-ctx" href="${nv.back}"><b>${nv.title}</b><span class="mono">第 ${nv.i + 1} / ${nv.list.length} 个</span></a>
    <span class="exnav-btns">${prev ? `<a class="btn" href="${nv.link(prev)}" aria-label="上一个：${BY_ID[prev].n}">‹ 上一个</a>` : '<span class="btn off" aria-hidden="true">‹ 上一个</span>'}${next ? `<a class="btn" href="${nv.link(next)}" aria-label="下一个：${BY_ID[next].n}">下一个 ›</a>` : `<a class="btn" href="${nv.back}">${nv.backText}</a>`}</span></nav>`;
  const nextBig = next ? `<a class="nextbig" href="${nv.link(next)}"><small>下一个动作</small><b>${BY_ID[next].n}</b><span class="arr">›</span></a>` : `<a class="nextbig" href="${nv.back}"><small>${wid ? '这套训练做完了' : '这个部位看完了'}</small><b>${nv.backText}</b><span class="arr">›</span></a>`;
  keyNav = (ev) => { if (ev.target.closest('input,textarea')) return; if (ev.key === 'ArrowRight' && next) location.hash = nv.link(next); if (ev.key === 'ArrowLeft' && prev) location.hash = nv.link(prev); };
  const c = CONTENT[id] || {};
  const mus = `<div class="chips">${e.main.map((k) => `<span class="chip mus">${MUSCLE_NAMES[k]}</span>`).join('')}${e.aux.map((k) => `<span class="chip">${MUSCLE_NAMES[k]}</span>`).join('')}</div>`;
  app.innerHTML = `<div class="page">
  ${navBar}
  <div class="dt-h"><h1>${e.n}</h1><span class="en">${e.en} · ${e.eq} · ${e.lv}</span><button type="button" class="btn dt-add" data-act="add-to-pack" data-ex="${id}">＋ 加入计划包</button></div>
  ${nv.sets ? `<p class="wkctx">本次训练：<b class="mono">${nv.sets}</b>　${nv.tip}</p>` : ''}
  <div class="dt">
    <div class="player" id="player">
      <div class="stage" role="img" aria-label="${e.n} 3D 动作动画，可拖动旋转"><canvas></canvas>
        <div class="ov"><span class="pill"><i></i>主要发力：${e.main.map((k) => MUSCLE_NAMES[k]).join('、')}</span><span class="pill ph">准备</span></div>
        <span class="hint">拖动旋转 · 滚轮缩放</span><div class="load">正在加载三维人体…</div></div>
      <div class="ctl">
        <button type="button" class="btn pri" data-act="play" aria-pressed="false">暂停</button>
        <input type="range" min="0" max="1000" value="0" aria-label="动作进度">
        <button type="button" class="btn" data-act="voice" aria-pressed="false">语音讲解</button>
        <div class="row2"><div class="seg" role="group" aria-label="视角"><button type="button" data-view="rear" aria-pressed="false">后侧</button><button type="button" data-view="side" aria-pressed="false">侧面</button><button type="button" data-view="front" aria-pressed="false">前侧</button></div>
          <div class="seg" role="group" aria-label="速度"><button type="button" data-speed="0.5" aria-pressed="false">0.5×</button><button type="button" data-speed="1" aria-pressed="true">1×</button></div></div>
      </div>
      <p class="cap">点“语音讲解”，边听边看动作。</p>
    </div>
    <div class="info">
      <div class="facts"><div><small>推荐</small><b class="gold">${esc(c.sets || '—')}</b></div><div><small>器械</small><b>${e.eq}</b></div><div><small>难度</small><b>${e.lv}</b></div></div>
      <div class="blk"><h2>目标肌群</h2>${mus}</div>
      ${c.why ? `<div class="blk"><h2>攀岩为什么要做</h2><p class="muted">${esc(c.why)}</p></div>` : ''}
      ${c.start ? `<div class="blk"><h2>起始姿势</h2><p class="muted">${esc(c.start)}</p></div>` : ''}
      ${c.steps ? `<div class="blk"><h2>动作过程</h2><ol class="steps">${c.steps.map(([a, b]) => `<li><span><b>${esc(a)}</b><span class="muted">${esc(b)}</span></span></li>`).join('')}</ol></div>` : ''}
      ${c.tips?.length ? `<div class="blk"><h2>教练要点</h2><ul class="tips">${c.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${c.errors ? `<div class="blk"><h2>常见错误</h2><div class="errs">${c.errors.map(([a, b]) => `<div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></div>` : ''}
      ${c.checks ? `<div class="blk"><h2>怎么自检</h2>${c.checks.map((x) => `<div class="chk"><span>${esc(x)}</span></div>`).join('')}</div>` : ''}
      ${c.breath ? `<p class="muted"><b class="tx">呼吸　</b>${esc(c.breath)}</p>` : ''}
      ${ALTS[id]?.length ? `<div class="blk"><h2>替代动作</h2><p class="muted" style="font-size:13.5px">器械被占或没有器械时，可以换成：</p><div class="alts">${ALTS[id].map((a) => `<a href="#/exercise/${a}">${BY_ID[a].n} · ${BY_ID[a].eq} ›</a>`).join('')}</div></div>` : ''}
      ${nextBig}
      <div class="note">${c.sources?.length ? `<b class="tx">参考来源</b><br>${c.sources.map((s) => `· <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('<br>')}<br>` : ''}${c.notes ? esc(c.notes) + '<br>' : ''}人体模型：MakeHuman（CC0）。语音：微软 Edge 晓晓（演示用）。</div>
    </div>
  </div></div>`;
  const here = location.hash;
  mountPlayer(document.getElementById('player'), e, NARRATION[id]).then((u) => { if (location.hash === here) unmount = u; else u(); });
}

/* ---------- 知识 ---------- */
// 已读标记：只存在本机
const READ_KEY = 'liandui-read';
const readSet = () => { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); } catch { return new Set(); } };
const markRead = (id) => { try { const r = readSet(); r.add(id); localStorage.setItem(READ_KEY, JSON.stringify([...r])); } catch {} };
const termList = (names) => `<dl class="terms">${names.filter((t) => TERMS[t]).map((t) => `<div><dt>${t}<small>${TERMS[t][0]}</small></dt><dd>${TERMS[t][1]}</dd></div>`).join('')}</dl>`;
const chRow = (c, read) => `<a class="art" href="#/learn/${c.id}"><b>第 ${c.no} 章 · ${c.title}${read.has(c.id) ? ' <span class="chip">已读</span>' : ''}</b><p>${c.sub}</p><span class="rt mono">${c.min} 分钟</span></a>`;
function learn(id) {
  if (!id) {
    app.innerHTML = `<div class="page"><div class="plan-h"><h1>入门知识</h1><p class="muted">每篇 3 分钟左右，先从第一篇看起。</p></div>
    <section class="sec"><div class="sec-h"><h2>健身入门</h2></div><div class="arts">${ARTICLES.map(artRow).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>${SERIES.title}</h2><a href="#/learn/${SERIES.id}">全部章节 ›</a></div><p class="muted">${SERIES.intro}</p><div class="arts">${CHAPTERS.map((c) => chRow(c, readSet())).join('')}</div></section></div>`;
    return;
  }
  if (id === SERIES.id) {
    const read = readSet();
    app.innerHTML = `<div class="page"><article class="article"><div class="crumb"><a href="#/learn">入门知识</a></div><h1>${SERIES.title}</h1>
    <p class="lead">${SERIES.intro}</p>
    <div class="arts">${CHAPTERS.map((c) => chRow(c, read)).join('')}</div>
    <p class="muted">后续章节陆续更新。</p>
    <h2>术语表</h2>${termList(Object.keys(TERMS))}
    <p class="note">本系列提炼自${SERIES.book}，全部用自己的话转述，示意图为本站绘制。</p></article></div>`;
    return;
  }
  const ci = CHAPTERS.findIndex((x) => x.id === id);
  if (ci >= 0) {
    const c = CHAPTERS[ci], prev = CHAPTERS[ci - 1], next = CHAPTERS[ci + 1];
    markRead(c.id);
    app.innerHTML = `<div class="page"><article class="article"><div class="crumb"><a href="#/learn">入门知识</a> › <a href="#/learn/${SERIES.id}">${SERIES.title}</a></div>
    <h1>第 ${c.no} 章 · ${c.title}</h1><p class="lead">${c.sub}</p>
    <div class="kp"><h2>3 分钟看懂</h2><ol>${c.points.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    ${c.body}
    <h2>上墙试试</h2><div class="drills">${c.drills.map(([a, b]) => `<div><b>${a}</b><p>${b}</p></div>`).join('')}</div>
    ${c.related?.length ? `<h2>相关动作</h2><div class="alts">${c.related.filter((x) => BY_ID[x]).map((x) => `<a href="#/exercise/${x}">${BY_ID[x].n} ›</a>`).join('')}</div>` : ''}
    <h2>本章术语</h2>${termList(c.terms || [])}
    <p class="note">内容提炼自${SERIES.book}第 ${c.no} 章，用自己的话转述，示意图为本站绘制。想系统学习，推荐阅读原书。</p>
    <div class="x-row">${prev ? `<a class="btn" href="#/learn/${prev.id}">‹ 第 ${prev.no} 章</a>` : ''}<a class="btn" href="#/learn/${SERIES.id}">全部章节</a>${next ? `<a class="btn" href="#/learn/${next.id}">第 ${next.no} 章 ›</a>` : ''}</div></article></div>`;
    return;
  }
  const a = ARTICLES.find((x) => x.id === id); if (!a) return notFound();
  app.innerHTML = `<div class="page"><article class="article"><div class="crumb"><a href="#/learn">入门知识</a></div><h1>${a.title}</h1>${a.body}</article></div>`;
}
function notFound() { app.innerHTML = `<div class="page"><div class="empty">没找到这个页面。<a href="#/library">回到动作库</a></div></div>`; }

/* ---------- 路由 ---------- */
const NAV = { library: 'library', exercise: 'library', learn: 'learn', records: 'records' };
const TITLES = { climbing: '攀岩前后 · 练对', '': '练对 · 先练对，再练重', library: '动作库 · 练对', learn: '入门知识 · 练对', records: '训练记录 · 练对', go: '训练中 · 练对' };
function route() {
  if (unmount) { unmount(); unmount = null; }
  leaveTrain();
  const [, top = '', sub, ctx, ctxId] = (location.hash || '#/').slice(1).split('/');
  // 旧地址：部位训练 → 推荐计划包；我的 → 训练记录
  if (top === 'workouts') return location.replace(WORKOUTS.some((w) => w.id === sub) ? `#/pack/tpl-${sub}` : '#/pick');
  if (top === 'me') return location.replace('#/records');
  keyNav = null;
  const nav = NAV[top] || (TRAIN_ROUTES.has(top) ? 'train' : '');
  document.querySelectorAll('[data-nav]').forEach((a) => { const on = a.dataset.nav === nav; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (top === 'library') library(sub); else if (top === 'exercise') exercise(sub, ctx === 'in' ? ctxId : null); else if (top === 'learn') learn(sub);
  else if (TRAIN_ROUTES.has(top)) renderTrain(top, sub); else notFound();
  document.title = top === 'exercise' && BY_ID[sub] ? `${BY_ID[sub].n} · 练对` : TITLES[top] || '练对 · 先练对，再练重';
  window.scrollTo(0, 0);
}
if ('serviceWorker' in navigator && (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /[?&]sw=1/.test(location.search))) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('离线缓存没有启用', e));
addEventListener('hashchange', route);
addEventListener('keydown', (ev) => keyNav?.(ev));
route();
