// 站姿髋关节绕环（演示左腿）：右侧靠着岩壁，右手掌扶墙，左手叉腰，右腿伸直单腿站稳，上身直立。
// a=0 左腿屈膝抬到身体前方、大腿接近髋的高度；a=1 以髋为轴把膝盖向外打开（“开门”），转到身体侧面，小腿自然下垂
import { V, deg, box, mat, floorMat, lerp } from '../engine.js';

// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const MAT = 0.012;
const AZ1 = deg(78);              // a=1 大腿水平方向从正前方向外转开的角度
const EL0 = deg(6), EL1 = deg(16); // 大腿低于水平的角度（前方 → 侧面）
const LIFT = deg(5);              // 绕环过程中膝盖顺势再抬高一点

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 0.62, pitch: 0.16, radius: 3.6, target: [-0.1, 0.85, 0.05] },
  views: { side: [Math.PI / 2, 0.1], front: [0.08, 0.12], rear: [Math.PI - 0.5, 0.16] },
  phases: ['准备', '向外打开', '侧面', '收回前方'],
  build({ scene, fig }) {
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const fwd = V(0, 0, 1);
    fig.foot('R', fwd); const ankY = MAT + fig.P('foot.R').y - lowest(shoe.R).y;
    const D = (thigh + shin) * 0.996;
    // 站立：两髋中点在原点正上方，右脚在右髋正下方
    const stand = () => {
      fig.place(V(0, 0.8, 0), fwd, V(0, 1, 0));
      const H = fig.P('upperleg01.R'), A = V(H.x - 0.005, ankY, H.z + 0.015);
      fig.shiftTo('upperleg01.R', V(H.x, ankY + Math.sqrt(D * D - 0.005 ** 2 - 0.015 ** 2), H.z));
      const H2 = fig.P('upperleg01.R');
      fig.leg('R', A.clone().sub(H2).multiplyScalar(thigh / D), A.clone().sub(H2)); fig.foot('R', fwd);
      return A;
    };
    stand();
    // 右手掌贴墙：手指朝上偏前，掌心朝墙（-X），肘尖朝下
    fig.fingers('R', -0.08, 0.1); fig.fingers('L', 0.2, 0.3);
    const SR = fig.P('upperarm01.R'), WR = SR.clone().add(V(-0.31, -0.13, 0.08));
    const palmR = V(-1, 0, 0), fingR = V(0, 0.92, 0.38).normalize();
    const rightArm = () => fig.arm('R', WR, V(0.1, -1, -0.5), { palm: palmR, fingers: fingR });
    rightArm();
    const wallX = Math.min(...['finger2-3', 'finger3-3', 'finger4-3', 'finger5-3', 'finger3-1', 'wrist'].map((n) => fig.P(n + '.R').x)) - 0.013;
    // 岩壁：墙面在 x=wallX，几个岩点做装饰（离手远一点）
    box(scene, wallX - 0.06, 1.15, 0.0, 0.12, 2.3, 1.8, mat(0x56606b, 0.9, 0.02));
    const hold = [mat(0xd9893d, 0.7, 0.05), mat(0x4f8fbf, 0.7, 0.05), mat(0x7fae5a, 0.7, 0.05)];
    [[0.45, -0.55, 0], [0.9, 0.6, 1], [1.7, -0.35, 2], [1.95, 0.5, 0], [0.25, 0.55, 2]].forEach(([y, z, c]) => box(scene, wallX + 0.02, y, z, 0.05, 0.07, 0.09, hold[c]));
    floorMat(scene, wallX + 0.45, 0.05, 0.8, 1.4);
    const lat = V(1, 0, 0), u = V(0, 1, 0);

    return (a) => {
      stand();
      fig.spine(-deg(2), 0, 0); fig.neck(0);
      fig.scapula('L', -0.03, 0.06); fig.scapula('R', 0, 0);
      rightArm();
      // 左腿：大腿从正前方绕髋向外转到侧面，小腿自然下垂（打开时脚略向内收 = 髋外旋）
      const az = lerp(0, AZ1, a), el = lerp(EL0, EL1, a) - LIFT * Math.sin(Math.PI * a);
      const td = V(Math.sin(az) * Math.cos(el), -Math.sin(el), Math.cos(az) * Math.cos(el));
      const sd = V(-0.16 * a, -1, -0.08 * (1 - a)).normalize();
      fig.leg('L', td, sd);
      fig.foot('L', V(0.25 * a, -0.35, 1), V(0, 1, 0.3));
      // 左手叉腰
      const Hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5);
      const W = Hm.clone().addScaledVector(lat, 0.185).addScaledVector(u, 0.135).addScaledVector(fwd, -0.035);
      fig.arm('L', W, lat.clone().addScaledVector(fwd, -0.5), { palm: lat.clone().multiplyScalar(-1), fingers: fwd.clone().multiplyScalar(0.75).addScaledVector(u, -0.65) });
    };
  },
};
