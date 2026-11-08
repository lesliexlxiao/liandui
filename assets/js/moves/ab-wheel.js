// 跪姿腹肌轮：跪在垫子上（面朝 +Z），双手正握腹肌轮两侧把手。
// a=0 髋在膝正上方、手臂竖直、轮子在肩下；a=1 向前推到最远：髋伸展、手臂前伸过头、躯干接近地面但不贴地，腰背不塌
import { V, deg, box, rod, mesh, M, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

const MAT = 0.012;
const WR = 0.09;              // 轮子半径
const HY = MAT + WR;          // 把手（轮轴）高度
const KY = 0.07;              // 膝关节中心高度（膝压在垫子上）
const KZ = -0.45;             // 膝盖位置
const KX = 0.094;
const HX = 0.105;             // 两手握把的位置（半宽）
const SY1 = 0.27;             // a=1 时肩关节高度
const FLEX0 = deg(12), FLEX1 = deg(5); // 脊柱微屈（骨盆后倾，避免塌腰）

export default {
  view: { yaw: 1.0, pitch: 0.1, radius: 3.0, target: [0, 0.3, 0.05] },
  views: { side: [Math.PI / 2, 0.06], front: [0.45, 0.2], rear: [2.5, 0.28] },
  phases: ['准备', '推出', '最远点', '收回'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.04, 0.75, 2.1);
    const sides = [['L', 1], ['R', -1]];
    // 腹肌轮：轮子（绕 X 轴转）+ 轴 + 两侧把手
    const wheel = new T.Group(); scene.add(wheel);
    const spin = new T.Group(); wheel.add(spin);
    const tire = mesh(new T.CylinderGeometry(WR, WR, 0.062, 40), M.rubber, spin); tire.rotation.z = Math.PI / 2;
    const hub = mesh(new T.CylinderGeometry(WR * 0.62, WR * 0.62, 0.066, 32), M.graphite, spin); hub.rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const sp = box(spin, 0, 0, 0, 0.07, WR * 1.2, 0.012, M.chrome); sp.rotation.x = (i * Math.PI) / 3; }
    rod(wheel, [-0.175, 0, 0], [0.175, 0, 0], 0.008, M.chrome);
    for (const x of [-1, 1]) { rod(wheel, [x * 0.05, 0, 0], [x * 0.165, 0, 0], 0.017, M.rubber); rod(wheel, [x * 0.04, 0, 0], [x * 0.05, 0, 0], 0.022, M.graphite); }

    const K = { L: V(KX, KY, KZ), R: V(-KX, KY, KZ) }, Km = V(0, KY, KZ);
    const thighDir = (g) => V(0, -Math.cos(g), -Math.sin(g)); // 髋→膝
    // 躯干：髋由大腿角 g 决定，躯干与水平面夹角 al
    const torso = (g, al, flex) => {
      const Hm = Km.clone().addScaledVector(thighDir(g), -fig.L.thigh);
      fig.place(Hm, V(0, -Math.cos(al), Math.sin(al)), V(0, Math.sin(al), Math.cos(al)));
      fig.spine(flex); fig.neck(deg(8));
    };
    const shoulderY = () => (fig.P('upperarm01.L').y + fig.P('upperarm01.R').y) / 2;
    const solveAl = (g, flex, sy) => { let lo = deg(-20), hi = deg(80); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; torso(g, m, flex); if (shoulderY() > sy) hi = m; else lo = m; } return (lo + hi) / 2; };

    // 手臂竖直向下时，肩到握点的距离 → a=0 肩高
    torso(0, deg(25), FLEX0);
    const palmOf = (d) => V(0, -d.z, d.y).normalize();
    fig.arm('L', fig.P('upperarm01.L').add(V(0, -1, 0)), V(0, 0, -1), { palm: palmOf(V(0, -1, 0)) }); fig.fingers('L', 1, 0.6);
    const reach = fig.P('upperarm01.L').y - fig.grip('L').p.y;
    const SY0 = HY + reach * 0.985;
    // a=1：髋完全伸展，大腿与躯干成一直线
    let lo = deg(40), hi = deg(89);
    for (let i = 0; i < 16; i++) { const g = (lo + hi) / 2, al = solveAl(g, FLEX1, SY1); if (Math.PI / 2 - g > al) lo = g; else hi = g; }
    const G1 = (lo + hi) / 2;

    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    let z0 = null;
    const pose = (a) => {
      const s = smooth(0, 1, a), g = lerp(0, G1, s), flex = lerp(FLEX0, FLEX1, s);
      const al = solveAl(g, flex, lerp(SY0, SY1, s));
      torso(g, al, flex);
      for (const [sd] of sides) fig.scapula(sd, 0.05 + 0.12 * s, -0.08);
      // 小腿平贴垫子，脚背着地
      for (const [sd, x] of sides) {
        const Hs = fig.P('upperleg01.' + sd);
        fig.leg(sd, K[sd].clone().sub(Hs), V(x * 0.01, -0.045, -1)); fig.foot(sd, V(x * 0.05, -0.27, -1), V(0, -1, -0.27));
      }
      // 握把：迭代让握点落在把手上（轮轴高度），手臂伸直
      const Sm = fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
      const dy = Sm.y - HY, gz = Sm.z + Math.sqrt(Math.max(0, (reach * 0.985) ** 2 - dy * dy));
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd), G = V(x * HX, HY, gz);
        let Wt = G.clone();
        for (let it = 0; it < 3; it++) {
          const d = G.clone().sub(S).normalize();
          fig.arm(sd, Wt, V(x * 0.3, 0, 0).addScaledVector(palmOf(d), -1), { palm: palmOf(d) });
          Wt.add(G.clone().sub(fig.grip(sd).p));
        }
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      wheel.position.copy(gL.p).add(gR.p).multiplyScalar(0.5);
      wheel.quaternion.setFromUnitVectors(V(1, 0, 0), gL.p.clone().sub(gR.p).normalize());
      if (z0 === null) z0 = wheel.position.z;
      spin.rotation.x = (wheel.position.z - z0) / WR;
      for (const [sd, gg] of [['L', gL], ['R', gR]]) fig.thumbTo(sd, wheel.position.clone().setX(gg.p.x).addScaledVector(gg.fw, -0.02).addScaledVector(gg.palm, 0.012).addScaledVector(gg.ac, 0.018));
    };
    pose(0); // 记下起始位置，轮子按滚过的距离转动
    return pose;
  },
};
