// 替代动作：练同一块肌肉、动作模式相近，只是器械不同。器械被占或家里没有器械时用。
// 跟练页“换动作”和动作详情页“替代动作”都用这一份。
export const ALTS = {
  // 胸
  'push-up': ['incline-push-up', 'smith-bench-press', 'db-floor-press'],
  'incline-push-up': ['push-up'],
  'smith-bench-press': ['barbell-bench-press', 'db-bench-press', 'push-up'],
  'barbell-bench-press': ['smith-bench-press', 'db-bench-press'],
  'db-bench-press': ['smith-bench-press', 'barbell-bench-press', 'db-floor-press'],
  'db-floor-press': ['db-bench-press', 'push-up'],
  'incline-db-press': ['smith-bench-press', 'db-floor-press'],
  'pec-deck': ['incline-db-fly'],
  'incline-db-fly': ['pec-deck'],
  // 肩
  'smith-shoulder-press': ['db-shoulder-press', 'barbell-overhead-press'],
  'db-shoulder-press': ['smith-shoulder-press', 'barbell-overhead-press'],
  'barbell-overhead-press': ['smith-shoulder-press', 'db-shoulder-press'],
  'lateral-raise': ['single-arm-lateral-raise'],
  'single-arm-lateral-raise': ['lateral-raise'],
  'rear-delt-fly': ['reverse-pec-deck'],
  'reverse-pec-deck': ['rear-delt-fly'],
  'side-lying-external-rotation': ['cuban-rotation'],
  'cuban-rotation': ['side-lying-external-rotation'],
  // 背
  'lat-pulldown': ['assisted-pull-up', 'band-assisted-pull-up', 'reverse-grip-lat-pulldown'],
  'reverse-grip-lat-pulldown': ['lat-pulldown', 'assisted-pull-up'],
  'assisted-pull-up': ['band-assisted-pull-up', 'lat-pulldown'],
  'band-assisted-pull-up': ['assisted-pull-up', 'lat-pulldown'],
  'seated-cable-row': ['one-arm-db-row', 'wide-grip-cable-row'],
  'wide-grip-cable-row': ['seated-cable-row', 'one-arm-db-row'],
  'one-arm-db-row': ['seated-cable-row'],
  // 腿臀
  'leg-press': ['hack-squat', 'goblet-squat'],
  'hack-squat': ['leg-press', 'goblet-squat'],
  'goblet-squat': ['leg-press', 'bodyweight-squat'],
  'bodyweight-squat': ['goblet-squat'],
  'split-squat': ['bulgarian-split-squat', 'goblet-squat'],
  'bulgarian-split-squat': ['split-squat'],
  'glute-bridge': ['barbell-hip-thrust'],
  'barbell-hip-thrust': ['glute-bridge'],
  'db-romanian-deadlift': ['glute-bridge'],
  // 核心
  'lying-leg-raise': ['hanging-knee-raise'],
  'hanging-knee-raise': ['lying-leg-raise'],
};
