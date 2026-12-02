// 穿针式胸椎旋转（演示左臂）：四点跪姿，双手在肩膀正下方、双膝在髋正下方，脚背贴垫，头朝 +Z、胸口朝下。
// a=0 左臂向上打开，胸口朝左侧转开，眼睛看左手；
// a=1 左臂从右臂和身体之间穿过去，沿垫子伸向右侧（掌心朝上），左肩和左侧脸颊接近垫子，右肘自然弯曲；
// 髋部始终在膝盖正上方，旋转主要来自胸椎
import { V, deg, floorMat, lerp, smooth, clamp } from '../engine.js';
const T = window.THREE;

// 物体（含子网格）在世界坐标中的最低顶点
function lowest(obj) {
  let best = null; const v = V(); obj.updateMatrixWorld(true);
  obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (!best || v.y < best.y) best = v.clone(); } });
  return best;
}

const MAT = 0.012;
const KNEE_Y = 0.072;            // 跪地时膝关节中心高度
const WRIST_Y = MAT + 0.04;     // 手掌平放时腕关节中心高度
const SG = 1;                    // 旋转方向：正值 = 胸口朝左转（左肩抬高）
const TW0 = deg(64), TW1 = deg(-62);   // 胸椎扭转：a=0 向左打开，a=1 向右转
const RL0 = deg(6), RL1 = deg(-6);   // 骨盆随动的少量滚转
const SH1_Y = 0.085;
const ARM1_Y = 0.04;              // a=1 左腕关节中心高度（手背贴垫）             // a=1 左肩关节中心高度（三角肌贴近垫子）

