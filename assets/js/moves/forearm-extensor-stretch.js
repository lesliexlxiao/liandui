// 前臂伸肌拉伸（攀岩后，演示左手）：站直，左臂向前平举、手肘伸直、掌心朝下；
// 手腕向下屈，手指朝地；右手横着按在左手手背上（右手拇指朝上），把左手往下、往身体方向压。
// a=0 手腕放松（手大致顺着前臂）→ a=1 拉伸到位（手腕屈约 75°，左手掌心朝向身体）
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 0.8, pitch: 0.3, radius: 2.3, target: [0.02, 1.05, 0.22] },
  views: { side: [Math.PI / 2, 0.06], front: [0.25, 0.1], rear: [Math.PI - 0.6, 0.16] },
  phases: ['准备', '拉开', '保持', '放松'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.83, 0));
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; fig.leg(s, V(x * 0.045, -1, 0.02), V(x * 0.01, -1, -0.02)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand();
    floorMat(scene, 0, 0.05, 1.0, 1.2);
    const reach = (fig.L.upper + fig.L.fore) * 0.99;
    const D = V(-0.3, -0.22, 1).normalize();          // 左臂方向：向前、偏向身体中线、略低于肩（右手才够得着）
    const base = Math.atan2(D.y, Math.hypot(D.x, D.z));
    let Wr = null;                                    // 右手腕目标（迭代修正）
    const TW = deg(10);                               // 上身略向左转，右肩稍微往前

    return (a) => {
      const k = smooth(0, 1, a);
      stand();
      fig.spine(0, 0, TW); fig.neck(deg(6), -TW);
      fig.scapula('L', -deg(3), 0); fig.scapula('R', -deg(3), -deg(10));
      // 左臂：伸直，掌心朝下；手腕从放松屈到手指朝地
      const S = fig.P('upperarm01.L'), W = S.clone().addScaledVector(D, reach);
      const th = lerp(deg(8), deg(76), k), phi = base - th;
      const hz = V(D.x, 0, D.z).normalize();
      const fw = hz.clone().multiplyScalar(Math.cos(phi)).setY(Math.sin(phi));
      const palm = hz.clone().multiplyScalar(Math.sin(phi)).setY(-Math.cos(phi));
      fig.arm('L', W, V(0.6, -0.2, -1), { fingers: fw, palm });
      fig.fingers('L', lerp(0.25, 0.4, k), 0.35);
      fig.update();

      // 右手：掌心贴住左手手背（掌骨中段），右手手指横着指向左手小指一侧，略弯搭住边缘
      const gL = fig.grip('L');
      const lfw = fig.P('finger3-1.L').sub(fig.P('wrist.L')).normalize();
      const back = gL.palm.clone().negate();
      const Q = fig.P('wrist.L').lerp(fig.P('finger3-1.L'), 0.62).addScaledVector(back, 0.013);
      const rf = V().crossVectors(lfw, gL.palm).normalize(); if (rf.x < 0) rf.negate();
      const rpalm = gL.palm.clone();
      if (!Wr) Wr = Q.clone().addScaledVector(rf, -0.09);
      const setR = () => { fig.arm('R', Wr, V(-1, -0.6, -0.3), { fingers: rf, palm: rpalm }); fig.fingers('R', 0.3, 0.15); fig.update(); };
      for (let it = 0; it < 4; it++) {
        setR();
        const gR = fig.grip('R');
        const C = fig.P('finger3-1.R').lerp(fig.P('wrist.R'), 0.35).addScaledVector(gR.palm, 0.012);
        Wr.add(Q.clone().sub(C));
      }
      setR();
    };
  },
};
