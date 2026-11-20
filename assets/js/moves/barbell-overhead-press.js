// 站姿杠铃推肩：站立，双脚与髋同宽，正握杠铃、握距比肩略宽。
// a=0 前架位置：杠在锁骨前方、前臂竖直 → a=1 推到头顶正上方、手臂伸直，杠在脚掌中部正上方。
// 杠走竖直线：起始时整个人绕脚踝略微后倾（杠落在脚掌中部上方），推过头顶后身体回到杠下方；
// 杠经过脸前时头稍向后让（下颈后移、头保持水平），过了额头头再回正。
import { V, deg, rod, mesh, M, plateDisc, lerp, smooth } from '../engine.js';
const T = window.THREE;

// 蒙皮后的顶点世界坐标（只取静止坐标满足 filter 的点）
function skinPts(fig, filter, step = 2) {
  const b = fig.body, p = b.geometry.attributes.position, out = [], v = V();
  b.updateMatrixWorld(true);
  for (let i = 0; i < p.count; i += step) {
    v.fromBufferAttribute(p, i); if (!filter(v.x, v.y, v.z)) continue;
    out.push(b.applyBoneTransform(i, v.clone()).applyMatrix4(b.matrixWorld));
  }
  return out;
}

// 奥杆：长 2.2 m，杆径 28 mm；每侧一片 45 cm 直径的杠铃片 + 卡扣
function barbell(parent) {
  const bar = new T.Group(); parent.add(bar);
  rod(bar, [-0.66, 0, 0], [0.66, 0, 0], 0.014, M.chrome);
  for (const s of [-1, 1]) {
    rod(bar, [s * 0.655, 0, 0], [s * 0.685, 0, 0], 0.038, M.chrome);
    rod(bar, [s * 0.685, 0, 0], [s * 1.1, 0, 0], 0.025, M.chrome);
    const p = plateDisc(bar, 0.225, 0.045); p.position.x = s * 0.715;
    const hub = mesh(new T.CylinderGeometry(0.06, 0.06, 0.05, 24), M.dark, bar); hub.rotation.z = Math.PI / 2; hub.position.x = s * 0.715;
    rod(bar, [s * 0.74, 0, 0], [s * 0.765, 0, 0], 0.034, M.dark);
  }
  return bar;
}

export default {
  view: { yaw: 0.55, pitch: 0.14, radius: 3.9, target: [0, 1.15, 0] },
  views: { side: [1.0, 0.08], front: [0.12, 0.12], rear: [Math.PI - 0.55, 0.16] },
  phases: ['准备', '推起', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    const GX = 0.27;
    let lean = 0, headBack = 0;
    // 站立：lean 为整体绕脚踝后倾的角度（弧度）
    const stand = () => {
      const up = V(0, Math.cos(lean), -Math.sin(lean)), fwd = V(0, Math.sin(lean), Math.cos(lean));
      fig.place(V(0, 0.85, 0), fwd, up);
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, d = up.clone().negate().add(V(x * 0.02, 0, 0)).normalize();
        fig.leg(s, d, d); fig.foot(s, V(x * 0.12, 0, 1), V(0, 1, 0));
      }
      const m = fig.P('foot.L').add(fig.P('foot.R')).multiplyScalar(0.5);
      fig.body.position.add(V(-m.x, 0.068 - m.y, -m.z)); fig.update(); // 两脚踝中点固定在 (0, 0.068, 0)
      fig.spine(0); fig.neck(0);
      // 头后让：下颈后伸、头前屈抵消，头整体向后平移且保持水平
      const h = deg(24) * headBack;
      fig.byName.neck01.quaternion.setFromEuler(new T.Euler(-h * 0.6, 0, 0));
      fig.byName.neck02.quaternion.setFromEuler(new T.Euler(-h * 0.4, 0, 0));
      fig.byName.head.quaternion.setFromEuler(new T.Euler(h, 0, 0));
      fig.update();
    };
    const scap = (a) => { for (const s of ['L', 'R']) fig.scapula(s, deg(12) * a, -deg(3) * a); }; // 推到顶时肩胛上回旋、耸起

    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    // 杠心放在掌心（向掌心 1.5 cm、向手腕 2.75 cm）
    const holdP = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const hands = (bp, a) => {
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, tgt = V(x * GX, bp.y, bp.z);
        // 前架：肘在杠下方略靠前；推到顶时肘朝外
        const pole = V(x * lerp(0.5, 1, a), lerp(-1, -0.3, a), lerp(0.35, 0, a));
        const w = tgt.clone().add(V(0, -0.075, -0.02));
        for (let it = 0; it < 8; it++) { fig.arm(s, w, pole, { palm: V(0, lerp(0.3, 0.1, a), 1) }); w.add(tgt.clone().sub(holdP(s))); }
      }
    };

    // ---- 量身体 ----
    stand(); scap(0);
    const midfootZ = fig.P('foot.L').z + 0.06; // 脚掌中部：踝关节前方约 6 cm
    // 前架：杠贴在锁骨前方（衣服外），lean0 让杠落在脚掌中部正上方
    const rackOf = () => {
      const pts = skinPts(fig, (x, y, z) => Math.abs(x) < 0.06 && y > 0.48 && y < 0.53 && z > 0.02, 1);
      const p = pts.reduce((m, q) => (q.z > m.z ? q : m));
      return V(0, p.y + 0.03, p.z + 0.035);
    };
    let lo = -deg(2), hi = deg(10);
    for (let i = 0; i < 25; i++) { lean = (lo + hi) / 2; stand(); if (rackOf().z > midfootZ) lo = lean; else hi = lean; }
    const lean0 = lean, rack = rackOf();
    // 顶端：身体回到杠下方，肩关节大致在杠（脚掌中部）正下方；手臂接近伸直
    lo = -deg(6); hi = deg(4);
    for (let i = 0; i < 25; i++) { lean = (lo + hi) / 2; stand(); scap(1); if (fig.P('upperarm01.L').z > midfootZ - 0.015) lo = lean; else hi = lean; }
    const lean1 = lean;
    const reach = () => fig.P('wrist.L').distanceTo(fig.P('upperarm01.L'));
    let ylo = rack.y + 0.3, yhi = rack.y + 0.9;
    for (let i = 0; i < 20; i++) { const m = (ylo + yhi) / 2; hands(V(0, m, midfootZ), 1); if (reach() < fig.L.upper + fig.L.fore - 0.006) ylo = m; else yhi = m; }
    const y1 = ylo, y0 = rack.y;
    // 脸的高度范围（下巴、额头），用于头后让
    lean = lean0; stand();
    const face = skinPts(fig, (x, y, z) => y > 0.55 && Math.abs(x) < 0.05 && z > 0.08, 1);
    const chinY = Math.min(...face.map((p) => p.y)), browY = Math.max(...face.map((p) => p.y));

    const bar = barbell(scene);
    return (a) => {
      const y = lerp(y0, y1, a);
      // 杠过脸时头后让，过了额头回正；身体从略后倾回到直立（杠过头后“钻到杠下”）
      headBack = smooth(y0 - 0.02, chinY, y) * (1 - smooth(browY - 0.02, browY + 0.1, y));
      lean = lerp(lean0, lean1, smooth(browY - 0.05, y1, y)) + deg(1.5) * headBack;
      stand(); scap(smooth(0.3, 1, a));
      const bp = V(0, y, midfootZ);
      bar.position.copy(bp);
      hands(bp, a);
      for (const s of ['L', 'R']) { const g = fig.grip(s); fig.thumbTo(s, V((s === 'L' ? 1 : -1) * GX, y, bp.z).addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018)); }
    };
  },
};
