// 哑铃侧平举：站姿，双脚与髋同宽、膝微屈、上身略前倾；
// 哑铃垂于体侧掌心相对 → 以肘带动向两侧抬到约与肩同高（肘微屈、不耸肩），掌心转为朝下
import { V, deg, M, dumbbell, setAlong, floorMat, lerp } from '../engine.js';

export default {
  view: { yaw: 0.5, pitch: 0.14, radius: 3.3, target: [0, 1.0, 0.05] },
  views: { side: [Math.PI / 2, 0.1], front: [0.12, 0.12], rear: [Math.PI - 0.35, 0.14] },
  phases: ['准备', '侧平举', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    const lean = deg(9);
    const stand = () => {
      fig.place(V(0, 0.83, 0), V(0, -Math.sin(lean), Math.cos(lean)), V(0, Math.cos(lean), Math.sin(lean)));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.035, -1, 0.07), V(x * 0.01, -1, -0.06)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const dbs = { L: dumbbell(scene), R: dumbbell(scene) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    const fwd = deg(22); // 肩胛骨平面：手臂略在身体前方

    return (a) => {
      stand();
      fig.spine(deg(2)); fig.neck(-lean * 0.8);
      for (const s of ['L', 'R']) fig.scapula(s, -deg(2), deg(2) + deg(3) * a); // 沉肩，不耸肩
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const th = lerp(deg(13), deg(86), a);
        const h = V(x * Math.cos(fwd), 0, Math.sin(fwd)), down = V(0, -1, 0);
        const R = lerp(0.415, 0.405, a);
        const w = S.clone().addScaledVector(h, R * Math.sin(th)).addScaledVector(down, R * Math.cos(th));
        w.z += 0.03 * (1 - a);
        const palm = h.clone().multiplyScalar(-Math.cos(th)).addScaledVector(down, Math.sin(th));
        fig.arm(s, w, V(x * 0.15, 0.35 * a, -1), { palm });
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
