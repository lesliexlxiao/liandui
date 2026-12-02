// 世界上最伟大拉伸（演示左腿在前）：深弓步，左脚在前踩实，右膝跪在垫子上、右脚脚背贴垫；右手在左脚内侧撑地，上身前倾、贴近左大腿内侧。
// a=0 左肘向下压到左脚内侧；a=1 左臂向上打开指向天花板，胸口转向左侧，眼睛看左手（右手始终撑地）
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

const MAT = 0.012;
const KNEE_UP = 0.05;          // 后膝压在垫子上时膝关节中心离垫面的高度
const BETA = deg(46);          // 后大腿相对竖直向后倾（髋前侧被拉开）
const PSI = deg(6);            // 后脚脚背贴垫
const PT = deg(52);            // 骨盆前倾（相对竖直）
const SF0 = deg(18), SF1 = deg(8); // 脊柱前屈：低头压肘时更圆，打开时伸展一些
const YAW = deg(16);           // 骨盆朝右转（左髋在前），躯干落在左膝内侧
const SIDE = deg(-4);          // 脊柱轻微侧屈，让胸口落在左膝内侧
const TW = deg(46);            // a=1 胸椎向左旋转
const PR = deg(24);            // a=1 骨盆跟着向左转开一点（与胸椎旋转合起来约 70°）
const WR_Y = 0.032;            // 手掌平放时腕关节中心离垫面的高度

export default {
  view: { yaw: 0.75, pitch: 0.32, radius: 3.0, target: [0.05, 0.42, 0.15] },
  views: { side: [Math.PI / 2, 0.12], front: [0.05, 0.25], rear: [Math.PI - 0.6, 0.3] },
  phases: ['准备', '打开转体', '顶端停住', '收回压肘'],
  build({ scene, fig }) {
    floorMat(scene, 0.02, 0.05, 0.85, 1.8);
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    fig.foot('L', V(0.12, 0, 1)); const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const rearDirs = [V(0, -Math.sin(PSI), -Math.cos(PSI)), V(0, -Math.cos(PSI), Math.sin(PSI))];
    fig.foot('R', ...rearDirs); const ankRY = MAT + fig.P('foot.R').y - lowest(shoe.R).y;
    // 后膝着垫（固定），右髋在其前上方
    const KR = V(-hipX - 0.02, MAT + KNEE_UP, -thigh * Math.sin(BETA));
    const HRw = KR.clone().add(V(0, thigh * Math.cos(BETA), thigh * Math.sin(BETA)));
    const dyR = KR.y - ankRY, AR = V(KR.x - 0.01, ankRY, KR.z - Math.sqrt(shin * shin - dyR * dyR) * 0.995);
    // 前脚：左小腿前倾约 25°，左膝略向外
    const AF = V(hipX + 0.12, ankY, 0.2);
    const h = V(-Math.sin(YAW), 0, Math.cos(YAW));
    const u = h.clone().multiplyScalar(Math.sin(PT)).add(V(0, Math.cos(PT), 0)).normalize();
    const f = h.clone().multiplyScalar(Math.cos(PT)).add(V(0, -Math.sin(PT), 0)).normalize();
    const pelvis = (r = 0) => {
      fig.place(V(0, 0.4, 0), f.clone().applyAxisAngle(u, r), u);
      fig.shiftTo('upperleg01.R', HRw);
    };
    pelvis();
    const WRt = V(AF.x - 0.24, MAT + WR_Y, AF.z + 0.14), reachR = (fig.L.upper + fig.L.fore) * 0.975;
    fig.fingers('R', -0.1, 0); fig.fingers('L', 0.25, 0.3);

    return (a) => {
      const s = smooth(0, 1, a);
      pelvis(PR * s);
      // 脊柱：右手要能撑到地面，够不着就再多前屈一点（肩膀下沉）
      let fl = lerp(SF0, SF1, s);
      const spine = () => fig.spine(fl, SIDE * (1 - 0.5 * s), TW * s);
      spine();
      for (let i = 0; i < 30 && fig.P('upperarm01.R').distanceTo(WRt) > reachR; i++) { fl += deg(1.5); spine(); }
      fig.neck(lerp(-deg(25), -deg(10), s), lerp(0, deg(55), s));
      fig.scapula('L', lerp(0, 0.08, s), lerp(-0.1, 0.15, s)); fig.scapula('R', 0.02, -0.05);
      // 腿
      const HR = fig.P('upperleg01.R');
      fig.leg('R', KR.clone().sub(HR), AR.clone().sub(KR)); fig.foot('R', ...rearDirs);
      const HL = fig.P('upperleg01.L'), KL = joint2(HL, AF, thigh, shin, V(0.3, 0.3, 1));
      fig.leg('L', KL.clone().sub(HL), AF.clone().sub(KL)); fig.foot('L', V(0.12, 0, 1));
      // 右手：在左脚内侧撑地，掌心朝下、手指朝前
      fig.arm('R', WRt, V(-0.4, 0, -1), { palm: V(0, -1, 0), fingers: V(0.1, 0, 1) });
      const i1 = fig.P('finger2-1.R'), wr = fig.P('wrist.R');
      fig.thumbTo('R', i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(0.02, 0, 0)).setY(MAT + 0.012));
      // 左臂：a=0 肘尖朝下、尽量压向左脚内侧（前臂顺势朝前），a=1 转到竖直向上
      const SL = fig.P('upperarm01.L');
      const inst = V(AF.x - 0.07, MAT + 0.05, AF.z + 0.03);
      const E0 = SL.clone().addScaledVector(inst.clone().sub(SL).normalize(), fig.L.upper);
      const W0 = E0.clone().addScaledVector(V(-0.15, -0.35, 1).normalize(), fig.L.fore * 0.98);
      const d0 = W0.clone().sub(SL), r0 = d0.length(); d0.normalize();
      const d1 = V(0.08, 1, -0.05).normalize(), r1 = (fig.L.upper + fig.L.fore) * 0.97;
      // 手臂方向走一条弧线：向下 → 向左外侧 → 向上，不从头前面扫过
      const dm = V(1, 0.1, 0.1).normalize();
      const d = d0.clone().multiplyScalar((1 - s) ** 2).addScaledVector(dm, 2.2 * s * (1 - s)).addScaledVector(d1, s * s).normalize();
      const WL = SL.clone().addScaledVector(d, lerp(r0, r1, s));
      const pole0 = E0.clone().sub(SL.clone().lerp(W0, 0.5));
      fig.arm('L', WL, pole0.lerp(V(0, 0, -1), s), { palm: V(0.3, -1, 0).lerp(V(0, 0, 1), s), fingers: d.clone().lerp(V(-0.1, -0.3, 1), 1 - s).normalize() });
    };
  },
};
