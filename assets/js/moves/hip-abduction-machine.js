// 坐姿髋外展：髋外展 / 内收两用机。坐在座椅上，背贴靠背，双手握座椅两侧把手；
// 髋、膝约 90°，双脚踩在随摆臂一起转动的脚踏上；双膝外侧贴住两块腿垫。
// a=0 双腿并拢 → a=1 双腿绕髋关节（竖直轴）向两侧打开到约每侧 35°，上身不动。
// buildMachine 也给坐姿髋内收（hip-adduction-machine.js）用：mode='add' 时腿垫换到膝盖内侧。
import { V, deg, box, rod, mesh, M, weightStack, placeRod, smooth } from '../engine.js';
const T = window.THREE;

// 物体（含子网格）所有顶点在 dir 方向上的最小投影
function minDot(obj, dir) {
  let m = Infinity; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); m = Math.min(m, v.dot(dir)); } });
  return m;
}
const rotY = (v, ang) => v.clone().applyAxisAngle(V(0, 1, 0), ang);

const SEAT = 0.58;           // 座垫顶面高度
const LEAN = deg(10);        // 靠背后仰
const KR = 0.056;            // 膝部半宽（腿垫贴住的位置）
const PADT = 0.05;           // 腿垫厚度
export const OPEN = deg(36); // 打开到底（每侧）

