// 招财猫（哑铃外旋，Cuban rotation 的外旋部分）：站姿，双手各握一只轻哑铃；
// 上臂向两侧抬到与肩同高（略在身体前方，肩胛骨平面），手肘 90°。
// a=0 前臂指向前方、与地面平行，掌心朝下 → a=1 以上臂为轴把前臂向上转到竖直，掌心朝前；上臂高度和位置始终不变
import { V, deg, dumbbell, setAlong, floorMat, lerp, smooth } from '../engine.js';

export default {
  view: { yaw: 2.15, pitch: 0.2, radius: 3.3, target: [0, 1.05, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.45, 0.14], rear: [Math.PI, 0.2] },
  phases: ['准备', '向上外旋', '顶端', '慢慢转回'],
  build({ scene, fig }) {
    const lean = deg(3);
    const stand = () => {
      fig.place(V(0, 0.83, 0), V(0, -Math.sin(lean), Math.cos(lean)), V(0, Math.cos(lean), Math.sin(lean)));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.045, -1, 0.04), V(x * 0.01, -1, -0.03)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const dbs = { L: dumbbell(scene, 0.034), R: dumbbell(scene, 0.034) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    const FWD = deg(12);      // 上臂略在身体前方（肩胛骨平面）
    const ABD = deg(90);      // 上臂与躯干夹角：约与肩同高

    return (a) => {
      stand();
      fig.spine(-deg(2)); fig.neck(-lean * 0.6);
      for (const s of ['L', 'R']) fig.scapula(s, -deg(3), deg(5)); // 沉肩、肩胛微收，整组不变
      const phi = lerp(0, deg(90), smooth(0, 1, a));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        // 上臂方向 h（水平略向前、略低于肩），前臂在垂直于 h 的平面内绕 h 转动
        const h = V(x * Math.cos(FWD) * Math.sin(ABD), -Math.cos(ABD), Math.sin(FWD) * Math.sin(ABD)).normalize();
        const E = S.clone().addScaledVector(h, fig.L.upper);
        const f0 = V(0, 0, 1).addScaledVector(h, -h.z).normalize();             // 前臂朝前
        const u0 = V().crossVectors(f0, h).multiplyScalar(x).normalize();         // 前臂朝上（与 h、f0 垂直）
        if (u0.y < 0) u0.negate();
        const F = f0.clone().multiplyScalar(Math.cos(phi)).addScaledVector(u0, Math.sin(phi));
        const W = E.clone().addScaledVector(F, fig.L.fore);
        const palm = u0.clone().multiplyScalar(-Math.cos(phi)).addScaledVector(f0, Math.sin(phi)); // 掌心：朝下 → 朝前
        fig.arm(s, W, E.clone().sub(S), { palm });
      }
      for (const s of ['L', 'R']) {
        const g = fig.grip(s);
        const c = g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275);
        setAlong(dbs[s], c.clone().addScaledVector(g.ac, -0.012), g.ac);
        fig.thumbTo(s, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
