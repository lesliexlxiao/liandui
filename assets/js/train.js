// 训练：计划包 → 跟练（看讲解 + 记组数）→ 下一个。所有数据只存在本机 localStorage
import { EXERCISES, BY_ID, GROUPS } from './data/meta.js';
import { WORKOUTS, RULES } from './data/workouts.js';
import { ALTS } from './data/alts.js';
import { CONTENT, NARRATION } from './data/content.js';
import { mountPlayer } from './player.js';

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const go = (h) => { if (location.hash === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };
const GROUP_N = { ...GROUPS, other: '其他' };

// 弹层和提示条：挂在 body 上，所有页面共用
document.body.insertAdjacentHTML('beforeend', '<div class="x-sheet" id="sheet" hidden><div class="x-sheet-bg" data-act="close-sheet"></div><div class="x-sheet-in" id="sheet-in" role="dialog"></div></div><div class="x-toast" id="toast" role="status" hidden></div>');
const sheet = document.getElementById('sheet'), sheetIn = document.getElementById('sheet-in');
let toastT;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 1800); }
function openSheet(html) { sheetIn.innerHTML = html; sheet.hidden = false; }
function closeSheet() { sheet.hidden = true; sheetIn.innerHTML = ''; }

/* ---------- 动作 ---------- */
const exOf = (id) => BY_ID[id] || S.custom.find((c) => c.id === id) || { id, n: id, group: 'other', custom: true };
// 记录方式：w 重量×次数，assist 辅助重量×次数，bw 只记次数，sec 记秒数
const kind = (id) => (id === 'plank' || BY_ID[id]?.log === 'sec' ? 'sec' : id === 'assisted-pull-up' ? 'assist' : ['自重', '弹力带'].includes(BY_ID[id]?.eq) ? 'bw' : 'w');
const wStep = (id) => (/哑铃/.test(exOf(id).eq + exOf(id).n) ? 1 : 2.5);
const altsOf = (item) => item.alts || ALTS[item.ex] || [];
const isUni = (id) => !!BY_ID[id]?.uni; // 单侧动作：每组左右各记一次

