// 杠铃臀推：坐在地上，肩胛下缘靠在横放平凳的边缘（凳子在 -Z，脚朝 +Z），屈膝、双脚平踩与髋同宽；
// 杠铃（中间套厚杠铃垫）横放在髋部折痕处，双手扶杠。
// a=0 臀部接近地面（杠铃片落地）；a=1 以上背为支点把髋推高到躯干与地面平行、小腿大致竖直，下巴微收、眼睛看前方
import { V, deg, lerp, rod, mesh, M, flatBench, plateDisc } from '../engine.js';
const T = window.THREE;

// 两段链（髋-膝-踝）求中间关节：pole 为关节弯曲时突出的方向
function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}
// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const BENCH = 0.36;         // 凳面高度
const EDGE_Z = 0;           // 凳子靠人一侧的边缘
const PLATE_R = 0.2;        // 40cm 杠铃片
const PAD_R = 0.05;         // 杠铃垫半径
const CONTACT = [0.30, -0.045]; // 上背着凳点（肩胛下缘）相对髋中点：沿躯干向上、向背后（站立静止姿势中量得）
const FRONT = 0.105;        // 髋部折痕处身体前表面到髋关节的距离
const SHIN_TOP = deg(4);    // 顶端小腿略向前倾（膝在踝前一点）
const GRIP_X = 0.27;        // 双手握杠位置（髋外侧）

export default {
  view: { yaw: 0.95, pitch: 0.14, radius: 3.3, target: [0, 0.36, 0.2] },
  views: { side: [Math.PI / 2, 0.45], front: [0.35, 0.5], rear: [2.6, 0.35] }, // 侧面从上方越过杠铃片看
  phases: ['准备', '推髋', '顶端夹臀', '慢慢放下'],
  build({ scene, fig }) {
    // 凳子横放：长轴沿 X，靠人一侧的边缘在 z=EDGE_Z
    const bg = new T.Group(); bg.rotation.y = Math.PI / 2; bg.position.set(0, 0, EDGE_Z - 0.15); scene.add(bg);
    flatBench(bg, 0, 0, BENCH, 1.15);
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const sides = [['L', 1], ['R', -1]];
    // 躯干角 th：0 = 水平（头朝 -Z、胸口朝上），越大臀部越低
    const frame = (th) => ({ u: V(0, Math.sin(th), -Math.cos(th)), f: V(0, Math.cos(th), Math.sin(th)) });
    const Pv = V(0, BENCH, EDGE_Z - 0.01); // 支点：凳面边缘
    const hipAt = (th) => { const { u, f } = frame(th); return Pv.clone().addScaledVector(u, -CONTACT[0]).addScaledVector(f, -CONTACT[1]); };
    const TH1 = deg(-2); // 顶端躯干与地面平行（髋略高一点点）
    // 脚平踩：踝高度
    fig.place(hipAt(TH1), frame(TH1).f, frame(TH1).u);
    fig.foot('L', V(0, 0, 1)); const ankY = fig.P('foot.L').y - lowest(shoe.L).y;
    // 顶端小腿大致竖直 → 定出脚踝（整组固定）
    const ank = {};
    for (const [s, x] of sides) {
      const Hp = fig.P('upperleg01.' + s), Ky = ankY + shin * Math.cos(SHIN_TOP);
      const dz = Math.sqrt(Math.max(0, thigh * thigh - (Hp.y - Ky) ** 2 - 0.01 ** 2));
      ank[s] = V(Hp.x + x * 0.015, ankY, Hp.z + dz - shin * Math.sin(SHIN_TOP));
    }
    const kneeOf = (s, x) => joint2(fig.P('upperleg01.' + s), ank[s], thigh, shin, V(x * 0.08, 1, 0.3));
    // 杠落在髋部折痕：沿躯干前表面与大腿上表面夹角的角平分线，离髋关节的距离让杠铃垫同时贴住小腹和大腿
    const barAt = (th) => {
      const { u, f } = frame(th); fig.place(hipAt(th), f, u);
      const Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
      const t = kneeOf('L', 1).sub(fig.P('upperleg01.L')).setX(0).normalize();
      const half = Math.acos(Math.max(-1, Math.min(1, u.dot(t)))) / 2, dir = u.clone().add(t).addScaledVector(f, 0.5).normalize();
      return Hm.addScaledVector(dir, Math.min(0.24, (FRONT + PAD_R) / Math.sin(half)));
    };
    // 底部：杠铃片刚好落地 → 二分求躯干角
    let lo = 0, hi = deg(75);
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (barAt(m).y > PLATE_R) lo = m; else hi = m; }
    const TH0 = (lo + hi) / 2;

    // 杠铃：奥杆 + 两端杠铃片 + 中间杠铃垫
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-1.1, 0, 0], [1.1, 0, 0], 0.014, M.chrome);
    const pad = mesh(new T.CylinderGeometry(PAD_R, PAD_R, 0.42, 28), M.pad, bar); pad.rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) {
      rod(bar, [sx * 0.66, 0, 0], [sx * 1.1, 0, 0], 0.025, M.chrome); // 套筒
      const c = mesh(new T.CylinderGeometry(0.04, 0.04, 0.03, 20), M.chrome, bar); c.rotation.z = Math.PI / 2; c.position.x = sx * 0.655; // 挡环
      const p = plateDisc(bar, PLATE_R, 0.05); p.position.x = sx * 0.7;
      const p2 = plateDisc(bar, 0.16, 0.035); p2.position.x = sx * 0.745;
      const cl = mesh(new T.CylinderGeometry(0.036, 0.036, 0.04, 20), M.dark, bar); cl.rotation.z = Math.PI / 2; cl.position.x = sx * 0.785; // 卡扣
    }
    fig.fingers('L', 0.9, 0.6); fig.fingers('R', 0.9, 0.6);
    // 让握点（指根掌心处）落在目标上：迭代修正腕部目标
    const hold = (s, target, pole, h) => {
      let w = target.clone();
      for (let i = 0; i < 5; i++) { fig.arm(s, w, pole, h); w.add(target.clone().sub(fig.grip(s).p)); }
      fig.arm(s, w, pole, h);
    };

    return (a) => {
      const th = lerp(TH0, TH1, a), { u, f } = frame(th);
      fig.place(hipAt(th), f, u);
      fig.spine(deg(3) * a); // 顶端骨盆微微后倾、肋骨下压，不挺腰
      fig.neck(lerp(deg(18), deg(42), a)); // 下巴微收，视线保持看前方
      for (const [s] of sides) fig.scapula(s, -0.04, 0.06);
      for (const [s, x] of sides) {
        const Hp = fig.P('upperleg01.' + s), A = ank[s];
        const K = joint2(Hp, A, thigh, shin, V(x * 0.08, 1, 0.3));
        fig.leg(s, K.clone().sub(Hp), A.clone().sub(K)); fig.foot(s, V(x * 0.1, 0, 1));
      }
      // 杠铃压在髋部折痕处
      const B = barAt(th); bar.position.copy(B);
      // 双手正握扶杠：掌心朝下压在杠上，手指绕过杠
      for (const [s, x] of sides) {
        const tgt = V(x * GRIP_X, B.y, B.z).addScaledVector(f, 0.004);
        hold(s, tgt, V(x * 1, 0.4, -0.3), { palm: f.clone().negate().addScaledVector(u, 0.2), fingers: u.clone().negate().addScaledVector(f, -0.35) });
        const g = fig.grip(s);
        fig.thumbTo(s, V(g.p.x, B.y, B.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
