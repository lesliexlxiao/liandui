// 哑铃罗马尼亚硬拉：站姿面朝 +Z，双脚与髋同宽，正握两只哑铃放在大腿前侧，膝盖微屈并保持角度。
// a=0 站直（起始姿势）；a=1 屈髋到底：臀部向后推，背部平直，哑铃贴着大腿滑到膝盖下方、小腿中上段。
// 讲解里 con = 屈髋下放，hold = 底部拉伸，ecc = 臀部发力站起（与卧推“起点在上、con 是下放”的约定一致）
import { V, deg, dumbbell, setAlong, floorMat, lerp, smooth } from '../engine.js';

const ANK_Y = 0.068;   // 脚平踩地面时踝关节高度
const KNEE = [deg(15), deg(25)];   // 膝屈角：起始 / 到底（基本保持）
const SHIN = [deg(8), deg(-2)];    // 小腿前倾：屈髋时小腿转为竖直，臀部向后推
const GRIP_X = 0.118;  // 哑铃手柄中心离身体中线的距离
const PLATE = 0.05;    // 铃片半径
const CLEAR = PLATE + 0.008; // 手柄中心与腿前表面的最小距离（铃片刚好贴腿滑下）

export default {
  view: { yaw: 2.2, pitch: 0.2, radius: 3.4, target: [0, 0.75, -0.05] },
  views: { side: [Math.PI / 2, 0.08], front: [0.62, 0.16], rear: [2.2, 0.2] },
  phases: ['准备', '屈髋下放', '底部拉伸', '臀部发力站起'],
  build({ scene, fig }) {
    
    const body = fig.body, pos = body.geometry.attributes.position, si = body.geometry.attributes.skinIndex, sw = body.geometry.attributes.skinWeight;
    // 腿部前侧的顶点（主骨骼为大腿/小腿）：每帧用来找腿前表面，让哑铃贴着腿滑而不穿进去
    const legBones = new Set(); body.skeleton.bones.forEach((b, i) => { if (/^(upperleg0[12]|lowerleg0[12])\./.test(b.name)) legBones.add(i); });
    const legIdx = [];
    for (let i = 0; i < pos.count; i += 2) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } if (legBones.has(bi) && pos.getZ(i) > -0.02) legIdx.push(i); }
    const tmp = V();
    const legPts = () => { const out = new Float32Array(legIdx.length * 3); body.updateMatrixWorld(true); legIdx.forEach((i, j) => { tmp.fromBufferAttribute(pos, i); body.applyBoneTransform(i, tmp); tmp.applyMatrix4(body.matrixWorld); out[j * 3] = tmp.x; out[j * 3 + 1] = tmp.y; out[j * 3 + 2] = tmp.z; }); return out; };
    const frontZ = (pts, x, y) => { let z = -9; for (let j = 0; j < pts.length; j += 3) if (Math.abs(pts[j] - x) < 0.115 && Math.abs(pts[j + 1] - y) < 0.055 && pts[j + 2] > z) z = pts[j + 2]; return z; };

    let ankL = null;
    const stand = (th, s) => {
      fig.place(V(0, 0.82, 0), V(0, -Math.sin(th), Math.cos(th)), V(0, Math.cos(th), Math.sin(th)));
      const k = lerp(KNEE[0], KNEE[1], s), ps = lerp(SHIN[0], SHIN[1], s), pt = k - ps;
      for (const sd of ['L', 'R']) {
        const x = sd === 'L' ? 1 : -1;
        fig.leg(sd, V(x * 0.01, -Math.cos(pt), Math.sin(pt)), V(0, -Math.cos(ps), -Math.sin(ps)));
        fig.foot(sd, V(x * 0.1, 0, 1));
      }
      if (!ankL) { const f = fig.P('foot.L'); ankL = V(f.x, ANK_Y, f.z); floorMat(scene, 0, f.z + 0.05, 1.0, 1.2); }
      fig.shiftTo('foot.L', ankL);
    };
    const dbs = { L: dumbbell(scene, PLATE), R: dumbbell(scene, PLATE) };
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.7, 0.6);
    const R = (fig.L.upper + fig.L.fore) * 0.985;
    const center = (g) => g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); // 手柄中心（见 lateral-raise.js 的说明）

    // 摆姿势并握好哑铃，返回左手手柄中心
    const pose = (th, s) => {
      stand(th, s);
      fig.spine(-deg(6)); fig.neck(0); // 背部平直（略挺），头和脊柱一条线，到底时眼睛看前下方地面
      for (const sd of ['L', 'R']) fig.scapula(sd, -0.05, 0.12); // 肩胛后缩下沉
      const pts = legPts();
      let cL = null;
      for (const sd of ['L', 'R']) {
        const x = sd === 'L' ? 1 : -1, S = fig.P('upperarm01.' + sd);
        let W = S.clone().add(V(-x * 0.03, -R, 0.0));
        for (let it = 0; it < 4; it++) {
          fig.arm(sd, W, V(x * 0.35, 0, -1), { palm: V(0, 0, -1) });
          const c = center(fig.grip(sd)), want = c.clone(); want.x = x * GRIP_X;
          const fz = frontZ(pts, want.x, c.y); want.z = fz + CLEAR; // 哑铃始终贴着腿（背阔肌把哑铃往回收），不穿进腿
          W.add(want.sub(c));
          const dx = W.x - S.x, dz = W.z - S.z; W.y = S.y - Math.sqrt(Math.max(0.01, R * R - dx * dx - dz * dz));
        }
        fig.arm(sd, W, V(x * 0.35, 0, -1), { palm: V(0, 0, -1) });
        const g = fig.grip(sd), c = center(g);
        setAlong(dbs[sd], c.clone().addScaledVector(g.ac, -0.006), g.ac);
        fig.thumbTo(sd, c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
        if (sd === 'L') cL = c;
      }
      return cL;
    };

    // 到底时躯干与竖直方向约 82°：哑铃落到膝盖下方、小腿中上段（这个模型手臂偏短，再低就要多屈膝，变成深蹲）
    const TH0 = deg(2), TH1 = deg(82);

    return (a) => {
      const s = smooth(0, 1, a);
      pose(lerp(TH0, TH1, s), s);
    };
  },
};
