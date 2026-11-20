// 宽握坐姿划船：坐姿划船器（同坐姿绳索划船），换长直杆；正握、握距比肩宽；
// 手臂伸直挺胸 → 把杆拉到下胸/上腹，手肘向两侧外展（上臂与身体约 60–75°），肩胛往中间收；上身基本直立
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, smooth, MUSCLES } from '../engine.js';
import { BY_ID } from '../data/meta.js';
const T = window.THREE;

// 引擎里肱二头肌 / 肱三头肌的着色区域只按“投影到上臂轴线”判断，没有限制离手臂的距离，
// 会把躯干（背阔肌一带、腹部两侧）也染上颜色。这里按蒙皮权重只保留手臂上的部分，重算身体和衣服的顶点色。
function fixArmTint(fig, id) {
  const ex = BY_ID[id], armZone = (k) => k === 'biceps' || k === 'triceps';
  if (!ex || ![...ex.main, ...ex.aux].some(armZone)) return;
  const isArm = fig.body.skeleton.bones.map((b) => /^(upperarm|lowerarm|wrist|finger|metacarpal)/.test(b.name));
  const SKIN = new T.Color(0xd8d9da), ORANGE = new T.Color(0xed7945), CLOTH = new T.Color(0xb4532a), c = new T.Color();
  const armW = (g, i) => { let w = 0; for (let k = 0; k < 4; k++) if (isArm[g.attributes.skinIndex.array[i * 4 + k]]) w += g.attributes.skinWeight.array[i * 4 + k]; return w; };
  const heat = (g, i) => {
    const p = g.attributes.position.array, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], aw = armW(g, i); let h = 0;
    for (const [list, k] of [[ex.main, 1], [ex.aux, 0.45]]) for (const m of list) { const f = MUSCLES[m]; if (f) h = Math.max(h, f(x, y, z, Math.abs(x)) * k * (armZone(m) ? smooth(0.35, 0.75, aw) : 1)); }
    return h;
  };
  const g = fig.body.geometry, C = g.attributes.color;
  for (let i = 0; i < C.count; i++) { c.copy(SKIN).lerp(ORANGE, heat(g, i)); C.setXYZ(i, c.r, c.g, c.b); }
  C.needsUpdate = true;
  // 衣服的颜色是创建时按身体颜色混出来的：找出底色，被染过的顶点按新的强度重混
  for (const m of fig.body.children) {
    const gg = m.isSkinnedMesh && m.geometry.attributes.color && m.geometry; if (!gg) continue;
    const D = gg.attributes.color; let base = 0;
    for (let i = 1; i < D.count; i++) if (D.getX(i) - D.getZ(i) < D.getX(base) - D.getZ(base)) base = i;
    const b = new T.Color(D.getX(base), D.getY(base), D.getZ(base)), b0 = b.r - b.b;
    for (let i = 0; i < D.count; i++) {
      if (D.getX(i) - D.getZ(i) <= b0 + 1e-4) continue;
      c.copy(SKIN).lerp(ORANGE, heat(gg, i)); const k = Math.min(0.86, Math.max(0, (c.r - c.b) * 1.6));
      c.copy(b).lerp(CLOTH, ((k * k) / 0.86) * 0.75); D.setXYZ(i, c.r, c.g, c.b);
    }
    D.needsUpdate = true;
  }
}

