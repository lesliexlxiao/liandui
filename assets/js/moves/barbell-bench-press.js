// 杠铃卧推：仰卧在卧推凳上（头朝 -Z），卧推架的两根立柱在头侧，挂钩大约在眼睛正上方；
// 握距比肩略宽，奥杆两端挂杠铃片。a=0 杠轻触下胸 → a=1 推到肩膀正上方、手臂伸直（轨迹略向头的方向斜）
import { V, deg, lerp, box, rod, mesh, M, flatBench, plateDisc } from '../engine.js';
const T = window.THREE;

// 奥杆：长 2.2 m，杆径 28 mm，套筒从 ±0.655 开始；每侧一片 45 cm 直径的杠铃片 + 卡扣
function barbell(parent) {
  const bar = new T.Group(); parent.add(bar);
  rod(bar, [-0.66, 0, 0], [0.66, 0, 0], 0.014, M.chrome);
  for (const s of [-1, 1]) {
    rod(bar, [s * 0.655, 0, 0], [s * 0.685, 0, 0], 0.038, M.chrome); // 挡圈
    rod(bar, [s * 0.685, 0, 0], [s * 1.1, 0, 0], 0.025, M.chrome); // 套筒
    const p = plateDisc(bar, 0.225, 0.045); p.position.x = s * 0.715;
    const hub = mesh(new T.CylinderGeometry(0.06, 0.06, 0.05, 24), M.dark, bar); hub.rotation.z = Math.PI / 2; hub.position.x = s * 0.715;
    rod(bar, [s * 0.74, 0, 0], [s * 0.765, 0, 0], 0.034, M.dark); // 卡扣
  }
  return bar;
}

export default {
  view: { yaw: 0.62, pitch: 0.5, radius: 3.1, target: [0, 0.7, -0.1] },
  views: { side: [1.2, 0.32], front: [0.15, 0.3], rear: [-2.5, 0.42] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    const B = 0.44, TILT = deg(3.4), HIP = V(0, B + 0.1, 0.24), GRIP_X = 0.29;
    const lie = () => {
      fig.place(HIP, V(0, Math.cos(TILT), -Math.sin(TILT)), V(0, -Math.sin(TILT), -Math.cos(TILT)));
      fig.spine(-deg(5)); fig.neck(deg(4));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.3, -0.3, 0.9).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy));
        const A = V(K.x + x * 0.04, 0.068, K.z), hz = Math.sqrt(Math.max(0, h * h - 0.04 * 0.04)); A.z = K.z - hz;
        fig.leg(s, th, A.clone().sub(K));
        fig.foot(s, V(x * 0.3, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.03, 0.12); // 肩胛后缩下沉
    };
    lie();
    const S = fig.P('upperarm01.L'), Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
    const eye = fig.P('eye.L').add(fig.P('eye.R')).multiplyScalar(0.5);
    const zBot = lerp(S.z, Hm.z, 0.22), zTop = S.z + 0.01; // 下胸 → 肩膀正上方
    const yBot = S.y + 0.183; // 杠轻触下胸（衣服表面）
    let yTop = S.y + 0.5; // 顶端高度在下面用二分法求（手臂接近伸直）

    // 器械：卧推凳 + 头侧两根立柱（挂钩在眼睛正上方、比伸直手臂略低）
    flatBench(scene, 0, -0.06, B, 1.2);
    const pole = (x, a) => V(x * 0.8, -0.7, lerp(0.7, 0.3, a)), hand = (x) => ({ fingers: V(x * 0.1, 1, -0.5), palm: V(0, 0.45, 1) });
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    // 杠心放在掌心（向掌心 1.5 cm、向手腕 2.75 cm），grip.p 本身在近节指骨上
    const holdP = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const hold = (s, tgt, pole, h) => {
      const w = tgt.clone().add(V(0, -0.07, 0.02));
      for (let i = 0; i < 7; i++) { fig.arm(s, w, pole, h); w.add(tgt.clone().sub(holdP(s))); }
    };
    {
      let lo = S.y + 0.3, hi = S.y + 0.75;
      for (let i = 0; i < 18; i++) {
        const m = (lo + hi) / 2; hold('L', V(GRIP_X, m, zTop), pole(1, 1), hand(1));
        if (fig.P('wrist.L').distanceTo(fig.P('upperarm01.L')) < fig.L.upper + fig.L.fore - 0.008) lo = m; else hi = m;
      }
      yTop = lo;
    }
    const UX = 0.52, hookY = yTop - 0.06, rackZ = eye.z - 0.03;
    for (const x of [-UX, UX]) {
      box(scene, x, 0.62, rackZ, 0.06, 1.24, 0.06);
      box(scene, x, 0.03, rackZ + 0.02, 0.1, 0.06, 0.5, M.dark);
      // J 形挂钩：朝脚的方向伸出，前端翘起
      box(scene, x, hookY - 0.02, rackZ + 0.05, 0.05, 0.02, 0.07, M.dark);
      box(scene, x, hookY + 0.005, rackZ + 0.08, 0.05, 0.05, 0.015, M.dark);
      box(scene, x, hookY - 0.02, rackZ - 0.04, 0.05, 0.06, 0.02, M.dark);
    }
    box(scene, 0, 0.03, rackZ + 0.02, UX * 2 + 0.06, 0.06, 0.06, M.dark);
    const bar = barbell(scene);

    return (a) => {
      lie();
      // 轨迹：前半程向肩膀方向回收更多（略呈弧线）
      const y = lerp(yBot, yTop, a), z = lerp(zBot, zTop, Math.sin(a * Math.PI / 2));
      bar.position.set(0, y, z);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1;
        // 底部：手肘在杠下方偏外，上臂与身体约 45–70°；顶部：手臂竖直
        hold(s, V(x * GRIP_X, y, z), pole(x, a), hand(x));
        const g = fig.grip(s);
        fig.thumbTo(s, V(x * GRIP_X, y, z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
