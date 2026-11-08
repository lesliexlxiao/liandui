// “我的”页面的周计划。target 为本周目标，last 为上次记录（来自训练记录）
export const PLAN = {
  id: '2026-11-09', title: '下周计划', range: '11/9 – 11/15',
  note: '重量按“所有组做满上限就加一档”的规则，从最近一次记录往上推。',
  days: [
    { date: '2026-11-09', label: '周一', group: 'chest', name: '胸', items: [
      ['push-up', '3 × 12–15 次', '12 次 × 3'],
      ['smith-bench-press', '每边 10 kg × 8–10 次 × 3（先 7.5 kg 热一组）', '10 kg × 8 次 × 2'],
      ['incline-db-press', '7.5 kg × 12–15 次 × 3', '7.5 kg × 12 次 × 3（10/29）'],
      ['pec-deck', '30 kg × 13–15 次 × 3', '30 kg × 12 次 × 3'],
      ['incline-db-fly', '5 kg × 12–15 次 × 2', '5 kg × 12 次 × 3'],
    ] },
    { date: '2026-11-10', label: '周二', group: 'back', name: '背', items: [
      ['lat-pulldown', '25 kg × 12 次 × 4', '20 kg × 12，25 kg × 12 × 3'],
      ['seated-cable-row', '27.5 kg × 10–12 次 × 4', '25 kg × 12 次 × 4'],
      ['one-arm-db-row', '7.5 kg × 12–15 次 × 3', '7.5 kg × 12 次 × 3（10/30）'],
      ['straight-arm-pulldown', '7.5 kg × 15 次 × 3', '7.5 kg × 12 次 × 3'],
      ['assisted-pull-up', '10 次 × 3，记下辅助重量', '10 次 × 3'],
    ] },
    { date: '2026-11-12', label: '周四', group: 'shoulder', name: '肩', items: [
      ['smith-shoulder-press', '每边 7.5 kg × 12 次 × 3', '7.5 kg × 12、10 次'],
      ['lateral-raise', '2.5 kg × 15 次 × 4', '2.5 kg × 12 次 × 4'],
      ['rear-delt-fly', '2.5 kg × 15 次 × 3', '2.5 kg × 12 次 × 3'],
      ['front-raise', '2.5 kg × 12 次 × 2', '2.5 kg × 12 次 × 3'],
    ] },
    { date: '2026-11-13', label: '周五', group: 'core', name: '核心', items: [
      ['plank', '75 秒 × 4', '70 秒 × 4'],
      ['crunch', '20 次 × 3', '20、20、16 次'],
      ['lying-leg-raise', '12–15 次 × 3', '12 次 × 3'],
      ['ab-wheel', '10 次 × 3', '8、10、10 次'],
    ] },
  ],
  rest: '周三、周六、周日休息',
};