export default {
  view: { yaw: -2.3, pitch: 0.42, radius: 4.2, target: [0, 0.72, 0.5] },
  views: { rear: [-2.3, 0.42], side: [-Math.PI / 2, 0.1], front: [-0.75, 0.22] },
  phases: ['准备', '划船', '顶峰夹背', '慢慢还原'],
  build({ scene, fig }) {
    fixArmTint(fig, 'wide-grip-cable-row');
    const seatTop = 0.43, hipY = seatTop + 0.085;
    const shinDir = V(0, -0.36, 1).normalize(), toe = V(0, shinDir.z, -shinDir.y).normalize();
    const top = V().crossVectors(V(1, 0, 0), toe).normalize(); if (top.z > 0) top.negate();
    const fwd = (th) => V(0, -Math.sin(th), Math.cos(th)), upv = (th) => V(0, Math.cos(th), Math.sin(th));
    const sit = (th) => {
      fig.place(V(0, hipY, 0), fwd(th), upv(th));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.07, 0.03, 1), V(x * 0.01, shinDir.y, shinDir.z)); fig.foot(s, toe, top); }
    };
    sit(0);
    const hip = fig.P('upperleg01.L'), ank = fig.P('foot.L'), ankR = fig.P('foot.R');

    // 器械（同坐姿绳索划船）
    const benchZ0 = hip.z - 0.45, benchZ1 = ank.z - 0.22;
    box(scene, 0, seatTop - 0.045, (benchZ0 + benchZ1) / 2, 0.34, 0.09, benchZ1 - benchZ0, M.pad);
    box(scene, 0, seatTop - 0.11, (benchZ0 + benchZ1) / 2, 0.2, 0.04, benchZ1 - benchZ0 - 0.04);
    for (const z of [benchZ0 + 0.1, benchZ1 - 0.1]) box(scene, 0, (seatTop - 0.13) / 2, z, 0.07, seatTop - 0.13, 0.07);
    const colZ = ank.z + 0.62;
    box(scene, 0, 0.025, (benchZ0 + colZ) / 2 + 0.1, 0.5, 0.05, colZ - benchZ0 + 0.4, M.dark);
    for (const [, A] of [['L', ank], ['R', ankR]]) {
      const g = new T.Group(); scene.add(g);
      g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), toe, top));
      g.position.copy(A).addScaledVector(toe, 0.06).addScaledVector(top, -0.092);
      box(g, 0, 0, 0, 0.15, 0.3, 0.025, M.rubber); box(g, 0, -0.02, -0.025, 0.1, 0.24, 0.03, M.graphite);
      const base = g.position.clone().addScaledVector(top, -0.04); rod(scene, base, V(base.x, 0.05, base.z + 0.05), 0.022, M.graphite);
    }
    const plateZ = ank.z + 0.08;
    box(scene, 0, (ank.y + 0.1) / 2, plateZ + 0.06, 0.08, ank.y + 0.1, 0.08);
    const pulleyY = ank.y + 0.04, pulleyZ = plateZ;
    const pul = mesh(new T.CylinderGeometry(0.055, 0.055, 0.035, 28), M.rubber, scene); pul.rotation.z = Math.PI / 2; pul.position.set(0, pulleyY, pulleyZ);
    box(scene, 0.035, pulleyY, pulleyZ + 0.02, 0.012, 0.13, 0.12); box(scene, -0.035, pulleyY, pulleyZ + 0.02, 0.012, 0.13, 0.12);
    for (const x of [-0.24, 0.24]) box(scene, x, 1.0, colZ, 0.06, 2.0, 0.08);
    box(scene, 0, 2.0, colZ, 0.56, 0.07, 0.12); box(scene, 0, 0.1, colZ, 0.56, 0.08, 0.32, M.dark);
    const stack = weightStack(scene, 0, colZ, 10, 3);
    const topPY = 1.92, backZ = colZ + 0.16;
    for (const z of [colZ, backZ]) { const p = mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 24), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, topPY, z); }
    const bp = mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 24), M.rubber, scene); bp.rotation.z = Math.PI / 2; bp.position.set(0, 0.1, backZ);
    rod(scene, [0, topPY + 0.05, colZ], [0, topPY + 0.05, backZ], 0.0035);
    rod(scene, [0, topPY, backZ + 0.05], [0, 0.1, backZ + 0.05], 0.0035);
    rod(scene, [0, 0.05, backZ], [0, 0.05, pulleyZ], 0.0035);
    rod(scene, [0, 0.05, pulleyZ], [0, pulleyY - 0.05, pulleyZ], 0.0035);
    box(scene, 0, 0.06, (pulleyZ + backZ) / 2, 0.1, 0.03, backZ - pulleyZ, M.dark);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 长直杆（沿局部 X）：两侧橡胶握把，中间挂钩
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-0.5, 0, 0], [0.5, 0, 0], 0.0135);
    for (const s of [-1, 1]) { rod(bar, [s * 0.2, 0, 0], [s * 0.44, 0, 0], 0.0165, M.rubber); rod(bar, [s * 0.5, 0, 0], [s * 0.515, 0, 0], 0.02, M.dark); }
    const hook = mesh(new T.SphereGeometry(0.018, 14, 10), M.chrome, scene);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    let rest = null;
    // 引擎的手臂 IK 不带前臂旋转，手腕朝向变化大时会拧细；把扭转分给前臂两节骨骼，再还原手腕
    const restAc = {};
    for (const s of ['L', 'R']) {
      const d = fig.defs, fw = V(...d['metacarpal2.' + s].tail).sub(V(...d['wrist.' + s].head)).normalize();
      restAc[s] = V(...d['finger2-1.' + s].head).sub(V(...d['finger5-1.' + s].head)); restAc[s].addScaledVector(fw, -restAc[s].dot(fw)).normalize();
    }
    const fixTwist = (s, k1 = 0.35, k2 = 0.8) => {
      const fa = fig.P('wrist.' + s).sub(fig.P('lowerarm01.' + s)).normalize();
      const qW = fig.worldQ('wrist.' + s), q1 = fig.worldQ('lowerarm01.' + s), q2 = fig.worldQ('lowerarm02.' + s);
      const pr = (v) => v.addScaledVector(fa, -v.dot(fa)).normalize();
      const now = pr(restAc[s].clone().applyQuaternion(qW)), zero = pr(restAc[s].clone().applyQuaternion(q2));
      const th = Math.atan2(fa.dot(V().crossVectors(zero, now)), zero.dot(now));
      const R = (k) => new T.Quaternion().setFromAxisAngle(fa, th * k);
      fig.setGQ('lowerarm01.' + s, R(k1).multiply(q1)); fig.setGQ('lowerarm02.' + s, R(k2).multiply(q2)); fig.setGQ('wrist.' + s, qW); fig.update();
    };

    // a：0 手臂前伸 → 1 拉到下胸/上腹；opt.scap：只做肩胛后缩（手臂保持起始位）
    const update = (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : smooth(0, 0.4, a);
      const th = deg(lerp(6, 0, smooth(0, 0.6, a)));
      sit(th);
      fig.spine(-deg(5 + 3 * dep)); fig.neck(deg(4));
      for (const s of ['L', 'R']) fig.scapula(s, -0.03 * dep, -0.12 + 0.3 * dep + 0.05 * a);
      const f = fwd(th), u = upv(th);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, Sh = fig.P('upperarm01.' + s), X = V(x, 0, 0);
        const w0 = Sh.clone().addScaledVector(X, 0.12).addScaledVector(f, 0.43).addScaledVector(u, -0.15);
        const w1 = Sh.clone().addScaledVector(X, 0.13).addScaledVector(f, 0.07).addScaledVector(u, -0.13);
        const w = w0.lerp(w1, a).addScaledVector(u, -0.02 * Math.sin(Math.PI * a));
        // 肘尖朝外、朝后：上臂向两侧外展
        fig.arm(s, w, X.clone().addScaledVector(f, -0.5).addScaledVector(u, -0.8));
        // 正握：掌心朝下，手指方向去掉左右分量，让手掌横在杆上
        const fa = fig.P('wrist.' + s).sub(fig.P('lowerarm01.' + s)); fa.x = 0; fa.normalize();
        fig.hand(s, fa, u.clone().negate()); fig.update();
        fixTwist(s);
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(V(1, 0, 0), gL.p.clone().sub(gR.p).normalize());
      for (const [s, g] of [['L', gL], ['R', gR]]) fig.thumbTo(s, g.p.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      const cb = V(0, pulleyY + 0.05, pulleyZ), pull = cb.clone().sub(bar.position).normalize();
      const A = bar.position.clone().addScaledVector(pull, 0.03);
      hook.position.copy(A);
      placeRod(cable, A, cb); const L = A.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.45);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, topPY - 0.05, colZ));
    };
    update(0);
    return update;
  },
};
