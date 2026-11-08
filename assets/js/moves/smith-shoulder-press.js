// 史密斯推肩：坐在带靠背的直角凳上（靠背略后倾），后背贴靠背、双脚踩实；
// 正握杠铃、握距略宽于肩，杠铃从下巴/上胸高度（脸前方）沿导轨竖直推到头顶上方，手臂伸直不锁死
import { V, deg, box, rod, mesh, M, plateDisc, lerp } from '../engine.js';
const T = window.THREE;

// 蒙皮后的顶点世界坐标（只取静止坐标满足 filter 的点），用来让器械贴合身体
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
  view: { yaw: 0.62, pitch: 0.18, radius: 3.6, target: [0, 1.12, 0.1] },
  views: { side: [1.12, 0.3], front: [0.12, 0.12], rear: [Math.PI - 0.6, 0.16] },
  phases: ['准备', '推起', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    const rec = deg(9); // 靠背后倾（与竖直方向夹角）
    const fwd = V(0, Math.sin(rec), Math.cos(rec)), up = V(0, Math.cos(rec), -Math.sin(rec));
    const sit = () => {
      fig.place(V(0, 0.56, 0), fwd, up);
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.12, -0.2, 0.97), V(x * 0.03, -0.985, 0.1)); fig.foot(s, V(x * 0.14, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    const torso = (a) => {
      fig.spine(-deg(3)); fig.neck(deg(4));
      for (const s of ['L', 'R']) fig.scapula(s, deg(10) * a, -deg(3) * a); // 推到顶时肩胛上回旋
    };
    sit(); torso(0);

    // ---- 量身体：座面、靠背、脸前缘 ----
    const hipMid = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
    const seatTop = Math.min(...skinPts(fig, (x, y, z) => y < 0.02 && y > -0.2 && z < 0.06 && Math.abs(x) < 0.17).map((p) => p.y));
    const backPts = skinPts(fig, (x, y, z) => y > 0.1 && y < 0.5 && Math.abs(x) < 0.11 && z < 0);
    const backD = Math.min(...backPts.map((p) => p.clone().sub(hipMid).dot(fwd))); // 背部最靠后的位置（沿胸口方向）
    const face = skinPts(fig, (x, y, z) => y > 0.5 && Math.abs(x) < 0.09 && z > 0.05, 1);
    const faceZ = Math.max(...face.map((p) => p.z));
    const chinY = Math.min(...skinPts(fig, (x, y, z) => y > 0.5 && y < 0.6 && Math.abs(x) < 0.04 && z > 0.09, 1).map((p) => p.y));

    // ---- 凳子：座垫 + 后倾靠背 ----
    const seatZ = hipMid.z + 0.02;
    box(scene, 0, seatTop - 0.04, seatZ + 0.04, 0.34, 0.08, 0.4, M.pad);
    box(scene, 0, seatTop - 0.095, seatZ + 0.04, 0.2, 0.03, 0.36);
    box(scene, 0, (seatTop - 0.11) / 2, seatZ + 0.04, 0.06, seatTop - 0.11, 0.06);
    const back = new T.Group(); scene.add(back);
    back.position.copy(hipMid).addScaledVector(fwd, backD - 0.04); back.quaternion.setFromUnitVectors(V(0, 0, 1), fwd);
    const padLo = 0.09, padHi = 0.72;
    box(back, 0, (padLo + padHi) / 2, 0, 0.3, padHi - padLo, 0.08, M.pad);
    box(back, 0, (padLo + padHi) / 2, -0.055, 0.16, padHi - padLo - 0.06, 0.03);
    const strutTop = back.localToWorld(V(0, 0.32, -0.07));
    rod(scene, V(0, 0.05, strutTop.z - 0.22), strutTop, 0.024, M.graphite);
    box(scene, 0, 0.02, seatZ - 0.12, 0.44, 0.04, 0.85, M.dark);

    // ---- 史密斯架：两根竖直导轨，杠铃只能上下移动 ----
    const barZ = faceZ + 0.05, railX = 0.6, barR = 0.014, gx = 0.27;
    for (const x of [-railX, railX]) {
      rod(scene, [x, 0.05, barZ], [x, 2.15, barZ], 0.022, M.chrome);
      box(scene, x, 2.2, barZ, 0.12, 0.08, 0.12); box(scene, x, 0.04, barZ, 0.12, 0.08, 0.12);
      box(scene, x, 1.1, barZ - 0.45, 0.07, 2.2, 0.07); // 后立柱
      box(scene, x, 0.03, barZ - 0.2, 0.1, 0.06, 1.25, M.dark); // 底座
      box(scene, x, 2.2, barZ - 0.22, 0.07, 0.07, 0.52);
      box(scene, x, 0.82, barZ, 0.1, 0.05, 0.08, M.dark); // 安全挡块
    }
    box(scene, 0, 2.2, barZ - 0.45, railX * 2 + 0.07, 0.07, 0.07); box(scene, 0, 0.04, barZ - 0.45, railX * 2 + 0.07, 0.07, 0.07, M.dark);
    const bar = new T.Group(); scene.add(bar);
    rod(bar, [-railX + 0.04, 0, 0], [railX - 0.04, 0, 0], barR, M.chrome);
    for (const s of [-1, 1]) {
      box(bar, s * railX, 0, 0, 0.08, 0.16, 0.07); // 滑块
      const hk = box(bar, s * (railX - 0.07), -0.02, -0.03, 0.02, 0.06, 0.02); hk.rotation.x = 0.4;
      rod(bar, [s * (railX + 0.04), 0, 0], [s * (railX + 0.45), 0, 0], 0.025, M.chrome);
      rod(bar, [s * (railX + 0.07), 0, 0], [s * (railX + 0.09), 0, 0], 0.04, M.chrome);
      const p1 = plateDisc(bar, 0.14, 0.035); p1.position.x = s * (railX + 0.125);
      const p2 = plateDisc(bar, 0.11, 0.03); p2.position.x = s * (railX + 0.16);
      rod(bar, [s * (railX + 0.18), 0, 0], [s * (railX + 0.2), 0, 0], 0.035, M.chrome);
    }
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    // 引擎的 grip.p 位于握拳时近节指骨上（杠会穿进手指）：杠心改放在掌心（向掌心 1.5cm、向手腕 2.75cm），四指半握 0.7 包住杠
    const hold = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };

    // 让两手握点落在杠上（迭代修正腕部目标）
    const hands = (barPos, a) => {
      let worst = 0;
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, tgt = V(x * gx, barPos.y, barPos.z), pole = V(x * lerp(0.75, 1, a), -1, lerp(0.45, 0.1, a));
        const w = tgt.clone().add(V(0, -0.075, -0.03));
        for (let it = 0; it < 7; it++) { fig.arm(s, w, pole, { palm: V(0, 0.15, 1) }); w.add(tgt.clone().sub(hold(s))); }
        worst = Math.max(worst, hold(s).distanceTo(tgt));
      }
      return worst;
    };
    const reach = () => fig.P('wrist.L').distanceTo(fig.P('upperarm01.L'));
    // 顶点高度：手臂接近伸直（保留一点肘屈）
    sit(); torso(1);
    const S1 = fig.P('upperarm01.L');
    let lo = S1.y, hi = S1.y + 0.7;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; hands(V(0, m, barZ), 1); if (reach() < fig.L.upper + fig.L.fore - 0.006) lo = m; else hi = m; }
    const y1 = lo, y0 = chinY - 0.03;

    return (a) => {
      sit(); torso(a);
      const barPos = V(0, lerp(y0, y1, a), barZ);
      bar.position.copy(barPos);
      hands(barPos, a);
      for (const s of ['L', 'R']) { const g = fig.grip(s); fig.thumbTo(s, V(hold(s).x, barPos.y, barPos.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
    };
  },
};