/* ---------- 数据 ---------- */
const KEY = 'liandui.v1';
const it = (ex, sets, reps, weight, rest, note = '') => ({ ex, sets, reps, weight, rest, note });
const TPL = WORKOUTS.map((w) => ({
  id: 'tpl-' + w.id, tpl: true, name: w.name, intro: w.intro, venue: w.venue, kind: w.kind,
  items: w.items.map(([ex, s, tip]) => { const m = s.match(/(\d+)\s*组\s*×\s*([\d–-]+)\s*(次|秒)/) || []; return it(ex, +m[1] || 3, m[2] || '10', null, w.kind === 'climb' ? 15 : ['smith-bench-press', 'lat-pulldown', 'smith-shoulder-press', 'seated-cable-row'].includes(ex) ? 120 : 75, tip); }),
}));
const empty = () => ({ packs: [], custom: [], sessions: [], current: null, prefs: { venue: 'gym' } });
const DAY = 86400000;
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!S?.packs) S = empty();
let persisted = false;
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  // 申请持久存储，降低浏览器自动清理的概率
  if (!persisted) { persisted = true; navigator.storage?.persist?.().catch(() => {}); }
};
const packById = (id) => S.packs.find((p) => p.id === id) || TPL.find((p) => p.id === id);
const lastOf = (ex) => { for (let i = S.sessions.length - 1; i >= 0; i--) { const x = S.sessions[i].items.find((y) => y.ex === ex && y.sets.length); if (x) return { ...x, date: S.sessions[i].date }; } return null; };
// 预计用时：每组做的时间（保持类按秒数，自重 30 秒，负重 40 秒）+ 组间休息
const workSec = (x) => (kind(x.ex) === 'sec' ? parseInt(x.reps) || 30 : kind(x.ex) === 'bw' ? 30 : 40);
const estMin = (p) => Math.max(5, Math.round(p.items.reduce((t, x) => t + x.sets * (isUni(x.ex) ? 2 : 1) * (workSec(x) + (x.rest || 60)), 0) / 300) * 5);
const md = (iso) => iso.slice(5).replace('-', '/');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const restText = (s) => (s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} 分 ${s % 60} 秒` : `${s / 60} 分钟`) : `${s} 秒`);
const planText = (x, ex = x.ex) => `${isUni(ex) ? '每侧 ' : ''}${x.sets} 组 × ${x.reps} ${kind(ex) === 'sec' ? '秒' : '次'}${x.weight && ex === x.ex && kind(ex) !== 'bw' ? ` × ${x.weight} kg` : ''}`;
const setText = (s, k) => (s.side ? (s.side === 'L' ? '左' : '右') : '') + (k === 'sec' || s.sec != null && s.r == null ? `${s.sec}秒` : k === 'bw' || s.w == null ? `${s.r}次` : k === 'assist' ? `辅${s.w}×${s.r}` : `${s.w}×${s.r}`);
const minutes = (s) => (s.start && s.end ? Math.round((s.end - s.start) / 60000) : null);

/* ---------- 首页：训练 ---------- */
const packCard = (p) => { const l = S.sessions.filter((s) => s.pack === p.id).at(-1);
  return `<a class="x-card" href="#/pack/${p.id}"><b>${esc(p.name)}</b>${p.tpl ? '' : '<span class="x-badge g">我的</span>'}
    <div class="x-meta"><span>${p.items.length} 个动作</span><span>约 ${estMin(p)} 分钟</span>${l ? `<span>上次 ${md(l.date)}</span>` : ''}</div>
    <div class="x-exs">${p.items.map((x) => esc(exOf(x.ex).n)).join(' · ') || '还没有动作'}</div></a>`; };
const venueChips = () => `<div class="x-chips">${[['gym', '健身房'], ['home', '家里哑铃'], ['bw', '自重']].map(([k, n]) => `<button class="x-chip${S.prefs.venue === k ? ' on' : ''}" data-act="venue" data-v="${k}">${n}</button>`).join('')}</div>`;
// 推荐计划包：按场地筛选，全身的排在前面
const tplsOf = (v, kind) => TPL.filter((t) => (t.venue === v || t.venue === 'any') && (kind ? t.kind === kind : t.kind !== 'climb'));
const tplList = (kind) => `<div class="x-cards">${tplsOf(S.prefs.venue, kind).map(packCard).join('')}</div>`;
const daysAgo = (t) => Math.floor((Date.now() - t) / DAY);
const inWeChat = /MicroMessenger/i.test(navigator.userAgent);
function notices() {
  const out = [];
  if (inWeChat) out.push('<div class="x-warn">你在微信里打开。微信清理缓存时，计划和记录可能一起被清掉。建议点右上角“···”，选“在默认浏览器中打开”。</div>');
  // 有 3 次以上记录，且超过 14 天没导出过备份
  const since = S.prefs.lastBackup || S.sessions[0]?.end || Date.parse(S.sessions[0]?.date || '');
  if (S.sessions.length >= 3 && since && Date.now() - since > 14 * DAY) out.push(`<div class="x-warn">已经 ${daysAgo(since)} 天没备份了。记录只存在这台手机上，换手机或清缓存会丢。<button class="x-btn sm" data-act="export">导出备份</button></div>`);
  return out.join('');
}
const starters = () => `<p class="x-muted">先练对，再练重。还没有计划包，从这里开始：</p>
  <div class="x-cards" style="margin-top:12px">
    <a class="x-card x-pick" href="#/pick"><span><b>我是新手，帮我选一套</b><span class="x-exs">按场地和每周次数，给你一套现成的</span></span><span class="arr">›</span></a>
    <a class="x-card x-pick" href="#/import"><span><b>导入我的计划</b><span class="x-exs">把 AI 或别处的计划粘贴进来</span></span><span class="arr">›</span></a>
    <button class="x-card x-pick" data-act="new-pack"><span><b>自己添加动作</b><span class="x-exs">把你常练的动作一个个加进来</span></span><span class="arr">›</span></button>
  </div>`;
function home() {
  const c = S.current;
  // 建议：我的计划包里最久没练的那个（轮着练）
  const lastT = (p) => S.sessions.filter((x) => x.pack === p.id).at(-1)?.end || 0;
  const sug = c ? null : S.packs.filter((p) => p.items.length).sort((x, y) => lastT(x) - lastT(y))[0];
  return `
  <div class="x-h1"><h1>今天练什么</h1></div>
  ${notices()}
  ${c ? `<a class="x-resume" href="#/go"><div><small>上次没练完</small><b>${esc(c.packName)} · 第 ${c.idx + 1}/${c.items.length} 个</b><small>已练 ${Math.round((Date.now() - c.start) / 60000)} 分钟</small></div><span class="x-btn pri sm">继续 ›</span></a>` : ''}
  ${sug ? `<div class="x-today"><small>今天建议练</small><b>${esc(sug.name)}</b>
    <small>${lastT(sug) ? `上次练是 ${daysAgo(lastT(sug))} 天前` : '还没练过'} · ${sug.items.length} 个动作 · 约 ${estMin(sug)} 分钟</small>
    <div class="x-row" style="margin-top:12px"><a class="x-btn" href="#/pack/${sug.id}">看动作</a><button class="x-btn pri" data-act="start" data-id="${sug.id}">开始训练</button></div></div>` : ''}
  ${S.packs.length ? `<section class="x-sec"><div class="x-sec-h"><h2>我的计划包</h2><span class="x-acts"><a class="x-link" href="#/import">导入</a><button class="x-link" data-act="new-pack">＋ 新建</button></span></div>
    <div class="x-cards">${S.packs.map(packCard).join('')}</div></section>` : c ? '' : starters()}
  <section class="x-sec"><div class="x-sec-h"><h2>推荐计划包</h2></div>${venueChips()}${tplList()}</section>
  <section class="x-sec"><div class="x-sec-h"><h2>专项</h2></div>
    <a class="x-card x-pick" href="#/climbing"><span><b>攀岩前后</b><span class="x-exs">攀岩前动态热身、攀岩后静态拉伸，可以直接跟练</span></span><span class="arr">›</span></a></section>`;
}
// 攀岩专区：攀岩前动态热身、攀岩后静态拉伸
function climbingPage() {
  const sec = (id, title, sub) => { const t = TPL.find((x) => x.id === 'tpl-' + id);
    return `<section class="x-sec"><div class="x-today"><small>${sub}</small><b>${title}</b><small>${t.items.length} 个动作 · 约 ${estMin(t)} 分钟</small>
      <div class="x-row" style="margin-top:12px"><a class="x-btn" href="#/pack/${t.id}">看动作</a><button class="x-btn pri" data-act="start" data-id="${t.id}">开始跟练</button></div></div>
      <ol class="x-list">${t.items.map((x, i) => `<li><span class="no mono">${i + 1}</span><span><a href="#/exercise/${x.ex}"><b>${esc(exOf(x.ex).n)}</b></a><small>${esc(CONTENT[x.ex]?.why || x.note || '')}</small></span><span class="tg mono">${planText(x)}</span></li>`).join('')}</ol></section>`; };
  return `<a class="x-back" href="#/">‹ 返回</a><div class="x-h1"><h1>攀岩前后</h1></div>
  <p class="x-muted">上墙前做动态热身，爬完做静态拉伸，两件事别弄反：攀岩前长时间静态拉伸会暂时降低力量和抓握。</p>
  ${sec('climb-warmup', '攀岩前热身', '上墙前 5 分钟')}
  <div class="x-box" style="margin-top:12px"><b>热身做完别直接上难线</b><p class="x-muted">先在最简单的线路上爬 2–3 条，再逐步加难度，让手指和前臂慢慢进入状态。</p></div>
  ${sec('climb-cooldown', '攀岩后拉伸', '爬完、心率降下来以后')}
  <section class="x-sec"><div class="x-sec-h"><h2>攀岩技术</h2></div>
    <a class="x-card x-pick" href="#/learn/climb"><span><b>怎样爬得省力</b><span class="x-exs">把一本攀岩技术书逐章提炼成新手要点：脚多出力、三点支撑、动作别停</span></span><span class="arr">›</span></a></section>
  <section class="x-sec"><div class="x-sec-h"><h2>想多做一点</h2></div>
    <p class="x-muted">时间充裕，或者哪里特别紧，可以从动作库里挑几个加进自己的计划包。</p>
    <div class="x-row" style="margin-top:10px"><a class="x-btn" href="#/library/warmup">更多动态热身</a><a class="x-btn" href="#/library/stretch">更多静态拉伸</a></div></section>`;
}
// 新手选计划：先问场地和频率，再给推荐
function pickPage() {
  const f = S.prefs.freq || 3, v = S.prefs.venue, split = f >= 4 && v === 'gym';
  return `<a class="x-back" href="#/">‹ 返回</a><div class="x-h1"><h1>帮你选一套</h1></div>
  <p class="x-q">你在哪练？</p>${venueChips()}
  <p class="x-q">一周能练几次？</p><div class="x-chips">${[2, 3, 4].map((n) => `<button class="x-chip${f === n ? ' on' : ''}" data-act="freq" data-v="${n}">${n} 次${n === 4 ? '及以上' : ''}</button>`).join('')}</div>
  <div class="x-box" style="margin-top:14px">${split
    ? '<b>建议：按部位分开练</b><p class="x-muted">一周 4 次以上，可以胸、背、肩、腿臀轮着练，核心穿插在后面。点开一套，复制到“我的”，再按自己的情况改。</p>'
    : `<b>建议：全身 A、B 轮着练</b><p class="x-muted">每次练全身，A、B 两套交替，中间至少隔一天。这样每块肌肉一周能练到 2 次左右，最适合刚开始练的人。${f >= 4 ? '在家练一周 4 次也一样按 A、B 轮换。' : ''}</p>`}</div>
  <section class="x-sec">${tplList(split ? 'split' : 'full')}</section>`;
}

/* ---------- 计划包预览 ---------- */
function packPage(id) {
  const p = packById(id); if (!p) return null;
  return `<a class="x-back" href="#/">‹ 返回</a>
  <div class="x-h1"><h1>${esc(p.name)}</h1>${p.tpl ? '' : `<a class="x-btn sm" href="#/edit/${p.id}">编辑</a>`}</div>
  <p class="x-muted">${esc(p.intro || p.note || '')}${p.intro || p.note ? ' · ' : ''}${p.items.length} 个动作，约 ${estMin(p)} 分钟</p>
  ${p.items.length ? `<ol class="x-list">${p.items.map((x, i) => { const e = exOf(x.ex), a = altsOf(x);
    return `<li><span class="no mono">${i + 1}</span><span>${e.custom ? `<b>${esc(e.n)}</b><span class="x-badge">无 3D</span>` : `<a href="#/exercise/${x.ex}"><b>${esc(e.n)}</b></a>`}<small>${esc(x.note || '')}${a.length ? `${x.note ? ' · ' : ''}可换：${a.map((y) => esc(exOf(y).n)).join('、')}` : ''}</small></span><span class="tg mono">${x.sets} × ${esc(x.reps)}${x.weight ? `<br>${x.weight} kg` : ''}</span></li>`; }).join('')}</ol>`
    : `<div class="empty" style="margin-top:14px">还没有动作。<a href="#/add/${p.id}">添加动作</a></div>`}
  ${p.tpl ? `<section class="x-sec"><div class="x-sec-h"><h2>训练原则</h2></div><div class="x-cards">${RULES.map(([a, b]) => `<div class="x-box"><b>${a}</b><p class="x-muted">${b}</p></div>`).join('')}</div></section>` : ''}
  <div class="x-foot">${p.tpl ? `<button class="x-btn" data-act="copy-pack" data-id="${p.id}">复制后修改</button>` : ''}${p.items.length ? `<button class="x-btn pri" data-act="start" data-id="${p.id}">开始训练</button>` : ''}</div>`;
}

/* ---------- 编辑计划包 ---------- */
function editPage(id) {
  const p = S.packs.find((x) => x.id === id); if (!p) return null;
  const rests = [30, 45, 60, 90, 120, 150, 180];
  return `<a class="x-back" href="#/pack/${p.id}">‹ 完成</a>
  <div class="x-h1"><h1>编辑计划包</h1></div>
  <input class="x-in" data-f="name" value="${esc(p.name)}" aria-label="计划包名称">
  ${p.items.length > 1 ? '<p class="x-muted" style="margin-top:10px">按住右上角的 ≡ 上下拖动，可以调整顺序。</p>' : ''}
  <div class="x-cards x-eds" style="margin-top:12px">${p.items.map((x, i) => { const e = exOf(x.ex), k = kind(x.ex), a = altsOf(x);
    return `<div class="x-ed" data-i="${i}"><div class="x-ed-h"><b>${i + 1}. ${esc(e.n)}</b>
      <button class="x-ic x-drag" aria-label="拖动排序（也可以按上下方向键）">≡</button><button class="x-ic" data-act="del" aria-label="删除">✕</button></div>
      <div class="x-ed-g">
        <label>组数<input class="x-in mono" inputmode="numeric" data-f="sets" value="${x.sets}"></label>
        <label>${k === 'sec' ? '秒数' : '次数'}<input class="x-in mono" data-f="reps" value="${esc(x.reps)}"></label>
        ${k === 'w' || k === 'assist' ? `<label>${k === 'assist' ? '辅助重量' : '重量'}（kg）<input class="x-in mono" inputmode="decimal" data-f="weight" value="${x.weight ?? ''}"></label>` : ''}
        <label>组间休息<select class="x-in" data-f="rest">${rests.map((r) => `<option value="${r}"${r === x.rest ? ' selected' : ''}>${restText(r)}</option>`).join('')}</select></label>
        <label class="wide">备注<input class="x-in" data-f="note" value="${esc(x.note || '')}" placeholder="比如：肩中束，慢放"></label>
      </div>
      <div class="x-alts">器械被占时换成：${a.length ? a.map((y) => `<span>${esc(exOf(y).n)}</span>`).join('') : '<em>暂无</em>'}</div></div>`; }).join('')}</div>
  <a class="x-btn big" style="margin-top:12px" href="#/add/${p.id}">＋ 添加动作</a>
  <button class="x-btn big danger" style="margin-top:10px" data-act="del-pack" data-id="${p.id}">删除这个计划包</button>`;
}
function moveItem(p, from, to) {
  if (to < 0 || to >= p.items.length || to === from) return;
  const [x] = p.items.splice(from, 1); p.items.splice(to, 0, x); save(); render('edit', p.id);
  app.querySelectorAll('.x-drag')[to]?.focus();
}
// 拖动排序：按住 ≡ 上下拖，其他卡片实时让位，松手后保存
function bindDrag(p) {
  const list = app.querySelector('.x-eds'); if (!list) return;
  list.addEventListener('keydown', (ev) => { const h = ev.target.closest('.x-drag'); if (!h || !/^Arrow(Up|Down)$/.test(ev.key)) return; ev.preventDefault(); const i = +h.closest('.x-ed').dataset.i; moveItem(p, i, i + (ev.key === 'ArrowUp' ? -1 : 1)); });
  list.addEventListener('pointerdown', (ev) => {
    const h = ev.target.closest('.x-drag'); if (!h) return;
    ev.preventDefault();
    const cards = [...list.children], card = h.closest('.x-ed'), from = +card.dataset.i;
    const mids = cards.map((c) => { const r = c.getBoundingClientRect(); return r.top + r.height / 2; }), step = card.getBoundingClientRect().height + 10, y0 = ev.clientY, s0 = scrollY;
    let to = from;
    card.classList.add('dragging');
    const move = (e) => {
      if (e.clientY < 70) scrollBy(0, -12); else if (e.clientY > innerHeight - 70) scrollBy(0, 12);
      const dy = e.clientY - y0 + (scrollY - s0), mid = mids[from] + dy;
      card.style.transform = `translateY(${dy}px)`;
      to = from; mids.forEach((m, i) => { if (i < from && mid < m) to = Math.min(to, i); if (i > from && mid > m) to = Math.max(to, i); });
      cards.forEach((c, i) => { if (i === from) return; const sh = from < to && i > from && i <= to ? -step : from > to && i < from && i >= to ? step : 0; c.style.transform = sh ? `translateY(${sh}px)` : ''; });
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      cards.forEach((c) => (c.style.transform = '')); card.classList.remove('dragging'); moveItem(p, from, to); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}
function bindEdit(p) {
  bindDrag(p);
  app.oninput = (ev) => { const f = ev.target.dataset.f; if (!f) return; const box = ev.target.closest('.x-ed');
    if (!box) { p.name = ev.target.value; return save(); }
    const x = p.items[+box.dataset.i], v = ev.target.value;
    x[f] = f === 'sets' ? Math.max(1, parseInt(v) || 1) : f === 'weight' ? (v === '' ? null : +v) : f === 'rest' ? +v : v; save(); };
}

/* ---------- 添加动作 ---------- */
let addTo = null; // 正在往哪个计划包里加
const newItem = (ex) => it(ex, 3, kind(ex) === 'sec' ? '30–60' : '10–12', null, 60);
function addPage(id) {
  const p = S.packs.find((x) => x.id === id); if (!p) return null;
  addTo = p;
  return `<a class="x-back" href="#/edit/${p.id}">‹ 返回</a>
  <div class="x-h1"><h1>添加动作</h1></div>
  <input class="x-in" id="add-q" type="search" placeholder="搜索动作，比如“划船”" autocomplete="off">
  <div id="add-list"></div>
  <div class="x-box" style="margin-top:16px"><b>动作库里没有？</b><p class="x-muted">新建自定义动作：可以照常记组数，只是没有 3D 讲解。</p>
    <div class="x-row" style="margin-top:10px"><input class="x-in" id="c-name" placeholder="动作名称"><select class="x-in" id="c-group" style="flex:.6">${Object.entries(GROUP_N).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
    <button class="x-btn" style="margin-top:10px;width:100%" data-act="add-custom">新建并添加</button></div>`;
}
function bindAdd() {
  const all = [...EXERCISES, ...S.custom];
  const render = (q = '') => { const hit = all.filter((e) => !q || e.n.includes(q));
    document.getElementById('add-list').innerHTML = Object.keys(GROUP_N).map((g) => { const l = hit.filter((e) => e.group === g); return l.length ? `<p class="x-grp">${GROUP_N[g]}</p>${l.map((e) => `<button class="x-opt" data-act="add-ex" data-ex="${e.id}"><span>${esc(e.n)}</span><small>${e.custom ? '自定义 · 无 3D' : e.eq}</small></button>`).join('')}` : ''; }).join('') || '<p class="x-muted" style="margin-top:12px">动作库里没有，可以新建一个自定义动作。</p>'; };
  render();
  document.getElementById('add-q').oninput = (ev) => render(ev.target.value.trim());
}
function addEx(ex) { addTo.items.push(newItem(ex)); save(); toast(`已添加：${exOf(ex).n}`); go('#/edit/' + addTo.id); }

/* ---------- 跟练 ---------- */
let unmount = null, wake = null, timer = 0, actx = null;
const mkItem = (plan, ex = plan.ex) => { const k = kind(ex), last = lastOf(ex), lo = parseInt(plan.reps) || 10;
  const n = plan.sets * (isUni(ex) ? 2 : 1);
  return { ex, from: ex !== plan.ex ? plan.ex : undefined, plan, sets: Array.from({ length: n }, (_, i) => { const l = last?.sets[i] || last?.sets.at(-1);
    return { w: ex === plan.ex && plan.weight != null ? Math.max(plan.weight, l?.w ?? 0) : l?.w ?? (k === 'assist' ? 20 : 0), r: l?.r ?? lo, sec: l?.sec ?? lo, done: false, ...(isUni(ex) ? { side: i % 2 ? 'R' : 'L' } : {}) }; }) }; };
function start(id) {
  const p = packById(id);
  S.current = { id: 's' + Date.now(), pack: p.id, packName: p.name, start: Date.now(), idx: 0, restEnd: null, restLen: 0, items: p.items.map((x) => mkItem(x)) };
  save(); go('#/go');
}
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch {} }

const tipsHTML = (id) => (CONTENT[id]?.tips?.length ? `<div class="x-tips"><b>教练要点</b><ul>${CONTENT[id].tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '');
function goPage() {
  const c = S.current; if (!c) return null;
  const item = c.items[c.idx], e = exOf(item.ex), k = kind(item.ex), last = lastOf(item.ex);
  const lib = !!BY_ID[item.ex], first = !last;
  const guide = `<details class="x-guide" id="guide"${first ? ' open' : ''}><summary>${first ? '第一次练，先看动作讲解' : '看动作讲解'}</summary>
    ${lib ? `<div class="player" id="player"><div class="stage" role="img" aria-label="${esc(e.n)} 3D 动作动画"><canvas></canvas>
      <div class="ov"><span class="pill"><i></i>${esc(e.n)}</span><span class="pill ph">准备</span></div><span class="hint">拖动旋转</span><div class="load">正在加载三维人体…</div></div>
      <div class="ctl"><button type="button" class="btn pri" data-act="play">暂停</button><input type="range" min="0" max="1000" value="0" aria-label="动作进度"><button type="button" class="btn" data-act="voice">语音讲解</button>
      <div class="row2"><div class="seg"><button data-view="rear">后侧</button><button data-view="side">侧面</button><button data-view="front">前侧</button></div><div class="seg"><button data-speed="0.5">0.5×</button><button data-speed="1" aria-pressed="true">1×</button></div></div></div>
      <p class="cap">点“语音讲解”，边听边看。</p>${tipsHTML(item.ex)}<p class="x-none"><a class="x-link" href="#/exercise/${item.ex}">看完整图文讲解 ›</a></p></div>`
    : '<p class="x-none">这是自定义动作，还没有 3D 讲解。</p>'}</details>`;
  return `
  <div class="x-go-top"><div class="x-go-bar"><button class="x-btn sm" data-act="finish">结束</button>
    <span class="t"><b>${esc(c.packName)}</b> · <span class="mono" id="elapsed"></span></span>
    <button class="x-btn sm" data-act="list">清单 ${c.idx + 1}/${c.items.length}</button></div>
    <div class="x-dots">${c.items.map((x, i) => { const d = x.sets.filter((s) => s.done).length; return `<i class="${d === x.sets.length ? 'full' : d ? 'half' : ''}${i === c.idx ? ' cur' : ''}"></i>`; }).join('')}</div></div>
  <div class="x-go-h"><h1>${esc(e.n)}</h1>
    ${item.from ? `<p class="x-note">已替换：原计划是${esc(exOf(item.from).n)}</p>` : ''}
    <div class="x-meta"><span class="x-tag g">${planText(item.plan, item.ex)}</span><span class="x-tag">休息 ${restText(item.plan.rest || 60)}</span>${e.eq ? `<span class="x-tag">${e.eq}</span>` : ''}</div>
    ${item.plan.note ? `<p class="x-note">${esc(item.plan.note)}</p>` : ''}</div>
  ${first ? guide : ''}
  <div class="x-last"><span>${last ? `上次 ${md(last.date)}：<span class="mono">${last.sets.map((s) => setText(s, k)).join('，')}</span>` : '第一次练这个动作'}</span></div>
  <div class="x-sets" id="sets"></div>
  <div class="x-mini"><button class="x-btn sm" data-act="add-set">＋ 加一组</button><button class="x-btn sm" data-act="swap">⇄ 换动作</button></div>
  ${first ? '' : guide}
  <div class="x-foot" id="bar"></div>`;
}
function bindGo() {
  const c = S.current, item = c.items[c.idx], e = exOf(item.ex);
  renderSets(); renderBar();
  const g = document.getElementById('guide');
  const mount = async () => {
    if (!g.open || !BY_ID[item.ex] || unmount) return;
    unmount = () => {};
    const u = await mountPlayer(document.getElementById('player'), e, NARRATION[item.ex]);
    if (document.getElementById('player')) unmount = u; else u();
  };
  g.ontoggle = mount;
  mount();
  keepAwake();
  clearInterval(timer); timer = setInterval(tick, 250); tick();
  app.oninput = (ev) => { const r = ev.target.closest('.x-srow'); if (!r || !ev.target.dataset.f) return; item.sets[+r.dataset.i][ev.target.dataset.f] = +ev.target.value || 0; save(); };
}
function renderSets() {
  const c = S.current, item = c.items[c.idx], k = kind(item.ex);
  const stp = (f, v, u) => `<span class="x-stp"><button data-act="dec" data-f="${f}" aria-label="减少">−</button><input data-f="${f}" inputmode="decimal" value="${v}" onfocus="this.select()" aria-label="${u}"><button data-act="inc" data-f="${f}" aria-label="增加">+</button><small>${u}</small></span>`;
  const no = (s, i) => (s.side ? `${(i >> 1) + 1}<small>${s.side === 'L' ? '左' : '右'}</small>` : i + 1);
  document.getElementById('sets').innerHTML = item.sets.map((s, i) => `<div class="x-srow${s.done ? ' done' : ''}${k === 'bw' || k === 'sec' ? ' one' : ''}${k === 'sec' ? ' sec' : ''}${s.side ? ' uni' : ''}" data-i="${i}"><span class="sn mono">${no(s, i)}</span>
    ${k === 'w' || k === 'assist' ? stp('w', s.w, k === 'assist' ? '辅助kg' : 'kg') : ''}${k === 'sec' ? stp('sec', s.sec, '秒') : stp('r', s.r, '次')}
    ${k === 'sec' ? `<button class="x-ok x-hold${c.holdIdx === i && c.holdEnd ? ' on' : ''}" data-act="hold" aria-label="开始计时第 ${i + 1} 组"${s.done ? ' disabled' : ''}>▶</button>` : ''}<button class="x-ok" data-act="done" aria-label="完成第 ${i + 1} 组">✓</button></div>`).join('');
}
function renderBar() {
  const c = S.current, bar = document.getElementById('bar'); if (!bar) return;
  const last = c.idx === c.items.length - 1, allDone = c.items[c.idx].sets.every((s) => s.done), nx = !last && exOf(c.items[c.idx + 1].ex).n;
  if (c.holdEnd) { bar.innerHTML = `<div class="x-rest-p" id="rest-p"></div><div class="x-rest"><span class="tm" id="rest-t"></span><button class="x-btn sm" data-act="hold-cancel">取消</button><button class="x-btn sm pri" data-act="hold-done">提前完成</button></div>`; return tick(); }
  if (c.restEnd) { bar.innerHTML = `<div class="x-rest-p" id="rest-p"></div><div class="x-rest"><span class="tm" id="rest-t"></span><button class="x-btn sm" data-act="rest+">+30 秒</button><button class="x-btn sm pri" data-act="${allDone ? 'next' : 'rest-skip'}">${allDone ? '直接开始' : '跳过'}</button></div>`; return tick(); }
  bar.innerHTML = `<button class="x-btn" data-act="prev"${c.idx ? '' : ' disabled'} style="flex:.45" aria-label="上一个动作">‹</button>${last ? '<button class="x-btn pri" data-act="finish">完成训练</button>' : `<button class="x-btn${allDone ? ' pri' : ''} x-next" data-act="next"><small>下一个</small>${esc(nx)} ›</button>`}`;
}
function tick() {
  const c = S.current; if (!c) return clearInterval(timer);
  const el = document.getElementById('elapsed'); if (el) { const m = Math.floor((Date.now() - c.start) / 1000); el.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
  if (c.holdEnd) {
    const hl = Math.ceil((c.holdEnd - Date.now()) / 1000), s = c.items[c.idx].sets[c.holdIdx];
    if (hl <= 0) { beep(); navigator.vibrate?.(300); return completeSet(c.holdIdx, true); }
    const t = document.getElementById('rest-t'), p = document.getElementById('rest-p');
    if (t) t.innerHTML = `${Math.floor(hl / 60)}:${String(hl % 60).padStart(2, '0')}<small>保持${s?.side ? (s.side === 'L' ? ' · 左侧' : ' · 右侧') : ''}，均匀呼吸</small>`;
    if (p) p.style.width = `${(1 - hl / c.holdLen) * 100}%`;
    return;
  }
  if (!c.restEnd) return;
  const left = Math.ceil((c.restEnd - Date.now()) / 1000);
  if (left <= 0) { c.restEnd = null; save(); beep(); navigator.vibrate?.([200, 100, 200]); toast(c.items[c.idx].sets.every((s) => s.done) ? '休息结束，开始下一个动作' : '休息结束，开始下一组'); return renderBar(); }
  const t = document.getElementById('rest-t'), p = document.getElementById('rest-p');
  const nx = c.items[c.idx].sets.every((s) => s.done) && c.items[c.idx + 1];
  if (t) t.innerHTML = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}<small>${nx ? `休息后做：${esc(exOf(nx.ex).n)}` : '组间休息'}</small>`;
  if (p) p.style.width = `${(1 - left / c.restLen) * 100}%`;
}
function beep() { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .5); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .5); } catch {} }
function completeSet(i, done) {
  const c = S.current, item = c.items[c.idx], s = item.sets[i]; if (!s) return;
  s.done = done; c.holdEnd = null;
  const more = item.sets.some((x) => !x.done) || c.idx < c.items.length - 1;
  const switchSide = s.side === 'L' && item.sets[i + 1] && !item.sets[i + 1].done;
  if (s.done && more && !switchSide) { c.restLen = item.plan.rest || 60; c.restEnd = Date.now() + c.restLen * 1000; } else if (!s.done) c.restEnd = null;
  if (switchSide && s.done) toast('换右侧，不用休息');
  save(); renderSets(); renderBar(); if (s.done && !item.sets.some((x) => !x.done)) toast(c.idx < c.items.length - 1 ? '这个动作做完了' : '最后一个动作做完了');
}
function moveTo(i) { const c = S.current; c.idx = Math.max(0, Math.min(c.items.length - 1, i)); c.restEnd = null; c.holdEnd = null; save(); render('go'); scrollTo(0, 0); }
function leaveGo() { unmount?.(); unmount = null; clearInterval(timer); }

function finish(keep) {
  const c = S.current; closeSheet();
  if (keep) {
    const items = [...(c.swapped || []), ...c.items].map((x) => ({ ex: x.ex, from: x.from, sets: x.sets.filter((s) => s.done).map(({ done, side, ...s }) => ({ ...(kind(x.ex) === 'sec' ? { sec: s.sec } : kind(x.ex) === 'bw' || !s.w ? { r: s.r } : { w: s.w, r: s.r }), ...(side ? { side } : {}) })) })).filter((x) => x.sets.length);
    if (items.length) S.sessions.push({ id: c.id, pack: c.pack, packName: c.packName, date: today(), start: c.start, end: Date.now(), items });
    else keep = false;
  }
  S.current = null; save(); leaveGo(); wake?.release?.(); wake = null;
  go(keep ? '#/done/' + c.id : '#/');
}

/* ---------- 小结 ---------- */
const score = (y, k) => (k === 'sec' ? y.sec : k === 'w' && y.w != null ? y.w * 1000 + y.r : y.r ?? 0);
function donePage(id) {
  const s = S.sessions.find((x) => x.id === id); if (!s) return null;
  const sets = s.items.reduce((t, x) => t + x.sets.length, 0);
  const vol = s.items.reduce((t, x) => t + (kind(x.ex) === 'w' ? x.sets.reduce((a, y) => a + (y.w || 0) * (y.r || 0), 0) : 0), 0);
  const before = S.sessions.slice(0, S.sessions.indexOf(s));
  const prs = s.items.map((x) => {
    let prev = null; for (let i = before.length - 1; i >= 0 && !prev; i--) prev = before[i].items.find((y) => y.ex === x.ex);
    if (!prev) return null; const k = kind(x.ex);
    if (k === 'assist') { const lo = (l) => Math.min(...l.map((y) => y.w ?? Infinity)); return lo(x.sets) < lo(prev.sets) && lo(prev.sets) < Infinity ? { n: exOf(x.ex).n, t: `辅助 ${lo(prev.sets)} → ${lo(x.sets)} kg` } : null; }
    const top = (l) => l.reduce((m, y) => (score(y, k) > score(m, k) ? y : m));
    const a = top(x.sets), b = top(prev.sets);
    return score(a, k) > score(b, k) ? { n: exOf(x.ex).n, t: `${setText(b, k)} → ${setText(a, k)}` } : null; }).filter(Boolean);
  return `<div class="x-done"><div class="big">✓</div><h1>${esc(s.packName)} 练完了</h1><p class="x-muted">${s.date.replace(/-/g, '/')}</p></div>
  <div class="x-stats"><div><b>${minutes(s) ?? '—'}</b><small>分钟</small></div><div><b>${sets}</b><small>组</small></div><div><b>${vol >= 1000 ? (vol / 1000).toFixed(1) + 't' : vol}</b><small>${vol >= 1000 ? '总训练量' : '总训练量 kg'}</small></div></div>
  <section class="x-sec"><div class="x-sec-h"><h2>比上次进步</h2></div>${prs.length ? prs.map((p) => `<div class="x-pr"><span>${esc(p.n)}</span><span class="up mono">${p.t}</span></div>`).join('') : '<p class="x-muted">和上次持平。保持住，下次试着加一次或加一档重量。</p>'}</section>
  <div class="x-row" style="margin-top:22px"><a class="x-btn" href="#/records">看记录</a><a class="x-btn pri" href="#/">回首页</a></div>`;
}

/* ---------- 记录 ---------- */
function recordsPage() {
  const list = [...S.sessions].reverse(), total = S.sessions.reduce((a, s) => a + s.items.reduce((b, i) => b + i.sets.length, 0), 0);
  const ids = new Set(S.sessions.flatMap((s) => s.items.map((i) => i.ex)));
  // 重量变化：同一个动作练过 2 次以上、并且记了重量
  const prog = {};
  S.sessions.forEach((s) => s.items.forEach((i) => { if (kind(i.ex) !== 'w') return; const ws = i.sets.map((x) => x.w).filter((w) => w > 0); if (ws.length) (prog[i.ex] ||= []).push({ date: s.date, top: Math.max(...ws) }); }));
  const progRows = Object.entries(prog).filter(([, v]) => v.length > 1).map(([id, v]) => { const a = v[0].top, b = v.at(-1).top;
    return `<div class="x-pr"><span>${esc(exOf(id).n)}</span><span class="mono ${b > a ? 'up' : 'x-muted'}">${a} → ${b} kg</span></div>`; }).join('');
  return `<div class="x-h1"><h1>训练记录</h1></div>
  ${notices()}
  ${S.sessions.length ? `<div class="x-stats"><div><b>${S.sessions.length}</b><small>次训练</small></div><div><b>${total}</b><small>组</small></div><div><b>${ids.size}</b><small>个动作</small></div></div>` : ''}
  ${progRows ? `<section class="x-sec"><div class="x-sec-h"><h2>重量变化</h2><span class="x-muted">第一次 → 最近一次的最大重量</span></div>${progRows}</section>` : ''}
  <section class="x-sec"><div class="x-sec-h"><h2>每次训练</h2></div>
  ${list.map((s) => `<details class="x-ses"><summary><b>${md(s.date)} · ${esc(s.packName)}</b><small class="mono">${minutes(s) != null ? minutes(s) + ' 分钟' : ''}</small><small>${s.items.length} 个动作，${s.items.reduce((t, x) => t + x.sets.length, 0)} 组</small></summary>
    <ul>${s.items.map((x) => `<li><span>${esc(exOf(x.ex).n)}</span><span>${x.sets.map((y) => setText(y, kind(x.ex))).join(' ')}</span></li>`).join('')}</ul></details>`).join('') || '<p class="x-muted">还没有记录。开始一次训练，练完就会出现在这里。</p>'}</section>
  <section class="x-sec"><div class="x-sec-h"><h2>备份</h2></div><div class="x-box">
    <p>计划包和记录只存在这台手机的浏览器里，换手机、清缓存都会丢。建议隔一两周导出一次。</p>
    <p class="x-muted">iPhone：用 Safari 打开，点“分享 → 添加到主屏幕”，打开更像 App，数据也更不容易被系统清掉。在微信里打开的话，请先点右上角“在浏览器打开”。</p>
    <div class="x-row" style="margin-top:12px"><button class="x-btn sm" data-act="export">导出备份</button><label class="x-btn sm">导入备份<input type="file" accept=".json,application/json" id="bk" hidden></label></div></div></section>`;
}
function bindRecords() {
  document.getElementById('bk').onchange = async (ev) => {
    try {
      const d = JSON.parse(await ev.target.files[0].text()); if (!Array.isArray(d.sessions) && !Array.isArray(d.packs)) throw 0;
      // 合并而不是覆盖：同一个 id 只保留已有的
      let n = 0;
      for (const k of ['packs', 'custom', 'sessions']) { const have = new Set(S[k].map((x) => x.id)); (d[k] || []).forEach((x) => { if (!have.has(x.id)) { S[k].push(x); n++; } }); }
      S.sessions.sort((a, b) => a.date.localeCompare(b.date) || (a.start || 0) - (b.start || 0));
      save(); toast(n ? `已导入 ${n} 条` : '没有新内容'); render('records');
    } catch { toast('文件格式不对'); }
  };
}

/* ---------- 导入计划 ---------- */
const PROMPT = `请把我的训练计划整理成下面的 JSON，只输出 JSON：
{"name":"计划名","items":[{"name":"动作中文名","sets":4,"reps":"8-12","weight":25,"rest":120,"note":"备注","alts":["可替代的动作名"]}]}
weight 单位 kg，没有就省略；rest 是组间休息，单位秒。`;
const SAMPLE = `{"name":"背 · 我的版本","items":[
 {"name":"高位下拉","sets":4,"reps":"8-12","weight":30,"rest":120,"alts":["辅助引体向上"]},
 {"name":"坐姿划船","sets":3,"reps":"10-12","weight":30,"rest":90},
 {"name":"直臂下压","sets":3,"reps":"12-15","weight":10,"rest":60},
 {"name":"面拉","sets":3,"reps":"15","rest":60}
]}`;
// 常见叫法 → 动作库 id（导入计划、粘贴训练记录时用）。先精确匹配别名，再按名字包含关系找
const ALIAS = {
  夹胸器: 'pec-deck', 蝴蝶机: 'pec-deck', 夹胸: 'pec-deck', 反向飞鸟: 'rear-delt-fly', 后束飞鸟: 'rear-delt-fly', 反向蝴蝶机飞鸟: 'reverse-pec-deck',
  坐姿划船: 'seated-cable-row', 窄距坐姿划船: 'seated-cable-row', 窄握坐姿划船: 'seated-cable-row', 宽距坐姿划船: 'wide-grip-cable-row',
  反手中距高位下拉: 'reverse-grip-lat-pulldown', 反手下拉: 'reverse-grip-lat-pulldown', 辅助引体: 'assisted-pull-up', 弹力带引体: 'band-assisted-pull-up',
  直杆臂屈伸: 'triceps-pushdown', 直杆下压: 'triceps-pushdown', 绳索下压: 'triceps-pushdown', 三头下压: 'triceps-pushdown', 单臂划船: 'one-arm-db-row',
  高位俯卧撑: 'incline-push-up', 上斜俯卧撑: 'incline-push-up', 仰卧哑铃推: 'db-bench-press', 哑铃卧推: 'db-bench-press', 自由杠卧推: 'barbell-bench-press', 卧推: 'barbell-bench-press',
  杠铃推肩: 'barbell-overhead-press', 推举: 'barbell-overhead-press', 哑铃推肩: 'db-shoulder-press', 推肩: 'smith-shoulder-press', 侧平举: 'lateral-raise', 前平举: 'front-raise',
  臀推: 'barbell-hip-thrust', 保加利亚单腿蹲: 'bulgarian-split-squat', 保加利亚蹲: 'bulgarian-split-squat', 坐姿外展: 'hip-abduction-machine', 髋外展: 'hip-abduction-machine',
  坐姿内收: 'hip-adduction-machine', 髋内收: 'hip-adduction-machine', 罗马尼亚硬拉: 'db-romanian-deadlift', 硬拉: 'db-romanian-deadlift', 深蹲: 'goblet-squat',
  平板撑: 'plank', 抬腿: 'lying-leg-raise', 悬垂卷腹: 'hanging-knee-raise', 垂悬举腿: 'hanging-knee-raise', 腹肌轮: 'ab-wheel', 绳索推: 'pallof-press', 绳索旋转: 'cable-woodchop', 伐木: 'cable-woodchop',
  招财猫: 'cuban-rotation', 肩外旋: 'side-lying-external-rotation',
};
function matchName(n) { const t = String(n).replace(/\s/g, ''); const all = [...EXERCISES, ...S.custom];
  if (ALIAS[t] && BY_ID[ALIAS[t]]) return BY_ID[ALIAS[t]];
  return all.find((e) => e.n === t) || all.find((e) => e.n.includes(t) || t.includes(e.n.replace(/^哑铃|^坐姿|绳索/g, ''))) || null; }
function importPage() {
  return `<a class="x-back" href="#/">‹ 返回</a><div class="x-h1"><h1>导入计划</h1></div>
  <p class="x-muted">在你常用的 AI 里生成计划，让它按指定格式输出，再复制过来粘贴。下面是一个示例。</p>
  <button class="x-btn sm" style="margin-top:10px" data-act="copy-prompt">复制给 AI 的提示词</button>
  <textarea class="x-in" id="imp" style="margin-top:12px" spellcheck="false" aria-label="计划 JSON">${esc(SAMPLE)}</textarea>
  <button class="x-btn big pri" style="margin-top:10px" data-act="parse">识别动作</button>
  <div id="imp-r"></div>`;
}
let imported = null;
function parseImport() {
  let d; try { d = JSON.parse(document.getElementById('imp').value); if (!Array.isArray(d.items) || !d.items.length) throw 0; } catch { return toast('JSON 格式不对'); }
  const rows = d.items.filter((x) => x?.name).map((x) => ({ x, m: matchName(x.name) }));
  const opts = [...EXERCISES, ...S.custom].map((e) => `<option value="${e.id}">${esc(e.n)}</option>`).join('');
  document.getElementById('imp-r').innerHTML = `<ul class="x-match">${rows.map((r, i) => `<li><b>${esc(r.x.name)}</b> · ${esc(r.x.sets || 3)} × ${esc(r.x.reps || '10')}${r.x.weight ? ` × ${esc(r.x.weight)} kg` : ''}<br>
    ${r.m ? `<span class="ok">✓ 对应动作库：${esc(r.m.n)}${r.m.custom ? '' : '（有 3D 讲解）'}</span>` : `<span class="no">动作库里没有</span><select class="x-in" data-i="${i}" aria-label="选择对应的动作"><option value="">存成自定义动作</option>${opts}</select>`}</li>`).join('')}</ul>
    <button class="x-btn big pri" style="margin-top:12px" data-act="save-import">保存为计划包</button>`;
  imported = { rows, name: d.name };
}
function saveImport() {
  const { rows, name } = imported; app.querySelectorAll('select[data-i]').forEach((s) => (rows[+s.dataset.i].pick = s.value));
  const idOf = (n) => { const m = matchName(n); if (m) return m.id; const id = 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); S.custom.push({ id, n: String(n), group: 'other', custom: true }); return id; };
  const items = rows.map((r) => ({ ...it(r.m?.id || r.pick || idOf(r.x.name), Math.max(1, parseInt(r.x.sets) || 3), String(r.x.reps || '10').replace('-', '–'), r.x.weight != null ? +r.x.weight || null : null, +r.x.rest || 60, String(r.x.note || '')), ...(Array.isArray(r.x.alts) && r.x.alts.length ? { alts: r.x.alts.map(idOf) } : {}) }));
  const p = { id: 'p' + Date.now(), name: String(name || '导入的计划'), note: '导入的计划', items }; S.packs.push(p); save(); toast('已保存'); go('#/pack/' + p.id);
}

/* ---------- 动作详情页：加入计划包 ---------- */
export function addToPackSheet(ex) {
  openSheet(`<h3>加入计划包</h3><p class="x-muted">把“${esc(exOf(ex).n)}”加到哪个计划包？</p>
    ${S.packs.map((p) => `<button class="x-opt" data-act="add-to" data-id="${p.id}" data-ex="${ex}"><span>${esc(p.name)}</span><small>${p.items.length} 个动作</small></button>`).join('')}
    <button class="x-opt" data-act="add-to" data-id="" data-ex="${ex}"><span><b>＋ 新建计划包</b></span></button>`);
}

/* ---------- 点击 ---------- */
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, c = S.current, row = b.closest('[data-i]');
  if (!actx && c) try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  switch (act) {
    case 'close-sheet': return closeSheet();
    case 'venue': S.prefs.venue = b.dataset.v; save(); return render(location.hash.startsWith('#/pick') ? 'pick' : '');
    case 'freq': S.prefs.freq = +b.dataset.v; save(); return render('pick');
    case 'new-pack': { const p = { id: 'p' + Date.now(), name: '新计划包', items: [] }; S.packs.push(p); save(); return go('#/edit/' + p.id); }
    case 'copy-pack': { const t = packById(b.dataset.id), p = { ...structuredClone(t), id: 'p' + Date.now(), tpl: false, name: t.name.replace(' · 入门', '') }; delete p.venue; delete p.kind; delete p.intro; S.packs.push(p); save(); toast('已复制到我的计划包'); return go('#/edit/' + p.id); }
    case 'start': if (c) return openSheet(`<h3>还有一次训练没练完</h3><p class="x-muted">${esc(c.packName)}，第 ${c.idx + 1}/${c.items.length} 个动作。</p><a class="x-opt" href="#/go"><span>继续上次的</span></a><button class="x-opt" data-act="force-start" data-id="${b.dataset.id}"><span>放弃上次，重新开始</span></button>`);
      return start(b.dataset.id);
    case 'force-start': closeSheet(); S.current = null; return start(b.dataset.id);
    case 'add-to-pack': return addToPackSheet(b.dataset.ex);
    case 'add-to': { closeSheet(); let p = S.packs.find((x) => x.id === b.dataset.id);
      if (!p) { p = { id: 'p' + Date.now(), name: '新计划包', items: [] }; S.packs.push(p); }
      p.items.push(newItem(b.dataset.ex)); save(); return toast(`已加入：${p.name}`); }
    // 编辑
    case 'del': { const p = S.packs.find((x) => x.id === location.hash.split('/')[2]); if (!p) return;
      p.items.splice(+row.dataset.i, 1); save(); return render('edit', p.id); }
    case 'del-pack': return openSheet(`<h3>删除这个计划包？</h3><p class="x-muted">训练记录会保留。</p><button class="x-opt" data-act="del-pack-ok" data-id="${b.dataset.id}"><span style="color:var(--bad)">删除</span></button><button class="x-opt" data-act="close-sheet"><span>取消</span></button>`);
    case 'del-pack-ok': closeSheet(); S.packs = S.packs.filter((x) => x.id !== b.dataset.id); save(); toast('已删除'); return go('#/');
    case 'add-ex': return addEx(b.dataset.ex);
    case 'add-custom': { const n = document.getElementById('c-name').value.trim(); if (!n) return toast('先填动作名称'); const id = 'c-' + Date.now().toString(36); S.custom.push({ id, n, group: document.getElementById('c-group').value, custom: true }); return addEx(id); }
    // 跟练
    case 'inc': case 'dec': { const item = c.items[c.idx], s = item.sets[+row.dataset.i], f = b.dataset.f, step = f === 'w' ? wStep(item.ex) : f === 'sec' ? 5 : 1;
      s[f] = Math.max(0, Math.round(((s[f] || 0) + (act === 'inc' ? step : -step)) * 10) / 10); save(); row.querySelector(`input[data-f=${f}]`).value = s[f]; return; }
    case 'done': return completeSet(+row.dataset.i, !c.items[c.idx].sets[+row.dataset.i].done);
    case 'hold': { const s = c.items[c.idx].sets[+row.dataset.i]; if (s.done) return;
      c.holdIdx = +row.dataset.i; c.holdLen = Math.max(5, s.sec || 30); c.holdEnd = Date.now() + c.holdLen * 1000; c.restEnd = null; save(); renderSets(); return renderBar(); }
    case 'hold-done': return completeSet(c.holdIdx, true);
    case 'hold-cancel': c.holdEnd = null; save(); renderSets(); return renderBar();
    case 'add-set': { const item = c.items[c.idx], l = item.sets.at(-1) || { w: 0, r: 10, sec: 30 };
      if (isUni(item.ex)) item.sets.push({ ...l, done: false, side: 'L' }, { ...l, done: false, side: 'R' }); else item.sets.push({ ...l, done: false });
      save(); return renderSets(); }
    case 'rest+': c.restEnd += 30000; c.restLen += 30; save(); return tick();
    case 'rest-skip': c.restEnd = null; save(); return renderBar();
    case 'prev': return moveTo(c.idx - 1);
    case 'next': return moveTo(c.idx + 1);
    case 'list': return openSheet(`<h3>动作清单</h3><p class="x-muted">器械被占，可以先跳去做别的。</p>${c.items.map((x, i) => { const d = x.sets.filter((s) => s.done).length; return `<button class="x-opt${i === c.idx ? ' cur' : ''}" data-act="jump" data-i="${i}"><span>${i + 1}. ${esc(exOf(x.ex).n)}</span><small class="mono">${d}/${x.sets.length} 组${d === x.sets.length ? ' ✓' : ''}</small></button>`; }).join('')}`);
    case 'jump': closeSheet(); return moveTo(+b.dataset.i);
    case 'swap': { const item = c.items[c.idx], base = item.plan, alts = [base.ex, ...altsOf(base)].filter((x) => x !== item.ex);
      const mine = S.packs.some((x) => x.id === c.pack);
      return openSheet(`<h3>换动作</h3><p class="x-muted">器械被占时，换一个练同一块肌肉的动作。已经做完的组会保留。</p>
        ${alts.length ? alts.map((x) => `<button class="x-opt" data-act="swap-to" data-ex="${x}"><span>${esc(exOf(x).n)}</span><small>${x === base.ex ? '换回原计划' : BY_ID[x] ? BY_ID[x].eq : '自定义 · 无 3D'}</small></button>`).join('') : '<p class="x-muted" style="margin-top:10px">这个动作还没有替代动作，可以在编辑计划包时自己加。</p>'}
        ${mine && alts.length ? '<label class="x-check"><input type="checkbox" id="swap-keep">以后都用这个（改到计划包里）</label>' : ''}`); }
    case 'swap-to': { const item = c.items[c.idx], keep = document.getElementById('swap-keep')?.checked, ex = b.dataset.ex;
      if (item.sets.some((s) => s.done)) (c.swapped ||= []).push(item); // 换之前做完的组照样记录
      const p = keep && S.packs.find((x) => x.id === c.pack), pi = p && p.items.find((x) => x.ex === item.plan.ex && x.sets === item.plan.sets);
      if (pi) { pi.alts = [pi.ex, ...altsOf(pi)].filter((x) => x !== ex); pi.ex = ex; c.items[c.idx] = mkItem(pi); }
      else c.items[c.idx] = mkItem(item.plan, ex);
      closeSheet(); save(); toast(`已换成：${exOf(ex).n}`); return render('go'); }
    case 'finish': { const left = c.items.reduce((t, x) => t + x.sets.filter((s) => !s.done).length, 0);
      return openSheet(`<h3>结束这次训练？</h3><p class="x-muted">${left ? `还有 ${left} 组没做。已完成的组会存进记录。` : '全部完成，辛苦了。'}</p>
        <button class="x-opt" data-act="finish-save"><span><b>结束并保存</b></span></button>${left ? '<button class="x-opt" data-act="close-sheet"><span>继续练</span></button>' : ''}<button class="x-opt" data-act="finish-drop"><span style="color:var(--bad)">放弃这次训练，不保存</span></button>`); }
    case 'finish-save': return finish(true);
    case 'finish-drop': return finish(false);
    // 记录
    case 'export': { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...S, current: null }, null, 1)], { type: 'application/json' })); a.download = `练对备份-${today()}.json`; a.click(); S.prefs.lastBackup = Date.now(); save(); toast('已导出'); return go(location.hash || '#/'); }
    // 导入
    case 'copy-prompt': navigator.clipboard?.writeText(PROMPT).then(() => toast('已复制，粘到你的 AI 对话里'), () => toast('复制失败')); return;
    case 'parse': return parseImport();
    case 'save-import': return saveImport();
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && location.hash === '#/go' && S.current) { keepAwake(); tick(); } });

/* ---------- 对外：路由 ---------- */
// 页面 → [生成 HTML, 绑定事件, 显示模式]。focus：隐藏顶部和底部导航；sub：只隐藏底部导航
const PAGES = {
  '': [home, null, ''], pick: [pickPage, null, 'sub'], pack: [packPage, null, 'sub'], edit: [editPage, (id) => bindEdit(S.packs.find((x) => x.id === id)), 'sub'],
  add: [addPage, bindAdd, 'sub'], import: [importPage, null, 'sub'], climbing: [climbingPage, null, 'sub'], go: [goPage, bindGo, 'focus'], done: [donePage, null, ''], records: [recordsPage, bindRecords, ''],
};
export const TRAIN_ROUTES = new Set(Object.keys(PAGES));
export function render(top, id) {
  const [html, bind, mode] = PAGES[top];
  leaveTrain();
  const out = html(id);
  if (out == null) { location.replace('#/'); return; }
  document.body.dataset.mode = mode;
  app.innerHTML = `<div class="tr">${out}</div>`;
  bind?.(id);
}
export function leaveTrain() {
  closeSheet(); app.oninput = null; leaveGo();
  if (location.hash !== '#/go') { wake?.release?.(); wake = null; }
  document.body.dataset.mode = '';
}
