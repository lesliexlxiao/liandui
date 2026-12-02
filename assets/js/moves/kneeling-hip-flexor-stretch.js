// 跪姿髋屈肌拉伸（演示右膝着地）：右膝跪在垫子上，右脚脚背平放在身后；左脚在前踩实，左膝约 90°；双手叉腰，上身直立。
// a=0 起始：右大腿接近竖直，髋在右膝正上方；a=1 夹紧右侧臀部、骨盆微微后倾，整个人向前平移，右大腿向后斜（髋后伸），上身仍然直立不后仰
import { V, deg, box, M, lerp } from '../engine.js';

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

const MAT = 0.03;                 // 加厚垫子顶面
const KNEE_UP = 0.05;             // 膝盖压在垫子上时膝关节中心离垫面的高度
const B0 = deg(3), B1 = deg(19);  // 右大腿相对竖直向后倾的角度（髋后伸）：起始 → 拉伸到位
const TILT = deg(7);              // a=1 骨盆后倾角度（由腰椎前屈抵消，上身保持直立）
const PSI = deg(6);               // 右脚脚背贴垫：脚尖朝后略向下

export default {
  colorSide: -1, // 拉伸的是右侧（右膝跪地），只给右侧着色
  view: { yaw: -0.95, pitch: 0.16, radius: 3.1, target: [0, 0.5, 0.15] },
  views: { side: [-Math.PI / 2, 0.08], front: [-0.15, 0.12], rear: [Math.PI + 0.6, 0.18] },
  phases: ['准备', '夹臀前移', '保持拉伸', '放松还原'],
  build({ scene, fig }) {
    box(scene, 0, MAT / 2, 0.05, 0.75, MAT, 1.6, M.mat);
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const fwd = V(0, 0, 1);
    fig.foot('L', fwd); const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const rearDirs = [V(0, -Math.sin(PSI), -Math.cos(PSI)), V(0, -Math.cos(PSI), Math.sin(PSI))];
    fig.foot('R', ...rearDirs); const ankRY = MAT + fig.P('foot.R').y - lowest(shoe.R).y;
    // 右膝着垫（固定），右脚脚背贴垫，在膝盖正后方
    const KR = V(-hipX, MAT + KNEE_UP, 0);
    const dyR = KR.y - ankRY, AR = V(-hipX - 0.01, ankRY, -Math.sqrt(shin * shin - dyR * dyR) * 0.995);
    const hipAt = (b) => V(0, KR.y + thigh * Math.cos(b), KR.z + thigh * Math.sin(b));
    // 左脚：起始时左大腿约水平、左小腿接近竖直（左膝约 90°）
    const H0 = hipAt(B0), AF = V(hipX + 0.03, ankY, H0.z + thigh * 0.93);
    const sides = [['L', 1], ['R', -1]];
    fig.fingers('L', 0.2, 0.3); fig.fingers('R', 0.2, 0.3);

    return (a) => {
      const b = lerp(B0, B1, a), t = TILT * a;
      // 骨盆后倾：躯干基准轴向后转 t，脊柱向前屈 t 抵消，胸口保持朝前、上身直立
      const u = V(0, Math.cos(t), -Math.sin(t)), f = V(0, Math.sin(t), Math.cos(t)), lat = V(1, 0, 0);
      const Hm = hipAt(b);
      fig.place(Hm, f, u);
      fig.spine(t * 1.05); fig.neck(0);
      for (const [s] of sides) fig.scapula(s, -0.03, 0.08);
      // 让右髋正好在右膝上方 thigh 的距离（骨盆后倾会让髋关节前后挪一点）
      const HR0 = fig.P('upperleg01.R'), want = KR.clone().add(V(0, thigh * Math.cos(b), thigh * Math.sin(b)));
      fig.body.position.add(V(0, want.y - HR0.y, want.z - HR0.z)); fig.update();
      // 右腿（后）：膝压垫、脚背贴垫
      const HR = fig.P('upperleg01.R');
      fig.leg('R', KR.clone().sub(HR), AR.clone().sub(KR)); fig.foot('R', ...rearDirs);
      // 左腿（前）：脚踩实，膝朝前
      const HL = fig.P('upperleg01.L'), KL = joint2(HL, AF, thigh, shin, V(0, 0.3, 1));
      fig.leg('L', KL.clone().sub(HL), AF.clone().sub(KL)); fig.foot('L', fwd);
      // 双手叉腰
      const Hc = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5), up = V(0, 1, 0), fz = V(0, 0, 1);
      for (const [s, x] of sides) {
        const W = Hc.clone().addScaledVector(lat, x * 0.185).addScaledVector(up, 0.135).addScaledVector(fz, -0.035);
        fig.arm(s, W, lat.clone().multiplyScalar(x).addScaledVector(fz, -0.5), { palm: lat.clone().multiplyScalar(-x), fingers: fz.clone().multiplyScalar(0.75).addScaledVector(up, -0.65) });
      }
    };
  },
};
