// 门框胸大肌拉伸：站在门框中间，面朝 +Z（门洞方向）。双臂上臂抬到与肩同高、手肘约 90°，
// 前臂竖直、掌心贴住两侧门框的正面；左脚向前迈小半步（跨进门洞），右脚在后。
// a=0 身体在门框平面（肩和手肘在同一平面，没有拉伸）；a=1 重心移到前脚、身体保持一条线往前送，
// 胸口穿过门框，前臂留在门框上，胸前和肩前有拉伸感。不耸肩，腰不塌。
import { V, deg, box, mat, M, lerp, smooth } from '../engine.js';

// 两段链（髋-膝-踝）求中间关节：pole 为关节弯曲时突出的方向
function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}

const ANK_Y = 0.068;              // 脚平踩地面时踝关节高度
const FOOT_F = 0.16, FOOT_B = -0.2; // 前脚（左）/后脚（右）踝关节的 z
const HIP_Z = [-0.03, 0.075];     // 髋中点 z：起始 / 重心前移到位
const LEAN = [deg(1), deg(4)];    // 全身略前倾（以迈步、重心前移为主，上身不弯腰前扑）
const ARM_R = 0.034;              // 前臂中心到掌面/前臂贴门框面的距离
const RETRACT = [0.02, 0.13];     // 肩胛后缩
const DOOR_IN = 0.31, POST_W = 0.11, POST_D = 0.12, DOOR_H = 2.02;

export default {
  view: { yaw: 0.5, pitch: 0.38, radius: 4.0, target: [0, 1.05, 0.0] },
  views: { side: [1.3, 0.12], front: [0.08, 0.14], rear: [2.45, 0.25] },
  phases: ['准备', '重心前移', '保持', '放松'],
  build({ scene, fig }) {
    const { thigh, shin, upper, fore } = fig.L;
    const hipX = Math.abs(fig.P('upperleg01.L').x - fig.P('upperleg01.R').x) / 2;
    const AF = V(hipX + 0.005, ANK_Y, FOOT_F), AB = V(-hipX - 0.005, ANK_Y, FOOT_B);
    const reach = (A, H) => A.y + Math.sqrt(Math.max(0, (thigh + shin) ** 2 * 0.985 - (H.z - A.z) ** 2 - (H.x - A.x) ** 2));
    const sides = [['L', 1], ['R', -1]];

    let Zw = 0; // 门框正面（朝向人的一面）的 z
    const body = (s) => {
      const lean = lerp(LEAN[0], LEAN[1], s), u = V(0, Math.cos(lean), Math.sin(lean)), f = V(0, -Math.sin(lean), Math.cos(lean));
      const hz = lerp(HIP_Z[0], HIP_Z[1], s), hy = Math.min(reach(AF, V(hipX, 0, hz)), reach(AB, V(-hipX, 0, hz))) - 0.004;
      fig.place(V(0, hy, hz), f, u);
      fig.spine(0); fig.neck(-lean * 0.8);
      for (const [sd] of sides) fig.scapula(sd, -0.03, lerp(RETRACT[0], RETRACT[1], s));
      // 腿：两脚踩实，前膝随前倾微屈，后腿接近伸直
      for (const [sd, x] of sides) {
        const A = x > 0 ? AF : AB, H = fig.P('upperleg01.' + sd), K = joint2(H, A, thigh, shin, V(x * 0.08, 0, 1));
        fig.leg(sd, K.clone().sub(H), A.clone().sub(K)); fig.foot(sd, V(x * 0.1, 0, 1));
      }
    };
    body(0);
    Zw = fig.P('upperarm01.L').z + ARM_R;

    // 门框：两根立柱 + 横梁（只搭门框，不搭整面墙，方便看清身体）
    const wood = mat(0x8a7158, 0.72, 0.02);
    for (const x of [-1, 1]) box(scene, x * (DOOR_IN + POST_W / 2), DOOR_H / 2, Zw + POST_D / 2, POST_W, DOOR_H, POST_D, wood);
    box(scene, 0, DOOR_H + 0.05, Zw + POST_D / 2, 2 * (DOOR_IN + POST_W), 0.1, POST_D, wood);
    box(scene, 0, 0.006, Zw + POST_D / 2, 2 * DOOR_IN, 0.012, POST_D, M.dark); // 门槛

    fig.fingers('L', -0.05, 0.15); fig.fingers('R', -0.05, 0.15);
    return (a) => {
      const s = smooth(0, 1, a);
      body(s);
      for (const [sd, x] of sides) {
        // 上臂水平，手肘落在门框正面（前臂贴住门框）；身体前移时上臂向后打开
        const S = fig.P('upperarm01.' + sd), dz = Math.max(-0.95, (Zw - ARM_R - S.z) / upper);
        const E = S.clone().add(V(x * Math.sqrt(1 - dz * dz) * upper, 0.005, dz * upper));
        const W = E.clone().add(V(0, fore, 0));
        fig.arm(sd, W, E.clone().sub(S), { palm: V(0, 0, 1), fingers: V(0, 1, 0) });
      }
    };
  },
};
