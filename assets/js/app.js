// 练对：单页应用（hash 路由），适配 GitHub Pages 静态托管
import { EXERCISES, BY_ID, MUSCLE_NAMES, GROUPS } from './data/meta.js';
import { WORKOUTS, RULES } from './data/workouts.js';
import { ARTICLES } from './data/articles.js';
import { MYLOG } from './data/mylog.js';
import { PLAN } from './data/plan.js';
import { bodyMap, BACKSIDE } from './bodymap.js';
import { mountPlayer } from './player.js';

let CONTENT = {}, NARRATION = {};
try { ({ CONTENT, NARRATION } = await import('./data/content.js')); } catch (e) { console.warn('content.js 未加载', e); }

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ICON = {
  body: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4.5" r="2.5"/><path d="M5 9l7 1 7-1M12 10v5M9 22l3-7 3 7"/></svg>',
  dumb: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
  book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
};
const viewOf = (e) => (BACKSIDE.has(e.main[0]) ? 'b' : 'f');
const card = (e) => `<a class="ex" href="#/exercise/${e.id}"><div class="pic">${bodyMap({ main: e.main, aux: e.aux, views: viewOf(e) })}<span class="tag3d">3D</span></div>
  <div class="bd"><span class="nm">${e.n}</span><span class="en">${e.en}</span><span class="meta">${GROUPS[e.group]} · ${e.eq} · ${e.lv}</span></div></a>`;
const artRow = (a) => `<a class="art" href="#/learn/${a.id}"><b>${a.title}</b><p>${a.sub}</p><span class="rt mono">${a.min} 分钟</span></a>`;

/* ---------- 首页 ---------- */
function home() {
  app.innerHTML = `<div class="page">
  <section class="hero"><h1>每个动作，<br><em>先练对</em>，再练重</h1><p>3D 动画看清发力，语音讲解跟着做。按部位找动作，或者直接照着一套部位训练开始。</p>
    <form class="search" id="hs" role="search"><span class="muted">${ICON.search}</span><input id="hq" type="search" placeholder="搜索动作，比如“划船”" aria-label="搜索动作"></form></section>
  <section class="entries">
    <a class="entry" href="#/library"><span class="ic">${ICON.body}</span><span><b>按部位找动作</b><span>点人体图上的肌肉，找到对应动作</span></span><span class="arr">›</span></a>
    <a class="entry" href="#/workouts"><span class="ic">${ICON.dumb}</span><span><b>今天练哪？</b><span>胸、背、肩、核心，各一套入门训练</span></span><span class="arr">›</span></a>
    <a class="entry" href="#/learn"><span class="ic">${ICON.book}</span><span><b>新手必读</b><span>组数次数、渐进超负荷、热身</span></span><span class="arr">›</span></a>
  </section>
  ${Object.entries(GROUPS).map(([g, gn]) => `<section class="sec"><div class="sec-h"><h2>${gn}</h2><a href="#/library/${g}">全部 ›</a></div>
    <div class="row-scroll">${EXERCISES.filter((e) => e.group === g).map(card).join('')}</div></section>`).join('')}
  <section class="sec"><div class="sec-h"><h2>新手必读</h2><a href="#/learn">全部文章 ›</a></div><div class="arts">${ARTICLES.slice(0, 3).map(artRow).join('')}</div></section>
  </div>`;
  document.getElementById('hs').onsubmit = (ev) => { ev.preventDefault(); F.q = document.getElementById('hq').value; location.hash = '#/library'; };
}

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
    <div class="fgroup"><h3>器械</h3><div class="chips" id="f-eq">${['自重', '哑铃', '器械'].map((k) => `<button type="button" class="chip" data-k="${k}">${k}</button>`).join('')}</div></div>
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
    document.getElementById('list').innerHTML = res.length ? res.map(card).join('') : '<div class="empty" style="grid-column:1/-1">没有符合条件的动作。目前收录了胸、背、肩、核心的 19 个动作，试试换个条件或清除筛选。</div>';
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
  <div class="dt-h"><h1>${e.n}</h1><span class="en">${e.en} · ${e.eq} · ${e.lv}</span></div>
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
      ${c.start ? `<div class="blk"><h2>起始姿势</h2><p class="muted">${esc(c.start)}</p></div>` : ''}
      ${c.steps ? `<div class="blk"><h2>动作过程</h2><ol class="steps">${c.steps.map(([a, b]) => `<li><span><b>${esc(a)}</b><span class="muted">${esc(b)}</span></span></li>`).join('')}</ol></div>` : ''}
      ${c.errors ? `<div class="blk"><h2>常见错误</h2><div class="errs">${c.errors.map(([a, b]) => `<div><b>${esc(a)}</b><p>${esc(b)}</p></div>`).join('')}</div></div>` : ''}
      ${c.checks ? `<div class="blk"><h2>怎么自检</h2>${c.checks.map((x) => `<div class="chk"><span>${esc(x)}</span></div>`).join('')}</div>` : ''}
      ${c.breath ? `<p class="muted"><b class="tx">呼吸　</b>${esc(c.breath)}</p>` : ''}
      ${c.alts?.length ? `<div class="blk"><h2>替代动作</h2><div class="alts">${c.alts.filter((a) => BY_ID[a]).map((a) => `<a href="#/exercise/${a}">${BY_ID[a].n} ›</a>`).join('')}</div></div>` : ''}
      ${nextBig}
      <div class="note">${c.sources?.length ? `<b class="tx">参考来源</b><br>${c.sources.map((s) => `· <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('<br>')}<br>` : ''}${c.notes ? esc(c.notes) + '<br>' : ''}人体模型：MakeHuman（CC0）。语音：微软 Edge 晓晓（演示用）。</div>
    </div>
  </div></div>`;
  const here = location.hash;
  mountPlayer(document.getElementById('player'), e, NARRATION[id]).then((u) => { if (location.hash === here) unmount = u; else u(); });
}

