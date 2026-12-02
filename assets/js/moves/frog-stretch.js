// 青蛙式：四点跪姿起（头朝 +Z，胸口朝下），双膝向两侧尽量打开，膝盖着地；小腿与大腿约 90°，
// 小腿和脚内侧贴地、脚尖朝外；前臂撑地。a=0 臀部在膝盖上方偏前；a=1 臀部慢慢向后坐、向下沉，背部平直。
import { V, deg, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const MAT = 0.012;
const ELBOW_Y = 0.052;      // 前臂平放时肘关节中心高度（同 plank.js）
const KX = 0.4;             // 膝盖离身体中线的距离（双膝打开）
const KZ = 0.0;             // 膝盖前后位置
const DZ0 = 0.05, DZ1 = -0.11; // 髋相对膝盖的前后位置：a=0 偏前，a=1 向后坐
const SE0 = 0.035;          // a=0 肩在肘前方的距离

export default {
  view: { yaw: 2.55, pitch: 0.42, radius: 2.9, target: [0, 0.12, -0.05] },
  views: { side: [Math.PI / 2, 0.06], front: [0.6, 0.3], rear: [Math.PI, 0.5] },
  phases: ['准备', '向后坐', '保持', '放松'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.1, 1.15, 1.9);
    const sides = [['L', 1], ['R', -1]]; // 俯卧头朝 +Z：人的左侧在 +X
    const { thigh, shin, upper } = fig.L;
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const hx = Math.abs(fig.defs['upperleg01.L'].head[0]);

    // 腿：引擎 fig.leg 按最小旋转摆骨骼，大腿外展、小腿朝后时膝盖会拧。这里按膝盖铰链自己算大腿、小腿的整体朝向
    const restDir = (a, b) => V(...fig.defs[b].head).sub(V(...fig.defs[a].head)).normalize();
    const basis = (d, f) => { const D = d.clone().normalize(), F = f.clone().addScaledVector(D, -f.dot(D)).normalize(); return new T.Matrix4().makeBasis(D, F, V().crossVectors(D, F)); };
    const segQ = (rd, d, f) => new T.Quaternion().setFromRotationMatrix(basis(d, f).multiply(basis(rd, V(0, 0, 1)).invert()));
    const legT = (s, td, sd, kneeF) => {
      const qt = segQ(restDir('upperleg01.' + s, 'lowerleg01.' + s), td, kneeF);
      fig.setGQ('upperleg01.' + s, qt); fig.setGQ('upperleg02.' + s, qt);
      const D = td.clone().normalize(), F = kneeF.clone().addScaledVector(D, -kneeF.dot(D)).normalize();
      const h = V().crossVectors(D, F), sf = V().crossVectors(h, sd.clone().normalize());
      const qs = segQ(restDir('lowerleg01.' + s, 'foot.' + s), sd, sf);
      fig.setGQ('lowerleg01.' + s, qs); fig.setGQ('lowerleg02.' + s, qs); fig.update();
    };

    // 腿部顶点：用来让膝盖、小腿内侧刚好压在垫子上
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const legIdx = [];
    for (let i = 0; i < pos.count; i += 2) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } if (/^(upperleg02|lowerleg0[12])\./.test(body.skeleton.bones[bi].name)) legIdx.push(i); }
    const tmp = V();
    const legMin = () => { let m = 9; body.updateMatrixWorld(true); for (const i of legIdx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (tmp.y < m) m = tmp.y; } return Math.min(m, lowest(shoe.L).y, lowest(shoe.R).y); };

    let KY = 0.06;
    const torso = (H, al) => {
      fig.place(H, V(0, -Math.cos(al), Math.sin(al)), V(0, Math.sin(al), Math.cos(al)));
      fig.spine(deg(2)); fig.neck(deg(-28));
      for (const [s] of sides) fig.scapula(s, 0.02, -0.08);
    };
    const hipAt = (dz) => { const dx = KX - hx; return V(0, KY + Math.sqrt(Math.max(0, thigh * thigh - dx * dx - dz * dz)), KZ + dz); };
    const legs = () => {
      for (const [s, x] of sides) {
        const Hp = fig.P('upperleg01.' + s), K = V(x * KX, KY, KZ);
        const td = K.clone().sub(Hp), sd = V(x * 0.03, -0.02, -1);
        legT(s, td, sd, V(0, 0, 1));
        // 脚：踝背屈，脚尖朝外，脚内侧贴地
        fig.foot(s, V(x, -0.04, -0.12), V(0, 0.12, 1));
      }
    };
    const SM = () => fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    // 给定髋位置，求躯干俯仰角，使肩的高度和肘—肩距离（上臂长）吻合
    let EZ = null;
    const solve = (dz) => {
      const H = hipAt(dz); let lo = deg(-25), hi = deg(30);
      for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2; torso(H, m); const S = SM();
        const dzS = EZ === null ? SE0 : S.z - EZ, want = ELBOW_Y + Math.sqrt(Math.max(0, upper * upper * 0.99 - dzS * dzS));
        if (S.y < want) lo = m; else hi = m;
      }
      const al = (lo + hi) / 2; torso(H, al); return al;
    };
    // 标定膝盖高度（两次迭代）
    for (let it = 0; it < 2; it++) { solve(DZ0); legs(); KY += MAT - legMin(); }
    solve(DZ0); EZ = SM().z - SE0;
    const elbow = {}; for (const [s, x] of sides) { const S = fig.P('upperarm01.' + s); elbow[s] = V(S.x - x * 0.004, ELBOW_Y, EZ); }

    // 预先算几个位置的躯干角
    const N = 6, als = [];
    for (let k = 0; k <= N; k++) als.push(solve(lerp(DZ0, DZ1, k / N)));
    fig.fingers('L', -0.1, 0); fig.fingers('R', -0.1, 0);

    return (a) => {
      const s = smooth(0, 1, a), f = s * N, k = Math.min(N - 1, Math.floor(f));
      torso(hipAt(lerp(DZ0, DZ1, s)), lerp(als[k], als[k + 1], f - k));
      legs();
      // 前臂平放在垫子上，手掌朝下
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd), E = elbow[sd], W = E.clone().add(V(-x * 0.06, -0.008, fig.L.fore * 0.99));
        fig.arm(sd, W, E.clone().sub(S).add(V(0, -0.02, -0.03)), { palm: V(0, -1, 0), fingers: V(-x * 0.22, 0.14, 1) });
        const i1 = fig.P('finger2-1.' + sd), wr = fig.P('wrist.' + sd);
        fig.thumbTo(sd, i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(-x * 0.02, 0, 0)).setY(MAT + 0.012));
      }
    };
  },
};
