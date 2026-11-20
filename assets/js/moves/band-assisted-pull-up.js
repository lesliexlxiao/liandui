// 弹力带辅助引体向上：单杠上套一根环形弹力带，右脚踩在弹力带下端（腿略向前伸），左腿在后面自然屈膝；
// 双手正握单杠、比肩略宽。a=0 手臂伸直悬挂 → a=1 下巴过杠；弹力带随身体上升缩短、变粗，下放时被拉长、变细
import { V, deg, box, rod, mesh, M, mat, placeRod, lerp, smooth } from '../engine.js';
const T = window.THREE;

const BY = 2.25, BZ = 0;       // 单杠高度与位置
const UX = 0.78;               // 立柱 x
const GX = 0.27;               // 握距的一半（比肩略宽）
const BX = -0.06;              // 弹力带套在杠上的位置（偏右脚一侧）
const BAND_R = 0.0085;         // 弹力带“粗细”（缩到最短时）

export default {
  view: { yaw: -2.6, pitch: 0.1, radius: 5.0, target: [0, 1.38, 0.1] },
  views: { rear: [-2.6, 0.1], side: [-Math.PI / 2, 0.06], front: [-0.62, 0.1] },
  phases: ['准备', '拉起', '顶峰停顿', '慢慢下放'],
  build({ scene, fig }) {
    const d0 = 0.455, d1 = 0.15; // 肩关节中点在杠下方的距离：悬垂 / 顶峰
    const fwd = (l) => V(0, Math.sin(l), Math.cos(l)), upv = (l) => V(0, Math.cos(l), -Math.sin(l));
    const grips = { L: V(GX, BY, BZ), R: V(-GX, BY, BZ) };
    const legDirs = (h, k, x) => [V(x * 0.03, -Math.cos(h), Math.sin(h)), V(x * 0.01, -Math.cos(h - k), Math.sin(h - k))];
    const footFor = (sh, point) => { // 脚尖：垂直于小腿朝前，再略向下绷
      const n = V(0, 0, 1).addScaledVector(sh, -sh.z).normalize();
      return [n.clone().multiplyScalar(Math.cos(point)).addScaledVector(sh, Math.sin(point)), sh.clone().multiplyScalar(-Math.cos(point)).addScaledVector(n, Math.sin(point))];
    };
    let footUp = V(0, 1, 0);

    // 摆出身体：躯干后仰 lean、肩胛 dep（沉肩）；肩关节中点放到 Sm
    const body = (a, dep) => {
      const lean = deg(lerp(4, 13, smooth(0.2, 1, a)));
      fig.place(V(0, 1, 0), fwd(lean), upv(lean));
      fig.spine(-deg(3 + 8 * smooth(0.3, 1, a))); fig.neck(-deg(8 + 2 * a));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.byName['clavicle.' + s].quaternion.setFromEuler(new T.Euler(0, x * (0.04 + 0.14 * a), x * (0.17 - 0.24 * dep - 0.04 * a))); }
      fig.update();
      // 右腿踩弹力带：屈髋约 35°、膝几乎伸直（膝盖不顶到带子）；左腿屈膝放在后面
      const [tR, sR] = legDirs(deg(lerp(34, 36, a)), deg(4), -1);
      fig.leg('R', tR, sR); const [fR, uR] = footFor(sR.clone().normalize(), deg(12)); fig.foot('R', fR.add(V(-0.05, 0, 0)), uR); footUp = uR;
      const [tL, sL] = legDirs(deg(lerp(14, 10, a)), deg(55), 1);
      fig.leg('L', tL, sL); const [fL, uL] = footFor(sL.clone().normalize(), deg(30)); fig.foot('L', fL.add(V(0.05, 0, 0)), uL);
      const t = smooth(0, 1, a);
      const Sm = V(0, BY - lerp(d0, d1, t), BZ - lerp(0.07, 0.15, t));
      const L = fig.P('upperarm01.L'), R = fig.P('upperarm01.R'), mid = L.clone().add(R).multiplyScalar(0.5);
      fig.shiftTo('upperarm01.L', L.add(Sm.sub(mid)));
    };
    // 手臂：握点精确落在杠上（迭代修正腕部目标）
    const arms = (a) => {
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, G = grips[s], w = G.clone().add(V(-x * 0.01, -0.08, -0.02)), pole = V(x * 0.9, -1, 0.15 + 0.25 * a);
        for (let i = 0; i < 4; i++) { fig.arm(s, w, pole, { palm: V(0, 0.15, 1) }); w.add(G.clone().sub(fig.grip(s).p)); }
      }
    };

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

    // 弹力带：杠上一个套结 + 两股带子 + 脚底一段
    const bandM = mat(0x3c8a58, 0.7, 0.02);
    const knot = mesh(new T.TorusGeometry(0.024, 0.0075, 10, 24), bandM, scene); knot.rotation.y = Math.PI / 2; knot.position.set(BX, BY, BZ);
    const strands = [rod(scene, [0, 0, 0], [0, 1, 0], BAND_R, bandM, 12), rod(scene, [0, 0, 0], [0, 1, 0], BAND_R, bandM, 12)];
    const under = rod(scene, [0, 0, 0], [0, 1, 0], BAND_R, bandM, 12);
    const corners = [0, 1].map(() => mesh(new T.SphereGeometry(BAND_R, 12, 8), bandM, scene)); // 带子在脚底的转角
    const soleOf = () => {
      const ank = fig.P('foot.R'), toe = fig.P('toe1-1.R');
      return ank.clone().lerp(toe, 0.42).addScaledVector(footUp, -0.068);
    };
    const tops = [V(BX - 0.016, BY - 0.012, BZ + 0.02), V(BX + 0.016, BY - 0.012, BZ + 0.02)];
    body(1, 1); arms(1); const Lmin = tops[0].distanceTo(soleOf());

    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    // a：0 悬垂 → 1 下巴过杠；opt.scap：只做沉肩
    return (a, opt = {}) => {
      const dep = opt.scap !== undefined ? opt.scap : smooth(0, 0.25, a);
      body(a, dep); arms(a);
      for (const s of ['L', 'R']) { const g = fig.grip(s); fig.thumbTo(s, grips[s].clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
      const sole = soleOf(), side = V(1, 0, 0);
      const bots = [sole.clone().addScaledVector(side, -0.058), sole.clone().addScaledVector(side, 0.058)];
      for (let i = 0; i < 2; i++) {
        placeRod(strands[i], tops[i], bots[i]);
        const k = Math.sqrt(Lmin / tops[i].distanceTo(bots[i])); strands[i].scale.x = strands[i].scale.z = k; // 拉长变细
      }
      placeRod(under, bots[0], bots[1]);
      corners.forEach((c, i) => c.position.copy(bots[i]));
    };
  },
};
