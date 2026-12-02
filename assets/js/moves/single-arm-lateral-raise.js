// 单侧哑铃侧平举（侧倾版，演示左手）：双脚靠近立柱，右手抓住立柱，整个身体向左（远离立柱、朝持铃一侧）倾斜约 12°；
// 左手持哑铃自然垂下，在身体前侧略偏下、掌心朝内 → 手肘带动往侧面抬到与肩同高（肘微屈、不耸肩），掌心转为朝下
import { V, deg, box, rod, mesh, M, dumbbell, setAlong, floorMat, lerp } from '../engine.js';
const T = window.THREE;

export default {
  colorSide: 1, // 演示的是左侧，只给左侧着色
  view: { yaw: 0.35, pitch: 0.14, radius: 3.5, target: [-0.05, 0.98, 0.05] },
  views: { side: [Math.PI / 2, 0.1], front: [0.1, 0.12], rear: [Math.PI - 0.4, 0.14] },
  phases: ['准备', '侧平举', '顶峰', '慢慢下放'],
  build({ scene, fig }) {
    // 身体向左（+X，持铃一侧）倾约 12°：骨盆倾 7°，其余由脊柱侧屈完成（骨盆整体倾 12° 会让两髋高差过大，一条腿只能明显屈膝）
    const SIDE_SIGN = -1, lean = deg(7), SIDE = deg(6) * SIDE_SIGN;
    const up = V(Math.sin(lean), Math.cos(lean), 0);
    // 腿：两髋因侧倾高低不同，用两段 IK 让两只脚踝都落在地面；脚在髋的正下方偏向立柱一侧，身体从脚到头一条斜线
    const Lt = fig.L.thigh, Ls = fig.L.shin;
    const legIK = (s, A) => {
      const H = fig.P('upperleg01.' + s), d = A.clone().sub(H), dist = Math.min(d.length(), Lt + Ls - 0.003); d.normalize();
      const al = (Lt * Lt - Ls * Ls + dist * dist) / (2 * dist), ht = Math.sqrt(Math.max(0, Lt * Lt - al * al));
      const pl = V(0, 0, 1).addScaledVector(d, -d.z).normalize(), K = H.clone().addScaledVector(d, al).addScaledVector(pl, ht);
      fig.leg(s, K.clone().sub(H), H.clone().addScaledVector(d, dist).sub(K));
    };
    const stand = () => {
      fig.place(V(0, 0.8, 0), V(0, 0, 1), up);
      const hm = fig.P('upperleg01.L').add(fig.P('upperleg01.R')).multiplyScalar(0.5), C = hm.x - (hm.y - 0.068) * Math.tan(lean);
      // 双脚并拢、靠近立柱一侧；先把身体降到右腿接近伸直的高度
      const HR = fig.P('upperleg01.R'), dxR = C - 0.055 - HR.x;
      fig.shiftTo('upperleg01.R', V(HR.x, 0.068 + Math.sqrt((Lt + Ls - 0.006) ** 2 - dxR * dxR - 0.0004), HR.z));
      for (const s of ['L', 'R']) {
        const x = s === 'L' ? 1 : -1, H = fig.P('upperleg01.' + s);
        legIK(s, V(C + x * 0.055, 0.068, H.z + 0.02));
        fig.foot(s, V(x * 0.1, 0, 1));
      }
    };
    stand(); fig.spine(0, SIDE, 0);
    floorMat(scene, -0.1, 0.05, 1.4, 1.2);

    // 右手握点：手臂几乎伸直、略低于肩，身体的重量挂在这只手上；拇指朝上握住竖杆
    fig.fingers('L', 0.7, 0.6); fig.fingers('R', 0.75, 0.6);
    const hold = (s) => { const g = fig.grip(s); return g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275); };
    const SR = fig.P('upperarm01.R'), wR = SR.clone().add(V(-0.4, -0.1, 0.08));
    // 拇指朝上：掌心朝前、手指水平指向竖杆，这样 grip.ac（小指→食指）竖直，正好沿竖杆
    const palmR = V(0.15, 0, 1).normalize(), fingR = V().crossVectors(palmR, V(0, 1, 0));
    const rightArm = () => fig.arm('R', wR, V(0, -1, -0.8), { palm: palmR, fingers: fingR });
    rightArm();
    const H = hold('R'), gR = fig.grip('R');

    // 竖杆（器械立柱）：底座 + 立杆 + 顶部横梁
    const poleR = 0.02, px = H.x, pz = H.z;
    box(scene, px - 0.06, 0.02, pz, 0.26, 0.04, 0.4, M.dark); // 底座向外偏，给靠近立柱的右脚留位置
    box(scene, px, 0.07, pz, 0.12, 0.06, 0.12, M.graphite);
    rod(scene, [px, 0.05, pz], [px, 2.1, pz], poleR, M.chrome);
    box(scene, px, 2.12, pz, 0.1, 0.06, 0.1, M.graphite);
    const collar = mesh(new T.CylinderGeometry(0.03, 0.03, 0.02, 20), M.rubber, scene); collar.position.set(px, H.y - 0.085, pz); // 握把下方的防滑胶圈

    const db = dumbbell(scene);
    const fwd = deg(18); // 肩胛骨平面：手臂略在身体前方

    return (a) => {
      stand();
      fig.spine(0, SIDE, 0); fig.neck(0);
      fig.scapula('L', -deg(3), deg(2) + deg(3) * a); // 沉肩，不耸肩
      fig.scapula('R', 0, 0);
      rightArm();
      fig.thumbTo('R', H.clone().add(V(0, 0.03, 0)).addScaledVector(gR.palm, 0.018).addScaledVector(gR.fw, -0.01));

      const S = fig.P('upperarm01.L');
      const th = lerp(deg(3), deg(88), a); // 相对竖直向下（重力方向）；a=1 大臂水平、与肩同高
      const h = V(Math.cos(fwd), 0, Math.sin(fwd)), down = V(0, -1, 0);
      const R = lerp(0.415, 0.405, a);
      const w = S.clone().addScaledVector(h, R * Math.sin(th)).addScaledVector(down, R * Math.cos(th));
      w.z += 0.05 * (1 - a); // 起始哑铃在身体前侧、略偏下
      const palm = h.clone().multiplyScalar(-Math.cos(th)).addScaledVector(down, Math.sin(th));
      fig.arm('L', w, V(0.15, 0.35 * a, -1), { palm });
      const g = fig.grip('L');
      // grip.p 在握拳时近节指骨上：手柄中心移到掌心（向掌心 1.5cm、向手腕 2.75cm），四指半握包住手柄
      const c = g.p.clone().addScaledVector(g.palm, 0.015).addScaledVector(g.fw, -0.0275);
      setAlong(db, c.clone().addScaledVector(g.ac, -0.012), g.ac);
      fig.thumbTo('L', c.clone().addScaledVector(g.fw, -0.02).addScaledVector(g.palm, 0.012).addScaledVector(g.ac, 0.018));
    };
  },
};
