// 哑铃地板卧推：仰卧在垫子上（头朝 +Z），屈膝、双脚踩地；双手各握一只哑铃，掌心朝脚的方向。
// a=0 上臂和手肘贴在地面（上臂与身体约 45°），前臂竖直 → a=1 把哑铃推到胸口正上方，手臂接近伸直
import { V, deg, dumbbell, setAlong, floorMat, lerp, smooth } from '../engine.js';

function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}

const MAT = 0.012;
const HIP_Y = 0.097;       // 仰卧时髋关节中点高度（臀部压在垫子上）
const TILT = deg(0.5);
const ELB_Y = MAT + 0.04;  // 手肘贴地时肘关节中心高度
const SPREAD = deg(45);    // 上臂与躯干夹角

export default {
  view: { yaw: 0.95, pitch: 0.42, radius: 2.7, target: [0, 0.2, 0.3] },
  views: { side: [Math.PI / 2, 0.08], front: [2.5, 0.4], rear: [0.35, 0.35] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.2, 0.8, 1.9);
    const sides = [['L', -1], ['R', 1]]; // 仰卧头朝 +Z 时人的左侧在 -X
    const ankY = 0.068 + MAT, hipAnk = Math.hypot(fig.L.thigh, fig.L.shin) * 0.98;
    const dbs = { L: dumbbell(scene, 0.05), R: dumbbell(scene, 0.05) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);

    const pose = () => {
      fig.place(V(0, HIP_Y, 0), V(0, Math.cos(TILT), Math.sin(TILT)), V(0, -Math.sin(TILT), Math.cos(TILT)));
      fig.spine(-deg(2)); fig.neck(deg(4));
      for (const [sd] of sides) fig.scapula(sd, -0.03, 0.08); // 肩胛后缩下沉，贴住地面
      // 腿：屈膝，脚掌平踩垫子，膝朝上
      for (const [sd, x] of sides) {
        const Hp = fig.P('upperleg01.' + sd), dy = Hp.y - ankY;
        const A = V(Hp.x + x * 0.06, ankY, Hp.z - Math.sqrt(hipAnk * hipAnk - dy * dy));
        const K = joint2(Hp, A, fig.L.thigh, fig.L.shin, V(x * 0.15, 1, 0));
        fig.leg(sd, K.clone().sub(Hp), A.clone().sub(K)); fig.foot(sd, V(x * 0.12, 0, -1), V(0, 1, 0));
      }
    };

    return (a) => {
      pose();
      const t = smooth(0, 1, a);
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd);
        // 起始：肘贴地，上臂与躯干约 45°，前臂竖直
        const dy = S.y - ELB_Y, hz = Math.sqrt(Math.max(0, fig.L.upper ** 2 - dy * dy));
        const E0 = V(S.x + x * hz * Math.sin(SPREAD), ELB_Y, S.z - hz * Math.cos(SPREAD));
        const W0 = E0.clone().add(V(0, fig.L.fore, 0));
        // 终点：胸口正上方，手臂接近伸直，两只哑铃间隔几厘米
        const W1 = V(x * 0.15, S.y + (fig.L.upper + fig.L.fore) * 0.96, S.z - 0.07);
        const W = W0.clone().lerp(W1, t);
        fig.arm(sd, W, E0.clone().sub(S), { fingers: V(0, 1, 0), palm: V(0, 0, -1) });
        const g = fig.grip(sd);
        const c = g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275);
        setAlong(dbs[sd], c.clone().addScaledVector(g.ac, -0.012), g.ac);
        fig.thumbTo(sd, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
