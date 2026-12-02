// 肩胛俯卧撑：俯卧撑顶端姿势，双手在肩膀正下方、手臂伸直，脚尖撑垫，头到脚跟一条直线。
// 手臂全程不弯，只靠肩胛骨活动：a=0 胸口下沉、两侧肩胛骨向中间夹（后缩）；
// a=1 双手推地把上背顶高、肩胛骨向两侧打开（前伸）。身体整体绕脚尖转动，肩到手腕的距离始终等于伸直的手臂长度
import { V, deg, lerp, smooth, floorMat } from '../engine.js';

const MAT = 0.012, WRIST_Y = MAT + 0.038, HAND_X = 0.19;
const RET = 0.22, PRO = -0.24;   // 肩胛后缩 / 前伸（fig.scapula 的 retract，弧度）

export default {
  view: { yaw: 2.2, pitch: 0.42, radius: 2.9, target: [0, 0.3, -0.05] },
  views: { side: [Math.PI / 2, 0.06], front: [0.35, 0.22], rear: [Math.PI - 0.3, 0.5] },
  phases: ['准备', '推地顶高', '肩胛打开', '慢慢下沉'],
  build({ scene, fig }) {
    const toeP = V(0, MAT, -0.72);
    const shift = (d) => { fig.body.position.add(d); fig.update(); };
    const toeTip = (s) => fig.byName['foot.' + s].localToWorld(V(0.004, -0.066, 0.17));
    // 身体绕脚尖转动：theta 为身体与地面的夹角；k 为肩胛 0=夹紧 → 1=打开
    const plank = (theta, k) => {
      const up = V(0, Math.sin(theta), Math.cos(theta)), fwd = V(0, -Math.cos(theta), Math.sin(theta));
      fig.place(V(0, 1, 0), fwd, up);
      fig.spine(deg(4) * k - deg(2) * (1 - k)); fig.neck(-deg(6));   // 顶高时上背略微拱起
      for (const s of ['L', 'R']) fig.scapula(s, 0.0, lerp(RET, PRO, k));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, d = up.clone().negate().add(V(x * 0.035, 0, 0));
        fig.leg(s, d, d.clone().add(V(-x * 0.012, 0, 0)));
        fig.foot(s, fwd.clone().addScaledVector(up, 0.12), up);
      }
      const t = toeTip('L').add(toeTip('R')).multiplyScalar(0.5);
      shift(toeP.clone().sub(t));
    };
    const shoulderMid = () => fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    const solve = (f, target, lo = deg(-2), hi = deg(40)) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; };
    const Larm = (fig.L.upper + fig.L.fore) - 0.006;
    // 双手：放在“肩胛居中”时的肩膀正下方
    const thMid = solve((t) => { plank(t, 0.5); return shoulderMid().y; }, WRIST_Y + Larm);
    plank(thMid, 0.5);
    const handZ = shoulderMid().z - 0.02;
    const hands = { L: V(HAND_X, WRIST_Y, handZ), R: V(-HAND_X, WRIST_Y, handZ) };
    // 每个肩胛位置下，手臂伸直所需的身体角度（预先算好，逐帧插值）
    const N = 8, TH = [];
    for (let i = 0; i <= N; i++) { const k = i / N; TH.push(solve((t) => { plank(t, k); return fig.P('upperarm01.L').distanceTo(hands.L); }, Larm)); }
    floorMat(scene, 0, -0.08, 0.75, 2.0);
    fig.fingers('L', 0.05, 0.15); fig.fingers('R', 0.05, 0.15);

    return (a) => {
      const k = smooth(0, 1, a), f = k * N, i = Math.min(N - 1, Math.floor(f));
      plank(lerp(TH[i], TH[i + 1], f - i), k);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1;
        fig.arm(s, hands[s], V(x * 0.6, 0.2, -0.75), { fingers: V(x * 0.18, 0, 1), palm: V(0, -1, 0) });
        // 拇指贴着食指平放在垫子上（默认拇指会戳进垫子）
        const i1 = fig.P('finger2-1.' + s), wr = fig.P('wrist.' + s);
        fig.thumbTo(s, i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(-x * 0.02, 0, 0)).setY(MAT + 0.012));
      }
    };
  },
};
