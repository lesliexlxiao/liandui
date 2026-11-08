// 单臂哑铃划船：左膝、左手撑平凳，右脚踩地；背部平直接近水平（头朝 +Z，胸口朝下）
// 右手对握哑铃：手臂在肩下自然垂直 → 屈肘向上向后把哑铃拉到髋旁，肩胛后缩
import { V, deg, box, rod, mesh, M, dumbbell, setAlong, flatBench, lerp, smooth } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: -1.95, pitch: 0.5, radius: 3.4, target: [0, 0.6, 0.2] },
  views: { rear: [-2.6, 0.55], side: [-Math.PI / 2, 0.12], front: [-0.6, 0.22] },
  phases: ['准备', '拉起', '顶峰收紧', '慢慢下放'],
  build({ scene, fig }) {
    const benchTop = 0.4, tilt = deg(10);
    const fwd = V(0, -Math.cos(tilt), Math.sin(tilt)), up = V(0, Math.sin(tilt), Math.cos(tilt));
    const kneePos = V(0.11, benchTop + 0.046, 0.05);
    const thighL = V(0.02, -0.87, -0.5).normalize(); // 左大腿 髋→膝：向下、略向后
    // 右腿两段 IK：髋 → 地面踝点，膝朝前外
    const legIK = (s, H, A, pole) => {
      const a = fig.L.thigh, b = fig.L.shin, d = A.clone().sub(H), dist = Math.min(d.length(), a + b - 0.002); d.normalize();
      const al = (a * a - b * b + dist * dist) / (2 * dist), ht = Math.sqrt(Math.max(0, a * a - al * al)), pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
      const K = H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
      fig.leg(s, K.clone().sub(H), H.clone().addScaledVector(d, dist).sub(K));
    };
    const pose = () => {
      fig.place(V(0, 0.77, 0), fwd, up);
      fig.leg('L', thighL, V(0.0, -0.06, -1)); fig.foot('L', V(0, -0.25, -1), V(0, -1, -0.25));
      fig.shiftTo('lowerleg01.L', kneePos);
      const H = fig.P('upperleg01.R');
      legIK('R', H, V(-0.3, 0.068, H.z - 0.06), V(-0.4, 0.2, 1)); fig.foot('R', V(-0.28, 0, 1));
    };
    pose();
    const S0 = fig.P('upperarm01.L');
    const handPos = V(S0.x + 0.015, benchTop + 0.028, S0.z + 0.03);
    const benchX = 0.135, bz0 = fig.P('foot.L').z - 0.12, bz1 = handPos.z + 0.2;
    flatBench(scene, benchX, (bz0 + bz1) / 2, benchTop, bz1 - bz0);
    const db = dumbbell(scene, 0.05);
    fig.fingers('L', 0.08, 0.15); fig.fingers('R', 1, 0.6);

    // a：0 手臂垂直悬垂 → 1 哑铃拉到髋旁；opt.scap：只做右肩胛后缩（手臂保持起始位）
    return (a, opt = {}) => {
      const ret = opt.scap !== undefined ? opt.scap : smooth(0, 0.35, a);
      pose();
      fig.spine(-deg(3), 0, -deg(4) * a); fig.neck(-deg(6));
      fig.scapula('L', 0.02, 0.0);
      fig.scapula('R', -0.03 * ret, -0.12 + 0.3 * ret + 0.04 * a);
      // 支撑手：掌心贴凳面，手指朝前（头的方向）
      fig.arm('L', handPos, V(0.6, 0, -1), { fingers: V(0.05, 0, 1), palm: V(0, -1, 0) });
      // 划船手
      const S = fig.P('upperarm01.R');
      const w0 = S.clone().add(V(0.005, -0.43, 0.0));
      const w1 = S.clone().add(V(-0.055, -0.15, -0.27));
      const w = w0.lerp(w1, smooth(0, 1, a));
      w.y -= 0.03 * Math.sin(Math.PI * a); w.x -= 0.02 * Math.sin(Math.PI * a);
      fig.arm('R', w, V(-0.2, 0.7, -1), { palm: V(1, 0, 0) });
      const g = fig.grip('R');
      setAlong(db, g.p, g.ac);
      fig.thumbTo('R', g.p.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
    };
  },
};
