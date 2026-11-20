// Pallof 抗旋转推（演示绳索在身体右侧）：侧对绳索塔站立，滑轮约在胸口高度；双手握单手柄贴在胸口正前方，
// 双脚与肩同宽、微屈膝。a=0 手柄在胸前；a=1 双臂向正前方推直，躯干全程正对前方，不被绳索拉着转
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp } from '../engine.js';
const T = window.THREE;

// 绳索塔：立柱在 x=TX，滑轮高度 pulleyY；返回 { stack, pulley(滑轮组，可绕竖直轴转向手柄), center, stackX }
function cableTower(scene, TX, pulleyY) {
  const SX = TX - 0.3, top = 2.2;
  box(scene, TX - 0.14, 0.03, 0, 0.62, 0.06, 0.72, M.dark); // 底座
  for (const z of [-0.27, 0.27]) box(scene, SX, top / 2, z, 0.07, top, 0.07); // 配重框架立柱
  box(scene, SX, top + 0.03, 0, 0.09, 0.07, 0.62); box(scene, (SX + TX) / 2, top + 0.03, 0, TX - SX + 0.08, 0.07, 0.09); // 顶梁
  const g = new T.Group(); g.position.set(SX, 0, 0); g.rotation.y = Math.PI / 2; scene.add(g);
  const stack = weightStack(g, 0, 0, 12, 3);
  box(scene, TX, top / 2, 0, 0.075, top, 0.075); // 可调滑轮立柱
  for (let y = 0.35; y < top - 0.1; y += 0.1) box(scene, TX + 0.039, y, 0, 0.004, 0.018, 0.03, M.dark); // 调节孔
  box(scene, TX + 0.03, pulleyY + 0.07, 0, 0.11, 0.17, 0.11); // 滑车
  const pin = rod(scene, [TX + 0.085, pulleyY + 0.11, 0], [TX + 0.13, pulleyY + 0.11, 0], 0.012, M.rubber); pin.castShadow = false;
  const pulley = new T.Group(); pulley.position.set(TX + 0.1, pulleyY, 0); scene.add(pulley);
  const wheel = mesh(new T.CylinderGeometry(0.045, 0.045, 0.025, 24), M.rubber, pulley); wheel.rotation.x = Math.PI / 2;
  for (const z of [-0.02, 0.02]) box(pulley, -0.01, 0.025, z, 0.08, 0.09, 0.006);
  rod(scene, [TX + 0.055, pulleyY + 0.04, 0], [TX + 0.055, top - 0.02, 0], 0.0035); // 立柱里走的钢索
  rod(scene, [TX + 0.055, top - 0.02, 0], [SX, top - 0.02, 0], 0.0035);
  return { stack, pulley, center: V(TX + 0.1, pulleyY, 0), stackX: SX, top };
}
// 单手柄（D 形把手）：局部 Y 为握杆方向，局部 +X 指向钢索
function dHandle(scene) {
  const h = new T.Group(); scene.add(h);
  rod(h, [0, -0.07, 0], [0, 0.07, 0], 0.014, M.rubber);
  for (const s of [-1, 1]) { rod(h, [0, s * 0.077, 0], [0.075, s * 0.077, 0], 0.006, M.chrome); rod(h, [0.075, s * 0.077, 0], [0.14, 0, 0], 0.006, M.chrome); }
  const ring = mesh(new T.TorusGeometry(0.014, 0.004, 8, 16), M.chrome, h); ring.position.set(0.152, 0, 0);
  return h;
}

