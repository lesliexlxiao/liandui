// 卷腹：仰卧在垫子上（头朝 +Z），屈膝约 90° 双脚踩地，双手交叉放在胸前。
// a=0 平躺，a=1 上背和肩胛卷离地面，下背始终贴垫；卷曲集中在胸椎段
import { V, deg, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}

const MAT = 0.012;
const HIP_Y = 0.097;       // 仰卧时髋关节中点高度（臀部压在垫子上）
const TILT = deg(0.5);       // 躯干略向头侧倾，让上背贴垫
const CURL = deg(40);      // a=1 时胸椎总屈曲
// 卷腹的屈曲分布：腰椎几乎不动，集中在上段
const W = { spine05: 0, spine04: 0, spine03: 0.08, spine02: 0.42, spine01: 0.5 };

export default {
  view: { yaw: 1.1, pitch: 0.32, radius: 2.7, target: [0, 0.2, 0.15] },
  views: { side: [Math.PI / 2, 0.08], front: [2.45, 0.38], rear: [0.55, 0.3] },
  phases: ['准备', '卷起', '顶峰收紧', '慢慢放下'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.2, 0.75, 1.9);
    const sides = [['L', -1], ['R', 1]]; // 仰卧头朝 +Z 时人的左侧在 -X
    fig.spine(0);
    const restQ = {}; for (const n of Object.keys(W)) restQ[n] = fig.byName[n].quaternion.clone();
    const qx = (r) => new T.Quaternion().setFromAxisAngle(V(1, 0, 0), r);
    const curl = (r) => { for (const [n, k] of Object.entries(W)) fig.byName[n].quaternion.copy(restQ[n]).multiply(qx(r * k)); fig.update(); };
    const H0 = V(0, HIP_Y, 0);
    // 屈膝 90°：髋—踝距离 = 大腿与小腿的斜边
    const ankY = 0.068 + MAT, hipAnk = Math.hypot(fig.L.thigh, fig.L.shin);

    fig.fingers('L', 0.35, 0.3); fig.fingers('R', 0.35, 0.3);
    return (a) => {
      const s = smooth(0, 1, a);
      fig.place(H0, V(0, Math.cos(TILT), Math.sin(TILT)), V(0, -Math.sin(TILT), Math.cos(TILT)));
      curl(CURL * s);
      fig.neck(deg(-4 + 40 * s));
      for (const [sd] of sides) fig.scapula(sd, 0, -0.06 * s);
      // 腿：脚平踩垫子，膝朝上
      for (const [sd, x] of sides) {
        const Hp = fig.P('upperleg01.' + sd), dy = Hp.y - ankY;
        const A = V(Hp.x + x * 0.02, ankY, Hp.z - Math.sqrt(hipAnk * hipAnk - dy * dy));
        const K = joint2(Hp, A, fig.L.thigh, fig.L.shin, V(0, 1, 0));
        fig.leg(sd, K.clone().sub(Hp), A.clone().sub(K)); fig.foot(sd, V(x * 0.08, 0, -1), V(0, 1, 0));
      }
      // 胸廓坐标系（随卷曲转动）
      const sL = fig.P('upperarm01.L'), sR = fig.P('upperarm01.R'), lat = sL.clone().sub(sR).normalize();
      const up = fig.P('neck01').sub(fig.P('spine02')).normalize(), fr = V().crossVectors(lat, up).normalize();
      // 双手交叉放在胸前：左手搭右肩、右手搭左肩，左前臂在上
      for (const [sd, x] of sides) {
        const other = sd === 'L' ? sR : sL, layer = sd === 'L' ? 0.035 : 0;
        const Wt = other.clone().addScaledVector(fr, 0.105 + layer).addScaledVector(up, -0.085).addScaledVector(lat, sd === 'L' ? 0.06 : -0.06);
        const own = sd === 'L' ? lat : lat.clone().negate();
        fig.arm(sd, Wt, up.clone().multiplyScalar(-1).addScaledVector(own, 0.55).addScaledVector(fr, 0.25), { palm: fr.clone().negate(), fingers: up.clone().addScaledVector(own, -0.9) });
      }
    };
  },
};
