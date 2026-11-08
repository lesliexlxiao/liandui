// 直臂下压：站立面朝高位滑轮（+Z），微屈髋；直杠正握，手臂近乎伸直（肘微屈），从头前方弧线压到大腿前
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, smooth } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: -2.45, pitch: 0.24, radius: 4.3, target: [0, 1.05, 0.5] },
  views: { rear: [-2.45, 0.24], side: [-Math.PI / 2, 0.08], front: [-0.7, 0.16] },
  phases: ['准备', '下压', '底部收紧', '慢慢还原'],
  build({ scene, fig }) {
    const lean = deg(22);
    const fwd = V(0, -Math.sin(lean), Math.cos(lean)), up = V(0, Math.cos(lean), Math.sin(lean));
    const stand = () => {
      fig.place(V(0, 0.8, 0), fwd, up);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.05, -0.95, 0.24), V(x * 0.01, -0.985, -0.17)); fig.foot(s, V(x * 0.12, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    const toeZ = fig.P('toe1-1.L').z;
    // 器械：单立柱高位滑轮 + 配重
    const colZ = toeZ + 1.12, pulleyY = 2.12, pulleyZ = colZ - 0.3;
    for (const x of [-0.24, 0.24]) box(scene, x, 1.12, colZ, 0.06, 2.24, 0.08);
    box(scene, 0, 2.22, colZ, 0.56, 0.07, 0.1); box(scene, 0, 0.1, colZ, 0.56, 0.08, 0.32, M.dark);
    box(scene, 0, 0.03, colZ - 0.1, 0.62, 0.06, 0.6, M.dark);
    const stack = weightStack(scene, 0, colZ, 10, 3);
    box(scene, 0, 2.22, (colZ + pulleyZ) / 2, 0.08, 0.07, colZ - pulleyZ + 0.12);
    for (const z of [pulleyZ, colZ]) { const p = mesh(new T.CylinderGeometry(0.06, 0.06, 0.04, 28), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, pulleyY, z); }
    box(scene, 0.035, pulleyY + 0.02, pulleyZ, 0.012, 0.16, 0.14); box(scene, -0.035, pulleyY + 0.02, pulleyZ, 0.012, 0.16, 0.14);
    rod(scene, [0, pulleyY + 0.058, pulleyZ], [0, pulleyY + 0.058, colZ], 0.0035);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 直杠（沿 X），中间旋转挂钩
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-0.33, 0, 0], [0.33, 0, 0], 0.0135);
    for (const s of [-1, 1]) { rod(bar, [s * 0.15, 0, 0], [s * 0.31, 0, 0], 0.0155, M.graphite); rod(bar, [s * 0.33, 0, 0], [s * 0.345, 0, 0], 0.02, M.dark); }
    const hook = mesh(new T.CylinderGeometry(0.02, 0.02, 0.05, 16), M.chrome, bar); hook.position.set(0, 0, 0);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    const R = 0.433, phi0 = deg(24), phi1 = deg(-78);
    let rest = null;

    // a：0 杠在头前方 → 1 压到大腿前；opt.scap：只做沉肩（手臂保持起始位）
    const update = (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : smooth(0, 0.3, a);
      stand();
      fig.spine(deg(2) - deg(4) * a); fig.neck(-deg(14));
      for (const s of ['L', 'R']) fig.scapula(s, 0.1 - 0.17 * dep - 0.03 * a, 0.02 + 0.06 * dep);
      const phi = lerp(phi0, phi1, a);
      const dir = V(0, Math.sin(phi), Math.cos(phi)), back = V(0, -Math.cos(phi), Math.sin(phi));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, Sh = fig.P('upperarm01.' + s), ox = 0.045;
        const w = Sh.clone().addScaledVector(V(x, 0, 0), ox).addScaledVector(dir, Math.sqrt(R * R - ox * ox));
        fig.arm(s, w, back.clone().addScaledVector(V(x, 0, 0), 0.8), { palm: back });
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      const pull = V(0, pulleyY - 0.05, pulleyZ).sub(bar.position).normalize();
      for (const [s, g] of [['L', gL], ['R', gR]]) fig.thumbTo(s, V(g.p.x, bar.position.y, bar.position.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      const ca = V(0, pulleyY - 0.058, pulleyZ), cb = bar.position.clone().addScaledVector(pull, 0.03);
      hook.position.copy(pull).multiplyScalar(0.02); hook.quaternion.setFromUnitVectors(V(0, 1, 0), pull);
      placeRod(cable, ca, cb); const L = ca.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.4);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, pulleyY - 0.055, colZ));
    };
    update(0); // 先在起始位记录绳长基准
    return update;
  },
};
