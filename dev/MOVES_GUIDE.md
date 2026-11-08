# 练对 3D 动作编写指南（给动作作者）

每个动作是一个 ES 模块：`assets/js/moves/<id>.js`，默认导出：

```js
import { V, deg, box, rod, placeRod, mesh, M, dumbbell, setAlong, flatBench, inclineBench, floorMat, weightStack, plateDisc, lerp, clamp, smooth } from '../engine.js';
const T = window.THREE;
export default {
  view: { yaw, pitch, radius, target: [x, y, z] },     // 默认相机（围绕 target 的球坐标，yaw=0 时相机在 +Z 方向）
  views: { side: [yaw, pitch], front: [yaw, pitch], rear: [yaw, pitch] },  // 页面上的“侧面/前侧/后侧”按钮
  phases: ['准备', '推起', '顶峰', '慢慢下放'],          // 动画四个阶段的标签：0 准备、1 发力、2 顶点停住、3 还原
  build({ scene, fig }) {
    // 1) 先摆出 a=0 的姿势，读关节位置，再按身体尺寸搭器械（器械只建一次）
    // 2) 返回 update(a, opt)：每帧调用，a∈[0,1]，0=起始姿势，1=发力完成（收缩到位）
    return (a, opt = {}) => { ... };
  },
};
```
参考实现：`assets/js/moves/lat-pulldown.js`（高位下拉，已验收）。

## 人体
- MakeHuman 女性，身高约 1.59 m。静止为 A 字姿势，面朝 +Z，人的左侧是 +X。地面 y=0。
- 关节名（L/R）：肩 `upperarm01.L`，肘 `lowerarm01.L`，腕 `wrist.L`，髋 `upperleg01.L`，膝 `lowerleg01.L`，踝 `foot.L`，脚尖 `toe1-1.L`，中指根 `finger3-1.L`，头 `head`，脊柱 `spine05`(腰)…`spine01`(胸)，`neck01`，锁骨 `clavicle.L`。
- `fig.L` = { upper, fore, thigh, shin } 肢段长度（米）。

## fig API（每帧按这个顺序调用）
1. `fig.place(hipMid, forward, up)`：整体摆放。hipMid=两髋中点世界坐标；forward=胸口朝向；up=头顶方向。仰卧：forward=V(0,1,0)，up=头的方向。俯卧：forward=V(0,-1,0)。
2. `fig.spine(flex, side, twist)`：弧度。flex>0 含胸前屈，<0 挺胸后伸。`fig.neck(flex)`。
3. `fig.scapula(side, elev, retract)`：肩胛上提 / 后缩（弧度，约 ±0.25 内）。
4. `fig.leg(side, thighDir, shinDir)`：大腿、小腿的世界方向向量。`fig.foot(side, toeDir, topDir)`：脚尖方向与脚背法线（平踩地面 = 默认）。
5. `fig.shiftTo(jointName, worldPos)`：整体平移，让某个关节（如 `foot.L`、`lowerleg01.L`）落到接触点。地面上脚踝高度约 0.068。
6. `fig.arm(side, wristTarget, pole, { palm, fingers })`：手臂 IK。pole=肘尖大致朝向；palm=掌心朝向；fingers=手指方向（默认沿前臂）。
7. `fig.fingers(side, curl, thumb)`：0 张开 ~ 1 握拳。`fig.grip(side)` → { p 握点（手指根部掌心前方）, palm, fw 手指方向, ac 小指→食指方向 }。握杠/握哑铃时把器械放在 grip.p。`fig.thumbTo(side, target)` 让拇指扣过来。
8. `fig.P(name)` 读关节世界坐标；`fig.byName[name]` 直接操作骨骼（局部 quaternion）后要 `fig.update()`。

器械零件（engine.js）：`box(parent,x,y,z,sx,sy,sz,material)`、`rod(parent,a,b,r,material)` + `placeRod(m,A,B)` 移动、`dumbbell(parent)`（沿局部 Z，`setAlong(db, pos, axis)`；手握哑铃时轴向用 grip.ac）、`plateDisc`、`flatBench(parent,x,z,top,len)`、`inclineBench(parent,x,z,seatTop,angleDeg)`、`floorMat`、`weightStack(parent,x,z)` → `.set(lift)`、材质 `M.graphite/dark/chrome/pad/rubber/plate/mat`。缺什么零件就在自己的动作文件里用这些拼。

## 调试与验收
- 本机已有静态服务器：`http://127.0.0.1:8765/dev/move.html?id=<id>&a=0.5&view=side`
- 页面暴露 `__dev.pose(a)`、`__dev.view(yaw,pitch,radius,[x,y,z])`、`__dev.look(dx,dy,dz,'wrist.L')`（近距离看某个关节）。
- 截图用 agent-browser，**必须带自己的 session**（多人同时在用）：
  `agent-browser --session <你的名字> set viewport 700 700`
  `agent-browser --session <你的名字> open "http://127.0.0.1:8765/dev/move.html?id=push-up&a=0"`
  `agent-browser --session <你的名字> wait --fn "window.__dev&&window.__dev.ready"`
  `agent-browser --session <你的名字> eval "__dev.pose(1);1"`
  `agent-browser --session <你的名字> screenshot /tmp/xxx.png`（用 Read 看图）
  `agent-browser --session <你的名字> errors`（看 JS 报错）。做完 `agent-browser --session <你的名字> close`。
- 每个动作至少检查：a=0、0.5、1 三个时刻 × 默认/侧面/前侧三个视角。
- 验收标准：动作符合标准做法（关节角度、轨迹、器械位置合理）；手握住把手/哑铃而不是穿过去；脚踩地、身体压在凳子/垫子上而不是悬空或穿模；四肢不穿过身体或器械；默认视角能看清主要发力肌肉（橙色）。

## 规则
- 只写自己负责的动作文件，**不要改** engine.js、meta.js、lat-pulldown.js 或别人的文件。
- 引擎有 bug 或缺功能：在自己文件里绕过去（例如直接操作 fig.byName 骨骼），并在最终报告里写明。
- 肌肉着色由 meta.js 的 main/aux 决定，如果着色区域明显不对，在报告里说明，不要自己改 engine。