// mode: 'abd' 外展（腿垫在膝外侧）/ 'add' 内收（腿垫在膝内侧）
// 返回 { update(open)、closed }：open 为每侧打开角（弧度，向外为正），closed 为腿并拢 / 夹紧时的角度
export function buildMachine(scene, fig, mode = 'abd') {
  const inner = mode === 'add';
  const sides = [['L', 1], ['R', -1]];
  const HIP = V(0, SEAT + 0.09, 0);
  const upD = V(0, Math.cos(LEAN), -Math.sin(LEAN)), fwD = V(0, Math.sin(LEAN), Math.cos(LEAN));
  const thigh0 = V(0, -0.04, 1).normalize(), shin0 = V(0, -1, 0.1).normalize();
  fig.fingers('L', 0.9, 0.6); fig.fingers('R', 0.9, 0.6);
  const hipJ = {};
  const sit = (open) => {
    fig.place(HIP, fwD, upD);
    fig.spine(-deg(4)); fig.neck(deg(6));
    for (const [sd] of sides) fig.scapula(sd, -0.03, 0.06);
    for (const [sd, x] of sides) {
      const ang = x * open[sd];
      fig.leg(sd, rotY(thigh0, ang), rotY(shin0, ang));
      fig.foot(sd, rotY(V(x * 0.12, 0, 1), ang), V(0, 1, 0));
      hipJ[sd] = fig.P('upperleg01.' + sd);
    }
  };
  sit({ L: 0, R: 0 });
  const t = fig.L.thigh, hx = Math.abs(hipJ.L.x);
  const kneeAt = (o) => hx + t * Math.cos(Math.asin(thigh0.y)) * Math.sin(o); // 膝中心 x（|x|）
  // 并拢 / 夹紧的角度：外展机两膝之间留约 1.5 cm；内收机两块腿垫在中间相碰
  const target = inner ? KR + PADT + 0.004 : KR + 0.008;
  let closed = 0; for (let i = 0; i < 30; i++) closed += (target - kneeAt(closed)) / t;

  /* ---------- 量身体 ---------- */
  const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
  const boneOf = []; for (let i = 0; i < pos.count; i += 2) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } boneOf.push([i, body.skeleton.bones[bi].name]); }
  const trunk = boneOf.filter(([, n]) => !/arm|wrist|finger|metacarpal|lowerleg|foot|toe|head|neck|eye|jaw|tongue|teeth|upperleg/.test(n)).map(([i]) => i);
  const seatV = boneOf.filter(([, n]) => !/arm|wrist|finger|metacarpal|lowerleg|foot|toe|head|neck|eye|jaw|tongue|teeth/.test(n)).map(([i]) => i);
  const tmp = V();
  const minAlong = (idx, dir, filt) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (filt && !filt(tmp)) continue; const d = tmp.clone().sub(HIP).dot(dir); if (d < m) m = d; } return m; };
  sit({ L: closed, R: closed });
  const backOff = minAlong(trunk, fwD, (p) => p.clone().sub(HIP).dot(upD) > 0.05);
  const seatY = HIP.y + minAlong(seatV, V(0, 1, 0), (p) => p.z < HIP.z + 0.16);
  const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
  const soleY = Math.min(minDot(shoe.L, V(0, 1, 0)), minDot(shoe.R, V(0, 1, 0)));

  /* ---------- 座椅、靠背、机架、配重 ---------- */
  const seatZ0 = HIP.z + backOff - 0.02, seatZ1 = HIP.z + 0.27;
  box(scene, 0, seatY - 0.04, (seatZ0 + seatZ1) / 2, 0.44, 0.08, seatZ1 - seatZ0, M.pad);
  box(scene, 0, seatY - 0.1, (seatZ0 + seatZ1) / 2, 0.36, 0.04, seatZ1 - seatZ0 - 0.04);
  const back = new T.Group(); scene.add(back);
  back.position.copy(HIP).addScaledVector(fwD, backOff).addScaledVector(upD, -0.06); back.quaternion.setFromAxisAngle(V(1, 0, 0), -LEAN);
  box(back, 0, 0.36, -0.04, 0.42, 0.66, 0.08, M.pad); box(back, 0, 0.36, -0.1, 0.3, 0.6, 0.04);
  const colZ = back.position.z - 0.28;
  box(scene, 0, 0.7, colZ, 0.1, 1.4, 0.1); // 立柱
  rod(scene, [0, seatY - 0.12, seatZ0 + 0.05], [0, seatY - 0.12, colZ], 0.03, M.graphite);
  rod(scene, back.position.clone().add(V(0, 0.3, -0.12)), V(0, back.position.y + 0.3, colZ), 0.025, M.graphite);
  box(scene, 0, (seatY - 0.14) / 2 + 0.03, (seatZ0 + seatZ1) / 2 - 0.05, 0.08, seatY - 0.14, 0.08); // 座椅支柱
  // 底座
  box(scene, 0, 0.03, (colZ - 0.45 + HIP.z + 0.75) / 2, 0.12, 0.06, HIP.z + 0.75 - colZ + 0.45, M.dark);
  box(scene, 0, 0.03, colZ, 0.8, 0.06, 0.12, M.dark); box(scene, 0, 0.03, HIP.z + 0.68, 0.9, 0.06, 0.1, M.dark);
  // 配重片在靠背后方
  const stackZ = colZ - 0.3, stack = weightStack(scene, 0, stackZ, 10, 3);
  box(scene, 0, 1.4, stackZ, 0.42, 0.06, 0.24, M.graphite); box(scene, 0, 0.1, stackZ, 0.42, 0.06, 0.26, M.dark);
  box(scene, 0, 1.4, (stackZ + colZ) / 2, 0.08, 0.06, colZ - stackZ, M.graphite);
  const stackCable = rod(scene, [0, 0, 0], [0, 1, 0], 0.0038);

  /* ---------- 两侧把手：座椅两侧、髋部旁边 ---------- */
  const handles = {};
  const pole = (x) => V(x * 0.5, -0.1, -1);
  for (const [sd, x] of sides) {
    const C = V(x * 0.29, seatY + 0.03, HIP.z + 0.06);
    const palm = V(-x, 0, 0);
    let W = C.clone().add(V(0, 0.08, 0));
    for (let it = 0; it < 5; it++) { fig.arm(sd, W, pole(x), { palm }); const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022); W.add(C.clone().sub(c)); }
    fig.arm(sd, W, pole(x), { palm });
    const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022);
    const a1 = c.clone().addScaledVector(g.ac, 0.07), a2 = c.clone().addScaledVector(g.ac, -0.07);
    rod(scene, a1, a2, 0.017, M.rubber);
    const rear = a1.z < a2.z ? a1 : a2, re = rear.clone().addScaledVector(rear.clone().sub(c).normalize(), 0.03);
    rod(scene, rear, re, 0.019, M.graphite);
    const foot = V(re.x * 0.75, seatY - 0.08, re.z);
    rod(scene, re, foot, 0.018, M.graphite); rod(scene, foot, V(0, seatY - 0.08, re.z), 0.018, M.graphite);
    handles[sd] = { W: W.clone(), c, palm };
  }

  /* ---------- 摆臂：竖直转轴过髋关节，带腿垫和脚踏，起始角 = closed ---------- */
  const arms = {};
  sit({ L: 0, R: 0 });
  const armY = seatY - 0.16;
  for (const [sd, x] of sides) {
    const P = V(hipJ[sd].x, 0, hipJ[sd].z);
    const g = new T.Group(); scene.add(g); g.position.copy(P);
    arms[sd] = g;
    // 转轴：从底座立到座椅下方
    rod(scene, V(P.x, 0.06, P.z), V(P.x, armY + 0.03, P.z), 0.03, M.graphite);
    const hub = mesh(new T.CylinderGeometry(0.045, 0.045, 0.07, 24), M.chrome, scene); hub.position.set(P.x, armY, P.z);
    // 以下在“腿朝正前方（转角 0）”的局部坐标里搭；局部 x 朝本侧外面为正时乘 x
    const K = hipJ[sd].clone().addScaledVector(thigh0, t).sub(P);           // 膝中心（局部）
    const zK = K.z - 0.02, padY = K.y + 0.005;
    const padX = inner ? K.x - x * (KR + PADT / 2) : K.x + x * (KR + PADT / 2);
    // 摆臂：沿大腿下方向前，到膝前方再拐到腿垫一侧
    const armEnd = V(padX + (inner ? -x : x) * (PADT / 2 + 0.02), armY, zK + 0.0);
    rod(g, V(0, armY, 0), V(0, armY, zK - 0.12), 0.026, M.graphite);
    rod(g, V(0, armY, zK - 0.12), armEnd, 0.026, M.graphite);
    // 腿垫：竖直贴在膝侧，沿大腿方向
    const pad = new T.Group(); g.add(pad); pad.position.set(padX, padY, zK);
    box(pad, 0, 0, 0, PADT, 0.17, 0.2, M.pad);
    box(pad, (inner ? -x : x) * (PADT / 2 + 0.012), 0, 0, 0.024, 0.13, 0.15, M.graphite);
    rod(g, armEnd, V(armEnd.x, padY - 0.06, zK), 0.02, M.graphite);
    // 脚踏：鞋底下方的小平台，用立杆从摆臂接下来（立杆在腿垫一侧，不碰小腿）
    const ank = fig.P('foot.' + sd).sub(P), toeP = fig.P('toe1-1.' + sd).sub(P);
    const fc = ank.clone().lerp(toeP, 0.45);
    const fpY = soleY - 0.015;
    box(g, fc.x, fpY, fc.z, 0.13, 0.03, 0.28, M.rubber);
    box(g, fc.x, fpY - 0.025, fc.z, 0.1, 0.02, 0.24, M.graphite);
    const sideX = armEnd.x, rail = V(sideX, fpY - 0.02, fc.z - 0.08);
    rod(g, V(sideX, armY, zK), rail, 0.018, M.graphite);
    rod(g, rail, V(fc.x, fpY - 0.02, fc.z - 0.08), 0.018, M.graphite);
  }

  const update = (openL, openR = openL) => {
    const open = { L: openL, R: openR };
    sit(open);
    for (const [sd, x] of sides) {
      fig.arm(sd, handles[sd].W, pole(x), { palm: handles[sd].palm });
      const g = fig.grip(sd), c = handles[sd].c;
      fig.thumbTo(sd, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      arms[sd].rotation.y = x * open[sd];
    }
    // 配重：离开 closed / open 位置越远越高
    const lift = inner ? (OPEN - openL) / (OPEN - closed) : (openL - closed) / (OPEN - closed);
    stack.set(0.14 * Math.max(0, Math.min(1, lift)));
    placeRod(stackCable, V(0, stack.topY(), stackZ), V(0, 1.37, stackZ));
  };
  return { update, closed };
}

export default {
  view: { yaw: 0.55, pitch: 0.55, radius: 3.0, target: [0, 0.75, 0.15] },
  views: { side: [Math.PI / 2, 0.1], front: [0.05, 0.3], rear: [Math.PI - 0.4, 0.5] },
  phases: ['准备', '向外打开', '顶峰停住', '慢慢并拢'],
  build({ scene, fig }) {
    const m = buildMachine(scene, fig, 'abd');
    return (a) => { const o = m.closed + (OPEN - m.closed) * smooth(0, 1, a); m.update(o); };
  },
};
