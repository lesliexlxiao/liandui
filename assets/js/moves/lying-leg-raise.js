// 仰卧抬腿：仰卧在垫子上（头朝 +Z），双臂放在身体两侧、掌心朝下，双腿伸直并拢。
// a=0 双腿伸直、脚跟离地少许；a=1 双腿抬到竖直（屈髋约 90°），下背始终贴垫
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

const MAT = 0.012;
const HIP_Y = 0.097;       // 仰卧髋关节中点高度（臀部压垫）
const TILT = deg(0.5);
const LEG0 = deg(5.5);     // a=0 腿与地面夹角（脚跟离垫约 5cm）
const LEG1 = deg(90);      // a=1 腿竖直
const POINT = deg(25);     // 脚背微绷

export default {
  view: { yaw: 1.05, pitch: 0.26, radius: 3.4, target: [0, 0.4, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [2.3, 0.5], rear: [0.5, 0.25] },
  phases: ['准备', '抬腿', '顶峰', '慢慢放下'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.15, 0.75, 1.9);
    const sides = [['L', -1], ['R', 1]]; // 仰卧头朝 +Z：人的左侧在 -X
    fig.fingers('L', 0.08, 0.15); fig.fingers('R', 0.08, 0.15);
    return (a) => {
      const s = smooth(0, 1, a), th = lerp(LEG0, LEG1, s);
      fig.place(V(0, HIP_Y + 0.008 * s, 0), V(0, Math.cos(TILT), Math.sin(TILT)), V(0, -Math.sin(TILT), Math.cos(TILT)));
      fig.spine(0); fig.neck(deg(-2));
      for (const [sd] of sides) fig.scapula(sd, 0, 0.05);
      for (const [sd, x] of sides) {
        const d = V(-x * 0.035, Math.sin(th), -Math.cos(th)).normalize(), n = V(0, Math.cos(th), Math.sin(th));
        fig.leg(sd, d, d);
        fig.foot(sd, n.clone().multiplyScalar(Math.cos(POINT)).addScaledVector(d, Math.sin(POINT)).add(V(x * 0.08, 0, 0)), d.clone().multiplyScalar(-Math.cos(POINT)).addScaledVector(n, Math.sin(POINT)));
      }
      // 双臂贴在身体两侧，掌心朝下压垫
      for (const [sd, x] of sides) {
        const S = fig.P('upperarm01.' + sd), R = (fig.L.upper + fig.L.fore) * 0.985, dy = S.y - MAT - 0.045, dx = 0.075;
        const Wt = V(S.x + x * dx, MAT + 0.045, S.z - Math.sqrt(R * R - dy * dy - dx * dx));
        fig.arm(sd, Wt, V(x * 0.4, -1, 0), { palm: V(0, -1, 0), fingers: V(x * 0.08, -0.05, -1) });
        // 拇指贴着食指平放（默认拇指会戳进垫子）
        const i1 = fig.P('finger2-1.' + sd), wr = fig.P('wrist.' + sd);
        fig.thumbTo(sd, i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(-x * 0.02, 0, 0)).setY(MAT + 0.012));
      }
    };
  },
};
