// 扶杆背阔肌拉伸：面对一根齐腰高的横杆（面朝 +Z），双脚与髋同宽踩实，双手与肩同宽正握横杆、手臂伸直。
// a=0 站高：腿伸直，手臂伸直握杆，上身只是略前倾；
// a=1 臀部向后坐、膝盖微屈，上身下沉到接近与地面平行，头夹在两臂之间，手臂和背在一条线上，
// 腋下和背部两侧有拉伸感。整个过程手不离杆、脚不动。
import { V, deg, rod, box, M, lerp, smooth } from '../engine.js';

// 两段链（髋-膝-踝）求中间关节：pole 为关节弯曲时突出的方向
function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}

const ANK_Y = 0.068;            // 脚平踩地面时踝关节高度
const HIP_Z = [0.04, -0.2];     // 髋中点 z（脚踝在 z=0）：起始 / 向后坐到位
const HIP_Y1 = 0.755;           // 到位时髋的高度（膝微屈）
const TH1 = deg(84);            // 到位时躯干与竖直方向的夹角（接近水平）
const ARM1 = deg(79);           // 到位时手臂与竖直方向的夹角（和背基本一条线）
const GRIP_X = 0.19;            // 握距（半宽）：与肩同宽
const BAR_R = 0.016;

export default {
  view: { yaw: 1.9, pitch: 0.45, radius: 3.6, target: [0, 0.82, 0.25] },
  views: { side: [Math.PI / 2, 0.06], front: [0.45, 0.22], rear: [2.7, 0.5] },
  phases: ['准备', '向后坐', '保持', '放松'],
  build({ scene, fig }) {
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const sides = [['L', 1], ['R', -1]];
    const ank = { L: V(hipX + 0.01, ANK_Y, 0), R: V(-hipX - 0.01, ANK_Y, 0) };
    const hipY0 = ANK_Y + Math.sqrt((thigh + shin) ** 2 * 0.99 - HIP_Z[0] ** 2);

    const torso = (hz, hy, th, s) => {
      fig.place(V(0, hy, hz), V(0, -Math.sin(th), Math.cos(th)), V(0, Math.cos(th), Math.sin(th)));
      fig.spine(-deg(3)); fig.neck(-deg(14) * s); // 背平直（略挺），头和脊柱一条线
      for (const [sd] of sides) fig.scapula(sd, lerp(-0.02, 0.12, s), 0);
    };
    const legs = () => {
      for (const [sd, x] of sides) {
        const H = fig.P('upperleg01.' + sd), K = joint2(H, ank[sd], thigh, shin, V(x * 0.06, 0, 1));
        fig.leg(sd, K.clone().sub(H), ank[sd].clone().sub(K)); fig.foot(sd, V(x * 0.08, 0, 1));
      }
    };
    // 手臂伸直时肩到握点的距离
    torso(0, hipY0, 0, 0);
    const S0 = fig.P('upperarm01.L');
    fig.arm('L', S0.clone().add(V(0.04, 0, 1)), V(1, -0.5, -0.3), { palm: V(0, -1, 0) });
    const R = fig.grip('L').p.distanceTo(S0) * 0.997;

    // 到位姿势决定横杆位置：手臂沿 ARM1 方向伸直
    torso(HIP_Z[1], HIP_Y1, TH1, 1);
    const S1 = fig.P('upperarm01.L');
    const Ryz = Math.sqrt(R * R - (GRIP_X - S1.x) ** 2);
    const bar = V(0, S1.y + Ryz * Math.cos(ARM1), S1.z + Ryz * Math.sin(ARM1));
    // 横杆 + 两根立柱 + 底座
    rod(scene, [-0.55, bar.y, bar.z], [0.55, bar.y, bar.z], BAR_R, M.chrome);
    for (const x of [-0.55, 0.55]) { box(scene, x, bar.y / 2, bar.z, 0.05, bar.y, 0.05, M.graphite); box(scene, x, 0.015, bar.z, 0.08, 0.03, 0.5, M.dark); }

    // 给定髋的位置，求躯干前倾角，让伸直的手臂刚好握到横杆
    const solveTh = (hz, hy, s) => {
      let lo = 0, hi = TH1 + 0.003; // 手臂和背一条线时距离在 TH1 附近取极小，只在 [0, TH1] 内找
      for (let i = 0; i < 18; i++) {
        const m = (lo + hi) / 2; torso(hz, hy, m, s);
        const S = fig.P('upperarm01.L'), d = Math.hypot(bar.y - S.y, bar.z - S.z, GRIP_X - S.x);
        if (d > R) lo = m; else hi = m;
      }
      return (lo + hi) / 2;
    };
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);

    return (a) => {
      const s = smooth(0, 1, a);
      const hz = lerp(HIP_Z[0], HIP_Z[1], s), hy = lerp(hipY0, HIP_Y1, s);
      torso(hz, hy, solveTh(hz, hy, s), s);
      legs();
      for (const [sd, x] of sides) {
        // 正握：掌心朝下压在杆上，四指从上往前扣住；迭代让握点落在横杆上
        const B = V(x * GRIP_X, bar.y, bar.z), S = fig.P('upperarm01.' + sd);
        const W = B.clone();
        for (let it = 0; it < 4; it++) {
          const dir = B.clone().sub(S).normalize(), palm = V(0, -1, 0);
          fig.arm(sd, W, V(x, -0.6, -0.3), { palm, fingers: dir });
          W.add(B.clone().sub(fig.grip(sd).p));
        }
        const g = fig.grip(sd);
        fig.thumbTo(sd, B.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
