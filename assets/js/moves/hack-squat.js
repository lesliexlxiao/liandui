// 哈克深蹲：约 45° 的斜轨滑台，人面朝 +Z 背贴靠背，肩垫压在肩上，双手握肩垫两侧把手；
// 双脚与肩同宽踩在倾斜的大脚踏板中部。靠背滑台（连肩垫、把手）沿斜轨移动，脚踏板固定在底座上。
// a=0 腿伸直（膝不锁死，约屈 12°）站起；a=1 下蹲到大腿略深于与踏板平行。
// 讲解里 con = 下蹲，hold = 底部停住，ecc = 蹬起站直
import { V, deg, box, rod, M, plateDisc, smooth } from '../engine.js';
const T = window.THREE;

function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}
// 物体（含子网格）所有顶点在 dir 方向上的最小投影
function minDot(obj, dir) {
  let m = Infinity; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); m = Math.min(m, v.dot(dir)); } });
  return m;
}
const dirE = (e) => V(0, Math.sin(e), Math.cos(e)); // (z, y) 平面内按仰角给方向
function frame(parent, origin, ex, ey, ez) { const g = new T.Group(); parent.add(g); g.position.copy(origin); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ex, ey, ez)); return g; }

const RAIL = deg(45);        // 斜轨仰角（向后上方）
const PT = deg(30);          // 脚踏板倾角（脚尖一侧高）
const KNEE0 = deg(12);       // 起始屈膝
const DORSI1 = deg(36);      // 到底时踝背屈（相对踏板法线）
const THIGH1 = deg(34);      // 到底时大腿仰角（> 踏板倾角，即深于与踏板平行）
const AX = 0.17;             // 踝关节半宽：与肩同宽
const TOE = deg(10);         // 脚尖微外展