export default {
  view: { yaw: 1.9, pitch: 0.55, radius: 2.9, target: [0, 0.38, 0.2] },
  views: { side: [-Math.PI / 2, 0.08], front: [0.05, 0.25], rear: [-2.1, 0.45] },
  phases: ['向上打开', '穿过去', '肩贴近垫子', '慢慢转回'],
  build({ scene, fig }) {
    floorMat(scene, 0, 0.1, 0.9, 1.7);
    const sides = [['L', 1], ['R', -1]];
    const shoe = { L: fig.byName['foot.L'].children.find((c) => c.isGroup), R: fig.byName['foot.R'].children.find((c) => c.isGroup) };
    const { thigh, shin } = fig.L;
    const Larm = fig.L.upper + fig.L.fore;

    // 腿：膝在髋正下方跪在垫子上，小腿平放向后，脚背贴垫
    fig.place(V(0, 1, 0), V(0, -1, 0), V(0, 0, 1));
    const hx = Math.abs(fig.P('upperleg01.L').x);
    const HIP_Y = KNEE_Y + thigh * 0.995;
    const footDirs = [V(0, -0.22, -1), V(0, -1, 0.1)];
    fig.foot('L', ...footDirs);
    const ankY = MAT + fig.P('foot.L').y - lowest(shoe.L).y;
    const knee = {}, ank = {};
    for (const [s, x] of sides) {
      knee[s] = V(x * hx, KNEE_Y, 0);
      const dy = ankY - KNEE_Y; ank[s] = V(x * (hx - 0.01), ankY, -Math.sqrt(shin * shin - dy * dy));
    }
    const legs = () => {
      for (const [s] of sides) { const H = fig.P('upperleg01.' + s); fig.leg(s, knee[s].clone().sub(H), ank[s].clone().sub(knee[s])); fig.foot(s, ...footDirs); }
    };
    // 躯干：pitch 抬头为正（绕髋），roll 为骨盆绕身体长轴滚转，tw 为胸椎扭转
    const torso = (pitch, roll, tw, flex = 0) => {
      const up = V(0, Math.sin(pitch), Math.cos(pitch)), fwd = V(0, -Math.cos(pitch), Math.sin(pitch)).applyAxisAngle(up, SG * roll);
      fig.place(V(0, HIP_Y, 0), fwd, up);
      fig.spine(flex, 0, SG * tw);
      // 骨盆转动后髋关节高度会变：整体上下平移，让髋到膝正好一条大腿长
      let dy = 0; for (const [s] of sides) { const H = fig.P('upperleg01.' + s), k = knee[s]; dy += k.y + Math.sqrt(Math.max(0, thigh * thigh - (H.x - k.x) ** 2 - (H.z - k.z) ** 2)) - H.y; }
      fig.body.position.y += dy / 2; fig.update();
      legs();
    };
    const sMid = () => fig.P('upperarm01.L').add(fig.P('upperarm01.R')).multiplyScalar(0.5);
    const bis = (f, lo, hi, n = 30) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; };

    // 中立四点跪：手臂伸直，双手在肩膀正下方
    const PN = bis((p) => { torso(p, 0, 0); return sMid().y < WRIST_Y + Larm * 0.985; }, deg(-10), deg(40));
    torso(PN, 0, 0);
    const hand = { L: fig.P('upperarm01.L').setY(WRIST_Y), R: fig.P('upperarm01.R').setY(WRIST_Y) };
    hand.L.x += 0.01; hand.R.x -= 0.01;

    // 逐个采样：扭转、滚转按进度变化；身体前倾角 pitch 由两条约束决定
    // 1) 右臂够得着右手（不能超过伸直长度）；2) a=1 时左肩降到 SH1_Y
    const sched = (a) => { const s = smooth(0, 1, a); return { tw: lerp(TW0, TW1, s), rl: lerp(RL0, RL1, s), fx: deg(6) * s }; };
    const reach = (a) => { const { tw, rl, fx } = sched(a); return bis((p) => { torso(p, rl, tw, fx); return fig.P('upperarm01.R').distanceTo(hand.R) < Larm * 0.99; }, deg(-60), deg(45)); };
    const P0 = reach(0);
    const { tw: tw1, rl: rl1, fx: fx1 } = sched(1);
    const P1 = bis((p) => { torso(p, rl1, tw1, fx1); return fig.P('upperarm01.L').y < SH1_Y; }, deg(-70), deg(30));
    const N = 10, PT = [];
    for (let i = 0; i <= N; i++) { const a = i / N; PT.push(Math.min(reach(a), lerp(P0, P1, smooth(0, 1, a)))); }

    fig.fingers('L', 0.1, 0.2); fig.fingers('R', 0.05, 0.15);
    const R = Larm * 0.985;

    return (a) => {
      const f = a * N, i = Math.min(N - 1, Math.floor(f)), s = smooth(0, 1, a);
      const { tw, rl, fx } = sched(a);
      torso(lerp(PT[i], PT[i + 1], f - i), rl, tw, fx);
      fig.neck(lerp(-deg(12), deg(10), s), SG * lerp(deg(80), -deg(30), s));   // a=0 转头看左手；a=1 左侧脸颊贴向垫子
      for (const [sd] of sides) fig.scapula(sd, 0, 0);
      // 右臂：手固定在垫子上，肘朝后、朝外
      fig.arm('R', hand.R, V(-0.35, 0.25, -1), { fingers: V(-0.15, 0, 1), palm: V(0, -1, 0) });
      { const i1 = fig.P('finger2-1.R'), wr = fig.P('wrist.R'); fig.thumbTo('R', i1.clone().add(i1.clone().sub(wr).multiplyScalar(0.25)).add(V(0.02, 0, 0)).setY(MAT + 0.012)); } // 拇指平放在垫子上
      // 左臂：在“肩连线—胸口朝向”平面里从侧上方（打开）扫到胸口前方（穿过去）
      const SL = fig.P('upperarm01.L'), SR = fig.P('upperarm01.R');
      const lat = SL.clone().sub(SR).normalize();
      const tUp = fig.P('neck01').sub(fig.P('spine04')).normalize();
      const c = V().crossVectors(lat, tUp).normalize();
      const phi = lerp(-deg(8), deg(100), s);
      const d = lat.clone().multiplyScalar(Math.cos(phi)).addScaledVector(c, Math.sin(phi)).normalize();
      // 中途屈肘，手从肩下方贴着垫子穿过去，而不是在身体左侧画大弧
      const W = SL.clone().addScaledVector(d, R * (1 - 0.42 * Math.sin(Math.PI * clamp(s * 1.08, 0, 1))));
      W.y = Math.max(W.y, WRIST_Y + 0.005);
      W.y = lerp(W.y, ARM1_Y, smooth(0.75, 1, a));   // 最后整条手臂平放在垫子上（手背贴垫）
      const palm = V(0, 0, 1).lerp(V(0, 1, 0), s).normalize();
      fig.arm('L', W, c.clone().negate().addScaledVector(tUp, 0.3), { palm, fingers: W.clone().sub(fig.P('upperarm01.L')).normalize() });
    };
  },
};
