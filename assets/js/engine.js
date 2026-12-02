// 练对 3D 引擎：舞台、MakeHuman 女性人体、骨骼控制、器械零件。
// 依赖全局 THREE（assets/vendor/three.min.js，r158）。
// 坐标：米，Y 向上；人体静止时面朝 +Z，左侧为 +X。

const T = window.THREE;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const deg = (d) => (d * Math.PI) / 180;
const Y = V(0, 1, 0), Z = V(0, 0, 1);
const qBetween = (a, b) => new T.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
const basisQ = (r, u, f) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(r, u, f));

/* ---------------- 材质与零件 ---------------- */
export const mat = (color, roughness = 0.5, metalness = 0.1, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const M = {
  graphite: mat(0x343e4a, 0.48, 0.65), dark: mat(0x161d26, 0.58, 0.32), chrome: mat(0xa7b2bd, 0.26, 0.88),
  pad: mat(0x20252c, 0.88, 0.02), rubber: mat(0x111820, 0.86, 0), plate: mat(0x1d232b, 0.6, 0.4), mat: mat(0x22303d, 0.95, 0),
};
export function mesh(geo, material, parent) { const m = new T.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
export function box(parent, x, y, z, sx, sy, sz, material = M.graphite) {
  const g = new T.BoxGeometry(sx, sy, sz, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, r = Math.min(0.014, sx * 0.18, sy * 0.18, sz * 0.18);
  const pt = V(), core = V(), nm = V();
  for (let i = 0; i < p.count; i++) {
    pt.fromBufferAttribute(p, i);
    core.set(clamp(pt.x, -sx / 2 + r, sx / 2 - r), clamp(pt.y, -sy / 2 + r, sy / 2 - r), clamp(pt.z, -sz / 2 + r, sz / 2 - r));
    nm.copy(pt).sub(core).normalize(); pt.copy(core).addScaledVector(nm, r);
    p.setXYZ(i, pt.x, pt.y, pt.z); n.setXYZ(i, nm.x, nm.y, nm.z);
  }
  const m = mesh(g, material, parent); m.position.set(x, y, z); return m;
}
// 两点之间的圆柱（a、b 为数组或 Vector3）
export function rod(parent, a, b, r, material = M.chrome, seg = 20) {
  const A = a.isVector3 ? a.clone() : V(...a), B = b.isVector3 ? b.clone() : V(...b);
  const m = mesh(new T.CylinderGeometry(r, r, 1, seg), material, parent); placeRod(m, A, B); return m;
}
export function placeRod(m, A, B) { const d = B.clone().sub(A); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(Y, d.normalize()); }
// 哑铃：沿局部 Z 轴；返回 group，用 setDumbbell 摆放
export function dumbbell(parent, plateR = 0.045) {
  const g = new T.Group(); parent.add(g);
  const h = mesh(new T.CylinderGeometry(0.016, 0.016, 0.15, 16), M.chrome, g); h.rotation.x = Math.PI / 2;
  for (const k of [-1, 1]) { const p = mesh(new T.CylinderGeometry(plateR, plateR, 0.045, 6), M.dark, g); p.rotation.x = Math.PI / 2; p.position.z = k * 0.085; }
  return g;
}
export function setAlong(obj, pos, axis) { obj.position.copy(pos); obj.quaternion.setFromUnitVectors(Z, axis.clone().normalize()); }
// 杠铃片（端面朝 X）
export function plateDisc(parent, r = 0.16, w = 0.04) { const m = mesh(new T.CylinderGeometry(r, r, w, 36), M.plate, parent); m.rotation.z = Math.PI / 2; return m; }
// 平凳：中心 (x,z)，顶面高 top，长度沿 Z
export function flatBench(parent, x, z, top = 0.44, len = 1.15, w = 0.3) {
  box(parent, x, top - 0.04, z, w, 0.08, len, M.pad); box(parent, x, top - 0.1, z, w * 0.5, 0.04, len * 0.92, M.graphite);
  for (const dz of [-len / 2 + 0.12, len / 2 - 0.12]) box(parent, x, (top - 0.12) / 2, z + dz, 0.06, top - 0.12, 0.06, M.graphite), box(parent, x, 0.02, z + dz, w * 1.4, 0.04, 0.08, M.dark);
}
// 可调凳：座垫 + 倾斜靠背（angle 为靠背与地面夹角，靠背朝 -Z 方向升起）
export function inclineBench(parent, x, z, seatTop = 0.46, angle = 30, backLen = 0.8) {
  box(parent, x, seatTop - 0.04, z, 0.3, 0.08, 0.36, M.pad);
  const back = new T.Group(); parent.add(back); back.position.set(x, seatTop - 0.02, z - 0.16); back.rotation.x = deg(angle); // 靠背从座位后缘向 -Z 方向抬起
  box(back, 0, 0.04, -backLen / 2, 0.28, 0.08, backLen, M.pad);
  box(parent, x, (seatTop - 0.1) / 2, z, 0.06, seatTop - 0.1, 0.06, M.graphite);
  box(parent, x, 0.02, z - 0.25, 0.42, 0.04, 0.9, M.dark);
  rod(parent, [x, 0.05, z - 0.45], [x, seatTop + Math.sin(deg(angle)) * backLen * 0.55, z - 0.16 - Math.cos(deg(angle)) * backLen * 0.55], 0.025, M.graphite);
  return back;
}
export function floorMat(parent, x, z, w = 0.7, len = 1.9) { box(parent, x, 0.006, z, w, 0.012, len, M.mat); }
// 配重片组：返回 { set(lift) }
export function weightStack(parent, x, z, n = 10, plates = 3) {
  const fixed = new T.Group(), moving = new T.Group(); parent.add(fixed); parent.add(moving);
  for (let i = 0; i < n - plates; i++) box(fixed, 0, 0.036 * i, 0, 0.36, 0.03, 0.2, M.dark);
  for (let i = 0; i < plates; i++) box(moving, 0, 0.036 * i, 0, 0.36, 0.03, 0.2, M.dark);
  box(moving, 0, 0.036 * plates, 0, 0.37, 0.042, 0.21, M.graphite);
  fixed.position.set(x, 0.16, z); const base = 0.16 + 0.036 * (n - plates); moving.position.set(x, base, z);
  for (const dx of [-0.1, 0.1]) rod(parent, [x + dx, 0.15, z], [x + dx, 1.9, z], 0.008);
  return { set: (lift) => { moving.position.y = base + lift; }, topY: () => moving.position.y + 0.036 * plates + 0.02 };
}

/* ---------------- 舞台 ---------------- */
export function createStage(container, view) {
  const canvas = container.querySelector('canvas');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const touch = matchMedia('(pointer: coarse)').matches; // 手机：降一点分辨率和阴影精度，更流畅省电
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.75 : 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.16;
  const scene = new T.Scene(); scene.background = new T.Color(0x11151b); scene.fog = new T.Fog(0x11151b, 7, 14);
  scene.add(new T.HemisphereLight(0xd6e6ff, 0x252a32, 1.25));
  const key = new T.DirectionalLight(0xfff1df, 3.2); key.position.set(-2.5, 4.5, -2.2); key.castShadow = true; key.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 3, bottom: -2, near: 0.5, far: 12 }); key.shadow.bias = -0.00025; key.shadow.normalBias = 0.012; scene.add(key);
  const rim = new T.DirectionalLight(0xadc8ff, 2.2); rim.position.set(2, 2.4, 2.4); scene.add(rim);
  const fill = new T.DirectionalLight(0xffffff, 0.7); fill.position.set(0, 1.5, -4); scene.add(fill);
  const floor = mesh(new T.PlaneGeometry(30, 30), mat(0x11151b, 0.95, 0), scene); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.005; floor.castShadow = false;
  const camera = new T.PerspectiveCamera(35, 1, 0.03, 40);
  const st = { yaw: 0, pitch: 0.15, radius: 4, target: V(0, 1, 0) };
  const camPos = () => { const t = st.target; camera.position.set(t.x + st.radius * Math.sin(st.yaw) * Math.cos(st.pitch), t.y + st.radius * Math.sin(st.pitch), t.z + st.radius * Math.cos(st.yaw) * Math.cos(st.pitch)); camera.lookAt(t); };
  const setView = (v) => { Object.assign(st, { yaw: v.yaw, pitch: v.pitch }); if (v.radius) st.radius = v.radius; if (v.target) st.target = V(...v.target); camPos(); };
  setView(view);
  // 鼠标：拖动旋转 + 上下调俯仰；触屏：单指左右拖动旋转（上下滑动留给页面滚动），双指捏合缩放
  const pts = new Map(), onFree = []; let pinch = 0;
  const free = () => onFree.forEach((f) => f());
  canvas.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  canvas.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) { st.radius = clamp(st.radius * (pinch / d), 2.2, 7); camPos(); free(); } pinch = d; return; }
    st.yaw -= (e.clientX - p.x) * 0.009; if (e.pointerType === 'mouse') st.pitch = clamp(st.pitch + (e.clientY - p.y) * 0.007, -0.1, 1.1);
    p.x = e.clientX; p.y = e.clientY; camPos(); free();
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') up(e); });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); st.radius = clamp(st.radius + e.deltaY * 0.002, 2.2, 7); camPos(); }, { passive: false });
  const resize = () => { const w = container.clientWidth, h = container.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();
  return {
    scene, camera, renderer, setView, onFreeView: (f) => onFree.push(f),
    render: () => renderer.render(scene, camera),
    dispose: () => { ro.disconnect(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}

/* ---------------- 人体数据（细分结果缓存） ---------------- */
let cached = null;
export async function loadBodyData(url) {
  if (cached) return cached;
  const data = await (await fetch(url)).json();
  const dec = (s, Type) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Type(u.buffer); };
  const packed = dec(data.positionsI16, Int16Array), pos = new Float32Array(packed.length);
  for (let i = 0; i < packed.length; i++) pos[i] = packed[i] * data.positionScale;
  const r = refine(pos, dec(data.indicesU16, Uint16Array), dec(data.skinIndexU8, Uint8Array), Float32Array.from(dec(data.skinWeightU8, Uint8Array), (x) => x / 255));
  cached = { bones: data.bones, ...r };
  return cached;
}
// 一次 Loop 细分，让表面更圆润
function refine(p, idx, si, sw) {
  const N = p.length / 3, nb = Array.from({ length: N }, () => new Set()), edges = new Map(), bd = Array.from({ length: N }, () => []);
  const edge = (a, b, op) => { const k = a < b ? a + ':' + b : b + ':' + a; let e = edges.get(k); if (!e) { e = { a: Math.min(a, b), b: Math.max(a, b), op: [], id: N + edges.size }; edges.set(k, e); } e.op.push(op); nb[a].add(b); nb[b].add(a); return e.id; };
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; edge(a, b, c); edge(b, c, a); edge(c, a, b); }
  edges.forEach((e) => { if (e.op.length === 1) { bd[e.a].push(e.b); bd[e.b].push(e.a); } });
  const tot = N + edges.size, oP = new Float32Array(tot * 3), oI = new Uint8Array(tot * 4), oW = new Float32Array(tot * 4);
  const interp = (id, st) => { const inf = new Map(); for (const [vi, w] of st) { for (let k = 0; k < 3; k++) oP[id * 3 + k] += p[vi * 3 + k] * w; for (let k = 0; k < 4; k++) { const b = si[vi * 4 + k], v = sw[vi * 4 + k] * w; inf.set(b, (inf.get(b) || 0) + v); } } const l = [...inf].sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, b) => a + b[1], 0); for (let k = 0; k < l.length; k++) { oI[id * 4 + k] = l[k][0]; oW[id * 4 + k] = l[k][1] / s; } };
  for (let i = 0; i < N; i++) { let st; if (bd[i].length === 2) st = [[i, 0.75], [bd[i][0], 0.125], [bd[i][1], 0.125]]; else { const ns = [...nb[i]], be = ns.length === 3 ? 3 / 16 : 3 / (8 * ns.length); st = [[i, 1 - ns.length * be], ...ns.map((j) => [j, be])]; } interp(i, st); }
  edges.forEach((e) => interp(e.id, e.op.length === 2 ? [[e.a, 0.375], [e.b, 0.375], [e.op[0], 0.125], [e.op[1], 0.125]] : [[e.a, 0.5], [e.b, 0.5]]));
  const oi = new Uint32Array(idx.length * 4); let c = 0; const eid = (a, b) => edges.get(a < b ? a + ':' + b : b + ':' + a).id;
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], cc = idx[i + 2], ab = eid(a, b), bc = eid(b, cc), ca = eid(cc, a); oi.set([a, ab, ca, ab, b, bc, ca, bc, cc, ab, bc, ca], c); c += 12; }
  return { position: oP, skinIndex: oI, skinWeight: oW, index: oi };
}

