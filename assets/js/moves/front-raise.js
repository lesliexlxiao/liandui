// 哑铃前平举：站姿，躯干保持稳定不晃动；哑铃置于大腿前方、掌心朝向身体（正握）
// → 手臂向前抬到约与肩同高，肘微屈，掌心朝下
import { V, deg, dumbbell, setAlong, floorMat, lerp } from '../engine.js';

export default {
  view: { yaw: 0.75, pitch: 0.14, radius: 3.3, target: [0, 0.98, 0.12] },
  views: { side: [Math.PI / 2, 0.1], front: [0.15, 0.12], rear: [Math.PI - 0.5, 0.14] },
  phases: ['准备', '前平举', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.035, -1, 0.04), V(x * 0.01, -1, -0.04)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.1, 1.0, 1.2);
    const dbs = { L: dumbbell(scene), R: dumbbell(scene) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);

    return (a) => {
      stand();
      fig.spine(0); fig.neck(0);
      for (const s of ['L', 'R']) fig.scapula(s, -deg(2), deg(2)); // 沉肩、肩胛稳定
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const th = lerp(deg(19), deg(88), a);
        const fwd = V(x * 0.03, 0, 1).normalize(), down = V(0, -1, 0);
        const R = lerp(0.415, 0.405, a);
        const w = S.clone().addScaledVector(fwd, R * Math.sin(th)).addScaledVector(down, R * Math.cos(th));
        // 掌心朝向身体 → 朝下（跟随手臂一起转）
        const palm = fwd.clone().multiplyScalar(-Math.cos(th)).addScaledVector(down, Math.sin(th));
        fig.arm(s, w, palm.clone().add(V(x * 0.6, 0, 0)), { palm });
      }
      for (const s of ['L', 'R']) {
        const g = fig.grip(s);
        // 引擎的 grip.p 位于握拳时近节指骨上（手柄会穿进手指）：把手柄中心移到掌心（向掌心方向 1.5cm、向手腕 2.75cm），
        // 四指半握 0.7 正好包住手柄；轴线沿 grip.ac，并略向小指侧居中避免手压到铃片
        const c = g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275);
        setAlong(dbs[s], c.clone().addScaledVector(g.ac, -0.012), g.ac);
        fig.thumbTo(s, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
