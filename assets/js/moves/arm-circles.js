// 手臂绕环：站立，双脚与肩同宽，双臂向两侧平举、手臂伸直、掌心朝下。
// a 从 0 到 1：以肩为圆心、手为笔尖，由小到大向前画两圈（a=0 正好是侧平举，圈的半径从 0 长到最大）；
// 动画还原段（a 从 1 回到 0）正好是倒着画，也就是由大到小向后画圈
import { V, deg, floorMat, lerp } from '../engine.js';

const TURNS = 2;            // a 从 0 到 1 画几圈
const CONE = deg(32);       // 最大一圈：手臂偏离水平侧平举的角度

export default {
  view: { yaw: 0.55, pitch: 0.12, radius: 3.5, target: [0, 1.05, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.08, 0.1], rear: [Math.PI - 0.4, 0.14] },
  phases: ['侧平举', '向前绕圈', '最大一圈', '向后绕圈'],
  // 绕环要匀速：一个循环 9 秒，前一半匀速向前绕 2 圈，后一半匀速向后绕 2 圈，约 2 秒一圈
  cycle: 9000,
  timing: {
    activation: (t) => (t < 0.05 ? 0 : t < 0.5 ? (t - 0.05) / 0.45 : t < 0.55 ? 1 : t < 1 ? 1 - (t - 0.55) / 0.45 : 0),
    phaseIndex: (t) => (t < 0.05 ? 0 : t < 0.5 ? 1 : t < 0.55 ? 2 : 3),
  },
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0), V(0, 0, 1), V(0, 1, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.06, -1, 0.02), V(x * 0.02, -1, -0.02)); fig.foot(s, V(x * 0.12, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    fig.fingers('L', 0.08, 0.15); fig.fingers('R', 0.08, 0.15);
    const R = (fig.L.upper + fig.L.fore) * 0.985;

    return (a) => {
      stand();
      fig.spine(-deg(1)); fig.neck(0);
      for (const s of ['L', 'R']) fig.scapula(s, -deg(3), deg(2)); // 沉肩，不耸肩
      const th = Math.PI * 2 * TURNS * a, r = Math.tan(CONE) * a;
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        // 侧平举方向 h（略在身体前方）；偏移 = r·(cosθ·上 + sinθ·前)：从上方往前、往下、往后再回到上方 → 向前画圈
        const h = V(x, -0.02, 0.06).normalize();
        const d = h.clone().addScaledVector(V(0, 1, 0), r * Math.cos(th)).addScaledVector(V(0, 0, 1), r * Math.sin(th)).normalize();
        const w = S.clone().addScaledVector(d, R);
        const palm = V(0, -1, 0).addScaledVector(d, d.y); // 掌心朝下（垂直于手臂）
        fig.arm(s, w, V(0, -0.4, -1), { palm, fingers: d });
      }
    };
  },
};
