// 交叉臂肩后束拉伸（攀岩后，演示左臂）：站直，左臂伸直、略低于肩，水平横过胸前；
// 右臂屈肘，右前臂靠近手腕的一段从前面勾住左上臂靠近肘的位置，把左臂往胸口拉；两肩下沉，不耸肩。
// a=0 左臂刚横过胸前（约与正前方成 30°）→ a=1 拉到位（约 58°，左肩胛随之略前伸）
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 1.85, pitch: 0.18, radius: 2.3, target: [0, 1.08, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [-0.35, 0.12], rear: [Math.PI, 0.16] },
  phases: ['准备', '拉开', '保持', '放松'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.045, -1, 0.02), V(x * 0.01, -1, -0.02)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const reach = (fig.L.upper + fig.L.fore) * 0.99;
    const GAP = 0.062;              // 左上臂轴线到右前臂轴线的距离（两段肢体半径之和）
    const T_CONTACT = 0.88;

    return (a) => {
      const k = smooth(0, 1, a);
      stand();
      fig.spine(0); fig.neck(deg(3), -deg(12) * k);
      fig.scapula('L', -deg(4), lerp(-deg(4), -deg(13), k));   // 沉肩；拉到位时肩胛随手臂略前伸
      fig.scapula('R', -deg(4), -deg(9));                       // 右肩胛略前伸，右臂在胸前
      // 左臂：伸直，横过胸前，略低于肩；掌心朝向身体（拇指朝上）
      const psi = lerp(deg(28), deg(52), k);
      const d = V(-Math.sin(psi), -0.2, Math.cos(psi)).normalize();
      const n = V(Math.cos(psi), 0, Math.sin(psi));           // 左臂“外侧”（远离胸口的一面）
      const S = fig.P('upperarm01.L');
      fig.arm('L', S.clone().addScaledVector(d, reach), V(0, -0.3, -1), { palm: n.clone().negate() });
      fig.fingers('L', 0.22, 0.25);
      fig.update();
      // 右前臂勾住左上臂靠近肘的位置（上臂约 80% 处）：右前臂靠近手腕的一段（约 88% 处）贴在左上臂外侧，
      // 右肘在左臂下方、胸前；用两个球面的交线（到右肩 = 上臂长、到接触点 = 前臂 88%）求右肘，取最靠下、靠前的解
      const C = fig.P('upperarm01.L').lerp(fig.P('lowerarm01.L'), 0.8);
      const P = C.clone().addScaledVector(n, GAP), SR = fig.P('upperarm01.R');
      const r1 = fig.L.upper, r2 = fig.L.fore * T_CONTACT, dv = P.clone().sub(SR), dd = dv.length(); dv.normalize();
      const x0 = (dd * dd + r1 * r1 - r2 * r2) / (2 * dd), rc = Math.sqrt(Math.max(0, r1 * r1 - x0 * x0));
      const e1 = V(0, 1, 0).projectOnPlane(dv).normalize(), e2 = V().crossVectors(dv, e1);
      let E = null, best = -9;
      for (let i = 0; i < 90; i++) {
        const t = (i / 90) * Math.PI * 2, c = SR.clone().addScaledVector(dv, x0).addScaledVector(e1, rc * Math.cos(t)).addScaledVector(e2, rc * Math.sin(t));
        const sc = -c.y + 0.7 * c.z; if (sc > best) { best = sc; E = c; }
      }
      const u = P.clone().sub(E).normalize(), Wr = E.clone().addScaledVector(u, fig.L.fore);
      // 右手越过左臂上方，掌心朝向胸口、手指微屈搭在左臂上
      const fdir = u.clone().multiplyScalar(0.5).addScaledVector(n, -0.8).normalize();
      fig.arm('R', Wr, E.clone().sub(SR.clone().lerp(Wr, 0.5)), { fingers: fdir, palm: n.clone().negate().addScaledVector(u, -0.7) });
      fig.fingers('R', 0.6, 0.4);
      fig.update();
    };
  },
};
