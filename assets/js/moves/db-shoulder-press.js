// 坐姿哑铃推肩：坐在调到接近直立（约 82°）的靠背凳上，后背贴靠背、双脚踩地；
// 双手各握一只哑铃，掌心朝前，哑铃在肩膀两侧、略高于肩，前臂大致竖直、手肘略朝前；
// a=0 哑铃在肩旁 → a=1 推到头顶上方、手臂接近伸直（不锁死），两只哑铃略向中间靠但不相碰
import { V, deg, box, rod, M, dumbbell, setAlong, lerp } from '../engine.js';
const T = window.THREE;

// 蒙皮后的顶点世界坐标（只取静止坐标满足 filter 的点），用来让凳子贴合身体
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
  view: { yaw: 0.62, pitch: 0.16, radius: 3.6, target: [0, 0.98, 0.05] },
  views: { side: [Math.PI / 2, 0.12], front: [0.12, 0.12], rear: [Math.PI - 0.6, 0.16] },
  phases: ['准备', '推起', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    const rec = deg(8); // 靠背后倾（与竖直方向夹角）
    const fwd = V(0, Math.sin(rec), Math.cos(rec)), up = V(0, Math.cos(rec), -Math.sin(rec));
    const sit = () => {
      fig.place(V(0, 0.56, 0), fwd, up);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.14, -0.2, 0.97), V(x * 0.04, -0.985, 0.1)); fig.foot(s, V(x * 0.16, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    const torso = (a) => {
      fig.spine(-deg(3)); fig.neck(deg(4));
      for (const s of ['L', 'R']) fig.scapula(s, deg(9) * a, -deg(2) * a); // 推到顶时肩胛自然上回旋
    };
    sit(); torso(0);

    // ---- 量身体：座面、靠背 ----
    const hipMid = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
    const seatTop = Math.min(...skinPts(fig, (x, y, z) => y < 0.02 && y > -0.2 && z < 0.06 && Math.abs(x) < 0.17).map((p) => p.y));
    const backPts = skinPts(fig, (x, y, z) => y > 0.1 && y < 0.5 && Math.abs(x) < 0.11 && z < 0);
    const backD = Math.min(...backPts.map((p) => p.clone().sub(hipMid).dot(fwd)));

    // ---- 可调凳：座垫 + 接近直立的靠背 ----
    const seatZ = hipMid.z + 0.02;
    box(scene, 0, seatTop - 0.04, seatZ + 0.04, 0.34, 0.08, 0.4, M.pad);
    box(scene, 0, seatTop - 0.095, seatZ + 0.04, 0.2, 0.03, 0.36);
    box(scene, 0, (seatTop - 0.11) / 2, seatZ + 0.04, 0.06, seatTop - 0.11, 0.06);
    const back = new T.Group(); scene.add(back);
    back.position.copy(hipMid).addScaledVector(fwd, backD - 0.04); back.quaternion.setFromUnitVectors(V(0, 0, 1), fwd);
    const padLo = 0.09, padHi = 0.7;
    box(back, 0, (padLo + padHi) / 2, 0, 0.3, padHi - padLo, 0.08, M.pad);
    box(back, 0, (padLo + padHi) / 2, -0.055, 0.16, padHi - padLo - 0.06, 0.03);
    const strutTop = back.localToWorld(V(0, 0.32, -0.07));
    rod(scene, V(0, 0.05, strutTop.z - 0.22), strutTop, 0.024, M.graphite);
    box(scene, 0, 0.02, seatZ - 0.12, 0.44, 0.04, 0.85, M.dark);
    box(scene, 0, 0.02, seatZ - 0.12, 0.62, 0.04, 0.08, M.dark);

    const dbs = { L: dumbbell(scene, 0.05), R: dumbbell(scene, 0.05) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    // 引擎的 grip.p 在握拳时近节指骨上（手柄会穿进手指）：手柄中心改放在掌心（向掌心 1.5cm、向手腕 2.75cm）
    const hold = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const side = V().crossVectors(up, fwd).normalize(); // 人的左侧（+X）

    // 手柄中心目标：身体坐标（左右 x、上下 y、前后 z）相对肩关节
    const handle = (s, a, S) => {
      const x = s === 'L' ? 1 : -1;
      const lat = lerp(0.23, 0.07, a), hi = lerp(0.1, yTop, a), fz = lerp(0.07, 0.04, a);
      return S.clone().addScaledVector(side, x * lat).addScaledVector(up, hi).addScaledVector(fwd, fz);
    };
    let yTop = 0.6;
    const hands = (a) => {
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s), tgt = handle(s, a, S);
        // 肘尖：起始朝外下方、略朝前（前臂竖直）；推到顶时朝外
        const pole = side.clone().multiplyScalar(x).addScaledVector(up, lerp(-0.9, -0.2, a)).addScaledVector(fwd, lerp(0.35, 0.1, a));
        const w = tgt.clone().addScaledVector(up, -0.075);
        for (let it = 0; it < 7; it++) { fig.arm(s, w, pole, { palm: fwd, fingers: up }); w.add(tgt.clone().sub(hold(s))); }
      }
    };
    // 顶点高度：手臂接近伸直（保留一点肘屈）
    sit(); torso(1);
    let lo = 0.2, hi = 0.75;
    const reach = () => fig.P('wrist.L').distanceTo(fig.P('upperarm01.L'));
    for (let i = 0; i < 18; i++) { yTop = (lo + hi) / 2; hands(1); if (reach() < fig.L.upper + fig.L.fore - 0.008) lo = yTop; else hi = yTop; }
    yTop = lo;

    return (a) => {
      sit(); torso(a);
      hands(a);
      for (const s of ['L', 'R']) {
        const g = fig.grip(s), c = hold(s);
        setAlong(dbs[s], c.clone().addScaledVector(g.ac, -0.012), g.ac);
        fig.thumbTo(s, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