export default {
  view: { yaw: 1.05, pitch: 0.2, radius: 3.9, target: [0, 0.85, -0.25] },
  views: { side: [Math.PI / 2, 0.06], front: [0.35, 0.18], rear: [2.5, 0.3] },
  phases: ['准备', '下蹲', '底部停住', '蹬起'],
  build({ scene, fig }) {
    const up = dirE(Math.PI - RAIL), fw = dirE(Math.PI / 2 - RAIL); // up：沿斜轨向后上方；fw：胸口朝向（垂直于靠背）
    const pn = dirE(Math.PI / 2 + PT), pt = dirE(PT);                // 踏板法线（朝上偏后）、沿踏板朝脚尖
    const t = fig.L.thigh, s = fig.L.shin;
    // 以两踝中点为原点：到底时小腿、大腿的方向，求出髋；再沿斜轨往上退回到屈膝 12°
    const A = V(0, 0.32, 0.3); // 两踝中点（世界坐标）
    const H1 = A.clone().addScaledVector(dirE(Math.PI / 2 + PT - DORSI1), s).addScaledVector(dirE(Math.PI + THIGH1), t);
    const D0 = Math.sqrt(t * t + s * s + 2 * t * s * Math.cos(KNEE0));
    const r = H1.clone().sub(A), b = r.dot(up), d = -b + Math.sqrt(b * b - r.lengthSq() + D0 * D0);
    const H0 = H1.clone().addScaledVector(up, d);
    const sides = [['L', 1], ['R', -1]];
    const toeDir = (x) => pt.clone().multiplyScalar(Math.cos(TOE)).add(V(x * Math.sin(TOE), 0, 0));
    fig.fingers('L', 0.9, 0.6); fig.fingers('R', 0.9, 0.6);

    const pose = (k) => {
      const H = H0.clone().lerp(H1, k);
      fig.place(H, fw, up);
      fig.spine(-deg(3)); fig.neck(deg(18));
      for (const [sd] of sides) fig.scapula(sd, -0.05, 0.04);
      for (const [sd, x] of sides) {
        const Hs = fig.P('upperleg01.' + sd), As = A.clone().add(V(x * AX, 0, 0));
        const K = joint2(Hs, As, t, s, V(x * 0.22, 0.25, 1));
        fig.leg(sd, K.clone().sub(Hs), As.clone().sub(K));
        fig.foot(sd, toeDir(x), pn);
      }
      return H;
    };

    /* ---------- 量身体：靠背、肩垫贴住身体 ---------- */
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const boneOf = []; for (let i = 0; i < pos.count; i += 2) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } boneOf.push([i, body.skeleton.bones[bi].name]); }
    const trunk = boneOf.filter(([, n]) => !/arm|wrist|finger|metacarpal|lowerleg|foot|toe|head|neck|eye|jaw|tongue|teeth|upperleg/.test(n)).map(([i]) => i);
    const tmp = V();
    const extAlong = (idx, dir, H, filt, sign = 1) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (filt && !filt(tmp)) continue; const dd = sign * tmp.clone().sub(H).dot(dir); if (dd < m) m = dd; } return sign * m; };
    let Hc = pose(0);
    const backOff = extAlong(trunk, fw, Hc, (p) => p.clone().sub(Hc).dot(up) > -0.05); // 背部最靠后的点（相对髋，沿 fw）
    const Sh = { L: fig.P('upperarm01.L'), R: fig.P('upperarm01.R') };
    const shTop = Math.max(...['L', 'R'].map((sd) => extAlong(trunk, up, Hc, (p) => Math.abs(p.x) > 0.1 && Math.abs(p.x) < 0.16, -1))); // 肩上缘
    // 脚踏板面：鞋底在踏板法线方向的最低点
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const soleD = Math.min(minDot(shoe.L, pn), minDot(shoe.R, pn));

    /* ---------- 底座、斜轨、脚踏板（固定） ---------- */
    const ex = V(1, 0, 0);
    const back0 = H0.clone().addScaledVector(fw, backOff); // 靠背面上、髋高度处（起始位）
    const RAILQ = 0.17;                                    // 斜轨在靠背面后方的距离
    const railAt = (u) => back0.clone().addScaledVector(fw, -RAILQ).addScaledVector(up, u); // 斜轨中线上一点（u 沿 up）
    const uLow = (H1.clone().sub(H0)).dot(up) - 0.32, uTop = shTop + 0.55;
    const RX = 0.22;
    const rA = railAt(uLow), rB = railAt(uTop);
    for (const x of [-RX, RX]) rod(scene, rA.clone().setX(x), rB.clone().setX(x), 0.028, M.chrome);
    // 斜轨下端、上端的横梁与立柱
    const beam = (P, w = 2 * RX + 0.12) => { const g = frame(scene, P, ex, up, fw); box(g, 0, 0, -0.03, w, 0.08, 0.08); return g; };
    beam(rA); beam(rB);
    for (const x of [-RX, RX]) {
      box(scene, x, rB.y / 2, rB.z - 0.03, 0.08, rB.y, 0.08);               // 后上方立柱
      rod(scene, rA.clone().setX(x).addScaledVector(fw, -0.04), V(x, 0.06, rA.z - 0.05), 0.035, M.graphite); // 下端支腿
    }
    box(scene, 0, rB.y - 0.02, rB.z - 0.03, 2 * RX + 0.16, 0.06, 0.1);
    // 底座：两根纵梁 + 横梁，从后立柱到脚踏板前
    const zBack = rB.z - 0.12, zFront = A.z + 0.42;
    for (const x of [-0.36, 0.36]) box(scene, x, 0.04, (zBack + zFront) / 2, 0.1, 0.08, zFront - zBack, M.dark);
    for (const z of [zBack + 0.04, zFront - 0.05, rA.z - 0.05]) box(scene, 0, 0.04, z, 0.82, 0.08, 0.09, M.dark);
    for (const x of [-RX, RX]) box(scene, x, 0.06, rB.z - 0.03, 0.14, 0.04, 0.2, M.dark);
    // 滑轨下端的安全挡块
    const stopU = (H1.clone().sub(H0)).dot(up) - 0.24;
    for (const x of [-RX, RX]) { const g = frame(scene, railAt(stopU).setX(x), ex, up, fw); box(g, 0, 0, 0, 0.08, 0.06, 0.08, M.rubber); }
    // 脚踏板：倾斜 PT，脚放在中部；下面用三角支架接到底座
    const plateC = A.clone().addScaledVector(pn, soleD - A.dot(pn)).addScaledVector(pt, 0.09); // 板面中心（后缘让出滑台下行的空间）
    const plate = frame(scene, plateC, ex.clone().negate(), pt, pn); // (-x, pt, pn) 才是右手系
    box(plate, 0, 0, -0.025, 0.8, 0.56, 0.05, M.graphite); box(plate, 0, 0, -0.001, 0.76, 0.52, 0.004, M.rubber);
    for (const x of [-0.3, 0.3]) {
      const lo = plateC.clone().addScaledVector(pt, -0.25).addScaledVector(pn, -0.05).setX(x), hi = plateC.clone().addScaledVector(pt, 0.25).addScaledVector(pn, -0.05).setX(x);
      rod(scene, lo, V(x, 0.08, lo.z), 0.03, M.graphite); rod(scene, hi, V(x, 0.08, hi.z), 0.03, M.graphite);
      rod(scene, lo, hi, 0.022, M.graphite);
    }

    /* ---------- 滑台（靠背、肩垫、把手、挂片杆），随身体沿斜轨移动 ---------- */
    const sled = new T.Group(); scene.add(sled);
    const sf = frame(sled, back0, ex, up, fw); // 局部：x 横向，y 沿斜轨向上，z 朝胸口
    const bpLo = -0.2, bpHi = shTop - 0.02, bpT = 0.07;
    box(sf, 0, (bpLo + bpHi) / 2, -bpT / 2, 0.42, bpHi - bpLo, bpT, M.pad);          // 靠背垫
    box(sf, 0, (bpLo + bpHi) / 2, -bpT - 0.03, 0.5, bpHi - bpLo - 0.04, 0.05);        // 靠背底板
    for (const x of [-RX, RX]) {                                                       // 滑套（套在斜轨上）
      box(sf, x, bpLo + 0.08, -RAILQ, 0.08, 0.16, 0.08, M.dark); box(sf, x, bpHi - 0.08, -RAILQ, 0.08, 0.16, 0.08, M.dark);
      box(sf, x, (bpLo + bpHi) / 2, -bpT - 0.075, 0.05, bpHi - bpLo - 0.1, 0.06);
      box(sf, x, bpLo + 0.08, -RAILQ / 2 - 0.04, 0.05, 0.05, RAILQ - 0.04); box(sf, x, bpHi - 0.08, -RAILQ / 2 - 0.04, 0.05, 0.05, RAILQ - 0.04);
    }
    // 挂片杆：滑台两侧、靠背下部的后方
    const HU = bpLo + 0.12, HZ = -RAILQ - 0.08;
    box(sf, 0, HU, HZ, 2 * RX + 0.1, 0.07, 0.07);
    for (const x of [-RX, RX]) box(sf, x, HU, (HZ - RAILQ) / 2, 0.05, 0.05, RAILQ - HZ);
    for (const x of [-1, 1]) {
      rod(sf, [x * (RX + 0.05), HU, HZ], [x * 0.58, HU, HZ], 0.024, M.chrome);
      for (const [dx, rr] of [[0.4, 0.17], [0.44, 0.17]]) { const p = plateDisc(sf, rr, 0.035); p.position.set(x * dx, HU, HZ); }
    }
    // 肩垫：压在肩上，从靠背顶端向前伸出
    const shLocal = {};
    for (const [sd, x] of sides) {
      const S = Sh[sd].clone().sub(back0), su = S.dot(up), sz = S.dot(fw);
      shLocal[sd] = { su, sz };
      const padX = x * 0.13, padU = shTop + 0.03, padZ = sz + 0.02;
      box(sf, padX, padU, padZ, 0.11, 0.09, 0.24, M.pad);               // 肩垫（下表面贴肩上缘）
      box(sf, padX, padU + 0.06, padZ - 0.02, 0.06, 0.04, 0.26);        // 肩垫骨架
      box(sf, padX, padU + 0.03, (padZ - 0.13 + -bpT) / 2, 0.06, 0.05, padZ - 0.13 + bpT + 0.06); // 接到靠背
    }
    // 把手：肩垫外侧、肩前方，对握；按握住时的手掌方向搭一次
    pose(0);
    const handles = {};
    const armPole = (x) => V(x * 0.7, 0, 0).addScaledVector(up, -1).addScaledVector(fw, 0.3);
    for (const [sd, x] of sides) {
      const C = back0.clone().add(V(x * 0.26, 0, 0)).addScaledVector(up, shLocal[sd].su + 0.04).addScaledVector(fw, shLocal[sd].sz + 0.1);
      const palm = V(-x, 0, 0).addScaledVector(fw, -0.2);
      let W = C.clone().addScaledVector(up, -0.06);
      for (let it = 0; it < 5; it++) { fig.arm(sd, W, armPole(x), { palm }); const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022); W.add(C.clone().sub(c)); }
      fig.arm(sd, W, armPole(x), { palm });
      const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022);
      handles[sd] = { W: W.clone(), c: c.clone(), palm };
      const a1 = c.clone().addScaledVector(g.ac, 0.075), a2 = c.clone().addScaledVector(g.ac, -0.075);
      rod(sled, a1, a2, 0.017, M.rubber); // 握柄（sled 组原点 = 世界原点，起始位直接用世界坐标）
      // 握柄两端用支杆接回肩垫骨架
      const padTop = back0.clone().add(V(x * 0.13, 0, 0)).addScaledVector(up, shTop + 0.09).addScaledVector(fw, shLocal[sd].sz + 0.02);
      const hiEnd = a1.dot(up) > a2.dot(up) ? a1 : a2, loEnd = hiEnd === a1 ? a2 : a1;
      const elbow = V(x * 0.26, 0, 0).add(back0).addScaledVector(up, padTop.clone().sub(back0).dot(up)).addScaledVector(fw, hiEnd.clone().sub(back0).dot(fw));
      for (const [p, q] of [[hiEnd, elbow], [elbow, padTop], [loEnd, loEnd.clone().addScaledVector(fw, -0.06)]]) rod(sled, p, q, 0.016, M.graphite);
    }
    for (const [sd] of sides) handles[sd].W.sub(H0); // 存成相对髋

    return (a) => {
      const k = smooth(0, 1, a);
      const H = pose(k);
      sled.position.copy(H).sub(H0);
      for (const [sd, x] of sides) {
        const hd = handles[sd];
        fig.arm(sd, H.clone().add(hd.W), armPole(x), { palm: hd.palm });
        const g = fig.grip(sd), c = hd.c.clone().add(sled.position);
        fig.thumbTo(sd, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
    };
  },
};