/* ---------------- 肌肉区域（静止 A 姿势坐标） ---------------- */
// 每个函数返回 0..1 的着色强度
function armT(x, y, z, side, a, b) { // 点在左右臂某段上的投影参数与到轴线的偏移
  const A = V(side * a[0], a[1], a[2]), B = V(side * b[0], b[1], b[2]), P = V(x, y, z), d = B.clone().sub(A), t = clamp(P.clone().sub(A).dot(d) / d.lengthSq(), 0, 1);
  const off = P.clone().sub(A.clone().addScaledVector(d, t)); return { t, off, len: off.length() };
}
const UA = [[0.154, 0.444, 0.021], [0.310, 0.272, 0.025]];
// 大腿、小腿轴线（髋→膝、膝→踝），用于腘绳肌、小腿后侧
const UL = [[0.098, -0.04, 0.028], [0.1337, -0.3725, 0.0479]], LL = [[0.1337, -0.3725, 0.0479], [0.1634, -0.75, 0.030]];
export const MUSCLES = {
  lats: (x, y, z, ax) => { const u = y - 0.14; return smooth(0.045, -0.005, z) * smooth(0.14, 0.17, y) * (1 - smooth(0.41, 0.44, y)) * smooth(0.012 + 0.15 * u, 0.03 + 0.15 * u, ax) * (1 - smooth(0.085 + 0.26 * u, 0.105 + 0.26 * u, ax)); },
  upperback: (x, y, z, ax) => smooth(0.045, -0.005, z) * smooth(0.33, 0.36, y) * (1 - smooth(0.5, 0.53, y)) * smooth(0.006, 0.018, ax) * (1 - smooth(0.1, 0.125, ax)),
  lowerback: (x, y, z, ax) => smooth(0.0, -0.03, z) * smooth(0.04, 0.07, y) * (1 - smooth(0.2, 0.23, y)) * (1 - smooth(0.05, 0.07, ax)),
  chest: (x, y, z, ax) => smooth(0.05, 0.085, z) * smooth(0.3, 0.33, y) * (1 - smooth(0.45, 0.47, y)) * smooth(0.008, 0.02, ax) * (1 - smooth(0.13, 0.15, ax)),
  'delt-front': (x, y, z, ax) => { const d = Math.hypot(ax - 0.165, y - 0.43, z - 0.035); return (1 - smooth(0.05, 0.065, d)) * smooth(0.0, 0.03, z) * smooth(0.12, 0.14, ax); },
  'delt-side': (x, y, z, ax) => { const d = Math.hypot(ax - 0.175, y - 0.43, z - 0.01); return (1 - smooth(0.05, 0.065, d)) * smooth(0.15, 0.17, ax); },
  'delt-rear': (x, y, z, ax) => { const d = Math.hypot(ax - 0.165, y - 0.43, z + 0.02); return (1 - smooth(0.05, 0.065, d)) * smooth(0.0, -0.03, z) * smooth(0.12, 0.14, ax); },
  biceps: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, ...UA); return smooth(0.2, 0.3, r.t) * (1 - smooth(0.82, 0.92, r.t)) * smooth(0.0, 0.02, r.off.z) * (1 - smooth(0.055, 0.075, r.len)); },
  triceps: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, ...UA); return smooth(0.15, 0.25, r.t) * (1 - smooth(0.85, 0.95, r.t)) * smooth(0.0, -0.02, r.off.z) * (1 - smooth(0.055, 0.075, r.len)); },
  abs: (x, y, z, ax) => smooth(0.05, 0.08, z) * smooth(0.03, 0.06, y) * (1 - smooth(0.27, 0.3, y)) * (1 - smooth(0.075, 0.095, ax)),
  obliques: (x, y, z, ax) => smooth(0.0, 0.03, z) * smooth(0.05, 0.08, y) * (1 - smooth(0.24, 0.27, y)) * smooth(0.08, 0.1, ax) * (1 - smooth(0.13, 0.15, ax)),
  glutes: (x, y, z, ax) => smooth(-0.02, -0.045, z) * smooth(-0.16, -0.13, y) * (1 - smooth(0.0, 0.03, y)) * smooth(0.01, 0.025, ax) * (1 - smooth(0.13, 0.15, ax)),
  quads: (x, y, z, ax) => smooth(0.0, 0.04, z) * smooth(-0.36, -0.32, y) * (1 - smooth(-0.1, -0.06, y)) * smooth(0.03, 0.05, ax),
  'hip-flexors': (x, y, z, ax) => smooth(0.02, 0.05, z) * smooth(-0.12, -0.08, y) * (1 - smooth(-0.02, 0.01, y)) * smooth(0.04, 0.06, ax) * (1 - smooth(0.12, 0.14, ax)),
  hamstrings: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, ...UL); return smooth(0.3, 0.42, r.t) * (1 - smooth(0.88, 0.97, r.t)) * smooth(-0.005, -0.025, r.off.z); },
  calves: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, ...LL); return smooth(0.05, 0.15, r.t) * (1 - smooth(0.55, 0.68, r.t)) * smooth(0.0, -0.02, r.off.z); },
  adductors: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, ...UL); return smooth(0.08, 0.2, r.t) * (1 - smooth(0.65, 0.78, r.t)) * smooth(-0.01, -0.03, r.off.x * s); },
  abductors: (x, y, z, ax) => smooth(0.105, 0.13, ax) * smooth(-0.11, -0.08, y) * (1 - smooth(0.02, 0.05, y)) * smooth(0.04, 0.0, z),
  rotator: (x, y, z, ax) => smooth(0.0, -0.04, z) * smooth(0.32, 0.35, y) * (1 - smooth(0.42, 0.44, y)) * smooth(0.05, 0.07, ax) * (1 - smooth(0.12, 0.14, ax)),
  forearms: (x, y, z) => { const s = x >= 0 ? 1 : -1, r = armT(x, y, z, s, [0.31, 0.272, 0.025], [0.42, 0.152, 0.159]); return smooth(0.05, 0.15, r.t) * (1 - smooth(0.85, 0.95, r.t)) * (1 - smooth(0.05, 0.07, r.len)); },
};

