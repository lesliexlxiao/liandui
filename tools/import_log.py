"""把训练记录 JSON（截图转录格式）转成站点“我的”页面的数据 assets/js/data/mylog.js。
用法：python3 tools/import_log.py <训练记录.json>
只导出训练内容（日期、部位、动作、重量、次数/秒数），不导出体成分等其他信息。
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME_TO_ID = {
    '俯卧撑': 'push-up', '史密斯卧推': 'smith-bench-press', '哑铃上斜卧推': 'incline-db-press', '上斜飞鸟': 'incline-db-fly', '蝴蝶机夹胸': 'pec-deck',
    '史密斯推肩': 'smith-shoulder-press', '侧平举': 'lateral-raise', '哑铃后束': 'rear-delt-fly', '后束侧平举': 'rear-delt-fly', '前平举': 'front-raise',
    '辅助引体': 'assisted-pull-up', '高位下拉': 'lat-pulldown', '坐姿划船': 'seated-cable-row', '直臂下压': 'straight-arm-pulldown', '单臂划船': 'one-arm-db-row',
    '平板支撑': 'plank', '卷腹': 'crunch', '抬腿': 'lying-leg-raise', '腹肌轮': 'ab-wheel', '垂悬举腿': 'hanging-knee-raise',
}
GROUP = {'胸部': 'chest', '背部': 'back', '肩部': 'shoulder', '核心': 'core'}

src = json.load(open(sys.argv[1], encoding='utf-8'))
sessions = []
for t in src['training_records']:
    items = []
    for e in t['exercises']:
        sets = []
        for s in e['sets']:
            w, guess = s.get('weight_kg'), False
            if w is None and s.get('possible_weight_kg') is not None:
                w, guess = s['possible_weight_kg'], True
            sets.append({k: v for k, v in {'w': w, 'guess': guess or None, 'reps': s.get('reps'), 'sec': s.get('seconds'), 'each': s.get('weight_basis') == 'each_side_explicit' or None}.items() if v is not None})
        items.append({'name': e['exercise_raw'], 'id': NAME_TO_ID.get(e['exercise_raw']), 'raw': e.get('raw_text', ''), 'sets': sets})
    sessions.append({'date': t['date'], 'group': GROUP.get(t['category'], 'other'), 'cat': t['category'], 'items': items})
sessions.sort(key=lambda s: s['date'])
out = os.path.join(ROOT, 'assets/js/data/mylog.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write('// 由 tools/import_log.py 生成，请勿手改。重量为 null 表示原记录没写；guess 表示按上一组推测的重量。\n')
    f.write('export const MYLOG = ' + json.dumps({'sessions': sessions}, ensure_ascii=False, indent=1) + ';\n')
missing = sorted({i['name'] for s in sessions for i in s['items'] if not i['id']})
print('写入', out, len(sessions), '次训练', sum(len(i['sets']) for s in sessions for i in s['items']), '组', '未匹配动作:', missing or '无')
