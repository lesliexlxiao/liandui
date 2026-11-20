// 绳索直杆下压（肱三头肌）：站在绳索塔前，高位滑轮挂短直杆；正握、握距约与肩同宽；
// 上臂贴在身体两侧不动，身体微微前倾；前臂从约与地面平行处，把杆压到大腿前方、手臂伸直
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, MUSCLES, smooth } from '../engine.js';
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
  view: { yaw: -2.45, pitch: 0.22, radius: 4.0, target: [0, 1.05, 0.3] },
  views: { rear: [-2.45, 0.22], side: [-Math.PI / 2, 0.08], front: [-1.0, 0.18] },
  phases: ['准备', '下压', '底部伸直', '慢慢还原'],
  build({ scene, fig }) {
    fixArmTint(fig, 'triceps-pushdown');
    const lean = deg(10);
    const fwd = V(0, -Math.sin(lean), Math.cos(lean)), up = V(0, Math.cos(lean), Math.sin(lean));
    const stand = () => {
      fig.place(V(0, 0.8, 0), fwd, up);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.06, -0.99, 0.1), V(x * 0.01, -0.995, -0.08)); fig.foot(s, V(x * 0.12, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    const S0 = fig.P('upperarm01.L');
    // 上臂方向（世界坐标）：贴着身体两侧，略向前
    const upperDir = (x) => V(x * 0.06, -1, 0.1).normalize();
    const E0 = S0.clone().addScaledVector(upperDir(1), fig.L.upper);
    // 器械：绳索塔（双立柱 + 顶部横梁 + 伸出的滑轮臂 + 配重块）
    const pulleyZ = E0.z + 0.17, colZ = pulleyZ + 0.45, pulleyY = 2.12;
    for (const x of [-0.24, 0.24]) box(scene, x, 1.12, colZ, 0.06, 2.24, 0.08);
    box(scene, 0, 2.22, colZ, 0.56, 0.07, 0.1); box(scene, 0, 0.1, colZ, 0.56, 0.08, 0.32, M.dark);
    box(scene, 0, 0.03, colZ - 0.05, 0.62, 0.06, 0.5, M.dark);
    const stack = weightStack(scene, 0, colZ, 10, 3);
    box(scene, 0, 2.22, (colZ + pulleyZ) / 2, 0.08, 0.07, colZ - pulleyZ + 0.12);
    for (const z of [pulleyZ, colZ]) { const p = mesh(new T.CylinderGeometry(0.06, 0.06, 0.04, 28), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, pulleyY, z); }
    box(scene, 0.035, pulleyY + 0.02, pulleyZ, 0.012, 0.16, 0.14); box(scene, -0.035, pulleyY + 0.02, pulleyZ, 0.012, 0.16, 0.14);
    rod(scene, [0, pulleyY + 0.058, pulleyZ], [0, pulleyY + 0.058, colZ], 0.0035);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 短直杆（沿局部 X），中间旋转挂钩
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-0.26, 0, 0], [0.26, 0, 0], 0.0135);
    for (const s of [-1, 1]) { rod(bar, [s * 0.08, 0, 0], [s * 0.24, 0, 0], 0.0155, M.graphite); rod(bar, [s * 0.26, 0, 0], [s * 0.275, 0, 0], 0.02, M.dark); }
    const hook = mesh(new T.CylinderGeometry(0.02, 0.02, 0.05, 16), M.chrome, bar);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    // 前臂角度（相对水平，向上为正）：起点略高于水平，终点与上臂成一直线
    const phi0 = deg(18), phi1 = deg(-79);
    let rest = null;

    const update = (a) => {
      stand();
      fig.spine(deg(3)); fig.neck(-deg(6));
      for (const s of ['L', 'R']) fig.scapula(s, -0.06, 0.06);
      const phi = lerp(phi0, phi1, a);
      const fa = V(0, Math.sin(phi), Math.cos(phi)), palm = V(0, -Math.cos(phi), Math.sin(phi));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, Sh = fig.P('upperarm01.' + s);
        const E = Sh.clone().addScaledVector(upperDir(x), fig.L.upper);
        const w = E.clone().addScaledVector(fa, fig.L.fore);
        // 肘尖朝后：上臂固定在身体两侧，只有前臂绕肘转
        fig.arm(s, w, E.clone().sub(Sh).addScaledVector(V(0, 0, -1), 0.02), { palm });
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      bar.quaternion.setFromUnitVectors(V(1, 0, 0), gL.p.clone().sub(gR.p).normalize());
      for (const [s, g] of [['L', gL], ['R', gR]]) fig.thumbTo(s, g.p.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      const ca = V(0, pulleyY - 0.058, pulleyZ), pull = ca.clone().sub(bar.position).normalize();
      const cb = bar.position.clone().addScaledVector(pull, 0.03);
      const pl = pull.clone().applyQuaternion(bar.quaternion.clone().invert()); hook.position.copy(pl).multiplyScalar(0.02); hook.quaternion.setFromUnitVectors(V(0, 1, 0), pl);
      placeRod(cable, ca, cb); const L = ca.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.6);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, pulleyY - 0.055, colZ));
    };
    update(0);
    return update;
  },
};
