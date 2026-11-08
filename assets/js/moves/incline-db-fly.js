// 上斜哑铃飞鸟：靠背约 30°，对握（掌心相对），肘微屈且角度固定，以肩为轴画弧
// a=0 双臂张开、哑铃约与胸同高位于身体两侧 → a=1 在上胸正上方合拢（哑铃不相碰）
import { V, deg, lerp, box, rod, M, dumbbell, setAlong } from '../engine.js';
const T = window.THREE;

// 上斜凳（引擎自带 inclineBench 的靠背旋转方向是反的，靠背会朝下倾斜，所以这里自己搭）
function myInclineBench(parent, z, seatTop, angle, backLen = 0.86) {
  const s = Math.sin(deg(angle)), c = Math.cos(deg(angle));
  box(parent, 0, seatTop - 0.04, z + 0.15, 0.3, 0.08, 0.36, M.pad);
  const back = new T.Group(); parent.add(back); back.position.set(0, seatTop - 0.02, z - 0.04); back.rotation.x = deg(angle);
  box(back, 0, 0.02, -backLen / 2, 0.28, 0.08, backLen, M.pad); box(back, 0, -0.035, -backLen / 2, 0.14, 0.03, backLen * 0.9, M.graphite);
  box(parent, 0, (seatTop - 0.1) / 2, z + 0.15, 0.06, seatTop - 0.1, 0.06);
  box(parent, 0, 0.02, z - 0.2, 0.12, 0.04, 0.9, M.dark);
  rod(parent, [0, 0.05, z - 0.55], [0, seatTop - 0.06 + s * backLen * 0.6, z - 0.04 - c * backLen * 0.6], 0.025, M.graphite);
  box(parent, 0, 0.02, z + 0.22, 0.42, 0.04, 0.08, M.dark); box(parent, 0, 0.02, z - 0.62, 0.46, 0.04, 0.08, M.dark);
  // 靠背表面上的一点、沿靠背向上的方向、靠背法线
  return { P0: V(0, seatTop - 0.02 + 0.06 * c, z - 0.04 + 0.06 * s), up: V(0, s, -c), n: V(0, c, s) };
}

export default {
  view: { yaw: 0.55, pitch: 0.42, radius: 3.0, target: [0, 0.8, -0.15] },
  views: { side: [Math.PI / 2, 0.15], front: [0.12, 0.3], rear: [-2.3, 0.4] },
  phases: ['准备', '合拢', '顶峰收紧', '慢慢打开'],
  build({ scene, fig }) {
    const SEAT = 0.42, ANG = 30, OFF = 0.095;
    const bench = myInclineBench(scene, 0, SEAT, ANG);
    const up = bench.up, n = bench.n;
    const hipY = SEAT + 0.095, base = bench.P0.clone().addScaledVector(n, OFF);
    const HIP = base.clone().addScaledVector(up, (hipY - base.y) / up.y);
    const pose = () => {
      fig.place(HIP, n, up);
      fig.spine(-deg(6)); fig.neck(deg(8));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.3, -0.22, 0.93).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy - 0.0025));
        fig.leg(s, th, V(x * 0.05, -dy, -h));
        fig.foot(s, V(x * 0.3, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.02, 0.1);
    };
    pose();
    const dbs = { L: dumbbell(scene, 0.055), R: dumbbell(scene, 0.055) };
    fig.fingers('L', 0.9, 0.6); fig.fingers('R', 0.9, 0.6);
    // 顶端手臂方向：介于竖直与胸口法线之间；绕“垂直于该方向与左右轴”的轴转动 = 水平外展/内收
    const top = n.clone().add(V(0, 1, 0)).normalize();
    const BEND = deg(28), { upper: u, fore: f } = fig.L, D = Math.sqrt(u * u + f * f + 2 * u * f * Math.cos(BEND));
    const arc = (s, phi) => {
      const x = s === 'L' ? 1 : -1, lat = V(x, 0, 0).addScaledVector(top, -top.x * x).normalize(), k = V().crossVectors(top, lat).normalize();
      const q = new T.Quaternion().setFromAxisAngle(k, phi);
      const d = top.clone().applyQuaternion(q), tg = lat.clone().applyQuaternion(q);
      const S = fig.P('upperarm01.' + s);
      // 肘尖朝外（沿弧线向外），掌心朝内（对握）
      fig.arm(s, S.clone().addScaledVector(d, D), tg.clone().addScaledVector(d, -0.25), { fingers: d.clone().addScaledVector(tg, -0.35), palm: tg.clone().negate() });
      const g = fig.grip(s);
      setAlong(dbs[s], g.p, g.ac);
      fig.thumbTo(s, g.p.clone().addScaledVector(g.fw, -0.022).addScaledVector(g.palm, 0.014).addScaledVector(g.ac, 0.02));
      return g;
    };
    // 顶端：两只哑铃轴心相距约 15 cm，正好不相碰
    let lo = deg(-25), hi = deg(10);
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; pose(); if (arc('L', m).p.x < 0.075) lo = m; else hi = m; }
    const PHI_TOP = (lo + hi) / 2, PHI_OPEN = deg(84);

    return (a) => {
      pose();
      for (const s of ['L', 'R']) arc(s, lerp(PHI_OPEN, PHI_TOP, a));
    };
  },
};
