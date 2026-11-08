// 蝴蝶机夹胸：坐姿、背贴靠背，上臂约与肩同高、肘屈约 90°，前臂竖直贴住护垫、手握护垫顶端把手
// 器械转轴竖直、位于肩关节正上方；a=0 双臂打开 → a=1 护垫在胸前合拢
import { V, deg, lerp, box, rod, mesh, M, weightStack, placeRod } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: 0.62, pitch: 0.22, radius: 3.3, target: [0, 1.0, 0.05] },
  views: { side: [Math.PI / 2, 0.1], front: [0.08, 0.16], rear: [-2.6, 0.3] },
  phases: ['准备', '夹胸', '顶峰收紧', '慢慢打开'],
  build({ scene, fig }) {
    const SEAT = 0.4, LEAN = deg(5), HIP = V(0, SEAT + 0.095, 0);
    const upD = V(0, Math.cos(LEAN), -Math.sin(LEAN)), fwD = V(0, Math.sin(LEAN), Math.cos(LEAN));
    const sit = (retract) => {
      fig.place(HIP, fwD, upD);
      fig.spine(-deg(5)); fig.neck(deg(5));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.22, -0.2, 0.95).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy - 0.0016));
        fig.leg(s, th, V(x * 0.04, -dy, h)); // 小腿略前伸，脚踝正好落到地面高度
        fig.foot(s, V(x * 0.25, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.02, retract);
    };
    sit(0);
    const S0 = fig.P('upperarm01.L'), PIV = { L: V(S0.x, 0, S0.z - 0.01), R: V(-S0.x, 0, S0.z - 0.01) };
    const elbowY = S0.y - 0.1, topY = S0.y + 0.62;

    // —— 器械 ——
    const backZ = HIP.z - 0.105;
    box(scene, 0, SEAT - 0.04, HIP.z + 0.12, 0.42, 0.08, 0.4, M.pad); box(scene, 0, (SEAT - 0.08) / 2, HIP.z + 0.1, 0.07, SEAT - 0.08, 0.07);
    const back = new T.Group(); scene.add(back); back.position.set(0, SEAT + 0.04, backZ); back.rotation.x = -LEAN;
    box(back, 0, 0.36, -0.045, 0.34, 0.66, 0.09, M.pad); box(back, 0, 0.36, -0.105, 0.12, 0.5, 0.03, M.graphite);
    const colZ = backZ - 0.24;
    box(scene, 0, topY / 2 + 0.05, colZ, 0.1, topY + 0.1, 0.1); // 立柱
    rod(scene, [0, SEAT + 0.3, colZ], [0, SEAT + 0.3, backZ - 0.13], 0.025, M.graphite);
    box(scene, 0, topY + 0.1, (colZ + PIV.L.z) / 2, 0.1, 0.08, PIV.L.z - colZ + 0.1); // 顶梁
    box(scene, 0, topY + 0.1, PIV.L.z, 2 * S0.x + 0.12, 0.07, 0.08);
    for (const s of ['L', 'R']) { const h = mesh(new T.CylinderGeometry(0.04, 0.04, 0.09, 24), M.chrome, scene); h.position.set(PIV[s].x, topY + 0.04, PIV[s].z); }
    box(scene, 0, 0.03, colZ + 0.3, 0.1, 0.06, 1.2, M.dark); box(scene, 0, 0.03, colZ, 0.7, 0.06, 0.1, M.dark); box(scene, 0, 0.03, HIP.z + 0.25, 0.5, 0.06, 0.08, M.dark);
    const stackZ = colZ - 0.3, stack = weightStack(scene, 0, stackZ, 10, 3);
    box(scene, 0, 1.95, stackZ, 0.42, 0.06, 0.24, M.graphite); box(scene, 0, 0.1, stackZ, 0.42, 0.06, 0.26, M.dark);
    box(scene, 0, 1.95, (stackZ + colZ) / 2, 0.08, 0.06, colZ - stackZ, M.graphite);
    const stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 每侧摆臂：转轴 → 横杆 → 竖杆 → 前臂护垫 + 把手
    const arms = {};
    for (const s of ['L', 'R']) {
      const g = { hz: rod(scene, [0, 0, 0], [0, 1, 0], 0.022, M.graphite), vt: rod(scene, [0, 0, 0], [0, 1, 0], 0.02, M.graphite), pad: new T.Group(), handle: rod(scene, [0, 0, 0], [0, 1, 0], 0.014, M.rubber), posts: [rod(scene, [0, 0, 0], [0, 1, 0], 0.009, M.graphite), rod(scene, [0, 0, 0], [0, 1, 0], 0.009, M.graphite)] };
      scene.add(g.pad); box(g.pad, 0, 0, 0, 0.11, 0.26, 0.055, M.pad); box(g.pad, 0, 0, -0.035, 0.07, 0.22, 0.015, M.graphite);
      arms[s] = g;
    }
    fig.fingers('L', 0.8, 0.5); fig.fingers('R', 0.8, 0.5);
    const Lu = fig.L.upper;

    return (a) => {
      sit(lerp(0.12, -0.12, a));
      // 上臂绕竖直轴水平内收：psi 为上臂与左右方向的夹角（向前为正）
      const psi = lerp(deg(-8), deg(104), a);
      let lift = 0;
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, P = PIV[s];
        const u = V(x * Math.cos(psi), 0, Math.sin(psi)), t = V(-x * Math.sin(psi), 0, Math.cos(psi));
        const E = V(P.x, elbowY, P.z).addScaledVector(u, Lu * 0.97), W = E.clone().add(V(0, fig.L.fore * 0.97, 0)).addScaledVector(t, -0.012);
        fig.arm(s, W, u.clone().add(V(0, -0.2, 0)).addScaledVector(t, -0.3), { fingers: V(0, 1, 0).addScaledVector(t, -0.12), palm: t });
        // 护垫贴在前臂掌侧（推的那一面）
        const e = fig.P('lowerarm01.' + s), w = fig.P('wrist.' + s), mid = e.clone().add(w).multiplyScalar(0.5);
        const g = arms[s], padC = mid.clone().addScaledVector(t, 0.058).add(V(0, -0.01, 0));
        g.pad.position.copy(padC); g.pad.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u, V(0, 1, 0), t));
        // 护垫顶端的横握把：沿护垫宽度方向，正好落在掌心指根处
        const gp = fig.grip(s), h0 = gp.p.clone().addScaledVector(u, -0.055), h1 = gp.p.clone().addScaledVector(u, 0.055);
        placeRod(g.handle, h0, h1);
        const padTopY = padC.y + 0.13;
        for (const [k, hp] of [[0, h0], [1, h1]]) placeRod(g.posts[k], hp, V(hp.x, padTopY, hp.z).addScaledVector(t, 0.0));
        // 竖杆在护垫外侧（远离身体的一边），顶端接横杆到转轴
        const side = padC.clone().addScaledVector(u, 0.075).addScaledVector(t, 0.03), top = V(side.x, topY, side.z);
        placeRod(g.vt, side.clone().add(V(0, -0.1, 0)), top);
        placeRod(g.hz, top, V(P.x, topY, P.z));
        lift = a;
      }
      stack.set(0.16 * lift);
      placeRod(stackCable, V(0, stack.topY(), stackZ), V(0, 1.92, stackZ));
    };
  },
};