/* ---------- 部位训练 ---------- */
function workouts(sel) {
  const w = WORKOUTS.find((x) => x.id === sel) || WORKOUTS[0];
  app.innerHTML = `<div class="page">
  <div class="plan-h"><h1>部位训练</h1><p class="muted">每个部位一套入门方案。动作顺序就是推荐的训练顺序，点动作名看 3D 示范。</p></div>
  <div class="tabs" role="tablist">${WORKOUTS.map((x) => `<a role="tab" href="#/workouts/${x.id}" class="${x.id === w.id ? 'on' : ''}" aria-selected="${x.id === w.id}">${x.name.replace('训练', '')}</a>`).join('')}</div>
  <section class="wk"><div class="wk-h"><h2>${w.name}</h2><span class="chip">${w.time}</span><a class="btn pri wk-go" href="#/exercise/${w.items[0][0]}/in/${w.id}">从第一个开始 ›</a></div><p class="muted">${w.intro}</p>
    <ol class="wk-list">${w.items.map(([id, s, tip], i) => `<li><a href="#/exercise/${id}/in/${w.id}"><span class="no mono">${i + 1}</span><span class="wn"><b>${BY_ID[id].n}</b><small>${tip}</small></span><span class="ws mono">${s}</span><span class="arr">›</span></a></li>`).join('')}</ol></section>
  <section class="sec"><div class="sec-h"><h2>通用规则</h2></div><div class="rules">${RULES.map(([a, b]) => `<div class="rule"><b>${a}</b><p>${b}</p></div>`).join('')}</div></section></div>`;
}

