// 坐姿绳索划船：坐在低凳上面朝 +Z，双脚蹬踏板、膝微屈；V 形把手对握，从前方拉到下胸/上腹
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, smooth } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: -2.3, pitch: 0.42, radius: 4.2, target: [0, 0.72, 0.5] },
  views: { rear: [-2.3, 0.42], side: [-Math.PI / 2, 0.1], front: [-0.75, 0.22] },
  phases: ['准备', '划船', '顶峰夹背', '慢慢还原'],
  build({ scene, fig }) {
    const seatTop = 0.43, hipY = seatTop + 0.085;
    // 脚尖与小腿垂直（朝上略向前），脚背朝向身体
    const shinDir = V(0, -0.36, 1).normalize(), toe = V(0, shinDir.z, -shinDir.y).normalize();
    const top = V().crossVectors(V(1, 0, 0), toe).normalize(); if (top.z > 0) top.negate();
    const fwd = (th) => V(0, -Math.sin(th), Math.cos(th)), upv = (th) => V(0, Math.cos(th), Math.sin(th));
    const sit = (th) => {
      fig.place(V(0, hipY, 0), fwd(th), upv(th));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.07, 0.03, 1), V(x * 0.01, shinDir.y, shinDir.z)); fig.foot(s, toe, top); }
    };
    sit(0);
    const hip = fig.P('upperleg01.L'), ank = fig.P('foot.L'), ankR = fig.P('foot.R');

    // 器械：长条低凳
    const benchZ0 = hip.z - 0.45, benchZ1 = ank.z - 0.22;
    box(scene, 0, seatTop - 0.045, (benchZ0 + benchZ1) / 2, 0.34, 0.09, benchZ1 - benchZ0, M.pad);
    box(scene, 0, seatTop - 0.11, (benchZ0 + benchZ1) / 2, 0.2, 0.04, benchZ1 - benchZ0 - 0.04);
    for (const z of [benchZ0 + 0.1, benchZ1 - 0.1]) box(scene, 0, (seatTop - 0.13) / 2, z, 0.07, seatTop - 0.13, 0.07);
    const colZ = ank.z + 0.62;
    box(scene, 0, 0.025, (benchZ0 + colZ) / 2 + 0.1, 0.5, 0.05, colZ - benchZ0 + 0.4, M.dark);
    // 踏板（两块，贴在鞋底）
    for (const [s, A] of [['L', ank], ['R', ankR]]) {
      const g = new T.Group(); scene.add(g);
      g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), toe, top));
      g.position.copy(A).addScaledVector(toe, 0.06).addScaledVector(top, -0.092);
      box(g, 0, 0, 0, 0.15, 0.3, 0.025, M.rubber); box(g, 0, -0.02, -0.025, 0.1, 0.24, 0.03, M.graphite);
      const base = g.position.clone().addScaledVector(top, -0.04); rod(scene, base, V(base.x, 0.05, base.z + 0.05), 0.022, M.graphite);
    }
    const plateZ = ank.z + 0.08;
    box(scene, 0, (ank.y + 0.1) / 2, plateZ + 0.06, 0.08, ank.y + 0.1, 0.08);
    // 低位滑轮（两脚之间）
    const pulleyY = ank.y + 0.04, pulleyZ = plateZ;
    const pul = mesh(new T.CylinderGeometry(0.055, 0.055, 0.035, 28), M.rubber, scene); pul.rotation.z = Math.PI / 2; pul.position.set(0, pulleyY, pulleyZ);
    box(scene, 0.035, pulleyY, pulleyZ + 0.02, 0.012, 0.13, 0.12); box(scene, -0.035, pulleyY, pulleyZ + 0.02, 0.012, 0.13, 0.12);
    // 立柱与配重
    for (const x of [-0.24, 0.24]) box(scene, x, 1.0, colZ, 0.06, 2.0, 0.08);
    box(scene, 0, 2.0, colZ, 0.56, 0.07, 0.12); box(scene, 0, 0.1, colZ, 0.56, 0.08, 0.32, M.dark);
    const stack = weightStack(scene, 0, colZ, 10, 3);
    const topPY = 1.92, backZ = colZ + 0.16;
    for (const z of [colZ, backZ]) { const p = mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 24), M.rubber, scene); p.rotation.z = Math.PI / 2; p.position.set(0, topPY, z); }
    const bp = mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 24), M.rubber, scene); bp.rotation.z = Math.PI / 2; bp.position.set(0, 0.1, backZ);
    rod(scene, [0, topPY + 0.05, colZ], [0, topPY + 0.05, backZ], 0.0035);
    rod(scene, [0, topPY, backZ + 0.05], [0, 0.1, backZ + 0.05], 0.0035);
    rod(scene, [0, 0.05, backZ], [0, 0.05, pulleyZ], 0.0035);
    rod(scene, [0, 0.05, pulleyZ], [0, pulleyY - 0.05, pulleyZ], 0.0035);
    box(scene, 0, 0.06, (pulleyZ + backZ) / 2, 0.1, 0.03, backZ - pulleyZ, M.dark);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // V 形把手：两根平行握柄（沿掌宽方向）+ 汇到前端挂钩
    const grips = {}, arms = {};
    for (const s of ['L', 'R']) { grips[s] = rod(scene, [0, 0, 0], [0, 1, 0], 0.016, M.rubber); arms[s] = [rod(scene, [0, 0, 0], [0, 1, 0], 0.011), rod(scene, [0, 0, 0], [0, 1, 0], 0.011)]; }
    const hook = mesh(new T.SphereGeometry(0.018, 14, 10), M.chrome, scene);
    fig.fingers('L', 1, 0.6); fig.fingers('R', 1, 0.6);
    let rest = null;

    // a：0 手臂前伸 → 1 拉到下胸/上腹；opt.scap：只做肩胛后缩下沉（手臂保持起始位）
    const update = (a, opt = {}) => {
      const scapOnly = opt.scap !== undefined;
      const dep = scapOnly ? opt.scap : smooth(0, 0.4, a);
      const th = deg(lerp(13, -2, smooth(0, 0.55, a)));
      sit(th);
      fig.spine(-deg(4 + 4 * dep)); fig.neck(deg(4));
      for (const s of ['L', 'R']) fig.scapula(s, -0.04 * dep, -0.13 + 0.3 * dep + 0.05 * a);
      const f = fwd(th), u = upv(th);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, Sh = fig.P('upperarm01.' + s), X = V(x, 0, 0);
        const w0 = Sh.clone().addScaledVector(X, -0.075).addScaledVector(f, 0.405).addScaledVector(u, -0.15);
        const w1 = Sh.clone().addScaledVector(X, -0.03).addScaledVector(f, 0.085).addScaledVector(u, -0.235);
        const w = w0.lerp(w1, a).addScaledVector(u, -0.03 * Math.sin(Math.PI * a));
        fig.arm(s, w, f.clone().negate().addScaledVector(X, 0.35).addScaledVector(u, -0.5), { palm: V(-x, 0, 0) });
      }
      const gL = fig.grip('L'), gR = fig.grip('R');
      const mid = gL.p.clone().add(gR.p).multiplyScalar(0.5), pull = V(0, pulleyY + 0.05, pulleyZ).sub(mid).normalize();
      const A = mid.clone().addScaledVector(pull, 0.17);
      for (const [s, g] of [['L', gL], ['R', gR]]) {
        const t1 = g.p.clone().addScaledVector(g.ac, 0.065), t2 = g.p.clone().addScaledVector(g.ac, -0.065);
        placeRod(grips[s], t1, t2); placeRod(arms[s][0], t1, A); placeRod(arms[s][1], t2, A);
        fig.thumbTo(s, g.p.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
      hook.position.copy(A);
      const cb = V(0, pulleyY + 0.05, pulleyZ);
      placeRod(cable, A, cb); const L = A.distanceTo(cb); if (rest === null) rest = L;
      stack.set(Math.max(0, L - rest) * 0.45);
      placeRod(stackCable, V(0, stack.topY(), colZ), V(0, topPY - 0.05, colZ));
    };
    update(0); // 先在起始位记录绳长基准
    return update;
  },
};
