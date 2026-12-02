// 手腕手指热身（攀岩前）：站直，双臂向前平举到接近肩高，手肘伸直、掌心朝下。
// a=0 双手握拳、手腕微微向下屈 → a=1 五指用力张开伸直、手腕向上背伸（手背往回翘）。
// 讲解里另外做手腕绕环；动画只演示“握拳—张开”这一来一回。
import { V, deg, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

export default {
  view: { yaw: 0.62, pitch: 0.12, radius: 2.6, target: [0, 1.12, 0.22] },
  views: { side: [Math.PI / 2, 0.08], front: [0.12, 0.1], rear: [Math.PI - 0.5, 0.16] },
  phases: ['准备', '张开', '张满', '握回'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.045, -1, 0.02), V(x * 0.01, -1, -0.02)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const reach = (fig.L.upper + fig.L.fore) * 0.985;
    // 手指张开时略微分开（绕掌背法线转近节指骨）
    const SPREAD = { 2: 0.16, 3: 0.04, 4: -0.08, 5: -0.2 };

    return (a) => {
      const k = smooth(0, 1, a);
      stand();
      fig.spine(0); fig.neck(0);
      for (const s of ['L', 'R']) fig.scapula(s, -deg(3), -deg(3));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        // 手臂朝前、略向内收、略低于肩
        const d = V(-x * 0.1, -0.12, 1).normalize();
        const W = S.clone().addScaledVector(d, reach);
        // 手腕：微屈 -20° → 背伸 +55°（手指方向在矢状面内转动）
        const th = lerp(-deg(20), deg(55), k), base = Math.atan2(d.y, d.z);
        const fw = V(d.x, Math.sin(base + th), Math.cos(base + th)).normalize();
        const palm = V(0, -Math.cos(base + th), Math.sin(base + th));
        fig.arm(s, W, V(x * 0.6, -1, 0), { fingers: fw, palm });
        // 手指：握拳 → 张开并略微过伸
        const curl = lerp(1.3, -0.08, k);
        fig.fingers(s, curl, lerp(0.9, -0.1, k));
        const sg = s === 'L' ? 1 : -1;
        for (let f = 2; f <= 5; f++) {
          const b = fig.byName['finger' + f + '-1.' + s];
          b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), SPREAD[f] * lerp(-0.5, 1, k) * sg));
        }
      }
      fig.update();
      // 握拳时拇指压在食指、中指的中节外侧；张开时拇指伸直
      if (k < 0.6) for (const s of ['L', 'R']) {
        const g = fig.grip(s), m = fig.P('finger2-2.' + s).lerp(fig.P('finger3-2.' + s), 0.5).addScaledVector(g.palm, 0.012);
        const free = fig.P('finger1-3.' + s), t = 1 - smooth(0, 0.6, k);
        fig.thumbTo(s, free.lerp(m, t));
      }
    };
  },
};
