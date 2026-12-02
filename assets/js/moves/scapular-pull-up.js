// 肩胛引体：双手正握单杠、比肩略宽，身体自然悬挂、脚离地（面朝 +Z）；手臂全程伸直，不弯肘。
// a=0 完全放松悬挂：肩胛上提，肩膀被拉向耳朵；a=1 只靠肩胛下沉、后缩，把身体往上提几厘米，胸口微微向上。
// 做法：每帧先摆好躯干和肩胛，再让手臂沿“肩 → 握点”方向伸直，最后整体平移让两手握点落在杠上；
// 肩胛一沉，肩关节相对躯干往下走，手又固定在杠上，身体自然就被提起来了
import { V, deg, box, rod, M, lerp, smooth } from '../engine.js';

const T = window.THREE;
const BY = 2.25, BZ = 0;      // 单杠高度与位置
const UX = 0.78;              // 立柱 x
const GX = 0.27;              // 握距的一半（比肩略宽）
const ELEV0 = 0.24, ELEV1 = -0.09;   // 肩胛上提 → 下沉（fig.scapula elev）
const RET0 = -0.04, RET1 = 0.14;     // 肩胛微前伸 → 后缩
const LEAN1 = deg(6);         // a=1 胸口微微向上（躯干轻微后仰）
const POINT = deg(22);        // 脚尖自然微绷

export default {
  // 默认从正后方看：人在单杠架正中间，斜着看会显得偏向一侧
  view: { yaw: Math.PI, pitch: 0.15, radius: 4.4, target: [0, 1.4, 0] },
  views: { side: [-Math.PI / 2, 0.16], front: [0.55, 0.2], rear: [Math.PI, 0.15] },
  phases: ['放松悬挂', '沉肩上提', '顶端停住', '慢慢放松'],
  build({ scene, fig }) {
    const sides = [['L', 1], ['R', -1]];
    const grips = { L: V(GX, BY, BZ), R: V(-GX, BY, BZ) };

    // 单杠架：立柱在身后（侧面视角不挡人），顶部横梁 + 两根前伸臂托住横杠，长底座 + 后斜撑
    const PZ = BZ - 0.45;
    for (const x of [-UX, UX]) {
      box(scene, x, 1.21, PZ, 0.07, 2.42, 0.07);
      box(scene, x, 0.025, PZ + 0.1, 0.1, 0.05, 1.6, M.dark);
      box(scene, x, BY, (PZ + BZ) / 2 + 0.02, 0.06, 0.06, BZ - PZ + 0.1);
      rod(scene, [x, 1.35, PZ - 0.03], [x, 0.05, PZ - 0.7], 0.022, M.graphite);
    }
    box(scene, 0, 2.39, PZ, UX * 2 + 0.07, 0.07, 0.07);
    rod(scene, [-UX, BY, BZ], [UX, BY, BZ], 0.016, M.chrome);
    rod(scene, [-UX, 0.1, PZ - 0.7], [UX, 0.1, PZ - 0.7], 0.02, M.graphite);

    // 脚尖：垂直于小腿朝前，再略向下绷
    const footFor = (sh) => {
      const n = V(0, 0, 1).addScaledVector(sh, -sh.z).normalize();
      return [n.clone().multiplyScalar(Math.cos(POINT)).addScaledVector(sh, Math.sin(POINT)), sh.clone().multiplyScalar(-Math.cos(POINT)).addScaledVector(n, Math.sin(POINT))];
    };

    // 引擎 IK 最长只伸到约 165°（留了 4 mm 余量），这里在 fig.arm 之后把上臂、前臂再各自转到 d 方向，手臂完全伸直；
    // 用“在当前朝向上再叠加一个小旋转”的方式，保留 IK 算出的前臂旋转（掌心朝向）
    const turn = (names, from, to) => {
      const r = new T.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
      const qs = names.map((n) => fig.worldQ(n));   // 先读完再写：子骨骼会跟着父骨骼一起转
      names.forEach((n, i) => fig.setGQ(n, r.clone().multiply(qs[i])));
      fig.update();
    };
    const straightArm = (sd, d, x) => {
      fig.arm(sd, fig.P('upperarm01.' + sd).addScaledVector(d, 1), V(x * 0.6, 0, -1), { palm: V(0, 0.15, 1) });
      const S = fig.P('upperarm01.' + sd);
      turn(['upperarm01.' + sd, 'upperarm02.' + sd], fig.P('lowerarm01.' + sd).sub(S), d);
      turn(['lowerarm01.' + sd, 'lowerarm02.' + sd], fig.P('wrist.' + sd).sub(fig.P('lowerarm01.' + sd)), d);
      fig.hand(sd, d, V(0, 0.15, 1)); fig.update();
    };

    const pose = (a) => {
      const s = smooth(0, 1, a);
      const lean = LEAN1 * s;
      fig.place(V(0, 1, 0), V(0, Math.sin(lean), Math.cos(lean)), V(0, Math.cos(lean), -Math.sin(lean)));
      fig.spine(-deg(1 + 4 * s)); fig.neck(-deg(2 + 3 * s));
      for (const [sd] of sides) fig.scapula(sd, lerp(ELEV0, ELEV1, s), lerp(RET0, RET1, s));
      // 腿自然下垂、并拢，略微在身前一点（身体后仰时腿跟着保持竖直）
      for (const [sd, x] of sides) {
        const t = V(x * 0.03, -1, 0.04).normalize(), sh = V(x * 0.01, -1, 0.07).normalize();
        fig.leg(sd, t, sh); const [f, u] = footFor(sh); fig.foot(sd, f.add(V(x * 0.05, 0, 0)), u);
      }
      // 手臂伸直：腕部目标沿“肩 → 握点”方向放远，IK 自然伸直；再整体平移让握点落在杠上，迭代几次收敛
      fig.shiftTo('upperarm01.L', fig.P('upperarm01.L').add(V(0, BY - 0.62 - fig.P('upperarm01.L').y, BZ - fig.P('upperarm01.L').z)));
      for (let i = 0; i < 4; i++) {
        for (const [sd, x] of sides) {
          const S = fig.P('upperarm01.' + sd), d = grips[sd].clone().add(V(0, 0.07, -0.02)).sub(S).normalize();
          straightArm(sd, d, x);
        }
        const gL = fig.grip('L'), gR = fig.grip('R'), mid = gL.p.clone().add(gR.p).multiplyScalar(0.5);
        fig.body.position.add(V(0, BY - mid.y, BZ - mid.z)); fig.update();
      }
      for (const [sd] of sides) { const g = fig.grip(sd); fig.thumbTo(sd, V(g.p.x, BY, BZ).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
    };
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    return (a) => pose(a);
  },
};
