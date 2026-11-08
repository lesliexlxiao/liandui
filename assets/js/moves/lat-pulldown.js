// 高位下拉：坐姿，面朝 +Z 的器械立柱；正握宽杠，从头顶拉到上胸
import { V, deg, box, rod, mesh, M, weightStack, placeRod } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: -2.55, pitch: 0.16, radius: 4.1, target: [0, 1.2, 0.25] },
  views: { rear: [-2.55, 0.16], side: [-Math.PI / 2, 0.1], front: [-0.62, 0.14] },
  phases: ['准备', '下拉', '底部收紧', '慢慢还原'],
  build({ scene, fig }) {
    const sit = () => {
      fig.place(V(0, 0.56, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.07, -0.27, 0.96), V(x * 0.02, -0.985, 0.15)); fig.foot(s); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    sit();
    const hip = fig.P('upperleg01.L'), knee = fig.P('lowerleg01.L');
    // 器械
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
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-0.36, 0, 0], [0.36, 0, 0], 0.013);
    for (const s of [-1, 1]) { rod(bar, [s * 0.36, 0, 0], [s * 0.56, -0.075, 0], 0.013); rod(bar, [s * 0.4, -0.015, 0], [s * 0.55, -0.071, 0], 0.019, M.rubber); }
    const hook = mesh(new T.TorusGeometry(0.016, 0.004, 8, 16), M.chrome, bar); hook.position.set(0, 0.022, 0);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    let rest = null;

    // a：动作进度 0..1；opt.scap：单独控制沉肩（讲解“先沉肩”时用）
    return (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : Math.min(1, a / 0.3);
      sit();
      fig.spine(-deg(8 + 5 * a)); fig.neck(deg(8 + 5 * a) * 0.6);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.byName['clavicle.' + s].quaternion.setFromEuler(new T.Euler(0, x * (0.04 + 0.16 * a), x * (0.16 - 0.2 * dep - 0.06 * a))); }
      fig.update();
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const top = V(x * 0.3, S.y + 0.4, S.z + 0.07), bot = V(x * 0.3, S.y - 0.03, S.z + 0.13), w = top.lerp(bot, a); w.z += 0.06 * Math.sin(Math.PI * a);
        fig.arm(s, w, V(x * 0.9, -1, -0.3 + 0.8 * a), { palm: V(0, 0, 1) });
      }
      // 正握：手指方向沿前臂，四指扣向掌心；横杠落在掌心前方
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      for (const [s, g] of [['L', gL], ['R', gR]]) fig.thumbTo(s, V(g.p.x, bar.position.y, bar.position.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      const ca = V(0, pulleyY - 0.058, pulleyZ), cb = bar.position.clone().add(V(0, 0.03, 0));
      placeRod(cable, ca, cb); const L = ca.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.6);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, pulleyY - 0.055, colZ));
    };
  },
};
