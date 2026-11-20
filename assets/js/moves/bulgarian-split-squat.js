// 保加利亚分腿蹲（演示左腿在前）：背对平凳，右脚脚背搭在凳面上，左脚在前约一大步，双手叉腰（自重）。
// a=0 站高；a=1 身体垂直下降到前大腿约与地面平行，上身微微前倾，前脚全脚掌踩地，后膝接近地面
import { V, deg, flatBench, lerp } from '../engine.js';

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

const BENCH = 0.4;          // 凳面高度（略低于膝盖）
const Z1 = 0.0;             // 髋的前后位置（下蹲全程不变）
const SHIN_F = deg(12);     // a=1 前小腿前倾角
const ABOVE = 0.02;         // a=1 髋比前膝高一点（大腿约与地面平行）
const BETA = deg(16);       // a=1 后大腿向后偏离竖直的角度
const PSI = deg(5);         // 后脚脚尖朝后、向下的角度
const LEAN0 = deg(3), LEAN1 = deg(13); // 上身前倾（站高 → 底部）

export default {
  view: { yaw: 1.0, pitch: 0.14, radius: 3.6, target: [0, 0.62, -0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.3, 0.12], rear: [Math.PI - 0.6, 0.16] },
  phases: ['准备', '下蹲', '底部', '站起'],
  build({ scene, fig }) {
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const fwd = V(0, 0, 1);
    // 前脚平踩：鞋底最低点到踝的高度
    fig.foot('L', fwd); const ankY = fig.P('foot.L').y - lowest(shoe.L).y;
    // 后脚：脚尖朝后下，脚背朝下压在凳面上
    const rearDirs = [V(0, -Math.sin(PSI), -Math.cos(PSI)), V(0, -Math.cos(PSI), Math.sin(PSI))];
    fig.foot('R', ...rearDirs); const rearOffY = fig.P('foot.R').y - lowest(shoe.R).y;
    // 底部：前大腿约水平、前小腿略前倾；后大腿略向后，后小腿斜向上搭到凳面
    const KFy = ankY + shin * Math.cos(SHIN_F), y1 = KFy + ABOVE;
    const KF = V(hipX + 0.01, KFy, Z1 + Math.sqrt(thigh * thigh - ABOVE * ABOVE));
    const AF = KF.clone().add(V(0, -shin * Math.cos(SHIN_F), -shin * Math.sin(SHIN_F)));
    const KR = V(-hipX, y1 - thigh * Math.cos(BETA), Z1 - thigh * Math.sin(BETA));
    const ARy = BENCH + rearOffY, dy = ARy - KR.y;
    const AR = V(-hipX, ARy, KR.z - Math.sqrt(Math.max(0, shin * shin - dy * dy)));
    // 平凳：长轴沿 Z，靠人一端在后脚踝稍后方（小腿不碰凳角）
    const BL = 1.15; flatBench(scene, -hipX, AR.z - 0.035 - BL / 2, BENCH, BL);
    // 站高：髋在同一竖直线上，取两腿都够得着的高度
    const D = (thigh + shin) * 0.99;
    const reach = (A, x) => A.y + Math.sqrt(D * D - (Z1 - A.z) ** 2 - (x - A.x) ** 2);
    const y0 = Math.min(reach(AF, hipX), reach(AR, -hipX)) - 0.004;
    const sides = [['L', 1], ['R', -1]];
    fig.fingers('L', 0.2, 0.3); fig.fingers('R', 0.2, 0.3);

    return (a) => {
      const ln = lerp(LEAN0, LEAN1, a), u = V(0, Math.cos(ln), Math.sin(ln)), f = V(0, -Math.sin(ln), Math.cos(ln)), lat = V(1, 0, 0);
      fig.place(V(0, lerp(y0, y1, a), Z1), f, u);
      fig.spine(-deg(2)); fig.neck(-ln * 0.8);
      for (const [s] of sides) fig.scapula(s, -0.03, 0.08);
      // 前腿（左）：全脚掌踩地，膝朝前
      const HL = fig.P('upperleg01.L'), KL = joint2(HL, AF, thigh, shin, V(0, 0, 1));
      fig.leg('L', KL.clone().sub(HL), AF.clone().sub(KL)); fig.foot('L', fwd);
      // 后腿（右）：脚背搭在凳面上不动，膝朝下
      const HR = fig.P('upperleg01.R'), KRr = joint2(HR, AR, thigh, shin, V(0, -0.5, 1));
      fig.leg('R', KRr.clone().sub(HR), AR.clone().sub(KRr)); fig.foot('R', ...rearDirs);
      // 双手叉腰：掌心贴髋骨上缘，手指朝前下，手肘向两侧
      const Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
      for (const [s, x] of sides) {
        const W = Hm.clone().addScaledVector(lat, x * 0.185).addScaledVector(u, 0.135).addScaledVector(f, -0.035);
        fig.arm(s, W, lat.clone().multiplyScalar(x).addScaledVector(f, -0.5), { palm: lat.clone().multiplyScalar(-x), fingers: f.clone().multiplyScalar(0.75).addScaledVector(u, -0.65) });
      }
    };
  },
};
