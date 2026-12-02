// 扶墙小腿拉伸（演示左腿在后）：面对墙站立（墙在 +Z），双手扶墙与肩同高；右脚在前屈膝，左腿在后伸直，脚跟踩实、脚尖朝前。
// a=0 起始：身体微微前倾；a=1 身体和髋一起向墙推（左腿、髋、肩保持一条直线），左小腿后侧有拉伸感，后脚跟始终踩地。
import { V, deg, box, M, lerp, smooth } from '../engine.js';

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

const B0 = deg(15), B1 = deg(21); // 后腿（和身体）相对竖直的前倾角：起始 / 推到位（≈ 踝背屈角）
const FZ = 0.38;                  // 前脚踝在后脚踝前方的距离
const WALL_DZ = 0.43;             // 墙面在 a=0 时肩关节前方的距离（手臂微屈）

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 2.45, pitch: 0.12, radius: 3.6, target: [0, 0.75, 0.3] },
  views: { side: [Math.PI / 2, 0.06], front: [1.3, 0.1], rear: [Math.PI, 0.15] },
  phases: ['准备', '向墙推', '保持', '放松'],
  build({ scene, fig }) {
    const sides = [['L', 1], ['R', -1]];
    const { thigh, shin } = fig.L;
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const hipX = Math.abs(fig.defs['upperleg01.L'].head[0]);
    const fwd = V(0, 0, 1);
    // 脚平踩：鞋底最低点到踝的高度
    fig.place(V(0, 0.9, 0)); fig.foot('L', fwd); const ankY = fig.P('foot.L').y - lowest(shoe.L).y + 0.001;
    const AL = V(hipX + 0.02, ankY, 0), AR = V(-hipX - 0.02, ankY, FZ);
    const LEN = (thigh + shin) * 0.995;

    // 手部顶点：让掌心刚好贴在墙面上
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const hand = { L: [], R: [] };
    for (let i = 0; i < pos.count; i += 2) {
      let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } }
      const n = body.skeleton.bones[bi].name, m = /^(wrist|finger\d-\d|metacarpal\d)\.([LR])$/.exec(n); if (m) hand[m[2]].push(i);
    }
    const tmp = V();
    const maxZ = (idx) => { let z = -9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (tmp.z > z) z = tmp.z; } return z; };

    // 身体：后腿伸直，后腿—髋—肩一条直线
    const pose = (b) => {
      const dir = V(0, Math.cos(b), Math.sin(b)), HL = AL.clone().addScaledVector(dir, LEN);
      fig.place(HL.clone().add(V(-hipX, 0, 0)), V(0, -Math.sin(b), Math.cos(b)), dir);
      fig.spine(deg(2)); fig.neck(-b * 0.75);
      for (const [s] of sides) fig.scapula(s, 0, 0.02);
      const hl = fig.P('upperleg01.L'); const d = AL.clone().sub(hl).normalize();
      fig.leg('L', d, d); fig.foot('L', V(0.04, 0, 1));
      const hr = fig.P('upperleg01.R'), K = joint2(hr, AR, thigh, shin, V(-0.08, 0, 1));
      fig.leg('R', K.clone().sub(hr), AR.clone().sub(K)); fig.foot('R', V(-0.04, 0, 1));
    };
    pose(B0);
    const S0 = fig.P('upperarm01.L'), WZ = S0.z + WALL_DZ, HY = S0.y - 0.04;
    // 墙
    box(scene, 0, 1.2, WZ + 0.06, 1.2, 2.4, 0.12, M.dark);
    fig.fingers('L', 0.05, 0.25); fig.fingers('R', 0.05, 0.25);

    return (a) => {
      const s = smooth(0, 1, a);
      pose(lerp(B0, B1, s));
      // 双手扶墙：与肩同高、比肩略宽，掌心贴墙，手指朝上；肘随身体前移而弯曲、指向斜下方
      for (const [sd, x] of sides) {
        const W = V(x * 0.27, HY, WZ - 0.03);
        for (let it = 0; it < 3; it++) {
          fig.arm(sd, W, V(x * 0.8, -1, -0.3), { palm: V(0, 0, 1), fingers: V(-x * 0.25, 1, 0) });
          W.z += WZ - maxZ(hand[sd]);
        }
        fig.arm(sd, W, V(x * 0.8, -1, -0.3), { palm: V(0, 0, 1), fingers: V(-x * 0.25, 1, 0) });
      }
    };
  },
};