/* ---------- 知识 ---------- */
function learn(id) {
  if (!id) { app.innerHTML = `<div class="page"><div class="plan-h"><h1>入门知识</h1><p class="muted">每篇 3 分钟左右，先从第一篇看起。</p></div><div class="arts">${ARTICLES.map(artRow).join('')}</div></div>`; return; }
  const a = ARTICLES.find((x) => x.id === id); if (!a) return notFound();
  app.innerHTML = `<div class="page"><article class="article"><div class="crumb"><a href="#/learn">入门知识</a></div><h1>${a.title}</h1>${a.body}</article></div>`;
}
/* ---------- 我的：训练记录 ---------- */
const WD = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const dOf = (iso) => new Date(iso + 'T00:00:00');
const md = (iso) => { const d = dOf(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };
const kg = (x) => (Number.isInteger(x) ? x : x.toFixed(1).replace(/\.0$/, ''));
function setsText(sets) {
  const one = (x) => x.sec != null ? `${x.sec} 秒` : `${x.w != null ? `${x.each ? '每边 ' : ''}<b>${kg(x.w)}${x.guess ? '?' : ''}</b> kg × ` : ''}${x.reps} 次`;
  const out = []; let i = 0;
  while (i < sets.length) { let j = i + 1; const k = JSON.stringify(sets[i]); while (j < sets.length && JSON.stringify(sets[j]) === k) j++; out.push(one(sets[i]) + (j - i > 1 ? ` × ${j - i} 组` : '')); i = j; }
  return out.join('，');
}
// 周计划：勾选状态只存在本机浏览器
const PK = 'liandui-plan-' + PLAN.id;
const loadDone = () => { try { return new Set(JSON.parse(localStorage.getItem(PK) || '[]')); } catch { return new Set(); } };
const saveDone = (set) => { try { localStorage.setItem(PK, JSON.stringify([...set])); } catch {} };
function planHTML(done) {
  const all = PLAN.days.reduce((a, d) => a + d.items.length, 0);
  return `<section class="sec" id="plan"><div class="sec-h"><h2>${PLAN.title} <span class="muted mono" style="font-size:14px;font-weight:500">${PLAN.range}</span></h2><span class="muted" style="font-size:13px">已完成 <b class="mono" id="pdone" style="color:var(--gold)">${done.size}</b> / ${all}</span></div>
  <p class="muted" style="font-size:13.5px">${PLAN.note}</p>
  <div class="pdays">${PLAN.days.map((d) => `<div class="pday g-${d.group}"><header><b>${d.label}</b><span class="muted mono">${md(d.date)}</span><span class="gchip g-${d.group}">${d.name}</span></header>
    <ul>${d.items.map(([id, tgt, last, rest]) => { const k = d.date + '/' + id; return `<li><label class="pchk"><input type="checkbox" data-k="${k}" ${done.has(k) ? 'checked' : ''}><span class="pbox" aria-hidden="true"></span></label><div><a href="#/exercise/${id}">${BY_ID[id].n}</a><span class="ptg mono">${tgt}</span>${rest ? `<span class="prest">组间休息 ${rest}</span>` : ''}<small>上次：${last}</small></div></li>`; }).join('')}</ul>
    ${PLAN.between ? `<p class="pbetween">${PLAN.between}</p>` : ''}</div>`).join('')}</div>
  <p class="muted" style="font-size:13px">${PLAN.rest}。勾选记录只保存在这台设备的浏览器里。</p></section>`;
}
function me(tab = 'plan', day) {
  const S = MYLOG.sessions, total = S.reduce((a, s) => a + s.items.reduce((b, i) => b + i.sets.length, 0), 0);
  const ids = new Set(S.flatMap((s) => s.items.map((i) => i.id)));
  const cnt = {}; S.forEach((s) => (cnt[s.group] = (cnt[s.group] || 0) + 1));
  // 日历：从第一次训练所在的周一，到最后一次训练所在的周日
  const first = dOf(S[0].date), last = dOf(S[S.length - 1].date), start = new Date(first); start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
  const end = new Date(last); end.setDate(last.getDate() + (7 - ((last.getDay() + 6) % 7)) - 1);
  const byDate = Object.fromEntries(S.map((s) => [s.date, s])), cells = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) { const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, s = byDate[iso]; cells.push(`<a class="cal-d${s ? ' on g-' + s.group : ''}"${s ? ` href="#/me/log/${iso}"` : ''}><span class="mono">${d.getDate()}</span>${s ? `<small>${s.cat.replace('部', '')}</small>` : ''}</a>`); }
  // 重量变化：同一个动作出现 2 次以上、且记录了重量
  const prog = {};
  S.forEach((s) => s.items.forEach((i) => { const ws = i.sets.map((x) => x.w).filter((w) => w != null); if (!ws.length) return; (prog[i.id] ||= []).push({ date: s.date, top: Math.max(...ws), each: i.sets.some((x) => x.each) }); }));
  const progRows = Object.entries(prog).filter(([, v]) => v.length > 1).map(([id, v]) => { const a = v[0].top, b = v[v.length - 1].top, tr = b > a ? '<span class="up">↑</span>' : b < a ? '<span class="down">↓</span>' : '<span class="muted">→</span>';
    return `<a class="pr" href="#/exercise/${id}"><b>${BY_ID[id].n}</b><span class="pr-v">${v.map((x) => `<span><small>${md(x.date)}</small>${kg(x.top)}</span>`).join('')}</span><span class="pr-t">${tr}</span></a>`; }).join('');
  const sess = S.slice().reverse().map((s) => `<article class="ss" id="d-${s.date}"><header><b class="mono">${md(s.date)}</b><span class="muted">${WD[dOf(s.date).getDay()]}</span><span class="gchip g-${s.group}">${s.cat}</span><span class="muted ss-n">${s.items.reduce((a, i) => a + i.sets.length, 0)} 组</span></header>
    <ul>${s.items.map((i) => `<li><a href="#/exercise/${i.id}">${esc(BY_ID[i.id]?.n || i.name)}</a><span class="st">${setsText(i.sets)}</span></li>`).join('')}</ul></article>`).join('');
  const TABS = [['plan', '本周计划'], ['log', '训练记录'], ['progress', '重量变化']];
  if (!TABS.some(([k]) => k === tab)) { day = tab; tab = 'log'; }
  const tiles = `<div class="tiles"><div><small>训练次数</small><b class="mono">${S.length}</b></div><div><small>总组数</small><b class="mono">${total}</b></div><div><small>练过的动作</small><b class="mono">${ids.size}</b></div><div><small>各部位次数</small><b class="gl">${Object.entries(GROUPS).map(([g, n]) => `<span class="g-${g}">${n.replace('部', '')} ${cnt[g] || 0}</span>`).join('')}</b></div></div>`;
  const body = {
    plan: () => planHTML(loadDone()),
    log: () => `${tiles}
      <section class="sec"><div class="sec-h"><h2>训练日历</h2><span class="muted" style="font-size:13px">点日期看当天明细</span></div><div class="cal"><div class="cal-h">${['一', '二', '三', '四', '五', '六', '日'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">${cells.join('')}</div></div></section>
      <section class="sec"><div class="sec-h"><h2>每次训练</h2></div><div class="sss">${sess}</div></section>
      <p class="note">“每边”表示杠铃一侧的重量，原记录写了“各”。带“?”的重量原记录没写，按上一组推测。没写重量的组只显示次数。</p>`,
    progress: () => progRows ? `<section class="sec"><p class="muted" style="font-size:13.5px">练过两次以上、并且记了重量的动作。数字是每次训练用到的最大重量（kg）。</p><div class="prs">${progRows}</div></section>` : '<div class="empty">至少练两次同一个动作，才能看到重量变化。</div>',
  }[tab]();
  app.innerHTML = `<div class="page">
  <div class="plan-h"><h1>我的训练</h1><p class="muted">${S[0].date.replace(/-/g, '.')} – ${S[S.length - 1].date.replace(/-/g, '.')} 共 ${S.length} 次训练。点动作名可以看 3D 示范。</p></div>
  <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<a role="tab" href="#/me/${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}">${n}</a>`).join('')}</div>
  ${body}</div>`;
  if (tab === 'plan') { const done = loadDone(); app.querySelectorAll('.pchk input').forEach((cb) => cb.addEventListener('change', () => { cb.checked ? done.add(cb.dataset.k) : done.delete(cb.dataset.k); saveDone(done); document.getElementById('pdone').textContent = done.size; })); }
  if (day) document.getElementById('d-' + day)?.scrollIntoView({ block: 'start' });
}
function notFound() { app.innerHTML = `<div class="page"><div class="empty">没找到这个页面。<a href="#/library">回到动作库</a></div></div>`; }

/* ---------- 路由 ---------- */
function route() {
  if (unmount) { unmount(); unmount = null; }
  const [, top = '', sub, ctx, ctxId] = (location.hash || '#/').slice(1).split('/');
  keyNav = null;
  const nav = top === 'exercise' && ctx === 'in' ? 'workouts' : { library: 'library', exercise: 'library', workouts: 'workouts', learn: 'learn', me: 'me' }[top] || '';
  document.querySelectorAll('[data-nav]').forEach((a) => { const on = a.dataset.nav === nav; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  const titles = { library: '动作库', workouts: '部位训练', learn: '入门知识', me: '我的' };
  if (top === '' ) home(); else if (top === 'library') library(sub); else if (top === 'exercise') exercise(sub, ctx === 'in' ? ctxId : null); else if (top === 'workouts') workouts(sub); else if (top === 'learn') learn(sub); else if (top === 'me') me(sub, ctx); else notFound();
  document.title = top === 'exercise' && BY_ID[sub] ? `${BY_ID[sub].n} · 练对` : titles[top] ? `${titles[top]} · 练对` : '练对 · 先练对，再练重';
  if (!(top === 'me' && ctx)) window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('keydown', (ev) => keyNav?.(ev));
route();
