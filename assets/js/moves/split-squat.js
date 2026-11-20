// 分腿蹲（演示左腿在前）：前后分腿站立，双脚与髋同宽，后脚脚跟抬起、前脚掌着地，双手叉腰。
// a=0 站高（双腿接近伸直）；a=1 身体垂直下降到后膝接近地面，前小腿大致竖直、前大腿接近水平，上身保持直立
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
const FZ = 0.36;            // 前脚踝的位置
const SHIN_F = deg(7);      // a=1 前小腿前倾角（大致竖直）
const KR_Y = 0.095;         // a=1 后膝关节中心高度（膝盖离地约 4cm）
const BETA = deg(8);        // a=1 后大腿向后偏离竖直的角度
const PSI0 = deg(28), PSI1 = deg(46); // 后脚脚跟抬起的角度（脚与地面夹角）
const LEAN = deg(5);        // 上身轻微前倾

export default {
  view: { yaw: 1.05, pitch: 0.13, radius: 3.5, target: [0, 0.62, 0.0] },
  views: { side: [Math.PI / 2, 0.08], front: [0.3, 0.1], rear: [Math.PI - 0.6, 0.14] },
  phases: ['准备', '下蹲', '底部', '站起'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.0, 0.9, 1.6);
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const fwd = V(0, 0, 1);
    // 前脚平放：鞋底最低点到踝的高度
    fig.foot('L', fwd); const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const AF = V(hipX + 0.01, ankY, FZ);
    // 后脚：脚跟抬起 psi 时的朝向，以及鞋底最低点（前脚掌）相对踝关节的偏移
    const rearDirs = (psi) => [V(0, -Math.sin(psi), Math.cos(psi)), V(0, Math.cos(psi), Math.sin(psi))];
    const rearOff = (psi) => { fig.foot('R', ...rearDirs(psi)); return lowest(shoe.R).sub(fig.P('foot.R')); };
    // 蹲到底：前小腿接近竖直；后大腿接近竖直，后膝接近地面
    const KF = AF.clone().add(V(0, shin * Math.cos(SHIN_F), shin * Math.sin(SHIN_F)));
    const y1 = KR_Y + thigh * Math.cos(BETA);
    const sinPhi = Math.max(-0.3, Math.min(0.3, (KF.y - y1) / thigh));
    const z1 = KF.z - thigh * Math.sqrt(1 - sinPhi * sinPhi);
    const KR = V(-hipX, KR_Y, z1 - thigh * Math.sin(BETA));
    const o1 = rearOff(PSI1), ankR1Y = MAT - o1.y, sg = (ankR1Y - KR_Y) / shin;
    const AR1 = KR.clone().add(V(0, ankR1Y - KR_Y, -shin * Math.sqrt(1 - sg * sg)));
    const B = AR1.clone().add(o1); B.y = MAT; // 后脚前脚掌着地点（固定）
    // 站高：髋在同一竖直线上，取两腿都够得着的高度
    const D = (thigh + shin) * 0.992, o0 = rearOff(PSI0), AR0 = B.clone().sub(o0);
    const reach = (A, x) => A.y + Math.sqrt(D * D - (z1 - A.z) ** 2 - (x - A.x) ** 2);
    const y0 = Math.min(reach(AF, hipX), reach(AR0, -hipX)) - 0.004;
    const sides = [['L', 1], ['R', -1]];
    fig.fingers('L', 0.2, 0.3); fig.fingers('R', 0.2, 0.3);

    return (a) => {
      const u = V(0, Math.cos(LEAN), Math.sin(LEAN)), f = V(0, -Math.sin(LEAN), Math.cos(LEAN)), lat = V(1, 0, 0);
      fig.place(V(0, lerp(y0, y1, a), z1), f, u);
      fig.spine(-deg(2)); fig.neck(-LEAN * 0.8);
      for (const [s] of sides) fig.scapula(s, -0.03, 0.08);
      // 前腿（左）：脚平踩，膝朝前
      const HL = fig.P('upperleg01.L'), KL = joint2(HL, AF, thigh, shin, V(0, 0, 1));
      fig.leg('L', KL.clone().sub(HL), AF.clone().sub(KL)); fig.foot('L', fwd);
      // 后腿（右）：前脚掌支点固定，脚跟随下蹲抬高，膝朝下
      const psi = lerp(PSI0, PSI1, a), AR = B.clone().sub(rearOff(psi));
      const HR = fig.P('upperleg01.R'), KRr = joint2(HR, AR, thigh, shin, V(0, -0.35, 1));
      fig.leg('R', KRr.clone().sub(HR), AR.clone().sub(KRr)); fig.foot('R', ...rearDirs(psi));
      // 双手叉腰：掌心贴髋骨上缘，手指朝前下，手肘向两侧
      const Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
      for (const [s, x] of sides) {
        const W = Hm.clone().addScaledVector(lat, x * 0.185).addScaledVector(u, 0.135).addScaledVector(f, -0.035);
        fig.arm(s, W, lat.clone().multiplyScalar(x).addScaledVector(f, -0.5), { palm: lat.clone().multiplyScalar(-x), fingers: f.clone().multiplyScalar(0.75).addScaledVector(u, -0.65) });
      }
    };
  },
};
