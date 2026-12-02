// 弹力带拉开：站立，双脚与髋同宽。双手正握（掌心朝下）一根弹力带，手臂伸直、举到与肩同高，双手约与肩同宽。
// a=0 双手在身体正前方；a=1 双臂水平向两侧拉开到几乎与身体同一平面，弹力带贴近胸口。
// 弹力带用细长圆柱表示：两手之间越拉越长、越拉越细（体积大致不变）
import { V, deg, mat, mesh, placeRod, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

const BAND_R0 = 0.011;      // 弹力带在 a=0 时的半径

export default {
  view: { yaw: 2.25, pitch: 0.22, radius: 3.2, target: [0, 1.1, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.1, 0.14], rear: [Math.PI, 0.2] },
  phases: ['准备', '向两侧拉开', '贴近胸口', '慢慢收回'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0), V(0, 0, 1), V(0, 1, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.04, -1, 0.02), V(x * 0.01, -1, -0.02)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const bandM = mat(0x2f9e5b, 0.7, 0.0);
    const cyl = () => mesh(new T.CylinderGeometry(1, 1, 1, 18), bandM, scene);
    const band = cyl(), inner = { L: cyl(), R: cyl() }, tail = { L: cyl(), R: cyl() };
    const setRod = (m, A, B, r) => { placeRod(m, A, B); m.scale.x = m.scale.z = r; };
    fig.fingers('L', 0.85, 0.6); fig.fingers('R', 0.85, 0.6);
    const R = (fig.L.upper + fig.L.fore) * 0.985;
    const sides = [['L', 1], ['R', -1]];

    // 胸口最前面的皮肤（躯干顶点，含胸部隆起），用来让 a=1 时弹力带刚好贴到胸口
    const body = fig.body, pos = body.geometry.attributes.position, tmp = V();
    const chestIdx = [];
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); if (Math.abs(x) < 0.17 && y > 0.25 && y < 0.5 && z > 0.03) chestIdx.push(i); }
    const chestZ = (y) => { let m = -9; body.updateMatrixWorld(true); for (const i of chestIdx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (Math.abs(tmp.x) < 0.16 && Math.abs(tmp.y - y) < 0.02 && tmp.z > m) m = tmp.z; } return m; };

    let PHI0 = 0, PHI1 = deg(78);
    // 手臂：水平、与肩同高，phi 为手臂偏离正前方的水平角
    const pose = (phi) => {
      stand();
      fig.spine(-deg(2) - deg(3) * phi / PHI1); fig.neck(deg(2));
      for (const [s] of sides) fig.scapula(s, -deg(3), lerp(-deg(2), deg(8), phi / PHI1)); // 沉肩；拉开时肩胛骨往中间收
      for (const [s, x] of sides) {
        const S = fig.P('upperarm01.' + s), d = V(x * Math.sin(phi), -0.04, Math.cos(phi)).normalize();
        const palm = V(0, -1, 0).addScaledVector(V(0, 0, 1), 0.45 * smooth(0.3, 1, phi / deg(80))).addScaledVector(d, 0).normalize();
        fig.arm(s, S.clone().addScaledVector(d, R), V(x * 0.3, -1, -0.4), { palm, fingers: d });
      }
    };
    const gripC = (s) => { const g = fig.grip(s); return { g, c: g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022) }; };
    // a=0：双手约与肩同宽
    { let lo = -deg(10), hi = deg(20); for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; pose(m); if (gripC('L').c.x < 0.19) lo = m; else hi = m; } PHI0 = (lo + hi) / 2; }
    // a=1：弹力带（两手握点连线的中点）刚好贴到胸口
    { let lo = deg(60), hi = deg(89); for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; PHI1 = m; pose(m); const c = gripC('L').c; if (c.z > chestZ(c.y) + BAND_R0 * 0.6) lo = m; else hi = m; } PHI1 = lo; }
    pose(PHI0); const L0 = gripC('L').c.distanceTo(gripC('R').c);

    return (a) => {
      const phi = lerp(PHI0, PHI1, smooth(0, 1, a));
      pose(phi);
      const G = { L: gripC('L'), R: gripC('R') };
      const L = G.L.c.distanceTo(G.R.c), r = BAND_R0 * Math.sqrt(L0 / L);
      const ex = {};
      for (const [s] of sides) {
        const { g, c } = G[s];
        ex[s] = c.clone().addScaledVector(g.ac, 0.012);          // 从食指一侧出拳
        const pk = c.clone().addScaledVector(g.ac, -0.05);       // 从小指一侧露出来
        setRod(inner[s], pk, ex[s], BAND_R0);
        setRod(tail[s], pk, pk.clone().add(V(0, -0.07, 0)).addScaledVector(g.ac, -0.015), BAND_R0);
        fig.thumbTo(s, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.014).addScaledVector(g.ac, 0.02));
      }
      setRod(band, ex.L, ex.R, r);
    };
  },
};
