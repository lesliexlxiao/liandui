// 俯卧撑：脚尖撑在瑜伽垫上，双手略宽于肩、位于胸口下方，头到脚跟一条直线
// a=0 底部（胸口接近地面，肘与躯干约 45°）→ a=1 顶部（手臂伸直）
import { V, deg, lerp, floorMat } from '../engine.js';

export default {
  view: { yaw: 1.05, pitch: 0.1, radius: 3.0, target: [0, 0.28, -0.1] },
  views: { side: [Math.PI / 2, 0.06], front: [0.32, 0.2], rear: [2.45, 0.22] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    const MAT = 0.012, toeP = V(0, MAT, -0.72), WRIST_Y = MAT + 0.032, HAND_X = 0.2;
    const shift = (d) => { fig.body.position.add(d); fig.update(); };
    const toeTip = (s) => fig.byName['foot.' + s].localToWorld(V(0.004, -0.066, 0.17));
    // 身体整体绕脚尖转动：theta 为身体与地面的夹角
    const plank = (theta) => {
      const up = V(0, Math.sin(theta), Math.cos(theta)), fwd = V(0, -Math.cos(theta), Math.sin(theta));
      fig.place(V(0, 1, 0), fwd, up);
      fig.spine(0); fig.neck(-deg(6));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, d = up.clone().negate().add(V(x * 0.035, 0, 0));
        fig.leg(s, d, d.clone().add(V(-x * 0.012, 0, 0)));
        // 踝关节中立偏背屈：脚尖踩垫子，脚底朝后
        fig.foot(s, fwd.clone().addScaledVector(up, 0.12), up);
      }
      const t = toeTip('L').add(toeTip('R')).multiplyScalar(0.5);
      shift(toeP.clone().sub(t));
    };
    const shoulderMid = () => fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    const solve = (f, target, lo = deg(-2), hi = deg(35)) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; };
    // 1) 手放在顶部姿势时肩的正下方（略宽于肩）
    const Larm = fig.L.upper + fig.L.fore;
    const th0 = solve((t) => { plank(t); return shoulderMid().y; }, WRIST_Y + Larm - 0.01);
    plank(th0);
    const handZ = shoulderMid().z - 0.03;
    const hands = { L: V(HAND_X, WRIST_Y, handZ), R: V(-HAND_X, WRIST_Y, handZ) };
    // 2) 顶部：手臂接近伸直；底部：胸口离地约 5 cm
    const thTop = solve((t) => { plank(t); return fig.P('upperarm01.L').distanceTo(hands.L); }, Larm - 0.008);
    const thBot = solve((t) => { plank(t); return shoulderMid().y; }, 0.185);
    floorMat(scene, 0, -0.08, 0.75, 2.0);
    fig.fingers('L', 0.05, 0.15); fig.fingers('R', 0.05, 0.15);

    return (a) => {
      plank(lerp(thBot, thTop, a));
      // 底部肩胛后缩，顶部前伸
      for (const s of ['L', 'R']) fig.scapula(s, 0.02, lerp(0.14, -0.08, a));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1;
        fig.arm(s, hands[s], V(x * 0.75, 0.55, -0.55), { fingers: V(x * 0.18, 0, 1), palm: V(0, -1, 0) });
      }
    };
  },
};