/* ---------------- 人体 ---------------- */
// 抚平乳头凸起：用乳头外圈的胸部表面拟合球面，把乳头附近的点投影到球面上，边缘逐渐过渡。
// 乳头位置从 MakeHuman 女性模型量出（约 ±0.103, 0.340, 0.158）。衣服贴着皮肤生成，不处理会透出形状。
function smoothChest(P) {
  const R_IN = 0.016, R_OUT = 0.028, RING = [0.03, 0.045];
  for (const side of [1, -1]) {
    // 在估计位置附近找最突出的点作为乳头中心
    let tip = null;
    for (let i = 0; i < P.length; i += 3) { const x = P[i] * side, y = P[i + 1], z = P[i + 2]; if (Math.hypot(x - 0.103, y - 0.34) < 0.02 && (!tip || z > tip[2])) tip = [x, y, z]; }
    if (!tip) continue;
    // 球面最小二乘拟合：x²+y²+z² = 2ax+2by+2cz+d
    const A = Array.from({ length: 4 }, () => new Float64Array(5));
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i] * side, y = P[i + 1], z = P[i + 2], dd = Math.hypot(x - tip[0], y - tip[1], z - tip[2]);
      if (dd < RING[0] || dd > RING[1] || z < tip[2] - 0.05) continue;
      const row = [2 * x, 2 * y, 2 * z, 1], rhs = x * x + y * y + z * z;
      for (let r = 0; r < 4; r++) { for (let c = 0; c < 4; c++) A[r][c] += row[r] * row[c]; A[r][4] += row[r] * rhs; }
    }
    for (let c = 0; c < 4; c++) { let m = c; for (let r = c + 1; r < 4; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; for (let r = 0; r < 4; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 5; k++) A[r][k] -= f * A[c][k]; } }
    const cx = A[0][4] / A[0][0], cy = A[1][4] / A[1][1], cz = A[2][4] / A[2][2], d0 = A[3][4] / A[3][3], R = Math.sqrt(d0 + cx * cx + cy * cy + cz * cz);
    if (!(R > 0.02 && R < 0.2)) continue;
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i] * side, y = P[i + 1], z = P[i + 2], dd = Math.hypot(x - tip[0], y - tip[1], z - tip[2]);
      if (dd > R_OUT || z < tip[2] - 0.04) continue;
      const vx = x - cx, vy = y - cy, vz = z - cz, l = Math.hypot(vx, vy, vz), w = 1 - smooth(R_IN, R_OUT, dd);
      const nx = cx + (vx / l) * R, ny = cy + (vy / l) * R, nz = cz + (vz / l) * R;
      P[i] = (x + (nx - x) * w) * side; P[i + 1] = y + (ny - y) * w; P[i + 2] = z + (nz - z) * w;
    }
  }
}

