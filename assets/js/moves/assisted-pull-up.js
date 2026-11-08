// 辅助引体向上（器械）：双膝跪在助力垫上（屈膝、小腿向后），正握头顶把手（略宽于肩）
// a=0 手臂伸直悬垂 → a=1 下巴过把手、胸口迎向把手；跪垫随身体上升，配重片随之下降
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, smooth } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: -2.6, pitch: 0.1, radius: 5.0, target: [0, 1.38, 0.1] },
  views: { rear: [-2.6, 0.1], side: [-Math.PI / 2, 0.06], front: [-0.62, 0.1] },
  phases: ['准备', '拉起', '顶峰停顿', '慢慢下放'],
  build({ scene, fig }) {
    const barY = 2.12, barZ = 0, gx = 0.27, colZ = 0.52, stackZ = colZ + 0.34;
    const d0 = 0.455, d1 = 0.15; // 肩关节中点在把手下方的距离：悬垂 / 顶峰
    const fwd = (l) => V(0, Math.sin(l), Math.cos(l)), upv = (l) => V(0, Math.cos(l), -Math.sin(l));
    const grips = { L: V(gx, barY, barZ), R: V(-gx, barY, barZ) };

    // 摆出身体：躯干后仰 lean、肩胛 dep（沉肩）；肩关节中点放到 Sm
    const body = (a, dep) => {
      const lean = deg(lerp(2, 13, smooth(0.2, 1, a)));
      fig.place(V(0, 1, 0), fwd(lean), upv(lean));
      fig.spine(-deg(2 + 9 * smooth(0.3, 1, a))); fig.neck(-deg(4 * a));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.byName['clavicle.' + s].quaternion.setFromEuler(new T.Euler(0, x * (0.04 + 0.14 * a), x * (0.17 - 0.24 * dep - 0.04 * a))); }
      fig.update();
      const mu = deg(10 - 6 * a);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.06, -Math.cos(mu), Math.sin(mu)), V(x * 0.01, -0.02, -1)); fig.foot(s, V(0, -0.5, -1), V(0, -1, 0.5)); }
      const t = smooth(0, 1, a);
      const Sm = V(0, barY - lerp(d0, d1, t), barZ - lerp(0.03, 0.14, t));
      const L = fig.P('upperarm01.L'), R = fig.P('upperarm01.R'), mid = L.clone().add(R).multiplyScalar(0.5);
      fig.shiftTo('upperarm01.L', L.add(Sm.sub(mid)));
    };
    // 手臂：握点精确落在把手上（迭代修正腕部目标）
    const arms = (a) => {
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, G = grips[s], w = G.clone().add(V(-x * 0.01, -0.08, -0.02)), pole = V(x * 0.9, -1, 0.15 + 0.25 * a);
        for (let i = 0; i < 4; i++) { fig.arm(s, w, pole, { palm: V(0, 0.15, 1) }); w.add(G.clone().sub(fig.grip(s).p)); }
      }
    };
    const padOf = () => { const kL = fig.P('lowerleg01.L'), kR = fig.P('lowerleg01.R'); return V(0, (kL.y + kR.y) / 2 - 0.05, (kL.z + kR.z) / 2 - 0.07); };

    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    body(1, 1); const padTop1 = padOf().y;
    body(0, 0); const padTop0 = padOf().y;

    // 器械框架
    box(scene, 0, 0.03, 0.4, 1.2, 0.06, 1.3, M.dark);
    for (const x of [-0.52, 0.52]) box(scene, x, 1.19, colZ, 0.07, 2.38, 0.08);
    box(scene, 0, 2.38, colZ, 1.12, 0.08, 0.1);
    for (const x of [-1, 1]) {
      // 头顶把手：外侧连到框架，内侧留空，头能从中间穿过
      rod(scene, [x * 0.18, barY, barZ], [x * 0.37, barY, barZ], 0.015, M.chrome);
      rod(scene, [x * 0.2, barY, barZ], [x * 0.35, barY, barZ], 0.019, M.rubber);
      rod(scene, [x * 0.37, barY, barZ], [x * 0.48, barY + 0.1, barZ + 0.1], 0.016, M.graphite);
      rod(scene, [x * 0.48, barY + 0.1, barZ + 0.1], [x * 0.52, barY + 0.1, colZ], 0.016, M.graphite);
      const cap = mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 16), M.dark, scene); cap.rotation.z = Math.PI / 2; cap.position.set(x * 0.17, barY, barZ);
    }
    // 中柱 + 滑车 + 跪垫
    box(scene, 0, 0.92, colZ, 0.07, 1.84, 0.07);
    const carriage = box(scene, 0, 0, colZ - 0.06, 0.13, 0.22, 0.07);
    const padG = new T.Group(); scene.add(padG);
    box(padG, 0, -0.035, 0, 0.44, 0.07, 0.2, M.pad); box(padG, 0, -0.08, 0, 0.36, 0.025, 0.16);
    const lever = rod(scene, [0, 0, 0], [0, 1, 0], 0.024, M.graphite);
    // 配重塔
    for (const x of [-0.24, 0.24]) box(scene, x, 1.0, stackZ, 0.06, 2.0, 0.08);
    box(scene, 0, 2.0, stackZ, 0.56, 0.07, 0.12); box(scene, 0, 0.1, stackZ, 0.56, 0.08, 0.32, M.dark);
    box(scene, 0, 1.97, (colZ + stackZ) / 2, 0.08, 0.06, stackZ - colZ + 0.1);
    const stack = weightStack(scene, 0, stackZ, 10, 3);
    const pY = 1.9;
    for (const z of [colZ, stackZ]) { const p = mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 24), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, pY, z); }
    rod(scene, [0, pY + 0.05, colZ], [0, pY + 0.05, stackZ], 0.0035);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);

    // a：0 悬垂 → 1 下巴过把手；opt.scap：只做沉肩（手臂伸直、身体被肩胛带起几厘米）
    return (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : smooth(0, 0.25, a);
      body(a, dep); arms(a);
      for (const s of ['L', 'R']) { const g = fig.grip(s); fig.thumbTo(s, grips[s].clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
      const pad = padOf();
      padG.position.copy(pad);
      carriage.position.y = pad.y - 0.07;
      placeRod(lever, V(0, pad.y - 0.07, pad.z + 0.08), V(0, pad.y - 0.07, colZ - 0.06));
      placeRod(cable, V(0, pad.y + 0.04, colZ - 0.05), V(0, pY, colZ - 0.05));
      stack.set(0.04 + (padTop1 - pad.y) * 0.8);
      placeRod(stackCable, V(0, stack.topY(), stackZ), V(0, pY - 0.05, stackZ));
    };
  },
};
