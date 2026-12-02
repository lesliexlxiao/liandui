// 腿部摆动（前后摆，演示左腿）：右侧靠着岩壁，右手掌扶墙，左手叉腰，右腿伸直单腿站稳，上身保持直立。
// a=0 左腿伸直向后摆到最大（髋后伸）；a=1 向前摆到与地面约成 45°（髋屈约 45°），脚尖自然勾起；经过身体正下方时膝盖微屈，脚掠过地面不擦地
import { V, deg, box, mat, floorMat, lerp } from '../engine.js';

// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const MAT = 0.012;
const BACK = deg(-30), FRONT = deg(47); // 整条腿相对竖直向下的角度：向后为负、向前为正
const CLEAR = 0.015;                     // 摆动腿鞋底离垫子的最小距离

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 1.0, pitch: 0.14, radius: 3.6, target: [-0.1, 0.8, 0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.08, 0.12], rear: [Math.PI - 0.5, 0.16] },
  phases: ['准备', '向前摆', '前方最高点', '向后摆'],
  build({ scene, fig }) {
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const fwd = V(0, 0, 1);
    fig.foot('R', fwd); const ankY = MAT + fig.P('foot.R').y - lowest(shoe.R).y;
    const D = (thigh + shin) * 0.996;
    // 站立：右脚在右髋正下方，右腿伸直
    const stand = () => {
      fig.place(V(0, 0.8, 0), fwd, V(0, 1, 0));
      const H = fig.P('upperleg01.R'), A = V(H.x - 0.005, ankY, H.z + 0.015);
      fig.shiftTo('upperleg01.R', V(H.x, ankY + Math.sqrt(D * D - 0.005 ** 2 - 0.015 ** 2), H.z));
      const H2 = fig.P('upperleg01.R');
      fig.leg('R', A.clone().sub(H2).multiplyScalar(thigh / D), A.clone().sub(H2)); fig.foot('R', fwd);
    };
    stand();
    // 右手掌贴墙：手指朝上偏前，掌心朝墙（-X），肘尖朝下
    fig.fingers('R', -0.08, 0.1); fig.fingers('L', 0.2, 0.3);
    const SR = fig.P('upperarm01.R'), WR = SR.clone().add(V(-0.31, -0.13, 0.06));
    const palmR = V(-1, 0, 0), fingR = V(0, 0.92, 0.38).normalize();
    const rightArm = () => fig.arm('R', WR, V(0.1, -1, -0.5), { palm: palmR, fingers: fingR });
    rightArm();
    const wallX = Math.min(...['finger2-3', 'finger3-3', 'finger4-3', 'finger5-3', 'finger3-1', 'wrist'].map((n) => fig.P(n + '.R').x)) - 0.013;
    box(scene, wallX - 0.06, 1.15, 0.0, 0.12, 2.3, 1.8, mat(0x56606b, 0.9, 0.02));
    const hold = [mat(0xd9893d, 0.7, 0.05), mat(0x4f8fbf, 0.7, 0.05), mat(0x7fae5a, 0.7, 0.05)];
    [[0.45, -0.55, 0], [0.9, 0.6, 1], [1.7, -0.35, 2], [1.95, 0.5, 0], [0.25, 0.55, 2]].forEach(([y, z, c]) => box(scene, wallX + 0.02, y, z, 0.05, 0.07, 0.09, hold[c]));
    floorMat(scene, wallX + 0.45, 0.1, 0.8, 1.7);
    const lat = V(1, 0, 0), u = V(0, 1, 0);

    // 左腿：整条腿角度 th，膝关节屈曲 kf（小腿相对大腿向后折），脚尖相对水平面的仰角 ph
    const swing = (th, kf, ph) => {
      const td = V(0, -Math.cos(th), Math.sin(th)), sa = th - kf, sd = V(0, -Math.cos(sa), Math.sin(sa));
      fig.leg('L', td, sd);
      fig.foot('L', V(0, Math.sin(ph), Math.cos(ph)), sd.clone().negate());
    };

    return (a) => {
      stand();
      fig.spine(-deg(1), 0, 0); fig.neck(0);
      fig.scapula('L', -0.03, 0.06); fig.scapula('R', 0, 0);
      rightArm();
      const th = lerp(BACK, FRONT, a);
      // 脚随腿摆动：后摆脚尖朝后下，经过正下方时脚掌接近水平，前摆时脚尖勾起；膝盖顺势微屈，保证不擦地
      const ph = th * 0.95;
      let kf = deg(4) + deg(8) * Math.exp(-(((th - deg(-4)) / deg(16)) ** 2));
      swing(th, kf, ph);
      for (let i = 0; i < 30 && lowest(shoe.L).y < MAT + CLEAR; i++) { kf += deg(1); swing(th, kf, ph); }
      // 左手叉腰
      const Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
      const W = Hm.clone().addScaledVector(lat, 0.185).addScaledVector(u, 0.135).addScaledVector(fwd, -0.035);
      fig.arm('L', W, lat.clone().addScaledVector(fwd, -0.5), { palm: lat.clone().multiplyScalar(-1), fingers: fwd.clone().multiplyScalar(0.75).addScaledVector(u, -0.65) });
    };
  },
};
