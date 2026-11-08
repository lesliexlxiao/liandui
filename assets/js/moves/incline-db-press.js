// 哑铃上斜卧推：靠背约 30°，双脚踩地；哑铃从上胸两侧推到上胸正上方（两只哑铃不相碰）
// a=0 哑铃在上胸两侧 → a=1 手臂推直
import { V, deg, lerp, box, rod, M, dumbbell, setAlong } from '../engine.js';
const T = window.THREE;

// 上斜凳（引擎自带 inclineBench 的靠背旋转方向是反的，靠背会朝下倾斜，所以这里自己搭）
function myInclineBench(parent, z, seatTop, angle, backLen = 0.86) {
  const s = Math.sin(deg(angle)), c = Math.cos(deg(angle));
  box(parent, 0, seatTop - 0.04, z + 0.15, 0.3, 0.08, 0.36, M.pad);
  const back = new T.Group(); parent.add(back); back.position.set(0, seatTop - 0.02, z - 0.04); back.rotation.x = deg(angle);
  box(back, 0, 0.02, -backLen / 2, 0.28, 0.08, backLen, M.pad); box(back, 0, -0.035, -backLen / 2, 0.14, 0.03, backLen * 0.9, M.graphite);
  box(parent, 0, (seatTop - 0.1) / 2, z + 0.15, 0.06, seatTop - 0.1, 0.06);
  box(parent, 0, 0.02, z - 0.2, 0.12, 0.04, 0.9, M.dark);
  rod(parent, [0, 0.05, z - 0.55], [0, seatTop - 0.06 + s * backLen * 0.6, z - 0.04 - c * backLen * 0.6], 0.025, M.graphite);
  box(parent, 0, 0.02, z + 0.22, 0.42, 0.04, 0.08, M.dark); box(parent, 0, 0.02, z - 0.62, 0.46, 0.04, 0.08, M.dark);
  // 靠背表面上的一点、沿靠背向上的方向、靠背法线
  return { P0: V(0, seatTop - 0.02 + 0.06 * c, z - 0.04 + 0.06 * s), up: V(0, s, -c), n: V(0, c, s) };
}

export default {
  view: { yaw: 0.85, pitch: 0.3, radius: 2.9, target: [0, 0.82, -0.12] },
  views: { side: [Math.PI / 2, 0.12], front: [0.2, 0.22], rear: [-2.3, 0.35] },
  phases: ['准备', '推起', '顶端', '慢慢下放'],
  build({ scene, fig }) {
    const SEAT = 0.42, ANG = 30, OFF = 0.095;
    const bench = myInclineBench(scene, 0, SEAT, ANG);
    const up = bench.up, n = bench.n;
    // 髋：坐在座垫上，躯干背面贴住靠背（脊柱线离靠背表面约 OFF）
    const hipY = SEAT + 0.095, base = bench.P0.clone().addScaledVector(n, OFF);
    const HIP = base.clone().addScaledVector(up, (hipY - base.y) / up.y);
    const pose = () => {
      fig.place(HIP, n, up);
      fig.spine(-deg(6)); fig.neck(deg(8));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        const th = V(x * 0.3, -0.22, 0.93).normalize(), K = H.clone().addScaledVector(th, fig.L.thigh);
        const dy = K.y - 0.068, h = Math.sqrt(Math.max(0, fig.L.shin ** 2 - dy * dy - 0.0025));
        fig.leg(s, th, V(x * 0.05, -dy, -h)); // 脚在膝盖正下方略靠后，脚掌平踩地面
        fig.foot(s, V(x * 0.3, 0, 1), V(0, 1, 0));
      }
      for (const s of ['L', 'R']) fig.scapula(s, -0.02, 0.1);
    };
    pose();
    const dbs = { L: dumbbell(scene, 0.055), R: dumbbell(scene, 0.055) };
    fig.fingers('L', 0.9, 0.6); fig.fingers('R', 0.9, 0.6);
    const hold = (s, target, pole, h) => {
      const w = target.clone().add(V(0, -0.07, 0));
      for (let i = 0; i < 4; i++) { fig.arm(s, w, pole, h); w.add(target.clone().sub(fig.grip(s).p)); }
      fig.arm(s, w, pole, h);
    };

    return (a) => {
      pose();
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, S = fig.P('upperarm01.' + s);
        // 起始：上胸两侧、前臂竖直；终点：肩关节正上方略向内（两只哑铃间隔几厘米）
        const p0 = V(x * 0.3, S.y + 0.05, S.z + 0.07), p1 = V(x * 0.165, S.y + 0.47, S.z + 0.08);
        const p = p0.clone().lerp(p1, a);
        hold(s, p, V(x, -0.75, 0.25), { fingers: V(0, 1, -0.32), palm: V(0, -0.15, 1) });
        const g = fig.grip(s);
        setAlong(dbs[s], g.p, g.ac);
        fig.thumbTo(s, g.p.clone().addScaledVector(g.fw, -0.022).addScaledVector(g.palm, 0.014).addScaledVector(g.ac, 0.02));
      }
    };
  },
};
