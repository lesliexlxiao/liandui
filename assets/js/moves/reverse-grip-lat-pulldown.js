// 反手高位下拉：器械同高位下拉；反手（掌心朝向自己）握杠，握距与肩同宽；
// 从头顶手臂伸直，手肘向下、贴近身体两侧往后，把杠拉到上胸
import { V, deg, box, rod, mesh, M, weightStack, placeRod, smooth, MUSCLES } from '../engine.js';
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
  view: { yaw: -2.55, pitch: 0.16, radius: 4.1, target: [0, 1.2, 0.25] },
  views: { rear: [-2.55, 0.16], side: [-Math.PI / 2, 0.1], front: [-0.62, 0.14] },
  phases: ['准备', '下拉', '底部收紧', '慢慢还原'],
  build({ scene, fig }) {
    fixArmTint(fig, 'reverse-grip-lat-pulldown');
    const sit = () => {
      fig.place(V(0, 0.56, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.07, -0.27, 0.96), V(x * 0.02, -0.985, 0.15)); fig.foot(s); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    sit();
    const hip = fig.P('upperleg01.L'), knee = fig.P('lowerleg01.L');
    // 器械（同高位下拉）
    const seatTop = hip.y - 0.085;
    box(scene, 0, seatTop - 0.045, hip.z + 0.02, 0.42, 0.09, 0.42, M.pad); box(scene, 0, seatTop - 0.11, hip.z + 0.02, 0.43, 0.03, 0.44);
    box(scene, 0, (seatTop - 0.12) / 2, hip.z + 0.02, 0.06, seatTop - 0.12, 0.06); box(scene, 0, 0.03, 0.35, 0.62, 0.06, 1.35, M.dark);
    const colZ = knee.z + 0.42;
    for (const x of [-0.24, 0.24]) box(scene, x, 1.17, colZ, 0.06, 2.3, 0.08);
    box(scene, 0, 2.33, colZ, 0.56, 0.07, 0.1); box(scene, 0, 0.1, colZ, 0.56, 0.08, 0.32, M.dark);
    const stack = weightStack(scene, 0, colZ, 10, 3);
    const kneeY = knee.y + 0.115, kneeZ = knee.z - 0.07;
    rod(scene, [-0.24, kneeY, kneeZ], [0.24, kneeY, kneeZ], 0.055, M.pad); rod(scene, [0, kneeY, kneeZ], [0, kneeY, colZ - 0.05], 0.022, M.graphite);
    const pulleyZ = hip.z + 0.02, pulleyY = 2.24;
    box(scene, 0, 2.33, (colZ + pulleyZ) / 2, 0.08, 0.07, colZ - pulleyZ + 0.12);
    for (const z of [pulleyZ, colZ]) { const p = mesh(new T.CylinderGeometry(0.06, 0.06, 0.04, 28), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, pulleyY, z); }
    rod(scene, [0, pulleyY + 0.058, pulleyZ], [0, pulleyY + 0.058, colZ], 0.0035);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 同一根下拉杠：反手握在中间直段，两端弯把空着
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-0.36, 0, 0], [0.36, 0, 0], 0.013);
    for (const s of [-1, 1]) { rod(bar, [s * 0.36, 0, 0], [s * 0.56, -0.075, 0], 0.013); rod(bar, [s * 0.4, -0.015, 0], [s * 0.55, -0.071, 0], 0.019, M.rubber); }
    const hook = mesh(new T.TorusGeometry(0.016, 0.004, 8, 16), M.chrome, bar); hook.position.set(0, 0.022, 0);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    let rest = null;
    // 引擎的手臂 IK 不带前臂旋转：反手时整圈扭转都落在手腕上（手腕会拧细）。
    // 绕过：把扭转按比例分给前臂两节骨骼，再把手腕的世界朝向还原。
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
      let th = Math.atan2(fa.dot(V().crossVectors(zero, now)), zero.dot(now));
      // 反手需要的扭转接近 180°，atan2 会在 ±180° 处跳变；左右手各固定在一侧取值，动画中途不翻转
      if (s === 'L' && th < -0.5) th += 2 * Math.PI; if (s === 'R' && th > 0.5) th -= 2 * Math.PI;
      const R = (k) => new T.Quaternion().setFromAxisAngle(fa, th * k);
      fig.setGQ('lowerarm01.' + s, R(k1).multiply(q1)); fig.setGQ('lowerarm02.' + s, R(k2).multiply(q2)); fig.setGQ('wrist.' + s, qW); fig.update();
      return th;
    };

    // a：0 手臂伸直在头顶 → 1 杠到上胸；opt.scap：单独控制沉肩
    const update = (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : smooth(0, 0.3, a);
      sit();
      fig.spine(-deg(6 + 6 * a)); fig.neck(deg(6 + 6 * a) * 0.6);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.byName['clavicle.' + s].quaternion.setFromEuler(new T.Euler(0, x * (0.03 + 0.14 * a), x * (0.16 - 0.2 * dep - 0.06 * a))); }
      fig.update();
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const top = V(x * 0.2, S.y + 0.42, S.z + 0.06), bot = V(x * 0.2, S.y - 0.07, S.z + 0.15), w = top.lerp(bot, a); w.z += 0.12 * Math.sin(Math.PI * Math.min(1, a * 1.15));
        // 肘尖：手在头顶时朝前，拉下来后朝下、贴着身体两侧往后
        fig.arm(s, w, V(x * 0.18, -0.2 - 0.8 * a, 1 - 1.35 * a), { palm: V(0, 0.15 * a, -1) });
        fixTwist(s);
      }
      // 反手：掌心朝自己，四指从前方绕过横杠
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      for (const [s, g] of [['L', gL], ['R', gR]]) fig.thumbTo(s, V(g.p.x, bar.position.y, bar.position.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      const ca = V(0, pulleyY - 0.058, pulleyZ), cb = bar.position.clone().add(V(0, 0.03, 0));
      placeRod(cable, ca, cb); const L = ca.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.6);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, pulleyY - 0.055, colZ));
    };
    update(0);
    return update;
  },
};
