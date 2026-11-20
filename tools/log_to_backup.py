"""把训练记录 JSON（截图转录格式）转成练对的备份文件，在“记录 → 导入备份”里导入。
用法：python3 tools/log_to_backup.py <训练记录.json> <输出.json>
只导出训练内容（日期、部位、动作、重量、次数/秒数）。输出文件放在仓库外面，不要提交。
"""
import json, sys

NAME_TO_ID = {
    '俯卧撑': 'push-up', '史密斯卧推': 'smith-bench-press', '哑铃上斜卧推': 'incline-db-press', '上斜飞鸟': 'incline-db-fly', '蝴蝶机夹胸': 'pec-deck',
    '史密斯推肩': 'smith-shoulder-press', '侧平举': 'lateral-raise', '哑铃后束': 'rear-delt-fly', '后束侧平举': 'rear-delt-fly', '前平举': 'front-raise',
    '辅助引体': 'assisted-pull-up', '高位下拉': 'lat-pulldown', '坐姿划船': 'seated-cable-row', '直臂下压': 'straight-arm-pulldown', '单臂划船': 'one-arm-db-row',
    '平板支撑': 'plank', '卷腹': 'crunch', '抬腿': 'lying-leg-raise', '腹肌轮': 'ab-wheel', '垂悬举腿': 'hanging-knee-raise',
}
GROUP = {'胸部': 'chest', '背部': 'back', '肩部': 'shoulder', '核心': 'core'}

src = json.load(open(sys.argv[1], encoding='utf-8'))
custom, sessions = {}, []
for t in src['training_records']:
    items = []
    for e in t['exercises']:
        name = e['exercise_raw']
        ex = NAME_TO_ID.get(name)
        if not ex:  # 动作库里没有的，存成自定义动作
            ex = custom.setdefault(name, {'id': 'c-log-%d' % len(custom), 'n': name, 'group': GROUP.get(t['category'], 'other'), 'custom': True})['id']
        sets = []
        for s in e['sets']:
            w = s.get('weight_kg') if s.get('weight_kg') is not None else s.get('possible_weight_kg')
            one = {'sec': s['seconds']} if s.get('seconds') is not None else {k: v for k, v in {'w': w, 'r': s.get('reps')}.items() if v is not None}
            if one: sets.append(one)
        if sets: items.append({'ex': ex, 'sets': sets})
    sessions.append({'id': 'h-' + t['date'], 'pack': None, 'packName': t['category'], 'date': t['date'], 'items': items})
sessions.sort(key=lambda s: s['date'])
json.dump({'packs': [], 'custom': list(custom.values()), 'sessions': sessions}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('写入', sys.argv[2], len(sessions), '次训练', sum(len(i['sets']) for s in sessions for i in s['items']), '组', '自定义动作:', list(custom) or '无')