const ORANGE = new T.Color(0xed7945), SKIN = new T.Color(0xd8d9da), CLOTH_MUS = new T.Color(0xb4532a);
// side：只给一侧着色（1 = 人的左侧 +X，-1 = 右侧），单侧拉伸用；不传就两侧都着色
export function createFigure(scene, data, { main = [], aux = [], side = 0 } = {}) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(data.position, 3)); g.setAttribute('skinIndex', new T.Uint8BufferAttribute(data.skinIndex, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(data.skinWeight, 4)); g.setIndex(new T.BufferAttribute(data.index, 1));
  if (!data.smoothedChest) { smoothChest(data.position); data.smoothedChest = true; }
  const P = data.position, colors = new Float32Array(P.length), c = new T.Color();
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2], ax = Math.abs(x);
    let h = 0; for (const k of main) h = Math.max(h, MUSCLES[k]?.(x, y, z, ax) || 0); for (const k of aux) h = Math.max(h, (MUSCLES[k]?.(x, y, z, ax) || 0) * 0.45);
    if (side) h *= smooth(-0.015, 0.015, x * side);
    c.copy(SKIN).lerp(ORANGE, h); colors[i] = c.r; colors[i + 1] = c.g; colors[i + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(colors, 3)); g.computeVertexNormals();
  const body = new T.SkinnedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.53, metalness: 0.025 }));
  body.castShadow = true; body.receiveShadow = true; body.frustumCulled = false; scene.add(body);
  const bones = [], byName = {}, defs = {};
  data.bones.forEach((b) => { const bone = new T.Bone(); bone.name = b.name; bone.position.fromArray(b.head); if (b.parent >= 0) bone.position.sub(V(...data.bones[b.parent].head)); bones.push(bone); byName[b.name] = bone; defs[b.name] = b; if (b.parent >= 0) bones[b.parent].add(bone); else body.add(bone); });
  body.bind(new T.Skeleton(bones)); body.updateMatrixWorld(true);
  const rest = new Map(bones.map((b) => [b, b.quaternion.clone()]));
  const v = (a) => V(...a);

  // 衣服
  function garment(clips, base, offset, showMuscles) {
    const s = g.attributes, ind = g.index.array, cache = new Map(), oP = [], oN = [], oC = [], oI = [], oW = [], cc = new T.Color(), cl = new T.Color(base);
    const vx = (i) => { if (cache.has(i)) return cache.get(i); const a = { p: [s.position.getX(i), s.position.getY(i), s.position.getZ(i)], n: [s.normal.getX(i), s.normal.getY(i), s.normal.getZ(i)], c: [s.color.getX(i), s.color.getY(i), s.color.getZ(i)], w: [] }; for (let k = 0; k < 4; k++) a.w.push([s.skinIndex.array[i * 4 + k], s.skinWeight.array[i * 4 + k]]); cache.set(i, a); return a; };
    const lv = (a, b, t) => { const r = { p: [], n: [], c: [], w: [] }; for (let k = 0; k < 3; k++) { r.p[k] = a.p[k] * (1 - t) + b.p[k] * t; r.n[k] = a.n[k] * (1 - t) + b.n[k] * t; r.c[k] = a.c[k] * (1 - t) + b.c[k] * t; } const ws = new Map(); for (const [i, w] of a.w) ws.set(i, (ws.get(i) || 0) + w * (1 - t)); for (const [i, w] of b.w) ws.set(i, (ws.get(i) || 0) + w * t); r.w = [...ws].sort((x, y) => y[1] - x[1]).slice(0, 4); const tt = r.w.reduce((q, x) => q + x[1], 0); r.w = r.w.map(([i, w]) => [i, w / tt]); return r; };
    const emit = (a) => { const n = V(...a.n).normalize(); oP.push(a.p[0] + n.x * offset, a.p[1] + n.y * offset, a.p[2] + n.z * offset); oN.push(n.x, n.y, n.z); const k = showMuscles ? clamp((a.c[0] - a.c[2]) * 1.6, 0, 0.86) : 0; cc.copy(cl).lerp(CLOTH_MUS, (k * k) / 0.86 * 0.75); /* 平方：次要肌群更淡；用深橙色，看起来是布料 */ oC.push(cc.r, cc.g, cc.b); for (let k = 0; k < 4; k++) { oI.push(a.w[k]?.[0] || 0); oW.push(a.w[k]?.[1] || 0); } };
    for (let j = 0; j < ind.length; j += 3) {
      let poly = [vx(ind[j]), vx(ind[j + 1]), vx(ind[j + 2])];
      for (const clip of clips) { const nx = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = clip(a.p), db = clip(b.p); if (da >= 0) nx.push(a); if (da >= 0 !== db >= 0) nx.push(lv(a, b, da / (da - db))); } poly = nx; if (poly.length < 3) break; }
      for (let i = 1; i < poly.length - 1; i++) { emit(poly[0]); emit(poly[i]); emit(poly[i + 1]); }
    }
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(oP, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(oN, 3)); gg.setAttribute('color', new T.Float32BufferAttribute(oC, 3)); gg.setAttribute('skinIndex', new T.Uint8BufferAttribute(oI, 4)); gg.setAttribute('skinWeight', new T.Float32BufferAttribute(oW, 4));
    const m = new T.SkinnedMesh(gg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: T.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; body.add(m); m.bind(body.skeleton, new T.Matrix4()); return m;
  }
  // 工字背运动背心 + 九分紧身裤
  const strap = (ax) => smooth(0.044, 0.056, ax) * (1 - smooth(0.086, 0.098, ax)), center = (ax) => 1 - smooth(0.024, 0.038, ax);
  garment([(p) => p[1] - 0.302, (p) => 0.158 - Math.abs(p[0]), (p) => { const ax = Math.abs(p[0]), w = smooth(-0.015, 0.035, p[2]); const front = 0.418 + 0.118 * strap(ax), back = 0.35 + 0.15 * Math.max(center(ax), strap(ax)); return front * w + back * (1 - w) - p[1]; }], 0x1d3347, 0.0075, true);
  garment([(p) => 0.075 - p[1], (p) => p[1] + 0.64, (p) => 0.26 - Math.abs(p[0])], 0x161c24, 0.0055, true);
  // 头发、鞋、眼睛
  (function hair() { const h = byName.head, hd = defs.head.head; let top = -9; for (let i = 1; i < P.length; i += 3) top = Math.max(top, P[i]); const hm = mat(0x1a1410, 0.7, 0.05), gp = new T.Group(); h.add(gp); gp.position.set(0, -hd[1], -hd[2]); const cap = mesh(new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), hm, gp); cap.scale.set(0.093, 0.1, 0.108); cap.position.set(0, top - 0.088, 0.028); cap.rotation.x = -0.32; const tie = mesh(new T.SphereGeometry(0.02, 16, 12), hm, gp); tie.position.set(0, top - 0.075, -0.085); const tail = mesh(new T.SphereGeometry(1, 24, 18), hm, gp); tail.scale.set(0.032, 0.085, 0.03); tail.position.set(0, top - 0.15, -0.105); tail.rotation.x = 0.25; })();
  for (const s of ['L', 'R']) { const sh = new T.Group(); byName['foot.' + s].add(sh); box(sh, 0.004, -0.062, 0.058, 0.098, 0.022, 0.25, mat(0xe8edf2, 0.66, 0.03)); const up = mesh(new T.SphereGeometry(1, 40, 24), mat(0xb9c8d7, 0.8, 0.02), sh); up.scale.set(0.05, 0.05, 0.125); up.position.set(0.004, -0.028, 0.06); const hl = mesh(new T.SphereGeometry(1, 24, 18), mat(0x203b50, 0.75, 0.02), sh); hl.scale.set(0.045, 0.045, 0.034); hl.position.set(0, -0.018, -0.036); }
  for (const s of ['L', 'R']) { const e = mesh(new T.SphereGeometry(0.0095, 18, 12), mat(0xc4c9cc, 0.42, 0.02), byName['eye.' + s]); e.position.set(s === 'L' ? 0.001 : -0.001, 0.001, 0.011); e.castShadow = false; }

  // 手：静止时的基准轴
  const handRest = {};
  for (const s of ['L', 'R']) { const fw = v(defs['metacarpal2.' + s].tail).sub(v(defs['wrist.' + s].head)).normalize(), ac = v(defs['finger2-1.' + s].head).sub(v(defs['finger5-1.' + s].head)).normalize(); ac.addScaledVector(fw, -ac.dot(fw)).normalize(); handRest[s] = { fw, ac, nm: V().crossVectors(ac, fw).normalize() }; }
  const restHip = v(defs['upperleg01.L'].head).add(v(defs['upperleg01.R'].head)).multiplyScalar(0.5);
  const len = (a, b) => v(defs[b].head).distanceTo(v(defs[a].head));
  const L = { upper: len('upperarm01.L', 'lowerarm01.L'), fore: len('lowerarm01.L', 'wrist.L'), thigh: len('upperleg01.L', 'lowerleg01.L'), shin: len('lowerleg01.L', 'foot.L') };

  const fig = {
    body, byName, defs, L,
    update: () => body.updateMatrixWorld(true),
    P: (name) => byName[name].getWorldPosition(V()),
    worldQ: (name) => byName[name].getWorldQuaternion(new T.Quaternion()),
    reset() { bones.forEach((b) => b.quaternion.copy(rest.get(b))); body.position.set(0, 0, 0); body.quaternion.identity(); fig.update(); },
    setGQ(name, q) { const b = byName[name], pq = b.parent.getWorldQuaternion(new T.Quaternion()); b.quaternion.copy(pq.invert()).multiply(q); b.updateWorldMatrix(false, true); },
    // 整体朝向：forward 为胸口朝向，up 为头顶方向；hipPos 为两髋中点的世界坐标
    place(hipPos, forward = V(0, 0, 1), up = V(0, 1, 0)) {
      const f = forward.clone().normalize(), u = up.clone().addScaledVector(f, -up.dot(f)).normalize(), r = V().crossVectors(u, f);
      body.quaternion.copy(basisQ(r, u, f)); body.position.copy(hipPos).sub(restHip.clone().applyQuaternion(body.quaternion)); fig.update();
    },
    // 脊柱：flex>0 前屈（低头含胸），<0 后伸；side 侧屈；twist 扭转（弧度，分布到 5 节）
    spine(flex = 0, side = 0, twist = 0) {
      const w = { spine05: 0.28, spine04: 0.24, spine03: 0.2, spine02: 0.16, spine01: 0.12 };
      for (const [n, k] of Object.entries(w)) byName[n].quaternion.copy(rest.get(byName[n])).multiply(new T.Quaternion().setFromEuler(new T.Euler(flex * k, twist * k, side * k)));
      fig.update();
    },
    neck(flex = 0, twist = 0) { for (const n of ['neck01', 'neck02']) byName[n].quaternion.setFromEuler(new T.Euler(flex * 0.5, twist * 0.5, 0)); fig.update(); },
    // 肩胛：elev>0 上提；retract>0 后缩（弧度）
    scapula(side, elev = 0, retract = 0) { const x = side === 'L' ? 1 : -1; byName['clavicle.' + side].quaternion.setFromEuler(new T.Euler(0, x * retract, x * elev)); fig.update(); },
    // 腿：给出大腿、小腿的世界方向
    leg(side, thighDir, shinDir) {
      const seg = (n1, n2, end, dir) => { const q = qBetween(v(defs[end].head).sub(v(defs[n1].head)), dir); fig.setGQ(n1, q); if (n2) fig.setGQ(n2, q); };
      seg('upperleg01.' + side, 'upperleg02.' + side, 'lowerleg01.' + side, thighDir); seg('lowerleg01.' + side, 'lowerleg02.' + side, 'foot.' + side, shinDir); fig.update();
    },
    // 脚：forward 为脚尖方向，up 为脚背法线（平放时为 +Y）
    foot(side, forward = V(0, 0, 1), up = V(0, 1, 0)) { const f = forward.clone().normalize(), u = up.clone().addScaledVector(f, -up.dot(f)).normalize(); fig.setGQ('foot.' + side, basisQ(V().crossVectors(u, f), u, f)); fig.update(); },
    // 手臂 IK：腕部目标 + 肘部朝向（pole），hand = { fingers: 手指方向（默认沿前臂）, palm: 掌心朝向 }
    arm(side, wrist, pole, hand = {}) {
      const n1 = 'upperarm01.' + side, n2 = 'upperarm02.' + side, n3 = 'lowerarm01.' + side, n4 = 'lowerarm02.' + side, n5 = 'wrist.' + side;
      const S = fig.P(n1), d = wrist.clone().sub(S), dist = Math.min(d.length(), L.upper + L.fore - 0.004); d.normalize();
      const al = (L.upper ** 2 - L.fore ** 2 + dist * dist) / (2 * dist), ht = Math.sqrt(Math.max(0, L.upper ** 2 - al * al)), pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
      const E = S.clone().addScaledVector(d, al).addScaledVector(pl, ht), qu = qBetween(v(defs[n3].head).sub(v(defs[n1].head)), E.clone().sub(S)); fig.setGQ(n1, qu); fig.setGQ(n2, qu);
      const aE = fig.P(n3), W = S.clone().addScaledVector(d, dist), fa = W.clone().sub(aE).normalize(), qf = qBetween(v(defs[n5].head).sub(v(defs[n3].head)), fa); fig.setGQ(n3, qf); fig.setGQ(n4, qf);
      fig.hand(side, hand.fingers || fa, hand.palm || V(0, 0, 1)); fig.update();
    },
    hand(side, fingers, palm) {
      const r = handRest[side], fw = fingers.clone().normalize(), pm = palm.clone().addScaledVector(fw, -palm.dot(fw)).normalize(), nm = side === 'L' ? pm.clone().negate() : pm, ac = V().crossVectors(fw, nm).normalize();
      fig.setGQ('wrist.' + side, new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(ac, fw, nm).multiply(new T.Matrix4().makeBasis(r.ac, r.fw, r.nm).invert())));
    },
    // 手指：curl 0 张开 ~ 1 握拳；thumb 0..1
    fingers(side, curl = 1, thumb = 0.6) {
      const ac = handRest[side].ac, sg = side === 'L' ? 1 : -1;
      for (let f = 2; f <= 5; f++) for (let j = 1; j <= 3; j++) { const b = byName['finger' + f + '-' + j + '.' + side]; if (b) b.quaternion.setFromAxisAngle(ac, [-0.95, -1.1, -0.7][j - 1] * curl * sg); }
      for (let j = 1; j <= 3; j++) { const b = byName['finger1-' + j + '.' + side]; if (b) b.quaternion.setFromAxisAngle(ac, -[0.7, 0.55, 0.45][j - 1] * thumb * sg); }
    },
    // 握点：手指根部掌心一侧（握杠、握哑铃的位置）
    grip(side) {
      const f2 = fig.P('finger2-1.' + side), f5 = fig.P('finger5-1.' + side), k3 = fig.P('finger3-1.' + side), fw = k3.clone().sub(fig.P('wrist.' + side)).normalize(), ac = f2.clone().sub(f5).normalize();
      const palm = V().crossVectors(ac, fw).normalize().multiplyScalar(side === 'L' ? -1 : 1);
      return { p: k3.clone().addScaledVector(palm, 0.024).addScaledVector(fw, 0.006), palm, fw, ac };
    },
    // 拇指尖伸向目标点（CCD）
    thumbTo(side, target) {
      const tip = 'finger1-3.' + side, df = defs[tip];
      for (let it = 0; it < 6; it++) for (let j = 3; j >= 1; j--) {
        const nm = 'finger1-' + j + '.' + side, b = byName[nm]; fig.update();
        const end = v(df.tail).sub(v(df.head)).applyMatrix4(byName[tip].matrixWorld), jt = fig.P(nm); let q = qBetween(end.clone().sub(jt), target.clone().sub(jt)); const ang = 2 * Math.acos(Math.min(1, Math.abs(q.w)));
        if (ang > 0.35) q = new T.Quaternion().slerp(q, 0.35 / ang);
        fig.setGQ(nm, q.multiply(b.getWorldQuaternion(new T.Quaternion())));
      }
      fig.update();
    },
    // 把整个人体平移，让某个关节落到指定世界坐标
    shiftTo(name, worldPos) { const d = worldPos.clone().sub(fig.P(name)); body.position.add(d); fig.update(); },
  };
  fig.fingers('L', 0.15, 0.2); fig.fingers('R', 0.15, 0.2);
  return fig;
}

/* ---------------- 动作节奏 ---------------- */
// 一个循环 4.2 秒：准备 → 发力(0.06–0.36) → 顶峰(–0.52) → 还原(–0.95)
export const CYCLE = 4200;
export function activation(t) { if (t < 0.06) return 0; if (t < 0.36) return smooth(0.06, 0.36, t); if (t < 0.52) return 1; if (t < 0.95) return 1 - smooth(0.52, 0.95, t); return 0; }
export function phaseIndex(t) { return t < 0.06 || t >= 0.95 ? 0 : t < 0.36 ? 1 : t < 0.52 ? 2 : 3; }
