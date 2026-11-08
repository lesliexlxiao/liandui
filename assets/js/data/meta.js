// 动作基础信息。肌肉键名见 engine.js 的 MUSCLES；group：chest/back/shoulder/core
export const MUSCLE_NAMES = {
  chest: '胸大肌', 'delt-front': '三角肌前束', 'delt-side': '三角肌中束', 'delt-rear': '三角肌后束', biceps: '肱二头肌', triceps: '肱三头肌',
  forearms: '前臂', lats: '背阔肌', upperback: '斜方肌 / 菱形肌', lowerback: '竖脊肌', abs: '腹直肌', obliques: '腹斜肌', glutes: '臀肌',
  quads: '股四头肌', 'hip-flexors': '髋屈肌', hamstrings: '腘绳肌', calves: '小腿',
};
export const GROUPS = { chest: '胸部', back: '背部', shoulder: '肩部', core: '核心' };
export const EXERCISES = [
  { id: 'push-up', n: '俯卧撑', en: 'Push-up', group: 'chest', eq: '自重', lv: '入门', main: ['chest'], aux: ['triceps', 'delt-front', 'abs'] },
  { id: 'smith-bench-press', n: '史密斯卧推', en: 'Smith Machine Bench Press', group: 'chest', eq: '器械', lv: '入门', main: ['chest'], aux: ['triceps', 'delt-front'] },
  { id: 'incline-db-press', n: '哑铃上斜卧推', en: 'Incline Dumbbell Press', group: 'chest', eq: '哑铃', lv: '入门', main: ['chest'], aux: ['delt-front', 'triceps'] },
  { id: 'incline-db-fly', n: '上斜哑铃飞鸟', en: 'Incline Dumbbell Fly', group: 'chest', eq: '哑铃', lv: '进阶', main: ['chest'], aux: ['delt-front'] },
  { id: 'pec-deck', n: '蝴蝶机夹胸', en: 'Pec Deck Fly', group: 'chest', eq: '器械', lv: '入门', main: ['chest'], aux: ['delt-front'] },
  { id: 'smith-shoulder-press', n: '史密斯推肩', en: 'Smith Machine Shoulder Press', group: 'shoulder', eq: '器械', lv: '入门', main: ['delt-front', 'delt-side'], aux: ['triceps', 'upperback'] },
  { id: 'lateral-raise', n: '哑铃侧平举', en: 'Dumbbell Lateral Raise', group: 'shoulder', eq: '哑铃', lv: '入门', main: ['delt-side'], aux: ['delt-front', 'upperback'] },
  { id: 'rear-delt-fly', n: '俯身哑铃飞鸟', en: 'Bent-over Rear Delt Fly', group: 'shoulder', eq: '哑铃', lv: '入门', main: ['delt-rear'], aux: ['upperback'] },
  { id: 'front-raise', n: '哑铃前平举', en: 'Dumbbell Front Raise', group: 'shoulder', eq: '哑铃', lv: '入门', main: ['delt-front'], aux: ['chest', 'delt-side'] },
  { id: 'assisted-pull-up', n: '辅助引体向上', en: 'Assisted Pull-up', group: 'back', eq: '器械', lv: '入门', main: ['lats'], aux: ['biceps', 'upperback', 'delt-rear'] },
  { id: 'lat-pulldown', n: '高位下拉', en: 'Lat Pulldown', group: 'back', eq: '器械', lv: '入门', main: ['lats'], aux: ['upperback', 'delt-rear', 'biceps'] },
  { id: 'seated-cable-row', n: '坐姿绳索划船', en: 'Seated Cable Row', group: 'back', eq: '器械', lv: '入门', main: ['upperback', 'lats'], aux: ['delt-rear', 'biceps'] },
  { id: 'straight-arm-pulldown', n: '直臂下压', en: 'Straight-arm Pulldown', group: 'back', eq: '器械', lv: '入门', main: ['lats'], aux: ['triceps', 'abs'] },
  { id: 'one-arm-db-row', n: '单臂哑铃划船', en: 'One-arm Dumbbell Row', group: 'back', eq: '哑铃', lv: '入门', main: ['lats', 'upperback'], aux: ['delt-rear', 'biceps'] },
  { id: 'plank', n: '平板支撑', en: 'Plank', group: 'core', eq: '自重', lv: '入门', main: ['abs'], aux: ['obliques', 'glutes', 'delt-front'] },
  { id: 'crunch', n: '卷腹', en: 'Crunch', group: 'core', eq: '自重', lv: '入门', main: ['abs'], aux: ['obliques'] },
  { id: 'lying-leg-raise', n: '仰卧抬腿', en: 'Lying Leg Raise', group: 'core', eq: '自重', lv: '入门', main: ['abs', 'hip-flexors'], aux: ['obliques'] },
  { id: 'ab-wheel', n: '跪姿腹肌轮', en: 'Kneeling Ab Wheel Rollout', group: 'core', eq: '自重', lv: '进阶', main: ['abs'], aux: ['lats', 'obliques'] },
  { id: 'hanging-knee-raise', n: '悬垂举腿', en: 'Hanging Knee Raise', group: 'core', eq: '自重', lv: '进阶', main: ['abs', 'hip-flexors'], aux: ['forearms', 'lats'] },
];
export const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
