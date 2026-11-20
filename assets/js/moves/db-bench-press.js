// 平板哑铃卧推：仰卧在平凳上（头朝 -Z），双脚踩地；双手各握一只哑铃，掌心朝脚的方向。
// a=0 哑铃在胸口两侧（上臂与身体约 45°、前臂竖直）→ a=1 推到胸口正上方，手臂接近伸直（两只哑铃不相碰）
import { V, deg, lerp, smooth, flatBench, dumbbell, setAlong } from '../engine.js';

export default {
  view: { yaw: 0.62, pitch: 0.5, radius: 2.9, target: [0, 0.66, -0.05] },
  views: { side: [Math.PI / 2, 0.2], front: [0.15, 0.3], rear: [-2.5, 0.42] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    const B = 0.44, TILT = deg(3.4), HIP = V(0, B + 0.1, 0.24), SPREAD = deg(45);
    const lie = () => {
      // 仰卧：头朝 -Z，臀和上背贴住凳面
      fig.place(HIP, V(0, Math.cos(TILT), -Math.sin(TILT)), V(0, -Math.sin(TILT), -Math.cos(TILT)));
      fig.spine(-deg(4)); fig.neck(deg(4));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.3, -0.3, 0.9).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy));
        const A = V(K.x + x * 0.04, 0.068, K.z), hz = Math.sqrt(Math.max(0, h * h - 0.04 * 0.04)); A.z = K.z - hz;
        fig.leg(s, th, A.clone().sub(K));
        fig.foot(s, V(x * 0.3, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.03, 0.12); // 肩胛后缩下沉，贴住凳面
    };
    lie();
    flatBench(scene, 0, -0.06, B, 1.18);
    const dbs = { L: dumbbell(scene, 0.055), R: dumbbell(scene, 0.055) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    // 手柄中心放在掌心（grip.p 在近节指骨上，直接用会让手柄穿进手指）
    const hold = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const ELB_DROP = 0.13; // 起始时肘略低于肩（在凳面两侧往下一点）

    return (a) => {
      lie();
      const t = smooth(0, 1, a);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        // 起始：上臂与躯干约 45°（向脚的方向斜下），前臂竖直，哑铃在胸口两侧
        const hz = Math.sqrt(Math.max(0, fig.L.upper ** 2 - ELB_DROP ** 2));
        const E0 = V(S.x + x * hz * Math.sin(SPREAD), S.y - ELB_DROP, S.z + hz * Math.cos(SPREAD));
        const W0 = E0.clone().add(V(0, fig.L.fore, 0));
        // 终点：胸口正上方（略偏脚的方向），手臂接近伸直，两只哑铃间隔几厘米
        const W1 = V(x * 0.15, S.y + (fig.L.upper + fig.L.fore) * 0.96, S.z + 0.06);
        const W = W0.clone().lerp(W1, t);
        fig.arm(s, W, E0.clone().sub(S).lerp(V(x, 0, 0.3), t * 0.5), { fingers: V(0, 1, 0), palm: V(0, 0, 1) });
        const g = fig.grip(s), c = hold(s);
        const ax = g.ac.clone(); ax.y *= 0.3; // 哑铃保持接近水平（手掌指根连线本身略斜）
        setAlong(dbs[s], c.clone().addScaledVector(g.ac, -0.012), ax);
        fig.thumbTo(s, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
