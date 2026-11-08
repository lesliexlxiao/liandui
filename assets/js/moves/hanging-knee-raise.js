// 悬垂举腿（屈膝）：正握单杠悬垂（面朝 +Z），手臂伸直、肩胛下沉收紧，双腿并拢。
// a=0 双腿自然下垂；a=1 屈髋屈膝约 90°，膝抬到髋高或更高，骨盆轻微后倾；身体不晃
import { V, deg, box, rod, M, lerp, smooth } from '../engine.js';
const T = window.THREE;

const BY = 2.25, BZ = 0;      // 单杠高度与位置
const UX = 0.78;              // 立柱 x
const LEAN = deg(7);          // a=1 时躯干为平衡重心的轻微后仰
const TILT = deg(12);         // a=1 时骨盆后倾
const HIP1 = deg(102);        // a=1 屈髋
const KNEE1 = deg(96);        // a=1 屈膝
const POINT = deg(28);        // 脚尖自然微绷

export default {
  view: { yaw: 0.85, pitch: 0.1, radius: 4.7, target: [0, 1.25, 0] },
  views: { side: [Math.PI / 2, 0.06], front: [0.25, 0.12], rear: [2.7, 0.16] },
  phases: ['准备', '举腿', '顶峰', '慢慢放下'],
  build({ scene, fig }) {
    const sides = [['L', 1], ['R', -1]];
    // 引体向上架：立柱在身后（侧面视角不挡人），顶部横梁 + 两根前伸臂托住横杠，长底座 + 后斜撑
    const PZ = BZ - 0.4;
    for (const x of [-UX, UX]) {
      box(scene, x, 1.21, PZ, 0.07, 2.42, 0.07);
      box(scene, x, 0.025, PZ - 0.05, 0.1, 0.05, 1.5, M.dark);
      box(scene, x, BY, (PZ + BZ) / 2 + 0.02, 0.06, 0.06, BZ - PZ + 0.1);
      rod(scene, [x, 1.35, PZ - 0.03], [x, 0.05, PZ - 0.75], 0.022, M.graphite);
    }
    box(scene, 0, 2.39, PZ, UX * 2 + 0.07, 0.07, 0.07);
    rod(scene, [-UX, BY, BZ], [UX, BY, BZ], 0.016, M.chrome);
    rod(scene, [-UX, 0.1, PZ - 0.75], [UX, 0.1, PZ - 0.75], 0.02, M.graphite);

    const footDir = (d) => { const n = V(0, -d.z, d.y).multiplyScalar(-1).normalize(); return [n.clone().multiplyScalar(Math.cos(POINT)).addScaledVector(d, Math.sin(POINT)), d.clone().multiplyScalar(-Math.cos(POINT)).addScaledVector(n, Math.sin(POINT))]; };
    const pose = (a) => {
      const s = smooth(0, 1, a), sk = smooth(0, 0.75, a);
      // 骨盆后倾 + 腰椎屈曲抵消，胸廓再整体轻微后仰
      const tp = LEAN * s - TILT * s;
      fig.place(V(0, 1.2, 0), V(0, -Math.sin(tp), Math.cos(tp)), V(0, Math.cos(tp), Math.sin(tp)));
      fig.spine(TILT * s); fig.neck(deg(4));
      for (const [sd] of sides) fig.scapula(sd, 0.1, 0.04);
      // 腿：屈髋 th、屈膝 kn（膝先弯，脚跟收向身后再随大腿上抬）
      const th = HIP1 * s, kn = KNEE1 * sk;
      for (const [sd, x] of sides) {
        const t = V(x * 0.015, -Math.cos(th), Math.sin(th)), sh = V(x * 0.005, -Math.cos(th - kn), Math.sin(th - kn));
        fig.leg(sd, t, sh); const [f, u] = footDir(sh.clone().normalize()); fig.foot(sd, f.add(V(x * 0.06, 0, 0)), u);
      }
      // 手臂伸直上举（略宽于肩），正握：掌心朝前，手指越过横杠
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd);
        fig.arm(sd, S.clone().add(V(x * 0.21, 1, 0).normalize()), V(x * 0.6, 0, -1), { palm: V(0, 0, 1) });
      }
      // 整体平移：两手握点落在横杠上
      const gL = fig.grip('L'), gR = fig.grip('R'), mid = gL.p.clone().add(gR.p).multiplyScalar(0.5);
      fig.body.position.add(V(0, BY - mid.y, BZ - mid.z)); fig.update();
      for (const [sd] of sides) { const g = fig.grip(sd); fig.thumbTo(sd, V(g.p.x, BY, BZ).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
    };
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    // 跳箱放在身前稍远处：高度略低于悬垂时脚底，上下杠时踩箱子而不是跳；举腿时脚在箱子上方很高，不会碰到
    pose(0);
    const foot = Math.min(fig.P('foot.L').y, fig.P('foot.R').y) - 0.075, bh = Math.max(0.3, Math.round((foot - 0.08) * 20) / 20);
    box(scene, 0, bh / 2, BZ + 0.42, 0.5, bh, 0.4, M.pad);
    box(scene, 0, bh - 0.004, BZ + 0.42, 0.48, 0.012, 0.38, M.rubber);
    return (a) => pose(a);
  },
};
