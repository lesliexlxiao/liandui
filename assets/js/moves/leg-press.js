// 腿举（45° 倒蹬机）：人半躺在靠背上，面朝 +Z，下背和臀部贴住靠背和座垫，双手握座椅两侧把手；
// 双脚与髋同宽踩在踏板中间。踏板装在沿 45° 滑轨移动的滑车上，滑车两侧有挂杠铃片的挂杆。
// a=0 腿伸直（膝盖不锁死，约屈 15°）；a=1 屈膝把踏板放下到膝盖约 90°。
// 讲解里 con = 屈膝下放，hold = 底部停住，ecc = 蹬起（起点在上，与卧推的约定一致）
import { V, deg, box, rod, placeRod, M, plateDisc, smooth } from '../engine.js';
const T = window.THREE;

function joint2(H, A, l1, l2, pole) {
  const d = A.clone().sub(H), D = Math.min(d.length(), l1 + l2 - 1e-4); d.normalize();
  const al = (l1 * l1 - l2 * l2 + D * D) / (2 * D), ht = Math.sqrt(Math.max(0, l1 * l1 - al * al));
  const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
}
// 在 (z, y) 平面内按仰角给出方向（x=0）
const dirE = (e) => V(0, Math.sin(e), Math.cos(e));
// 一个按基向量 (ex, ey, ez) 摆放的组
function frame(parent, origin, ex, ey, ez) { const g = new T.Group(); parent.add(g); g.position.copy(origin); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ex, ey, ez)); return g; }

const HIP_Y = 0.5;          // 两髋中点高度
const BACK = deg(32);       // 靠背与地面夹角
const RAIL = deg(45);       // 滑轨仰角
const PN = deg(25);         // 踏板法线仰角（踏板面比垂直于滑轨更立一点，脚踝不用过度背屈）
const KNEE0 = deg(15), KNEE1 = deg(90); // 起始 / 到底的屈膝角
const DORSI1 = deg(22);     // 到底时踝背屈
const ANK = 0.068;          // 踝关节到鞋底

