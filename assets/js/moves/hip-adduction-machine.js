// 坐姿髋内收：与坐姿髋外展是同一台机器（机器搭建见 hip-abduction-machine.js 的 buildMachine），
// 腿垫换到膝盖内侧。坐稳、背贴靠背，双手握座椅两侧把手，双脚踩在随摆臂转动的脚踏上。
// a=0 双腿向两侧张开（起始位置，每侧约 36°）→ a=1 双腿向中间夹拢到两块腿垫相碰，上身不动。
import { smooth } from '../engine.js';
import { buildMachine, OPEN } from './hip-abduction-machine.js';

export default {
  view: { yaw: 0.45, pitch: 0.5, radius: 3.0, target: [0, 0.7, 0.15] },
  views: { side: [Math.PI / 2, 0.1], front: [0.05, 0.3], rear: [Math.PI - 0.4, 0.5] },
  phases: ['准备', '向内夹拢', '夹紧停住', '慢慢打开'],
  build({ scene, fig }) {
    const m = buildMachine(scene, fig, 'add');
    return (a) => { const o = OPEN + (m.closed - OPEN) * smooth(0, 1, a); m.update(o); };
  },
};