export default {
  view: { yaw: 0.62, pitch: 0.14, radius: 4.0, target: [-0.35, 0.95, 0.15] },
  views: { side: [Math.PI / 2, 0.1], front: [0.02, 0.12], rear: [Math.PI - 0.5, 0.2] },
  phases: ['准备', '推出', '停住不转', '收回'],
  build({ scene, fig }) {
    const stand = () => {
      fig.place(V(0, 0.85, 0));
      for (const [s, x] of [['L', 1], ['R', -1]]) { fig.leg(s, V(x * 0.13, -0.97, 0.13), V(x * 0.03, -0.99, -0.1)); fig.foot(s, V(x * 0.1, 0, 1)); }
      const f = fig.P('foot.L'); fig.shiftTo('foot.L', V(f.x, 0.068, f.z));
    };
    stand(); fig.spine(0); fig.neck(0);
    const Sl = fig.P('upperarm01.L'), Sr = fig.P('upperarm01.R');
    const chestY = Sl.y - 0.08, z0 = Sl.z + 0.21, armR = (fig.L.upper + fig.L.fore) * 0.985;
    const z1 = Sl.z + Math.sqrt(armR * armR - 0.12 * 0.12 - 0.07 * 0.07) + 0.075; // 握点在手腕前约 7cm
    const TX = -0.95, tw = cableTower(scene, TX, chestY);
    const handle = dHandle(scene);
    const cable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038), stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);
    fig.fingers('L', 0.85, 0.65); fig.fingers('R', 0.75, 0.5);
    const hold = (s, target, pole, h) => {
      let w = target.clone();
      for (let i = 0; i < 5; i++) { fig.arm(s, w, pole, h); w.add(target.clone().sub(fig.grip(s).p)); }
      fig.arm(s, w, pole, h);
    };
    let rest = null;

    const update = (a) => {
      stand();
      fig.spine(0); fig.neck(0); // 躯干、头正对前方，不随绳索转
      fig.scapula('L', -0.03, 0.04 - 0.08 * a); fig.scapula('R', -0.03, 0.04 - 0.08 * a);
      const Hp = V(-0.012, chestY, lerp(z0, z1, a)); // 手柄握杆中心（略偏向绳索一侧，两手合握在胸口正前方）
      const toC = tw.center.clone().sub(Hp).setY(0).normalize();
      // 左手（离绳索远的一侧）握住握杆，掌心朝向绳索；右手从绳索一侧包住左手
      const fwOf = (S) => Hp.clone().sub(S).addScaledVector(toC, -Hp.clone().sub(S).dot(toC)).normalize();
      hold('L', Hp, V(0.5, -1, -0.4 + 0.3 * a), { palm: toC, fingers: fwOf(fig.P('upperarm01.L')) });
      const gL = fig.grip('L'), axis = gL.ac.clone().addScaledVector(toC, -gL.ac.dot(toC)).normalize();
      hold('R', Hp.clone().addScaledVector(toC, 0.05), V(-0.5, -1, -0.4 + 0.3 * a), { palm: toC.clone().negate(), fingers: fwOf(fig.P('upperarm01.R')) });
      fig.thumbTo('L', Hp.clone().addScaledVector(axis, 0.07).addScaledVector(toC, 0.012));
      // 手柄：握杆在左手掌心，D 形框指向绳索
      const Hg = gL.p.clone().addScaledVector(gL.fw, 0.012).addScaledVector(gL.palm, 0.004); // 握杆落在指根前方，被手指包住
      handle.position.copy(Hg);
      handle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(toC, axis, V().crossVectors(toC, axis)));
      const ring = V(0.152, 0, 0).applyQuaternion(handle.quaternion).add(Hg);
      // 滑轮转向手柄，钢索从滑轮边缘连到手柄挂环
      const d = ring.clone().sub(tw.center); tw.pulley.rotation.y = Math.atan2(-d.z, d.x);
      const ca = tw.center.clone().add(d.clone().normalize().multiplyScalar(0.045));
      placeRod(cable, ca, ring);
      const L = ca.distanceTo(ring); if (rest === null) rest = L;
      tw.stack.set(0.08 + Math.max(0, L - rest) * 0.5); // 站开后配重已离开底座
      placeRod(stackCable, V(tw.stackX, tw.stack.topY(), 0), V(tw.stackX, tw.top - 0.02, 0));
    };
    update(0);
    return update;
  },
};
