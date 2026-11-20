// 自重深蹲：双脚略宽于肩、脚尖微外展，双臂前平举保持平衡。
// a=0 站直；a=1 蹲到大腿略低于水平，膝盖朝脚尖方向，脚跟踩实，背部中立、上身前倾约 38°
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
const AX = 0.165;          // 踝关节半宽：双脚略宽于肩
const TOE = deg(17);       // 脚尖外展
const SHIN1 = deg(34);     // a=1 小腿前倾角
const THIGH1 = deg(4);     // a=1 大腿低于水平的角度
const LEAN0 = deg(2), LEAN1 = deg(38);

export default {
  view: { yaw: 1.0, pitch: 0.14, radius: 3.4, target: [0, 0.68, 0.0] },
  views: { side: [Math.PI / 2, 0.08], front: [0.12, 0.1], rear: [Math.PI - 0.5, 0.14] },
  phases: ['准备', '下蹲', '底部', '站起'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const sides = [['L', 1], ['R', -1]];
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const tdir = (x) => V(x * Math.sin(TOE), 0, Math.cos(TOE));
    fig.foot('L', tdir(1)); const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const { thigh, shin } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const ank = { L: V(AX, ankY, 0), R: V(-AX, ankY, 0) };
    const z0 = 0.02, dx0 = AX - hipX, D0 = (thigh + shin) * 0.993;
    const H0 = V(0, ankY + Math.sqrt(D0 * D0 - dx0 * dx0 - z0 * z0), z0);
    const kx = AX + shin * Math.sin(SHIN1) * Math.sin(TOE), kz = shin * Math.sin(SHIN1) * Math.cos(TOE);
    const hThigh = thigh * Math.cos(THIGH1), dxk = kx - hipX;
    const H1 = V(0, ankY + shin * Math.cos(SHIN1) - thigh * Math.sin(THIGH1), kz - Math.sqrt(hThigh * hThigh - dxk * dxk));
    fig.fingers('L', -0.12, 0.15); fig.fingers('R', -0.12, 0.15); // 手指伸直（默认会自然下垂）

    return (a) => {
      const lean = lerp(LEAN0, LEAN1, a);
      const H = H0.clone().lerp(H1, a); H.z += -0.025 * Math.sin(Math.PI * a);
      const u = V(0, Math.cos(lean), Math.sin(lean)), f = V(0, -Math.sin(lean), Math.cos(lean));
      fig.place(H, f, u);
      fig.spine(-deg(3)); fig.neck(-lean * 0.55);
      for (const [s] of sides) fig.scapula(s, -0.02, 0.04);
      for (const [s, x] of sides) {
        const Hp = fig.P('upperleg01.' + s), A = ank[s];
        const K = joint2(Hp, A, thigh, shin, tdir(x).add(V(x * 0.08, 0, 0)));
        fig.leg(s, K.clone().sub(Hp), A.clone().sub(K)); fig.foot(s, tdir(x));
      }
      // 双臂前平举（与地面平行），掌心朝下
      const R = (fig.L.upper + fig.L.fore) * 0.985;
      for (const [s, x] of sides) {
        const S = fig.P('upperarm01.' + s), d = V(-x * 0.06, -0.02, 1).normalize();
        fig.arm(s, S.clone().addScaledVector(d, R), V(x * 0.4, -1, 0), { palm: V(0, -1, 0), fingers: d });
      }
    };
  },
};
