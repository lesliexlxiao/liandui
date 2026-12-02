// 侧卧哑铃外旋（演示左臂）：右侧卧在垫子上（头朝 +Z，胸口朝 +X，左侧朝上），右臂伸过头顶贴地当枕头，
// 双腿屈髋屈膝叠放。左手握轻哑铃，左上臂贴住身体侧面，肘和腰之间夹一条卷起的毛巾，手肘 90°。
// a=0 前臂横在腹前、哑铃靠近地面 → a=1 以上臂为轴把前臂向上转到接近竖直；上臂始终不离开身体
import { V, deg, mesh, M, mat, dumbbell, setAlong, floorMat, lerp, smooth } from '../engine.js';
const T = window.THREE;

const HIP_Y = 0.165;          // 侧卧时两髋中点高度（髋外侧压在垫子上）
const TILT = deg(6);          // 肩比髋宽：躯干朝头的方向略抬高，让下侧肩膀压在垫子上
const NECK_SIDE = deg(10);    // 头向下侧（右侧）略偏，枕在右上臂上
const PHI0 = deg(140), PHI1 = deg(8); // 前臂与“竖直向上”的夹角：起始（朝前下方） → 终点（接近竖直）

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: -1.0, pitch: 0.78, radius: 2.4, target: [0.08, 0.22, 0.15] },
  views: { side: [Math.PI - 0.3, 0.6], front: [1.25, 0.32], rear: [-Math.PI / 2, 0.3] },
  phases: ['准备', '向上外旋', '顶端', '慢慢转回'],
  build({ scene, fig }) {
    floorMat(scene, 0.05, 0.1, 0.85, 2.1);
    // 卷起的毛巾（夹在左肘与腰之间）
    const towel = mesh(new T.CylinderGeometry(0.032, 0.032, 0.13, 20), mat(0x6f9a94, 0.95, 0), scene);
    const db = dumbbell(scene, 0.033);
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.25, 0.3);

    const pose = () => {
      fig.place(V(0, HIP_Y, 0), V(1, 0, 0), V(0, Math.sin(TILT), Math.cos(TILT)));
      fig.spine(deg(4));
      for (const n of ['neck01', 'neck02']) fig.byName[n].quaternion.setFromEuler(new T.Euler(deg(3), 0, NECK_SIDE * 0.5));
      fig.update();
      // 腿：屈髋约 45°、屈膝约 70°，左腿叠在右腿上
      for (const [s, dy] of [['R', -0.12], ['L', -0.28]]) {
        const th = V(Math.sin(deg(45)), dy, -Math.cos(deg(45))).normalize();
        const sh = V(Math.sin(deg(-25)), dy * 0.3, -Math.cos(deg(-25))).normalize();
        fig.leg(s, th, sh);
        const fw = V(1, 0, 0).addScaledVector(sh, -sh.x).normalize().addScaledVector(sh, 0.35).normalize();
        fig.foot(s, fw, sh.clone().negate());
      }
      fig.scapula('L', -0.02, 0.06); fig.scapula('R', 0.12, -0.05);
    };

    return (a) => {
      pose();
      // 右臂：伸过头顶贴着垫子，头枕在上臂上
      const SR = fig.P('upperarm01.R');
      fig.arm('R', V(SR.x + 0.06, 0.055, SR.z + 0.5), V(-0.2, -1, 0.1), { palm: V(0.3, 1, 0), fingers: V(0.1, -0.05, 1) });
      // 左上臂：贴着身体侧面指向脚，肘下垫毛巾；前臂在与上臂垂直的平面内转动
      const S = fig.P('upperarm01.L');
      const h = V(0.06, 0.0, -1).normalize();
      const E = S.clone().addScaledVector(h, fig.L.upper);
      const f0 = V(1, 0, 0).addScaledVector(h, -h.x).normalize();        // 前臂朝前（胸口方向）
      const u0 = V().crossVectors(h, f0).normalize(); if (u0.y < 0) u0.negate(); // 前臂朝上
      const phi = lerp(PHI0, PHI1, smooth(0, 1, a));
      const F = u0.clone().multiplyScalar(Math.cos(phi)).addScaledVector(f0, Math.sin(phi));
      const W = E.clone().addScaledVector(F, fig.L.fore);
      const palm = f0.clone().multiplyScalar(Math.cos(phi)).addScaledVector(u0, -Math.sin(phi)); // 起始掌心朝肚子 → 顶端朝前
      fig.arm('L', W, E.clone().sub(S), { palm });
      const g = fig.grip('L');
      const c = g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275);
      setAlong(db, c.clone().addScaledVector(g.ac, -0.012), g.ac);
      fig.thumbTo('L', c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      // 毛巾：在肘关节内侧下方、横向（前后方向）垫住
      const Ep = fig.P('lowerarm01.L');
      towel.position.copy(Ep).add(V(0.005, -0.062, 0.035));
      towel.rotation.set(0, 0, Math.PI / 2);
    };
  },
};
