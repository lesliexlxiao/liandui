// 平板支撑（前臂撑）：俯卧在垫子上，头朝 +Z。a=0 跪姿前臂撑地（准备），a=1 膝盖离地，头—肩—髋—脚跟一条直线
import { V, deg, floorMat, lerp, smooth } from '../engine.js';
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

const MAT = 0.012;          // 垫子顶面
const ELBOW_Y = 0.052;      // 前臂平放时肘关节中心高度
const TOE_X = 0.085;        // 两脚间距（半宽）
const PHI = deg(38);        // 勾脚：脚尖朝下并向头侧倾斜的角度
const KNEE_Y0 = 0.062;      // a=0 时膝关节中心高度（膝盖压在垫子上）
const AL0_EXTRA = 7;        // a=0 时躯干比 a=1 多抬的角度（度）

export default {
  view: { yaw: 1.15, pitch: 0.06, radius: 3.0, target: [0, 0.2, 0.03] },
  views: { side: [Math.PI / 2, 0.05], front: [0.5, 0.14], rear: [2.55, 0.22] },
  phases: ['准备', '撑起', '保持', '放下'],
  build({ scene, fig }) {
    floorMat(scene, 0, -0.05, 0.75, 1.9);
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const ff = V(0, -Math.cos(PHI), Math.sin(PHI)), ft = V(0, Math.sin(PHI), Math.cos(PHI));
    const SZ1 = 0.42, sides = [['L', 1], ['R', -1]];
    const SY = (sz) => ELBOW_Y + Math.sqrt(Math.max(0, fig.L.upper ** 2 - (sz - SZ1) ** 2)) * 0.995;

    // 躯干：肩中点放到 (SY, sz)，躯干与水平面夹角 al
    const torso = (al, sz) => {
      fig.place(V(0, 0.3, 0), V(0, -Math.cos(al), Math.sin(al)), V(0, Math.sin(al), Math.cos(al)));
      fig.spine(0); fig.neck(deg(-20));
      for (const [s] of sides) fig.scapula(s, 0.02, -0.1);
      const S = fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
      fig.body.position.add(V(0, SY(sz) - S.y, sz - S.z)); fig.update();
    };
    // 直腿（a=1）：沿身体直线
    const straightLegs = (al) => {
      const d = V(0, -Math.sin(al), -Math.cos(al));
      for (const [s, x] of sides) { fig.leg(s, d.clone().add(V(x * 0.012, 0, 0)), d.clone().add(V(x * 0.012, 0, 0))); fig.foot(s, ff, ft); }
    };
    // a=1：腿伸直，脚尖刚好触垫
    let lo = deg(0), hi = deg(25);
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; torso(m, SZ1); straightLegs(m); const t = Math.min(lowest(shoe.L).y, lowest(shoe.R).y); if (t > MAT) lo = m; else hi = m; }
    const AL1 = (lo + hi) / 2; torso(AL1, SZ1); straightLegs(AL1);
    const toe = {}, off = {}, elbow = {};
    for (const [s, x] of sides) {
      const p = lowest(shoe[s]); toe[s] = V(p.x, MAT, p.z); off[s] = p.clone().sub(fig.P('foot.' + s));
      const S = fig.P('upperarm01.' + s); elbow[s] = V(S.x - x * 0.004, ELBOW_Y, S.z);
    }
    const ank = (s) => toe[s].clone().sub(off[s]);
    const D1 = fig.P('upperleg01.L').distanceTo(ank('L'));

    // 给定躯干角，髋到踝的距离 D：脚尖沿垫子前后滑动到合适位置，求膝（朝下弯）
    const legs = (al, D) => {
      torso(al, SZ1);
      for (const [s] of sides) {
        const H = fig.P('upperleg01.' + s), A = ank(s), dy = H.y - A.y, dx = H.x - A.x;
        A.z = H.z - Math.sqrt(Math.max(0, D * D - dy * dy - dx * dx));
        const K = joint2(H, A, fig.L.thigh, fig.L.shin, V(0, -1, 0));
        fig.leg(s, K.clone().sub(H), A.clone().sub(K)); fig.foot(s, ff, ft);
      }
    };
    // a=0：跪姿前臂撑，膝盖压在垫子上，躯干更陡
    const AL0 = AL1 + deg(AL0_EXTRA);
    lo = D1 - 0.2; hi = D1;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; legs(AL0, m); if (fig.P('lowerleg01.L').y > KNEE_Y0) hi = m; else lo = m; }
    const D0 = (lo + hi) / 2;

    fig.fingers('L', -0.1, 0); fig.fingers('R', -0.1, 0);
    return (a) => {
      const s = smooth(0, 1, a);
      legs(lerp(AL0, AL1, s), lerp(D0, D1 - 0.0015, s));
      // 前臂平放在垫子上：肘在肩下方，前臂朝前、略向内，手掌平放、掌心朝下
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd), E = elbow[sd], W = E.clone().add(V(-x * 0.06, -0.008, fig.L.fore * 0.99));
        fig.arm(sd, W, E.clone().sub(S).add(V(0, -0.02, -0.03)), { palm: V(0, -1, 0), fingers: V(-x * 0.22, 0.14, 1) });
        // 拇指贴着食指平放在垫子上（默认拇指会戳进垫子）
        const i1 = fig.P('finger2-1.' + sd), wr = fig.P('wrist.' + sd);
        fig.thumbTo(sd, i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(-x * 0.02, 0, 0)).setY(MAT + 0.012));
      }
    };
  },
};
