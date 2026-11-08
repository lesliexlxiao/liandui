// 史密斯卧推：仰卧平凳，杠铃挂在两根竖直导轨上，杠铃垂直上下、对准下胸
// a=0 杠铃在下胸上方 → a=1 手臂推直
import { V, deg, lerp, box, rod, mesh, M, flatBench, plateDisc, placeRod } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: 0.5, pitch: 0.72, radius: 2.9, target: [0, 0.66, -0.05] },
  views: { side: [Math.PI / 2, 0.3], front: [0.12, 0.32], rear: [-2.5, 0.42] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    const B = 0.44, TILT = deg(3.4), HIP = V(0, B + 0.1, 0.24), GRIP_X = 0.27;
    const lie = () => {
      // 仰卧：头朝 -Z，臀和上背同时贴住凳面
      fig.place(HIP, V(0, Math.cos(TILT), -Math.sin(TILT)), V(0, -Math.sin(TILT), -Math.cos(TILT)));
      fig.spine(-deg(4)); fig.neck(deg(4));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.3, -0.3, 0.9).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy));
        const A = V(K.x + x * 0.04, 0.068, K.z), hz = Math.sqrt(Math.max(0, h * h - 0.04 * 0.04)); A.z = K.z - hz;
        fig.leg(s, th, A.clone().sub(K));
        fig.foot(s, V(x * 0.3, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.03, 0.12);
    };
    lie();
    const S = fig.P('upperarm01.L'), Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
    // 下胸位置（沿躯干从肩往髋约 22%）
    const barZ = lerp(S.z, Hm.z, 0.2);
    const yBot = S.y + 0.165, yTop = S.y + Math.sqrt((fig.L.upper + fig.L.fore) ** 2 - (GRIP_X - S.x) ** 2 - (barZ - S.z) ** 2) + 0.045;

    // 器械：平凳 + 史密斯架
    flatBench(scene, 0, -0.06, B, 1.18);
    const RX = 0.62, top = 2.15;
    for (const x of [-RX, RX]) {
      const sx = Math.sign(x);
      for (const dz of [-0.38, 0.38]) box(scene, x + sx * 0.08, top / 2, barZ + dz, 0.07, top, 0.07); // 前后立柱
      rod(scene, [x, 0.08, barZ], [x, top - 0.06, barZ], 0.016, M.chrome); // 导轨
      for (const y of [0.08, top - 0.06]) box(scene, x + sx * 0.08, y, barZ, 0.05, 0.05, 0.8); // 导轨上下横梁
      box(scene, x + sx * 0.08, 0.03, barZ, 0.12, 0.06, 1.1, M.dark); // 底座
      box(scene, x, 0.42, barZ, 0.05, 0.05, 0.1, M.dark); // 安全挡块
    }
    box(scene, 0, top + 0.02, barZ - 0.38, 2 * RX + 0.2, 0.07, 0.07); box(scene, 0, top + 0.02, barZ + 0.38, 2 * RX + 0.2, 0.07, 0.07);
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-1.0, 0, 0], [1.0, 0, 0], 0.0135, M.chrome);
    for (const x of [-RX, RX]) {
      const sx = Math.sign(x);
      const car = box(bar, x, 0, 0, 0.06, 0.13, 0.07, M.graphite); car.castShadow = true;
      rod(bar, [x, 0.065, 0.035], [x, 0.065, 0.1], 0.007, M.graphite); // 挂钩旋转把手
      rod(bar, [x + sx * 0.05, 0, 0], [x + sx * 0.38, 0, 0], 0.025, M.chrome); // 套筒
      for (const [dx, r] of [[0.1, 0.17], [0.142, 0.17], [0.18, 0.12]]) { const p = plateDisc(bar, r, 0.04); p.position.x = x + sx * dx; }
      const c = mesh(new T.CylinderGeometry(0.035, 0.035, 0.025, 20), M.dark, bar); c.rotation.z = Math.PI / 2; c.position.x = x + sx * 0.22;
    }
    fig.fingers('L', 0.85, 0.6); fig.fingers('R', 0.85, 0.6);
    const hand = (x) => ({ fingers: V(x * 0.1, 1, -0.55), palm: V(0, 0.5, 1) });
    // 让握点（掌心指根处）落在目标上：迭代修正腕部目标
    const hold = (s, target, pole, h) => {
      let w = target.clone().add(V(0, -0.07, 0));
      for (let i = 0; i < 4; i++) { fig.arm(s, w, pole, h); w.add(target.clone().sub(fig.grip(s).p)); }
      fig.arm(s, w, pole, h);
    };

    return (a) => {
      lie();
      const y = lerp(yBot, yTop, a);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1;
        hold(s, V(x * GRIP_X, y, barZ), V(x * 0.8, -0.7, 0.75), hand(x));
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      bar.position.set(0, (gL.p.y + gR.p.y) / 2, barZ);
      for (const [s, g] of [['L', gL], ['R', gR]]) { fig.thumbTo(s, V(g.p.x, bar.position.y, barZ).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
    };
  },
};
