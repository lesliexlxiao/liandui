// 推荐计划包。venue：gym 健身房 / home 家里哑铃 / bw 自重 / any 哪里都能练；kind：full 全身 / split 按部位
// items：[动作, '组数 × 次数', 一句提示]，顺序就是推荐的训练顺序
const FULL = '每次练全身：先腿，再推和拉，最后核心。A、B 两套轮着练，中间至少隔一天。';
export const WORKOUTS = [
  { id: 'full-a', venue: 'gym', kind: 'full', name: '全身 A · 健身房', intro: FULL,
    items: [['leg-press', '3 组 × 10–12 次', '下背贴住靠背'], ['smith-bench-press', '3 组 × 8–12 次', '推'], ['lat-pulldown', '3 组 × 8–12 次', '拉'], ['db-romanian-deadlift', '3 组 × 8–12 次', '臀腿后侧，背要平'], ['lateral-raise', '2 组 × 12–15 次', '重量要轻'], ['plank', '2 组 × 30–45 秒', '收尾']] },
  { id: 'full-b', venue: 'gym', kind: 'full', name: '全身 B · 健身房', intro: FULL,
    items: [['goblet-squat', '3 组 × 8–12 次', '蹲到大腿平行地面'], ['seated-cable-row', '3 组 × 10–12 次', '拉'], ['db-shoulder-press', '3 组 × 8–12 次', '推'], ['glute-bridge', '3 组 × 12–15 次', '顶端夹臀停 1 秒'], ['incline-db-press', '2 组 × 10–12 次', '上胸'], ['crunch', '2 组 × 15–20 次', '收尾']] },
  { id: 'home-a', venue: 'home', kind: 'full', name: '全身 A · 家里哑铃', intro: FULL + '需要一对哑铃、一张瑜伽垫，有椅子更方便。',
    items: [['goblet-squat', '3 组 × 10–12 次', '蹲到大腿平行地面'], ['db-floor-press', '3 组 × 8–12 次', '推'], ['one-arm-db-row', '每侧 3 组 × 10–12 次', '一手一膝撑在椅子上'], ['db-romanian-deadlift', '3 组 × 10–12 次', '背要平'], ['db-shoulder-press', '2 组 × 10–12 次', '坐在椅子上做'], ['plank', '2 组 × 30–45 秒', '收尾']] },
  { id: 'home-b', venue: 'home', kind: 'full', name: '全身 B · 家里哑铃', intro: FULL + '需要一对哑铃、一张瑜伽垫。',
    items: [['split-squat', '每侧 3 组 × 8–12 次', '可以双手各拿一只哑铃'], ['push-up', '3 组 × 8–12 次', '做不了就扶着桌子做'], ['one-arm-db-row', '每侧 3 组 × 10–12 次', '拉'], ['glute-bridge', '3 组 × 12–15 次', '可以把哑铃放在髋部加重'], ['lateral-raise', '2 组 × 12–15 次', '重量要轻'], ['lying-leg-raise', '2 组 × 10–12 次', '下背贴地']] },
  { id: 'bw-a', venue: 'bw', kind: 'full', name: '全身 A · 自重', intro: FULL + '只需要一张瑜伽垫。',
    items: [['bodyweight-squat', '3 组 × 12–15 次', '慢下快起'], ['push-up', '3 组 × 8–12 次', '做不了就跪姿或扶桌子'], ['glute-bridge', '3 组 × 12–15 次', '顶端夹臀停 1 秒'], ['superman', '3 组 × 10–12 次', '练背，抬起停 2 秒'], ['plank', '3 组 × 30–45 秒', '收尾']] },
  { id: 'bw-b', venue: 'bw', kind: 'full', name: '全身 B · 自重', intro: FULL + '只需要一张瑜伽垫。',
    items: [['split-squat', '每侧 3 组 × 8–12 次', '后膝接近地面'], ['push-up', '3 组 × 8–12 次', '推'], ['superman', '3 组 × 10–12 次', '练背'], ['glute-bridge', '3 组 × 15 次', '慢放'], ['crunch', '2 组 × 15–20 次', '只卷上背'], ['lying-leg-raise', '2 组 × 10–12 次', '下背贴地']] },
  { id: 'chest', venue: 'gym', kind: 'split', name: '胸部 · 入门', intro: '先做多关节的推，再做孤立的夹。第一个动作重量最大，后面逐步减轻。',
    items: [['push-up', '2 组 × 10 次', '热身，动作放慢'], ['smith-bench-press', '4 组 × 8–12 次', '主项'], ['incline-db-press', '3 组 × 10–12 次', '练上胸'], ['pec-deck', '3 组 × 12–15 次', '夹到中间停住'], ['incline-db-fly', '2 组 × 12–15 次', '重量要轻，可选']] },
  { id: 'back', venue: 'gym', kind: 'split', name: '背部 · 入门', intro: '垂直拉和水平拉都要有。每个动作先沉肩，用肘带动，别用手臂硬拉。',
    items: [['lat-pulldown', '4 组 × 8–12 次', '主项'], ['seated-cable-row', '3 组 × 10–12 次', '挺胸，肘贴身体'], ['one-arm-db-row', '每侧 3 组 × 10–12 次', '背保持平'], ['straight-arm-pulldown', '3 组 × 12–15 次', '手臂伸直'], ['assisted-pull-up', '2 组 × 6–10 次', '记下辅助重量，可选']] },
  { id: 'shoulder', venue: 'gym', kind: 'split', name: '肩部 · 入门', intro: '先用很轻的外旋把肩袖热开，再做推举，小重量的平举放后面。所有平举都别耸肩、别借力甩。',
    items: [['side-lying-external-rotation', '每侧 2 组 × 12–15 次', '热身激活，重量很轻'], ['smith-shoulder-press', '4 组 × 8–12 次', '主项'], ['lateral-raise', '4 组 × 12–15 次', '练肩宽'], ['reverse-pec-deck', '3 组 × 12–15 次', '练后肩'], ['front-raise', '2 组 × 12 次', '前束推举时已练到，可选']] },
  { id: 'legs', venue: 'gym', kind: 'split', name: '腿臀 · 入门', intro: '先做负重最大的腿举和深蹲，再做臀腿后侧，单侧动作放后面。',
    items: [['leg-press', '4 组 × 10–12 次', '主项'], ['goblet-squat', '3 组 × 8–12 次', '蹲到大腿平行地面'], ['db-romanian-deadlift', '3 组 × 8–12 次', '背要平'], ['split-squat', '每侧 2 组 × 10 次', '后膝接近地面'], ['glute-bridge', '2 组 × 12–15 次', '顶端夹臀']] },
  { id: 'core', venue: 'any', kind: 'split', name: '核心 · 入门', intro: '先做稳定类（平板），再做卷曲类。动作慢、呼吸稳，比次数多更重要。',
    items: [['plank', '3 组 × 30–60 秒', '身体一条直线'], ['crunch', '3 组 × 15–20 次', '只卷上背'], ['lying-leg-raise', '3 组 × 10–15 次', '下背贴地'], ['ab-wheel', '3 组 × 6–10 次', '进阶，推到能控制的距离'], ['hanging-knee-raise', '2 组 × 8–12 次', '进阶，下杠踩箱子']] },
];
// 攀岩专区（kind: climb）：只在 #/climbing 出现，不进首页的推荐列表
WORKOUTS.push(
  { id: 'climb-warmup', venue: 'any', kind: 'climb', name: '攀岩前热身', intro: '上墙前 5 分钟：先快走或开合跳 1–2 分钟让身体热起来，再做下面 4 个动作，最后在最简单的线路上爬 2–3 条。攀岩前不做长时间静态拉伸。',
    items: [['arm-circles', '1 组 × 20 次', '向前、向后各 10 圈'], ['scapular-pull-up', '2 组 × 8 次', '手臂伸直，只动肩胛'], ['wrist-finger-warmup', '1 组 × 20 次', '手腕绕环、握拳张开'], ['worlds-greatest-stretch', '每侧 1 组 × 5 次', '打开髋和胸椎']] },
  { id: 'climb-cooldown', venue: 'any', kind: 'climb', name: '攀岩后拉伸', intro: '爬完、心率降下来以后做，约 5 分钟。每个动作有明显拉伸感但不疼，保持 30 秒左右，均匀呼吸，不要弹震。',
    items: [['forearm-flexor-stretch', '每侧 1 组 × 30 秒', '手指往回扳'], ['forearm-extensor-stretch', '每侧 1 组 × 30 秒', '手背往回压'], ['doorway-chest-stretch', '1 组 × 30 秒', '打开胸前侧'], ['childs-pose', '1 组 × 45 秒', '背阔肌和下背'], ['frog-stretch', '1 组 × 45 秒', '大腿内侧']] },
);
export const RULES = [
  ['留 1–3 次余力', '每组做到再做 1–3 次就做不动为止，不必每组都练到力竭。'],
  ['满了再加重', '所有组都做满上限次数，下次加最小一档重量，次数回到下限重新往上加。'],
  ['先热身', '5–10 分钟轻松有氧，再用轻重量做 1–2 组这一天的第一个动作。'],
  ['组间休息', '多关节大动作 2 分钟左右，小动作 60–90 秒。'],
];
