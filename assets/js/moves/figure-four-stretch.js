// 仰卧 4 字拉伸（演示拉左侧臀部）：仰卧在垫子上（头朝 +Z），右脚平踩地面、屈膝；左脚踝搭在右膝上，左膝向外打开（左腿呈“4”字）。
// a=0 起始，双手放在身体两侧；a=1 双手抱住右大腿后侧，把右腿拉向胸口，左侧臀部有拉伸感；头和肩始终放松贴地。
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
const HIP_Y = 0.097;       // 仰卧时髋关节中点高度（臀部压在垫子上，同 glute-bridge.js）
const TH1 = deg(118);      // a=1 右大腿屈髋角（从“腿伸直平放”算起，90° 为大腿竖直）
const KN1 = deg(100);      // a=1 右膝屈曲角
const HOLD = 0.62;         // 手抱的位置：右大腿从髋到膝的比例

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 2.2, pitch: 0.45, radius: 2.5, target: [0, 0.2, 0.05] },
  views: { side: [-Math.PI / 2, 0.06], front: [-2.3, 0.4], rear: [0.6, 0.35] },
  phases: ['准备', '拉向胸口', '保持', '放松'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.15, 0.75, 1.9);
    const sides = [['L', -1], ['R', 1]]; // 仰卧头朝 +Z：人的左侧在 -X
    const { thigh, shin } = fig.L;
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };

    // 腿：按膝盖铰链设置大腿、小腿整体朝向（fig.leg 的最小旋转在大腿外旋时会让膝盖拧着）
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
    const kneeFront = (td, sd) => { const D = td.clone().normalize(); return sd.clone().negate().addScaledVector(D, sd.dot(D)).normalize(); };

    const H0 = V(0, HIP_Y, 0);
    const torso = () => { fig.place(H0, V(0, 1, 0), V(0, 0, 1)); fig.spine(0); fig.neck(deg(4)); };
    torso();
    // 右脚平踩：脚尖朝 -Z 时的踝高度；屈膝约 90°
    fig.foot('R', V(0, 0, -1)); const ankY = MAT + fig.P('foot.R').y - lowest(shoe.R).y;
    const HR = fig.P('upperleg01.R'), hipAnk = Math.hypot(thigh, shin) * 1.02, dy0 = HR.y - ankY;
    const A0 = V(HR.x + 0.03, ankY, HR.z - Math.sqrt(hipAnk * hipAnk - dy0 * dy0));
    const K0 = joint2(HR, A0, thigh, shin, V(0, 1, 0));
    // 用角度描述右腿（在矢状面内）：大腿屈髋角 th、膝屈曲 kn
    const ang = (v) => Math.atan2(v.y, -v.z); // 0 = 指向脚的方向水平，90° = 竖直向上
    const th0 = ang(K0.clone().sub(HR)), kn0 = th0 - ang(A0.clone().sub(K0));
    const dirOf = (a, x) => V(x, Math.sin(a), -Math.cos(a)).normalize();

    // 右腿姿势 + 左腿搭在右膝上；返回右大腿的信息（用来放手）
    const legs = (u) => {
      const th = lerp(th0, TH1, u), kn = lerp(kn0, KN1, u);
      const td = dirOf(th, 0.08 * (1 - u)), sd = dirOf(th - kn, -0.02);
      legT('R', td, sd, kneeFront(td, sd));
      fig.foot('R', sd.clone().cross(V(1, 0, 0)).negate().add(V(0.04, 0, 0)), sd.clone().negate());
      if (u === 0) fig.foot('R', V(0.06, 0, -1), V(0, 1, 0));
      const KR = fig.P('lowerleg01.R'), F = kneeFront(td, sd);
      // 左踝外侧搭在右膝上方（右大腿前侧，靠近膝盖）
      const AL = KR.clone().addScaledVector(td, -0.075).addScaledVector(F, 0.105).add(V(0.01, 0, 0));
      const HLp = fig.P('upperleg01.L'), KL = joint2(HLp, AL, thigh, shin, V(-1, 0.45, -0.1));
      const tdl = KL.clone().sub(HLp), sdl = AL.clone().sub(KL);
      legT('L', tdl, sdl, kneeFront(tdl, sdl));
      // 左脚勾脚：脚尖朝头和上方，脚背朝向小腿
      const up = sdl.clone().normalize().negate(), toe = V(0, 1, 0.25); toe.addScaledVector(up, -toe.dot(up));
      fig.foot('L', toe, up);
      return { td, F };
    };

    // 手：起始放在身体两侧的垫子上；拉腿时抱住右大腿后侧
    const R = (fig.L.upper + fig.L.fore) * 0.985;
    const restW = {};
    for (const [s, x] of sides) { const S = fig.P('upperarm01.' + s), dy = S.y - MAT - 0.045, dx = 0.14; restW[s] = V(S.x + x * dx, MAT + 0.045, S.z - Math.sqrt(Math.max(0, R * R - dy * dy - dx * dx))); }
    fig.fingers('L', 0.08, 0.15); fig.fingers('R', 0.08, 0.15);

    return (a) => {
      const sh = smooth(0, 0.42, a), sl = smooth(0.25, 1, a);
      torso();
      for (const [s] of sides) fig.scapula(s, 0, -0.12 * sh); // 手往前够时肩胛稍微前伸，肩仍贴地
      const { td, F } = legs(sl);
      const HRn = fig.P('upperleg01.R'), back = F.clone().negate(), lat = V(1, 0, 0);
      const P = HRn.clone().addScaledVector(td, thigh * HOLD).addScaledVector(back, 0.075);
      for (const [s, x] of sides) {
        // 抱腿点：右大腿后侧，左手从两腿之间穿过、右手在外侧，手指扣在大腿后面
        const hold = P.clone().addScaledVector(lat, x * 0.06).addScaledVector(back, 0.02);
        // 手的路径（三次贝塞尔）：先从垫子上抬起，越过左大腿上方，再从上往下伸进两腿之间
        const W0 = restW[s], C1 = W0.clone().add(V(0, 0.32, 0.06)), C2 = V(x * 0.06 + 0.05, 0.52, 0.22), t = sh, u = 1 - t;
        const W = W0.clone().multiplyScalar(u * u * u).addScaledVector(C1, 3 * u * u * t).addScaledVector(C2, 3 * u * t * t).addScaledVector(hold, t * t * t);
        const palmHold = lat.clone().multiplyScalar(-x).addScaledVector(F, 0.6), fingHold = lat.clone().multiplyScalar(-x).addScaledVector(F, 0.3).addScaledVector(back, -0.2);
        const palm = V(0, -1, 0).lerp(palmHold.normalize(), sh), fing = V(x * 0.08, -0.05, -1).normalize().lerp(fingHold.normalize(), sh);
        fig.arm(s, W, V(x * 0.4, -1, 0).lerp(V(x, -0.3, 0.2), sh), { palm, fingers: fing });
        fig.fingers(s, lerp(0.08, 0.55, sh), lerp(0.15, 0.4, sh));
      }
    };
  },
};
