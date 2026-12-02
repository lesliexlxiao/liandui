// 过头肱三头肌拉伸（演示左臂）：站姿面朝 +Z，双脚与髋同宽。左臂举过头顶、屈肘，左手落到后背上方（两块肩胛骨之间），
// 右手从头顶上方扶住左肘，往头后方、往下轻轻压。
// a=0 左臂刚屈肘到头后（上臂略在耳朵前方，手在后颈）；a=1 右手把左肘压到头后、上臂贴近耳朵，左手顺着后背滑到两肩胛之间。
// 整个过程身体直立：不挺腰、头不前探。
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

const T = window.THREE;

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 2.55, pitch: 0.2, radius: 2.2, target: [0, 1.22, 0] },
  views: { side: [Math.PI / 2, 0.08], front: [0.4, 0.14], rear: [Math.PI, 0.2] },
  phases: ['准备', '扶肘下压', '保持', '放松'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.04, -1, 0.03), V(x * 0.01, -1, -0.02)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const { upper, fore } = fig.L;
    fig.fingers('L', 0.25, 0.3); fig.fingers('R', 0.45, 0.5);
    // 左上臂方向（a=0 / a=1）与左腕目标（相对左肩）
    const UP = [V(0.03, 1, 0.06).normalize(), V(-0.12, 1, -0.2).normalize()];
    const WR = [V(-0.11, 0.05, -0.11), V(-0.14, -0.04, -0.12)];

    return (a) => {
      const s = smooth(0, 1, a);
      stand();
      fig.spine(deg(1)); fig.neck(deg(4), 0);
      fig.scapula('L', 0.1 + 0.03 * s, 0.02); fig.scapula('R', 0.02, 0.0);
      // 左臂：上臂朝上，前臂向下垂到后背
      const SL = fig.P('upperarm01.L'), u = UP[0].clone().lerp(UP[1], s).normalize();
      const EL = SL.clone().addScaledVector(u, upper);
      const wt = SL.clone().add(WR[0].clone().lerp(WR[1], s));
      const fd = wt.sub(EL).normalize(), WL = EL.clone().addScaledVector(fd, fore * 0.995);
      fig.arm('L', WL, u.clone().add(V(0, 0, -0.3)), { palm: V(0, 0, 1), fingers: fd.clone().add(V(0, -0.3, 0)) });
      // 右手：从头后方扶住左肘（这个模型手臂偏短，肘尖低于头顶，右前臂从头顶上方绕过去会穿过头部）
      const E = fig.P('lowerarm01.L');
      const n = V(-0.4, 0.5, -0.8).lerp(V(-0.55, 0.25, -0.8), s).normalize(), C = E.clone().addScaledVector(n, 0.048);
      const fw = V(0.45, 0.85, 0.1).normalize();
      let W = C.clone();
      for (let it = 0; it < 4; it++) {
        fig.arm('R', W, V(-1, 0.35, -0.55), { palm: n.clone().negate(), fingers: fw });
        W.add(C.clone().sub(fig.grip('R').p));
      }
    };
  },
};
