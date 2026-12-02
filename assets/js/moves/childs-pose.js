// 婴儿式：跪在垫子上（头朝 +Z），双膝略比髋宽，脚背贴垫、两脚靠近。
// a=0 四点跪姿：大腿竖直、膝在髋下方，双手在肩膀正下方撑地，背平；
// a=1 臀部向后坐到脚跟，上身前倾趴在大腿上，双手顺势向前滑、手臂伸直贴地，额头贴到垫子，
// 背部和腋下有拉伸感。整个过程膝盖、小腿和脚背一直压在垫子上。
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const MAT = 0.012;
const KNEE_Y = 0.062;       // 跪地时膝关节中心高度（膝盖压在垫子上）
const KNEE_X = 0.15;       // 两膝间距（半宽），略比髋宽
const FOOT_X = 0.06;        // 两脚靠近
const PHI1 = deg(33);       // a=1 大腿与地面的夹角（臀部坐到脚跟上）
const SH_Y1 = 0.15;         // a=1 肩关节高度（胸口趴在大腿上）
const FLEX1 = deg(24);      // a=1 脊柱前屈（背部拱起）
const WRIST_Y = 0.04;       // 手掌平放时腕关节高度

export default {
  view: { yaw: 1.05, pitch: 0.3, radius: 2.8, target: [0, 0.22, 0.1] },
  views: { side: [Math.PI / 2, 0.05], front: [0.45, 0.25], rear: [2.5, 0.35] },
  phases: ['准备', '向后坐', '保持', '放松'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.15, 0.85, 2.0);
    const sides = [['L', 1], ['R', -1]];
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const headIdx = [];
    for (let i = 0; i < pos.count; i += 2) {
      let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } }
      if (/head|eye|jaw|tongue|teeth/.test(body.skeleton.bones[bi].name)) headIdx.push(i);
    }
    const tmp = V();
    const minY = (idx) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (tmp.y < m) m = tmp.y; } return m; };

    // 脚背贴垫：脚尖朝后、略向下，脚背朝下
    const toe = V(0, -0.2, -1).normalize(), top = V(0, -1, 0.2).normalize();
    fig.place(V(0, 0.5, 0)); fig.foot('L', toe, top);
    const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const K = {}, A = {};
    for (const [s, x] of sides) {
      K[s] = V(x * KNEE_X, KNEE_Y, 0);
      const dy = KNEE_Y - ankY, dx = (KNEE_X - FOOT_X);
      A[s] = V(x * FOOT_X, ankY, -Math.sqrt(shin * shin - dy * dy - dx * dx));
    }
    // 大腿与地面夹角 phi：由膝盖推出髋的位置
    const hipAt = (phi) => {
      const dx = (KNEE_X - hipX) / thigh, c = Math.sqrt(1 - dx * dx);
      return V(0, KNEE_Y + thigh * c * Math.sin(phi), -thigh * c * Math.cos(phi));
    };
    const pose = (phi, al, flex, nk) => {
      fig.place(hipAt(phi), V(0, -Math.cos(al), Math.sin(al)), V(0, Math.sin(al), Math.cos(al)));
      fig.spine(flex); fig.neck(nk);
      for (const [s] of sides) fig.scapula(s, 0.04, -0.06);
      for (const [s] of sides) {
        const H = fig.P('upperleg01.' + s);
        fig.leg(s, K[s].clone().sub(H), A[s].clone().sub(K[s])); fig.foot(s, toe, top);
      }
    };
    const R = (fig.L.upper + fig.L.fore) * 0.985;
    // a=0：大腿竖直，手臂竖直撑地 → 求躯干抬起角
    let lo = deg(-10), hi = deg(30);
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; pose(deg(90), m, 0, 0); if (fig.P('upperarm01.L').y - WRIST_Y < R) lo = m; else hi = m; }
    const AL0 = (lo + hi) / 2;
    pose(deg(90), AL0, 0, 0);
    const W0 = {}; for (const [s] of sides) { const S = fig.P('upperarm01.' + s); W0[s] = V(S.x, WRIST_Y, S.z); }
    // a=1：胸口趴在大腿上（肩高 SH_Y1）→ 求骨盆朝向；再低头让额头贴近垫子
    lo = deg(-40); hi = deg(30);
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; pose(PHI1, m, FLEX1, 0); if (fig.P('upperarm01.L').y > SH_Y1) hi = m; else lo = m; }
    const AL1 = (lo + hi) / 2;
    lo = deg(-10); hi = deg(55);
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; pose(PHI1, AL1, FLEX1, m); if (minY(headIdx) > MAT + 0.004) lo = m; else hi = m; }
    const NK1 = (lo + hi) / 2;
    pose(PHI1, AL1, FLEX1, NK1);
    const W1 = {}; for (const [s, x] of sides) { const S = fig.P('upperarm01.' + s), dy = S.y - WRIST_Y; W1[s] = V(S.x - x * 0.03, WRIST_Y, S.z + Math.sqrt(Math.max(0, R * R - dy * dy))); }
    fig.fingers('L', -0.1, 0.1); fig.fingers('R', -0.1, 0.1);

    return (a) => {
      const s = smooth(0, 1, a);
      pose(lerp(deg(90), PHI1, s), lerp(AL0, AL1, s), FLEX1 * s, lerp(deg(8), NK1, s));
      const ss = smooth(0.1, 1, s);
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd), dy = S.y - WRIST_Y;
        const W = W0[sd].clone().lerp(W1[sd], ss);
        W.z = Math.min(W.z, S.z + Math.sqrt(Math.max(0, R * R - dy * dy)));
        const pole = V(x * 0.3, 0, -1).lerp(V(x * 0.6, -1, 0), s);
        fig.arm(sd, W, pole, { palm: V(0, -1, 0), fingers: V(-x * 0.1, 0, 1) });
      }
    };
  },
};