export default {
  view: { yaw: 1.3, pitch: 0.34, radius: 3.7, target: [0, 0.85, 0.3] },
  views: { side: [Math.PI / 2, 0.06], front: [-1.2, 0.5], rear: [2.4, 0.3] },
  phases: ['准备', '屈膝下放', '底部停住', '蹬起'],
  build({ scene, fig }) {
    const H = V(0, HIP_Y, 0), up = V(0, Math.sin(BACK), -Math.cos(BACK)), fw = V(0, Math.cos(BACK), Math.sin(BACK));
    const rail = dirE(RAIL), pn = dirE(PN), toe = dirE(PN + Math.PI / 2); // pn：踏板法线（背离人）；toe：沿踏板向上
    const t = fig.L.thigh, s = fig.L.shin;
    // 到底：小腿仰角 = 踏板中立角 - 背屈，大腿 = 小腿 + 90°
    const sg1 = PN - DORSI1, A1 = dirE(sg1 + KNEE1).multiplyScalar(t).addScaledVector(dirE(sg1), s);
    // 起始：踝沿滑轨方向从 A1 退回，使髋—踝距离对应屈膝 15°
    const D0 = Math.sqrt(t * t + s * s + 2 * t * s * Math.cos(KNEE0)), b = A1.dot(rail), u = -b + Math.sqrt(b * b - A1.lengthSq() + D0 * D0);
    const A0 = A1.clone().addScaledVector(rail, u); // 相对髋中点（x=0）
    const sides = [['L', 1], ['R', -1]];
    fig.fingers('L', 0.85, 0.6); fig.fingers('R', 0.85, 0.6);

    const pose = (k) => {
      fig.place(H, fw, up);
      fig.spine(deg(3)); fig.neck(deg(30));
      for (const [sd] of sides) fig.scapula(sd, -0.02, 0.06);
      const A = A0.clone().lerp(A1, k);
      for (const [sd, x] of sides) {
        const Hs = fig.P('upperleg01.' + sd), As = H.clone().add(A).add(V(Hs.x * 1.08, 0, 0));
        const K = joint2(Hs, As, t, s, V(x * 0.18, 1, 0));
        fig.leg(sd, K.clone().sub(Hs), As.clone().sub(K));
        fig.foot(sd, toe.clone().add(V(x * 0.12, 0, 0)), pn.clone().negate());
      }
      return A;
    };

    /* ---------- 量身体：靠背、座垫贴住身体 ---------- */
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    const boneOf = []; for (let i = 0; i < pos.count; i += 2) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } boneOf.push([i, body.skeleton.bones[bi].name]); }
    const trunk = boneOf.filter(([, n]) => !/arm|wrist|finger|metacarpal|lowerleg|foot|toe|head|neck|eye|jaw|tongue|teeth/.test(n)).map(([i]) => i);
    const headV = boneOf.filter(([, n]) => /^(head|neck0[12])/.test(n)).map(([i]) => i);
    const tmp = V();
    const minAlong = (idx, dir, filt) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (filt && !filt(tmp)) continue; const d = tmp.clone().sub(H).dot(dir); if (d < m) m = d; } return m; };
    const ns = V(0, Math.cos(deg(18)), -Math.sin(deg(18))); // 座垫法线（前高后低约 18°）
    pose(0);
    const backOff = minAlong(trunk, fw, (p) => p.clone().sub(H).dot(up) > 0.08); // 背部最靠后的点
    let seatOff = minAlong(trunk, ns, (p) => p.clone().sub(H).dot(up) < 0.12);
    pose(1); seatOff = Math.min(seatOff, minAlong(trunk, ns, (p) => p.clone().sub(H).dot(up) < 0.12));
    pose(0);
    let headOff = minAlong(headV, fw);
    const hair = fig.byName.head.children.find((c) => c.isGroup);
    if (hair) { hair.updateMatrixWorld(true); hair.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { tmp.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const d = tmp.clone().sub(H).dot(fw); if (d < headOff) headOff = d; } }); }

    /* ---------- 器械 ---------- */
    const ex = V(1, 0, 0);
    // 靠背：沿 up 方向，从臀部后方到肩上；头枕单独一块
    const bpThick = 0.07, bpLen = 0.62, bpStart = -0.02;
    const back = frame(scene, H.clone().addScaledVector(fw, backOff - bpThick / 2).addScaledVector(up, bpStart + bpLen / 2), ex, up, fw);
    box(back, 0, 0, 0, 0.44, bpLen, bpThick, M.pad); box(back, 0, 0, -bpThick / 2 - 0.02, 0.3, bpLen - 0.06, 0.04);
    const shd = fig.P('neck01').sub(H).dot(up), hd = fig.P('head').sub(H).dot(up);
    const headrest = frame(scene, H.clone().addScaledVector(fw, headOff - 0.03).addScaledVector(up, hd + 0.03), ex, up, fw);
    box(headrest, 0, 0, 0, 0.26, 0.2, 0.06, M.pad); box(headrest, 0, -0.05, -0.05, 0.06, 0.3, 0.04);
    // 座垫：前高后低
    const st = V().crossVectors(ex, ns).normalize(); // 座垫沿前后方向
    const seat = frame(scene, H.clone().addScaledVector(ns, seatOff - 0.04).addScaledVector(st, 0.1), ex, ns, st.clone().negate());
    box(seat, 0, 0, 0, 0.42, 0.08, 0.36, M.pad); box(seat, 0, -0.06, 0, 0.32, 0.04, 0.32);
    // 座椅支架、底座
    const seatBot = H.clone().addScaledVector(ns, seatOff - 0.12).addScaledVector(st, 0.08);
    const backBot = back.position.clone().addScaledVector(fw, -0.06);
    box(scene, 0, 0.03, 0.1, 0.62, 0.06, 2.6, M.dark);
    for (const x of [-0.15, 0.15]) {
      rod(scene, V(x, 0.06, seatBot.z), V(x, seatBot.y, seatBot.z), 0.03, M.graphite);
      rod(scene, V(x, 0.06, backBot.z - 0.25), backBot.clone().setX(x), 0.03, M.graphite);
    }
    box(scene, 0, seatBot.y, seatBot.z - 0.05, 0.36, 0.05, 0.3);

    // 滑轨：在踏板下方，与 rail 平行；q 指向滑轨所在一侧（前下方）
    const q = V(0, -Math.sin(Math.PI / 2 - RAIL), Math.cos(Math.PI / 2 - RAIL)); // (0,-0.707,0.707)
    const ankMid = (k) => H.clone().add(A0.clone().lerp(A1, k));
    const sole = (k) => ankMid(k).addScaledVector(pn, ANK).addScaledVector(toe, 0.06); // 鞋底中心（踏板中心）
    const RAIL_OFF = 0.24;
    const railAt = (k) => sole(k).addScaledVector(q, RAIL_OFF);
    const r0 = railAt(1).addScaledVector(rail, -0.4), r1 = railAt(0).addScaledVector(rail, 0.75);
    for (const x of [-0.27, 0.27]) {
      rod(scene, r0.clone().setX(x), r1.clone().setX(x), 0.03, M.chrome);
      box(scene, x, r1.y / 2, r1.z + 0.02, 0.07, r1.y, 0.07); // 上端立柱
      box(scene, x, r0.y / 2, r0.z, 0.07, r0.y, 0.07);        // 下端立柱
    }
    box(scene, 0, r0.y - 0.03, r0.z, 0.62, 0.06, 0.08);
    box(scene, 0, r1.y, r1.z + 0.02, 0.62, 0.07, 0.09);
    // 滑轨下端的安全挡块（踏板最低位置下方）
    const stopP = railAt(1).addScaledVector(rail, -0.27);
    for (const x of [-0.27, 0.27]) { const g = frame(scene, stopP.clone().setX(x), ex, rail, q); box(g, 0, 0, 0, 0.09, 0.06, 0.09, M.rubber); }

    // 滑车（随踏板移动）：沿滑轨的底板 + 滑套 + 两侧挂片杆 + 斜置的踏板
    const sled = frame(scene, V(), ex, rail, q);
    box(sled, 0, 0.05, RAIL_OFF - 0.055, 0.6, 0.62, 0.05);
    for (const x of [-0.27, 0.27]) box(sled, x, 0, RAIL_OFF, 0.09, 0.42, 0.09, M.graphite);
    // 挂片杆装在滑车上端、底板下方，杠铃片不挡住腿
    const HR = 0.3, HQ = RAIL_OFF + 0.07;
    box(sled, 0, HR - 0.02, RAIL_OFF - 0.0, 0.6, 0.12, 0.1, M.graphite);
    for (const x of [-1, 1]) {
      rod(sled, [x * 0.3, HR, HQ], [x * 0.6, HR, HQ], 0.025, M.chrome);
      for (const [dx, r] of [[0.4, 0.2], [0.445, 0.2], [0.49, 0.16]]) { const p = plateDisc(sled, r, 0.035); p.position.set(x * dx, HR, HQ); }
      box(sled, x * 0.35, HR, HQ, 0.04, 0.09, 0.09, M.dark);
    }
    // 踏板：面朝人，法线 -pn；相对滑车的位置固定
    const plate = frame(scene, V(), ex, toe, pn);
    box(plate, 0, 0, 0.02, 0.74, 0.62, 0.04, M.graphite); box(plate, 0, 0, 0.001, 0.7, 0.58, 0.004, M.rubber);
    // 踏板背后和滑车底板之间的连接板
    const brace = [];
    for (const x of [-0.25, 0.25]) brace.push([x, rod(scene, [0, 0, 0], [0, 1, 0], 0.03, M.graphite), rod(scene, [0, 0, 0], [0, 1, 0], 0.03, M.graphite)]);

    // 两侧把手：座椅两侧、髋部旁边。按握住时的手掌方向一次搭好（手臂整组不动）
    pose(0);
    const handles = {};
    for (const [sd, x] of sides) {
      const C = H.clone().add(V(x * 0.3, 0.0, -0.06));
      const S = fig.P('upperarm01.' + sd);
      let W = C.clone().add(V(0, 0.03, -0.07));
      for (let it = 0; it < 4; it++) { fig.arm(sd, W, V(x * 0.6, -0.2, -1), { palm: V(-x * 0.25, -1, 0.15) }); const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022); W.add(C.clone().sub(c)); }
      handles[sd] = { W, S };
      fig.arm(sd, W, V(x * 0.6, -0.2, -1), { palm: V(-x * 0.25, -1, 0.15) });
      const g = fig.grip(sd), c = g.p.clone().addScaledVector(g.palm, 0.012).addScaledVector(g.fw, -0.022);
      const a1 = c.clone().addScaledVector(g.ac, 0.075), a2 = c.clone().addScaledVector(g.ac, -0.075);
      rod(scene, a1, a2, 0.017, M.rubber);
      const outer = Math.abs(a1.x) > Math.abs(a2.x) ? a1 : a2, oe = outer.clone().addScaledVector(outer.clone().sub(c).normalize(), 0.03);
      rod(scene, outer, oe, 0.02, M.graphite);
      // 把手外端向下接到座椅支架
      const foot = V(oe.x, seatBot.y, seatBot.z - 0.05);
      rod(scene, oe, foot, 0.018, M.graphite); rod(scene, foot, V(0, seatBot.y, seatBot.z - 0.05), 0.018, M.graphite);
      handles[sd].g = g; handles[sd].c = c;
    }

    return (a) => {
      const k = smooth(0, 1, a);
      pose(k);
      for (const [sd, x] of sides) {
        fig.arm(sd, handles[sd].W, V(x * 0.6, -0.2, -1), { palm: V(-x * 0.25, -1, 0.15) });
        const g = fig.grip(sd), c = handles[sd].c;
        fig.thumbTo(sd, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
      }
      const P = sole(k);
      plate.position.copy(P);
      const sp = railAt(k).addScaledVector(rail, -0.05);
      sled.position.copy(sp).addScaledVector(q, -RAIL_OFF);
      for (const [x, r1b, r2b] of brace) {
        const p0 = P.clone().addScaledVector(pn, 0.04).add(V(x, 0, 0)), p1 = sled.position.clone().addScaledVector(q, RAIL_OFF - 0.08).add(V(x, 0, 0));
        placeRod(r1b, p0.clone().addScaledVector(toe, 0.18), p1.clone().addScaledVector(rail, 0.15));
        placeRod(r2b, p0.clone().addScaledVector(toe, -0.18), p1.clone().addScaledVector(rail, -0.15));
      }
    };
  },
};
