// 上斜俯卧撑：双手撑在平凳靠近身体一侧的边缘，比肩略宽；脚尖着地，从头到脚跟一条直线。
// 平凳横放在身体前方（长边沿 X）。a=0 顶端：手臂伸直 → a=1 底部：胸口降到接近凳子边缘
import { V, deg, lerp, box, M } from '../engine.js';

// 横放的平凳：中心 (0, z)，顶面高 top，长度沿 X；返回靠近身体一侧的上边缘 z
function crossBench(parent, z, top = 0.44, len = 1.15, w = 0.3) {
  box(parent, 0, top - 0.04, z, len, 0.08, w, M.pad); box(parent, 0, top - 0.1, z, len * 0.92, 0.04, w * 0.5, M.graphite);
  for (const dx of [-len / 2 + 0.12, len / 2 - 0.12]) { box(parent, dx, (top - 0.12) / 2, z, 0.06, top - 0.12, 0.06, M.graphite); box(parent, dx, 0.02, z, 0.08, 0.04, w * 1.4, M.dark); }
  return z - w / 2;
}

export default {
  view: { yaw: 1.2, pitch: 0.08, radius: 3.2, target: [0, 0.5, -0.15] },
  views: { side: [Math.PI / 2, 0.08], front: [0.4, 0.25], rear: [2.45, 0.25] },
  phases: ['准备', '下放', '底部', '推起'],
  build({ scene, fig }) {
    const TOP = 0.44, BENCH_Z = 0.42, toeP = V(0, 0, -0.95), HAND_X = 0.21, ARM_TILT = -0.12;
    const edgeZ = crossBench(scene, BENCH_Z, TOP);
    const WRIST_Y = TOP + 0.032, handZ = edgeZ + 0.07; // 手掌平放在凳面，掌根离边缘几厘米
    const shift = (d) => { fig.body.position.add(d); fig.update(); };
    const toeTip = (s) => fig.byName['foot.' + s].localToWorld(V(0.004, -0.066, 0.17));
    // 身体整体绕脚尖转动：theta 为身体与地面的夹角
    const plank = (theta) => {
      const up = V(0, Math.sin(theta), Math.cos(theta)), fwd = V(0, -Math.cos(theta), Math.sin(theta));
      fig.place(V(0, 1, 0), fwd, up);
      fig.spine(0); fig.neck(-deg(4));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, d = up.clone().negate().add(V(x * 0.035, 0, 0));
        fig.leg(s, d, d.clone().add(V(-x * 0.012, 0, 0)));
        fig.foot(s, fwd.clone().addScaledVector(up, 0.12), up); // 脚尖踩地，脚底朝后
      }
      const t = toeTip('L').add(toeTip('R')).multiplyScalar(0.5);
      shift(toeP.clone().sub(t));
    };
    const shoulderMid = () => fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    const solve = (f, target, lo = deg(5), hi = deg(70)) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; };
    const Larm = fig.L.upper + fig.L.fore;
    const hands = { L: V(HAND_X, WRIST_Y, handZ), R: V(-HAND_X, WRIST_Y, handZ) };
    // 脚尖位置：让顶端时手臂大致垂直于身体（手略在肩的前方，ARM_TILT 为手臂方向在身体纵轴上的分量）
    const topTheta = () => solve((t) => { plank(t); return fig.P('upperarm01.L').distanceTo(hands.L); }, Larm - 0.008);
    {
      let lo = -1.4, hi = -0.5;
      for (let i = 0; i < 30; i++) {
        toeP.z = (lo + hi) / 2; const t = topTheta(), up = V(0, Math.sin(t), Math.cos(t));
        const d = hands.L.clone().sub(fig.P('upperarm01.L')).normalize().dot(up);
        if (d > ARM_TILT) lo = toeP.z; else hi = toeP.z;
      }
    }
    // 顶端：手臂接近伸直；底部：胸口降到接近凳子边缘（肩关节离凳面边缘约 OFF）
    const thTop = topTheta();
    const OFF = 0.195;
    const thBot = solve((t) => { plank(t); const m = shoulderMid(); return Math.hypot(m.y - TOP, m.z - edgeZ); }, OFF);
    fig.fingers('L', 0.05, 0.15); fig.fingers('R', 0.05, 0.15);

    return (a) => {
      plank(lerp(thTop, thBot, a));
      // 顶端肩胛略前伸，底部后缩
      for (const s of ['L', 'R']) fig.scapula(s, 0.02, lerp(-0.06, 0.14, a));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1;
        fig.arm(s, hands[s], V(x * 0.5, 0.5, -0.95), { fingers: V(x * 0.18, 0, 1), palm: V(0, -1, 0) });
      }
    };
  },
};
