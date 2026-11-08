// 俯身哑铃飞鸟（反向飞鸟）：屈髋俯身、背部平直、膝微屈；哑铃垂于肩下、掌心相对
// → 肘微屈，双臂向两侧抬起到大致与躯干平齐，肩胛后缩，掌心朝下
import { V, deg, dumbbell, setAlong, floorMat, lerp } from '../engine.js';

export default {
  view: { yaw: -2.45, pitch: 0.42, radius: 3.0, target: [0, 0.85, 0.15] },
  views: { side: [-Math.PI / 2, 0.08], front: [0.55, 0.2], rear: [Math.PI, 0.5] },
  phases: ['准备', '向两侧打开', '顶峰收紧', '慢慢下放'],
  build({ scene, fig }) {
    const phi = deg(58); // 躯干前倾角（与竖直方向）
    const pose = () => {
      fig.place(V(0, 0.8, 0), V(0, -Math.sin(phi), Math.cos(phi)), V(0, Math.cos(phi), Math.sin(phi)));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.04, -0.9, 0.44), V(x * 0.01, -1, -0.16)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    pose();
    floorMat(scene, 0, 0.1, 1.0, 1.4);
    const dbs = { L: dumbbell(scene), R: dumbbell(scene) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);

    return (a) => {
      pose();
      fig.spine(deg(6)); fig.neck(-deg(12));
      for (const s of ['L', 'R']) fig.scapula(s, 0, lerp(-deg(4), deg(9), a)); // 起始肩胛自然前伸 → 顶峰后缩
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const th = lerp(deg(6), deg(88), a);
        const lat = V(x, 0, 0), down = V(0, -1, 0);
        const R = lerp(0.432, 0.435, a);
        const w = S.clone().addScaledVector(lat, R * Math.sin(th)).addScaledVector(down, R * Math.cos(th));
        const palm = lat.clone().multiplyScalar(-Math.cos(th)).addScaledVector(down, Math.sin(th));
        const pole = lat.clone().multiplyScalar(Math.cos(th)).add(V(0, Math.sin(th), 0)).add(V(0, 0, -0.15));
        fig.arm(s, w, pole, { palm });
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
