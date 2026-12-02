// 坐姿腘绳肌拉伸（演示左腿）：坐在垫子上（面朝 +Z），左腿向前伸直、脚尖朝上；右腿屈膝向外打开，右脚掌贴在左大腿内侧。
// a=0 坐直，双手轻放在左大腿上；a=1 从髋部向前折叠，背部保持平直，双手沿左腿向前滑到小腿 / 脚踝。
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
const TH0 = deg(-4), TH1 = deg(46);   // 躯干相对竖直的前倾角：坐直 / 前折到位
const FLEX1 = deg(8);                 // a=1 脊柱轻微屈曲（整体仍是平背）
const HAND0 = 0.2, HAND1 = 0.56;      // 手腕沿左腿的位置（离髋关节的前后距离）

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 0.95, pitch: 0.16, radius: 2.7, target: [0, 0.3, 0.32] },
  views: { side: [Math.PI / 2, 0.06], front: [0.3, 0.22], rear: [2.4, 0.3] },
  phases: ['准备', '向前折叠', '保持', '慢慢坐直'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.3, 0.9, 1.7);
    const { thigh, shin } = fig.L;
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const hx = Math.abs(fig.defs['upperleg01.L'].head[0]);

    // 腿：按膝盖铰链设置大腿、小腿的整体朝向（引擎 fig.leg 的最小旋转在大腿外旋时会让膝盖拧着）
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
    const legBent = (s, H, A, pole) => {
      const K = joint2(H, A, thigh, shin, pole), td = K.clone().sub(H), sd = A.clone().sub(K);
      const kf = sd.clone().negate(); legT(s, td, sd, kf);
    };

    // 躯干顶点（臀部压垫）、左腿顶点（腿后侧压垫）
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const trunk = [], legL = [];
    for (let i = 0; i < pos.count; i += 2) {
      let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } }
      const n = body.skeleton.bones[bi].name;
      if (/^(upperleg0[12]|lowerleg0[12])\.L/.test(n)) legL.push(i);
      else if (!/arm|wrist|finger|metacarpal|leg|foot|toe|head|neck|eye|jaw|tongue|teeth|clavicle|shoulder/.test(n)) trunk.push(i);
    }
    const tmp = V();
    const minY = (idx) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (tmp.y < m) m = tmp.y; } return m; };

    let HY = 0.1, LDY = 0; // 髋高度；左腿方向的下倾量
    const torso = (th, fl) => {
      fig.place(V(0, HY, 0), V(0, -Math.sin(th), Math.cos(th)), V(0, Math.cos(th), Math.sin(th)));
      fig.spine(fl); fig.neck(deg(4) + fl * 0.3);
      for (const s of ['L', 'R']) fig.scapula(s, 0, 0.02);
    };
    // 左腿伸直，脚尖朝上；腿后侧压在垫子上
    const legLeft = () => {
      const d = V(0.04, -LDY, 1).normalize();
      legT('L', d, d, V(0, 1, 0));
      fig.foot('L', V(0.05, 1, 0.12), V(0, 0.12, -1));
    };
    // 右腿：屈膝向外打开，脚掌贴左大腿内侧
    let AR = null;
    const legRight = () => {
      legBent('R', fig.P('upperleg01.R'), AR, V(-0.8, 0.45, 0.7));
      fig.foot('R', V(0.12, 0.05, 1), V(-1, 0.35, 0));
    };

    // ---- 标定：坐直时臀部压垫、左腿后侧压垫 ----
    for (let it = 0; it < 3; it++) {
      torso(TH0, 0); HY += MAT - minY(trunk); torso(TH0, 0);
      LDY = 0; legLeft(); const m0 = minY(legL);
      // 腿后侧的最低点落到垫面：调整下倾量（二分）
      let lo = -0.1, hi = 0.4; for (let i = 0; i < 18; i++) { LDY = (lo + hi) / 2; legLeft(); if (minY(legL) > MAT) lo = LDY; else hi = LDY; }
      LDY = (lo + hi) / 2; void m0;
    }
    legLeft();
    // 右脚：脚掌（鞋底）贴左大腿内侧，脚外侧着地
    {
      const HL = fig.P('upperleg01.L'), KL = fig.P('lowerleg01.L');
      const P = HL.clone().lerp(KL, 0.5); // 左大腿中段
      AR = V(P.x - 0.14, 0.07, P.z - 0.08);
      for (let it = 0; it < 3; it++) { legRight(); AR.y += MAT - lowest(shoe.R).y; }
      legRight();
    }
    // a 的若干采样：每个前倾角下臀部压垫的高度
    const N = 6, hys = [];
    for (let k = 0; k <= N; k++) { const s = k / N; torso(lerp(TH0, TH1, s), FLEX1 * s); HY += MAT - minY(trunk); hys.push(HY); }
    fig.fingers('L', 0.12, 0.2); fig.fingers('R', 0.12, 0.2);

    return (a) => {
      const s = smooth(0, 1, a), f = s * N, k = Math.min(N - 1, Math.floor(f));
      HY = lerp(hys[k], hys[k + 1], f - k);
      torso(lerp(TH0, TH1, s), FLEX1 * s);
      legLeft(); legRight();
      // 双手沿左腿向前滑：手腕在腿上方，掌心朝下贴腿
      const HL = fig.P('upperleg01.L'), d = fig.P('lowerleg01.L').sub(HL).normalize();
      const z = lerp(HAND0, HAND1, s);
      for (const [sd, x] of [['L', 1], ['R', -1]]) {
        const along = HL.clone().addScaledVector(d, z / d.z + x * 0.02);
        const W = along.add(V(x * 0.055, 0.076 - 0.011 * s, 0));
        fig.arm(sd, W, V(x * 0.6, -0.2, -0.4), { palm: V(-x * 0.25, -1, 0), fingers: V(-x * 0.08, -0.12, 1) });
      }
    };
  },
};
