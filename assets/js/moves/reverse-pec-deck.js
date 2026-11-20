// 反向蝴蝶机（后束飞鸟机）：面朝器械坐，胸口贴住胸垫，双脚踩地；
// 双手对握（掌心相对）竖直把手，手臂与肩同高、手肘微屈；转轴竖直、在肩关节正上方；
// a=0 手臂在身体前方 → a=1 向两侧往后打开到手臂与身体在同一平面，肩胛适度后缩、不耸肩
import { V, deg, lerp, box, rod, mesh, M, weightStack, placeRod } from '../engine.js';
const T = window.THREE;

// 蒙皮后的顶点世界坐标（只取静止坐标满足 filter 的点），用来让胸垫贴合身体
function skinPts(fig, filter, step = 2) {
  const b = fig.body, p = b.geometry.attributes.position, out = [], v = V();
  b.updateMatrixWorld(true);
  for (let i = 0; i < p.count; i += step) {
    v.fromBufferAttribute(p, i); if (!filter(v.x, v.y, v.z)) continue;
    out.push(b.applyBoneTransform(i, v.clone()).applyMatrix4(b.matrixWorld));
  }
  return out;
}

export default {
  view: { yaw: -2.55, pitch: 0.3, radius: 3.6, target: [0, 0.95, 0.2] },
  views: { side: [-Math.PI / 2, 0.12], front: [0.55, 0.22], rear: [Math.PI, 0.45] },
  phases: ['准备', '向两侧打开', '顶峰收紧', '慢慢还原'],
  build({ scene, fig }) {
    const SEAT = 0.43, LEAN = deg(4), HIP = V(0, SEAT + 0.095, 0);
    const fwD = V(0, -Math.sin(LEAN), Math.cos(LEAN)), upD = V(0, Math.cos(LEAN), Math.sin(LEAN)); // 上身微微前倾，胸口压在垫上
    const sit = (retract) => {
      fig.place(HIP, fwD, upD);
      fig.spine(-deg(2)); fig.neck(deg(2));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.28, -0.24, 0.93).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy - 0.0016));
        fig.leg(s, th, V(x * 0.04, -dy, -h)); // 小腿略向后收，脚踝正好落到地面高度
        fig.foot(s, V(x * 0.25, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.02, retract);
    };
    const scap = (a) => lerp(-0.06, 0.1, a); // 起始肩胛自然前伸 → 打开时适度后缩
    sit(scap(0));

    // ---- 量身体：肩、胸前缘 ----
    const S0 = fig.P('upperarm01.L');
    const chest = skinPts(fig, (x, y, z) => y > 0.16 && y < 0.4 && Math.abs(x) < 0.14 && z > 0.03);
    const chestD = Math.max(...chest.map((p) => p.clone().sub(HIP).dot(fwD)));
    const padZ = HIP.z + chestD * fwD.z + 0.04; // 胸垫中心（垫厚 0.08，后表面正好贴胸）
    const padTop = S0.y - 0.065, padBot = padTop - 0.4;
    const PIV = { L: V(S0.x, 0, S0.z), R: V(-S0.x, 0, S0.z) };
    const topY = S0.y + 0.5;
    const colZ = S0.z + 0.82, stackZ = colZ + 0.32;

    // ---- 器械 ----
    // 底座：沿 Z 的长梁 + 横脚
    box(scene, 0, 0.03, (HIP.z - 0.15 + stackZ + 0.2) / 2, 0.1, 0.06, stackZ + 0.35 - HIP.z, M.dark);
    box(scene, 0, 0.03, HIP.z - 0.12, 0.55, 0.06, 0.08, M.dark); box(scene, 0, 0.03, colZ, 0.75, 0.06, 0.1, M.dark);
    // 座椅：座垫 + 立柱
    box(scene, 0, SEAT - 0.04, HIP.z + 0.06, 0.4, 0.08, 0.38, M.pad); box(scene, 0, SEAT - 0.095, HIP.z + 0.06, 0.2, 0.03, 0.34);
    box(scene, 0, (SEAT - 0.11) / 2 + 0.03, HIP.z + 0.04, 0.07, SEAT - 0.11, 0.07);
    // 胸垫：竖直软垫 + 背板 + 一根横杆连到立柱
    const padY = (padTop + padBot) / 2;
    box(scene, 0, padY, padZ, 0.3, padTop - padBot, 0.08, M.pad);
    box(scene, 0, padY, padZ + 0.055, 0.18, padTop - padBot - 0.06, 0.03, M.graphite);
    rod(scene, [0, padY - 0.06, padZ + 0.07], [0, padY - 0.06, colZ - 0.05], 0.024, M.graphite);
    // 立柱 + 顶梁 + 两个竖直转轴（在肩关节正上方）
    box(scene, 0, (topY + 0.14) / 2, colZ, 0.1, topY + 0.14, 0.1);
    box(scene, 0, topY + 0.1, (colZ + S0.z) / 2 - 0.03, 0.09, 0.07, colZ - S0.z + 0.06);
    box(scene, 0, topY + 0.1, S0.z, 2 * S0.x + 0.12, 0.07, 0.08);
    for (const s of ['L', 'R']) { const h = mesh(new T.CylinderGeometry(0.04, 0.04, 0.09, 24), M.chrome, scene); h.position.set(PIV[s].x, topY + 0.04, PIV[s].z); }
    // 配重
    const stack = weightStack(scene, 0, stackZ, 10, 3);
    box(scene, 0, 1.95, stackZ, 0.42, 0.06, 0.24, M.graphite); box(scene, 0, 0.1, stackZ, 0.42, 0.06, 0.26, M.dark);
    box(scene, 0, 1.95, (stackZ + colZ) / 2, 0.08, 0.06, stackZ - colZ, M.graphite);
    const stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    // 每侧摆臂：转轴 → 水平臂 → 竖杆 → 竖直握把
    const arms = {};
    for (const s of ['L', 'R']) arms[s] = { hz: rod(scene, [0, 0, 0], [0, 1, 0], 0.022, M.graphite), vt: rod(scene, [0, 0, 0], [0, 1, 0], 0.018, M.graphite), handle: rod(scene, [0, 0, 0], [0, 1, 0], 0.017, M.rubber), cap: rod(scene, [0, 0, 0], [0, 1, 0], 0.024, M.graphite) };
    fig.fingers('L', 0.75, 0.6); fig.fingers('R', 0.75, 0.6);
    const hold = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const Rw = (fig.L.upper + fig.L.fore) * 0.95; // 手肘微屈
    const Yv = V(0, 1, 0);

    return (a) => {
      sit(scap(a));
      // psi：上臂与正前方的夹角（向外为正）；a=1 到 90°，手臂和身体在同一平面
      const psi = lerp(deg(-2), deg(88), a);
      let lift = 0;
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        const u = V(x * Math.sin(psi), 0, Math.cos(psi)); // 手臂方向
        const pm = V(-x * Math.cos(psi), 0, Math.sin(psi)); // 掌心：起始朝内（相对），打开后朝前
        const fw = s === 'L' ? V().crossVectors(Yv, pm) : V().crossVectors(pm, Yv); // 手指水平，使 grip.ac 竖直（拇指朝上）
        const out = V(x * Math.cos(psi), 0, -Math.sin(psi)); // 肘尖朝外
        const w = S.clone().addScaledVector(u, Rw).add(V(0, -0.025, 0));
        fig.arm(s, w, out.clone().add(V(0, -0.35, 0)), { palm: pm, fingers: fw });
        { const g = fig.grip(s), c = hold(s); fig.thumbTo(s, c.addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
        // 竖直握把放在掌心，上接竖杆、水平臂回到转轴
        const c = hold(s), g = arms[s];
        placeRod(g.handle, c.clone().add(V(0, -0.07, 0)), c.clone().add(V(0, 0.065, 0)));
        placeRod(g.cap, c.clone().add(V(0, -0.085, 0)), c.clone().add(V(0, -0.07, 0)));
        placeRod(g.vt, c.clone().add(V(0, 0.06, 0)), V(c.x, topY, c.z));
        placeRod(g.hz, V(c.x, topY, c.z), V(PIV[s].x, topY, PIV[s].z));
        lift = a;
      }
      stack.set(0.15 * lift);
      placeRod(stackCable, V(0, stack.topY(), stackZ), V(0, 1.92, stackZ));
    };
  },
};
