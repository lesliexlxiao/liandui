// 绳索转体（伐木，演示从右上往左下）：侧对绳索塔，滑轮在高位（身体右上方）；双手合握单手柄，手臂基本伸直。
// a=0 手柄在右肩上方；a=1 靠躯干旋转和重心左移，把手柄斜向拉到左髋外侧下方；髋和肩一起转，右脚以前脚掌为轴转动、脚跟抬起
import { V, deg, box, rod, mesh, M, weightStack, placeRod, lerp, smooth } from '../engine.js';
const T = window.THREE;

// 两段链（髋-膝-踝）求中间关节：pole 为关节弯曲时突出的方向
function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}
// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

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

const FX = 0.19;                        // 双脚踝离中线的距离（比肩略宽）
const PHI0 = deg(-45), PHI1 = deg(45);  // 髋、肩整体朝向（负 = 转向右边的绳索塔）
const HEEL = deg(38);                   // a=1 右脚跟抬起角度
const PIVOT = deg(50);                  // a=1 右脚以前脚掌为轴向内转的角度
// 手柄相对两肩中点的位置：[向右, 向上, 向前]（随肩一起转）
const H0 = [0.12, 0.25, 0.38], H1 = [-0.12, -0.45, 0.24];

export default {
  view: { yaw: 0.45, pitch: 0.12, radius: 4.4, target: [-0.3, 1.05, 0.1] },
  views: { side: [Math.PI / 2, 0.1], front: [0.02, 0.14], rear: [Math.PI - 0.5, 0.2] },
  phases: ['准备', '转体下拉', '底部停顿', '慢慢还原'],
  build({ scene, fig }) {
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    fig.place(V(0, 0.8, 0)); fig.foot('L', V(0, 0, 1)); const ankY = fig.P('foot.L').y - lowest(shoe.L).y;
    const toeL = V(0.2, 0, 1).normalize(), AL = V(FX, ankY, 0);
    // 右脚：朝向（yaw 向内转、脚跟抬起 psi）；以前脚掌着地点为轴
    const rDirs = (g, psi) => [V(Math.sin(g) * Math.cos(psi), -Math.sin(psi), Math.cos(g) * Math.cos(psi)), V(Math.sin(g) * Math.sin(psi), Math.cos(psi), Math.cos(g) * Math.sin(psi))];
    const ballLocal = V(0.004, -0.073, 0.13); // 鞋底前脚掌处（鞋子局部坐标）
    const ballOff = (dirs) => { fig.foot('R', ...dirs); return shoe.R.localToWorld(ballLocal.clone()).sub(fig.P('foot.R')); };
    const g0 = deg(-12), AR0 = V(-FX, ankY, 0), BALL = AR0.clone().add(ballOff(rDirs(g0, 0)));
    const rFoot = (a) => { const k = smooth(0.15, 1, a); return rDirs(lerp(g0, PIVOT, k), HEEL * k); };

    const TX = -1.0, tw = cableTower(scene, TX, 2.0);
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
      const phi = lerp(PHI0, PHI1, a), f = V(Math.sin(phi), 0, Math.cos(phi));
      // 重心从右脚移到左脚，最低处微微屈膝
      fig.place(V(lerp(-0.05, 0.07, a), lerp(0.785, 0.755, a) - 0.012 * Math.sin(Math.PI * a), lerp(0.0, 0.02, a)), f, V(0, 1, 0));
      fig.spine(lerp(-deg(3), deg(12), a), 0, lerp(-deg(8), deg(10), a)); // 肩和髋同向转，肩稍多一点；底部轻微含胸
      fig.neck(lerp(-deg(4), deg(16), a), lerp(-deg(6), deg(6), a));
      fig.scapula('L', 0.12 * (1 - a), -0.16 * (1 - a) + 0.04 * a);
      fig.scapula('R', 0.08 * (1 - a), 0.04 * (1 - a) - 0.18 * a);
      // 腿：左脚踩实不动；右脚以前脚掌为轴转、脚跟抬起
      const rd = rFoot(a), AR = BALL.clone().sub(ballOff(rd));
      for (const [s, A, pole] of [['L', AL, toeL.clone().add(f).normalize()], ['R', AR, rd[0].clone().setY(0).normalize().add(f).normalize()]]) {
        const Hp = fig.P('upperleg01.' + s), K = joint2(Hp, A, thigh, shin, pole);
        fig.leg(s, K.clone().sub(Hp), A.clone().sub(K));
      }
      fig.foot('L', toeL); fig.foot('R', ...rd);
      // 手柄位置：在随肩转动的坐标系里，从右上斜向左下
      const SL = fig.P('upperarm01.L'), SR = fig.P('upperarm01.R'), Sm = SL.clone().add(SR).multiplyScalar(0.5);
      const rr = SR.clone().sub(SL).setY(0).normalize(), uu = V(0, 1, 0), ff = V().crossVectors(uu, rr);
      const hl = H0.map((v, i) => lerp(v, H1[i], a)); hl[2] += 0.12 * Math.sin(Math.PI * a); // 中段手柄离身体更远，手臂保持基本伸直，走弧线
      const Hp = Sm.clone().addScaledVector(rr, hl[0]).addScaledVector(uu, hl[1]).addScaledVector(ff, hl[2]);
      const toC = tw.center.clone().sub(Hp).normalize();
      const fwOf = (S) => { const d = Hp.clone().sub(S); return d.addScaledVector(toC, -d.dot(toC)).normalize(); };
      // 左手握住握杆，掌心朝向钢索；右手从钢索一侧包住左手；手臂基本伸直，肘尖朝下
      hold('L', Hp, V(0, -1, 0).addScaledVector(ff, -0.3), { palm: toC, fingers: fwOf(SL) });
      const gL = fig.grip('L'), axis = gL.ac.clone().addScaledVector(toC, -gL.ac.dot(toC)).normalize();
      hold('R', Hp.clone().addScaledVector(toC, 0.05), V(0, -1, 0).addScaledVector(ff, -0.3), { palm: toC.clone().negate(), fingers: fwOf(SR) });
      fig.thumbTo('L', Hp.clone().addScaledVector(axis, 0.07).addScaledVector(toC, 0.012));
      const Hg = gL.p.clone().addScaledVector(gL.fw, 0.012).addScaledVector(gL.palm, 0.004);
      handle.position.copy(Hg);
      handle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(toC, axis, V().crossVectors(toC, axis)));
      const ring = V(0.152, 0, 0).applyQuaternion(handle.quaternion).add(Hg);
      const d = ring.clone().sub(tw.center); tw.pulley.rotation.y = Math.atan2(-d.z, d.x);
      const ca = tw.center.clone().add(d.clone().normalize().multiplyScalar(0.045));
      placeRod(cable, ca, ring);
      const L = ca.distanceTo(ring); if (rest === null) rest = L;
      tw.stack.set(0.06 + Math.max(0, L - rest) * 0.35);
      placeRod(stackCable, V(tw.stackX, tw.stack.topY(), 0), V(tw.stackX, tw.top - 0.02, 0));
    };
    update(0);
    return update;
  },
};
