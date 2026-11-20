// 臀桥：仰卧在垫子上（头朝 +Z），屈膝、双脚平踩与髋同宽，双手放在身体两侧掌心朝下。
// a=0 臀部压在垫子上；a=1 以上背为支点把髋抬起，肩—髋—膝成一条直线，此时小腿大致竖直；脊柱保持中立不挺腰
import { V, deg, floorMat, lerp } from '../engine.js';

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

const MAT = 0.012;
const HIP_Y = 0.097;       // 仰卧时髋关节中点高度（臀部压在垫子上）
const PIVOT_DZ = 0.0;      // 支点（上背着垫处）相对肩关节的前后位置
const SHIN_TOP = deg(10);  // 顶端小腿相对竖直略向脚的方向倾斜（脚跟离臀部稍远，膝约 90°）

export default {
  view: { yaw: 1.75, pitch: 0.1, radius: 3.0, target: [0, 0.22, 0.0] },
  views: { side: [Math.PI / 2, 0.06], front: [2.3, 0.4], rear: [0.5, 0.3] },
  phases: ['准备', '抬髋', '顶端夹臀', '慢慢放下'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.15, 0.75, 1.9);
    const sides = [['L', -1], ['R', 1]]; // 仰卧头朝 +Z：人的左侧在 -X
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const H0 = V(0, HIP_Y, 0);
    const torso = (al) => [V(0, Math.cos(al), Math.sin(al)), V(0, -Math.sin(al), Math.cos(al))]; // [胸口朝向, 头顶方向]
    // 支点：平躺时肩关节下方、垫子表面
    fig.place(H0, ...torso(0)); fig.spine(0);
    const Sm0 = fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    const P = V(0, MAT, Sm0.z + PIVOT_DZ);
    const hipAt = (al) => { const d = H0.clone().sub(P); return P.clone().add(V(0, d.y * Math.cos(al) - d.z * Math.sin(al), d.y * Math.sin(al) + d.z * Math.cos(al))); };
    const setTorso = (al) => { fig.place(hipAt(al), ...torso(al)); fig.spine(0); };
    // 脚平踩、脚尖朝 -Z 时，踝关节高度
    fig.foot('L', V(0, 0, -1)); const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    // 顶端：肩—髋—膝一条直线，且小腿接近竖直 → 二分求躯干角 AL1
    const kneeTop = (al, s) => { setTorso(al); const Hp = fig.P('upperleg01.' + s), S = fig.P('upperarm01.' + s), d = Hp.clone().sub(S); d.x = 0; return Hp.addScaledVector(d.normalize(), thigh); };
    let lo = 0, hi = deg(60);
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (kneeTop(m, 'L').y < ankY + shin * Math.cos(SHIN_TOP)) lo = m; else hi = m; }
    const AL1 = (lo + hi) / 2;
    const ank = {}; for (const [s] of sides) { const K = kneeTop(AL1, s); ank[s] = V(K.x, ankY, K.z - shin * Math.sin(SHIN_TOP)); }
    fig.fingers('L', 0.08, 0.15); fig.fingers('R', 0.08, 0.15);

    return (a) => {
      const al = lerp(0, AL1, a);
      setTorso(al);
      fig.neck(al * 0.9); // 头仍平放在垫子上
      for (const [s] of sides) fig.scapula(s, -0.06 * a, 0.05 + 0.07 * a); // 顶端沉肩、肩胛后收，手臂压垫
      for (const [s, x] of sides) {
        const Hp = fig.P('upperleg01.' + s), A = ank[s];
        const K = joint2(Hp, A, thigh, shin, V(0, 1, 0));
        fig.leg(s, K.clone().sub(Hp), A.clone().sub(K)); fig.foot(s, V(x * 0.06, 0, -1));
      }
      // 双臂贴在身体两侧，掌心朝下压垫
      for (const [s, x] of sides) {
        const S = fig.P('upperarm01.' + s), R = (fig.L.upper + fig.L.fore) * 0.985, dy = S.y - MAT - 0.045, dx = 0.11;
        const Wt = V(S.x + x * dx, MAT + 0.045, S.z - Math.sqrt(Math.max(0, R * R - dy * dy - dx * dx)));
        fig.arm(s, Wt, V(x * 0.4, -1, 0), { palm: V(0, -1, 0), fingers: V(x * 0.08, -0.05, -1) });
        const i1 = fig.P('finger2-1.' + s), wr = fig.P('wrist.' + s);
        fig.thumbTo(s, i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(-x * 0.02, 0, 0)).setY(MAT + 0.012));
      }
    };
  },
};
