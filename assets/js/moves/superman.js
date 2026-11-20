// 超人式：俯卧在垫子上（头朝 +Z，胸口朝下），双臂向头前方伸直、掌心相对，双腿伸直、脚背贴垫。
// a=0 全身贴地放松（额头轻贴垫子）；a=1 同时把手臂、胸口、双腿抬离地面几厘米，
// 骨盆和腹部始终压在垫子上，头和脊柱一条线、眼睛看地面
import { V, deg, floorMat, lerp, smooth } from '../engine.js';

const MAT = 0.012;
const EXT = deg(20);        // a=1 脊柱总伸展（胸口离地约 5–6 cm）
const LEG_LIFT = deg(9.5);    // a=1 髋伸展（脚离地约 10 cm）
const ARM_LIFT = 0.15;      // a=1 手腕抬高
const POINT = deg(14);      // 脚背绷直（踝跖屈）

export default {
  view: { yaw: 1.95, pitch: 0.26, radius: 3.9, target: [0, 0.12, 0.25] },
  views: { side: [Math.PI / 2, 0.05], front: [0.55, 0.22], rear: [2.6, 0.3] },
  phases: ['准备', '抬起', '保持', '慢慢放下'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.22, 0.8, 2.5);
    const sides = [['L', 1], ['R', -1]]; // 俯卧头朝 +Z：人的左侧在 +X
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    // 按主骨骼把顶点分组（隔一个取一个，够用且快）
    const groups = { trunk: [], leg: [], arm: [], head: [] };
    for (let i = 0; i < pos.count; i += 2) {
      let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } }
      const n = body.skeleton.bones[bi].name;
      if (/upperleg|lowerleg|foot|toe/.test(n)) groups.leg.push(i);
      else if (/lowerarm|wrist|finger|metacarpal/.test(n)) groups.arm.push(i);
      else if (/upperarm|clavicle|shoulder/.test(n)) continue;
      else if (/head|neck|eye|jaw|tongue|teeth|level/.test(n)) groups.head.push(i);
      else groups.trunk.push(i);
    }
    const tmp = V();
    const minY = (idx) => { let m = 9; body.updateMatrixWorld(true); for (const i of idx) { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); if (tmp.y < m) m = tmp.y; } return m; };
    const shoes = ['L', 'R'].map((s) => fig.byName['foot.' + s].children.find((c) => c.isGroup));
    const shoeMin = () => { let m = 9; for (const g of shoes) { g.updateMatrixWorld(true); g.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { tmp.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (tmp.y < m) m = tmp.y; } }); } return m; };
    const bisect = (f, lo, hi, n = 16) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; };

    let hipY = 0.1, pitch = 0;
    const legDir = (th, x) => V(x * 0.02, Math.sin(th), -Math.cos(th)).normalize();
    const torso = (ext, nk) => {
      fig.place(V(0, hipY, 0), V(0, -Math.cos(pitch), Math.sin(pitch)), V(0, Math.sin(pitch), Math.cos(pitch)));
      fig.spine(-ext); fig.neck(nk);
      for (const [s] of sides) fig.scapula(s, 0.03, -0.02);
    };
    const legs = (th) => {
      for (const [s, x] of sides) {
        const d = legDir(th, x);
        fig.leg(s, d, d);
        // 脚尖朝后、绷脚背：脚背朝下贴垫
        const toe = d.clone().multiplyScalar(Math.cos(POINT)).add(V(0, -Math.sin(POINT), 0)).normalize();
        fig.foot(s, toe.add(V(-x * 0.05, 0, 0)), V(0, -1, 0));
      }
    };
    const arms = (wy, open) => {
      for (const [s, x] of sides) {
        const S = fig.P('upperarm01.' + s), R = (fig.L.upper + fig.L.fore) * 0.99, dx = 0.02 + open, dy = S.y - wy;
        const W = V(S.x - x * dx, wy, S.z + Math.sqrt(Math.max(0.01, R * R - dx * dx - dy * dy)));
        fig.arm(s, W, V(x, 0.3, 0), { palm: V(-x, 0, 0), fingers: W.clone().sub(S).normalize().add(V(x * 0.22, 0, 0)) }); // 掌心相对、拇指朝上，手指顺着手臂（略向外抵消手掌内扣）
      }
    };
    fig.fingers('L', 0.15, 0.2); fig.fingers('R', 0.15, 0.2);

    // ---- 标定 a=0：躯干、腿、手臂、额头都刚好贴垫 ----
    // 胸部比骨盆厚：躯干头端略抬一点，让胸口和骨盆同时贴垫
    const pelvisIdx = groups.trunk.filter((i) => pos.getY(i) < 0.06);
    const settle = () => { torso(0, 0); hipY += MAT - minY(groups.trunk); torso(0, 0); };
    pitch = bisect((p) => { pitch = p; hipY = 0.1; settle(); return minY(pelvisIdx) > MAT + 0.002; }, 0, deg(12), 14);
    hipY = 0.1; settle(); legs(0);
    const legMin = () => Math.min(minY(groups.leg), shoeMin());
    const TH0 = bisect((th) => { legs(th); return legMin() < MAT; }, deg(-6), deg(8));
    const armMin = () => minY(groups.arm);
    const WY0 = bisect((wy) => { arms(wy, -0.01); return armMin() < MAT; }, 0.0, 0.2);
    const NK0f = bisect((nk) => { torso(0, nk); legs(TH0); arms(WY0, -0.01); return minY(groups.head) > MAT + 0.004; }, deg(-10), deg(40));
    const NK0 = Math.min(NK0f, deg(28)), NK1 = deg(16); // 起始额头轻贴垫；抬起时下巴微收，眼睛看前下方地面
    const HIP0 = hipY;

    // ---- 标定若干中间位置：骨盆/腹部始终压垫，头保持和脊柱一条线 ----
    const N = 6, hip = [];
    for (let k = 0; k <= N; k++) {
      const s = k / N; hipY = HIP0;
      torso(EXT * s, lerp(NK0, NK1, s)); legs(TH0 + LEG_LIFT * s);
      hipY += MAT - minY(groups.trunk); hip.push(hipY);
    }

    return (a) => {
      const s = smooth(0, 1, a), f = s * N, k = Math.min(N - 1, Math.floor(f));
      hipY = lerp(hip[k], hip[k + 1], f - k);
      torso(EXT * s, lerp(NK0, NK1, s));
      legs(TH0 + LEG_LIFT * s);
      arms(WY0 + ARM_LIFT * s + (hipY - HIP0), -0.01);
    };
  },
};
