// 动作教学内容与语音解说。id 与 meta.js 一一对应。
// sources 只列实际打开并读过的页面；notes 记录来源分歧或未核对的地方。
//
// NARRATION 的 mode 按“位置”理解：prep = 起始姿势；con = 从起始姿势走到动作终点；
// hold = 在终点停顿；ecc = 回到起始姿势；loop = 动画循环、播最后一句提示；scap = 只做肩胛准备。
// 卧推（史密斯、平板哑铃、杠铃）、俯卧撑、上斜卧推、上斜飞鸟的起始姿势是手臂伸直在上方，所以它们的 con 是“下放”，ecc 是“推起 / 合拢”。
// 哑铃罗马尼亚硬拉、腿举、上斜俯卧撑同理：起始姿势是站直 / 腿伸直 / 手臂伸直，con 是“下放”，ecc 是“起身 / 蹬起 / 推起”。

const SL = (slug, title) => ({ name: `StrengthLog：${title}`, url: `https://www.strengthlog.com/${slug}/` });
const ACE = (path, title) => ({ name: `ACE Exercise Library：${title}`, url: `https://www.acefitness.org/resources/everyone/exercise-library/${path}/` });

export const CONTENT = {
  'push-up': {
    sets: '3 组 × 8–12 次',
    start: '双手撑地，比肩略宽，手掌在肩膀正下方或稍外侧。脚尖着地，双脚并拢或与髋同宽。收紧腹部和臀部，从头到脚跟成一条直线。',
    steps: [
      ['绷直身体', '收紧腹部和臀部，头、背、臀、腿保持一条直线，整组不变形'],
      ['下放', '屈肘，身体整体往下降；手肘斜向后方，不要向两侧完全打开'],
      ['到底', '胸口接近地面就起，不要在底部弹一下借力'],
      ['推起', '手掌用力把地面推开，回到手臂伸直，手肘不锁死'],
    ],
    errors: [
      ['塌腰，屁股往下掉', '说明腹部没收住，腰在代偿。收紧腹部和臀部；做不到一条直线，就先改跪姿或手撑凳子的上斜俯卧撑。'],
      ['手肘向两侧打开太大', '肩膀受力过多。让手肘斜向后，大臂和身体之间留一个夹角。'],
      ['只做半程', '下得太浅，胸部练不到位。宁可少做几次，每次都下到胸口接近地面。'],
      ['撅屁股或低头', '身体不再是一条直线，负荷跑到肩上。眼睛看手前方的地面，头和身体保持一线。'],
    ],
    checks: [
      '侧面拍一段视频：耳朵、肩、髋、脚踝应该连成一条直线。',
      '看最低点：胸口是否接近地面，而不是只弯了一点手肘。',
      '如果后几次明显变浅或开始塌腰，说明这一组到量了。',
    ],
    breath: '下放时吸气，推起时呼气。',
    alts: ['smith-bench-press', 'incline-db-press', 'pec-deck'],
    tips: [
      '推起时把力量压在掌根和手掌外缘，比只用手指撑更有劲，肩膀也更稳。',
      '除了收腹夹臀，大腿前侧也绷紧，全身像一块硬板一样起落。',
      '收腹的感觉是把肚脐轻轻往脊柱方向收。',
      '双手放窄一点更多练到肱三头肌，放宽一点更多练到胸。',
      '标准俯卧撑大约要撑起体重的 70%，跪姿大约 55%，可以按这个挑难度。',
    ],
    sources: [
      SL('push-up', 'Push-Up'),
      { name: 'NASM Exercise Library：Push-Up', url: 'https://www.nasm.org/resource-center/exercise-library/push-up' },
      ACE('41/push-up', 'Push-up'),
    ],
    notes: 'NASM 建议手肘与身体大约成 45 度；ACE 允许手肘向外打开，并说手肘贴近身体会把重点转到肱三头肌。这里取折中：手肘斜向后，不完全打开。做不了标准俯卧撑，NASM 和 StrengthLog 都建议先做跪姿或上斜俯卧撑。',
    tipsNotes: '掌根和手掌外缘发力、绷紧大腿前侧来自 ACE；肚脐往脊柱收来自 NASM；手距和体重比例来自 StrengthLog。都是 content.js 已有的来源。',
  },

  'smith-bench-press': {
    sets: '3 组 × 8–12 次',
    start: '平躺在平板凳上，调好凳子位置，让杠落下时正对下胸。双脚踩实地面。握距比肩略宽，先把肩胛骨往后、往下收紧，贴住凳面，再转动横杠解锁，手臂伸直，把杠撑在胸口上方。',
    steps: [
      ['收肩胛', '解锁前把肩胛骨往后、往下收，整组保持，胸口自然挺起'],
      ['下放', '控制速度把杠放到下胸，手肘斜向下方，不要向两侧打开成一条线'],
      ['触胸', '杠轻触或接近胸口，不要砸在胸上再弹起来'],
      ['推起', '把杠推回起点，手臂伸直，手肘不锁死'],
    ],
    errors: [
      ['肩胛没收紧，肩膀往前顶', '推的时候肩膀前侧受力大，胸部反而用不上。躺下先夹紧肩胛，想象把它们塞进后裤兜。'],
      ['杠砸胸、借反弹', '既不安全，也少了胸部发力。下放放慢，到胸口轻触就推。'],
      ['屁股离开凳面，腰拱太高', '为了推更重借了腰的力。双脚踩实，臀部始终贴凳。'],
      ['凳子位置不对', '史密斯的杠只能走直线，凳子太靠前或太靠后，杠会落到脖子或肚子上。先用空杠试一下落点，再加重量。'],
    ],
    checks: [
      '先用空杠放下一次，看杠是不是落在下胸附近。',
      '侧面拍视频：臀部是否一直贴着凳子，每次是否放到同一位置。',
      '做完一组，胸部应该比肩膀前侧更有感觉；如果主要是肩前酸，检查肩胛有没有收住。',
    ],
    breath: '解锁前吸一口气，下放时憋住稳住身体，推起时呼气，到顶再换气。',
    alts: ['push-up', 'incline-db-press', 'pec-deck'],
    tips: [
      '脚踩稳后别往下蹬，而是像要把自己沿凳面往头那边推过去一样轻轻发力，脚不动，全身就绷紧了。',
      '杠尽量压在掌根、靠近手腕的位置，拇指一定要绕过杠握住。',
      '握距别贪宽，握得太宽，每次能走的幅度会变短。',
      '史密斯的杠不用你自己去稳，正好把注意力全放在胸部发力上。',
    ],
    sources: [
      SL('smith-machine-bench-press', 'Smith Machine Bench Press'),
      SL('bench-press', 'How to Bench Press with Proper Form'),
      { name: 'NASM Exercise Library：Barbell Bench Press', url: 'https://www.nasm.org/resource-center/exercise-library/barbell-bench-press' },
      { name: 'ExRx：Smith Bench Press', url: 'https://exrx.net/WeightExercises/PectoralSternal/SMBenchPress' },
    ],
    notes: '落点：NASM 写的是放到胸口上方一点就停，保持张力；StrengthLog 写的是触胸但不弹。两种都可以，新手先做到“接近或轻触胸口、不弹起”。凳子放在哪里要自己用空杠试，来源没有给具体距离。NASM 给的增肌次数是每组 8–12 次。',
    tipsNotes: '蹬腿方向、杠压掌根、拇指绕杠来自 StrengthLog 的卧推长文（content.js 已有）。同一篇文章建议手腕略向后倾来托住杠，和 content.js 其他动作的“手腕立直”说法不同，这里没采用。',
  },

  'incline-db-press': {
    sets: '3 组 × 8–12 次',
    start: '把凳子调成约 30 度的上斜。坐好，哑铃放在大腿上，躺下时顺势把哑铃带到胸口两侧，再推到上胸正上方，手臂伸直。掌心朝前或略朝内，双脚踩实，头、背、臀贴住凳面。',
    steps: [
      ['收肩胛', '肩胛骨往后、往下收，贴住凳面，整组保持'],
      ['下放', '控制速度把哑铃放到上胸两侧，前臂保持竖直，手腕不往后折'],
      ['到底', '哑铃到上胸高度就推，不要在底部弹'],
      ['推起', '把哑铃推回上胸正上方，手臂伸直，手肘不锁死'],
    ],
    errors: [
      ['重量太重，只做半程', '幅度一短，胸部练不充分。换轻一点，每次放到上胸高度，再推到手臂伸直。'],
      ['手腕往后折', '手腕受力大，哑铃也不稳。手腕和前臂保持一条直线，哑铃压在掌根。'],
      ['凳子调得太高', '角度越陡越像推肩，肩膀分走更多力。新手先用较低的角度。'],
      ['腰拱起、屁股离凳', '在借腰的力往上推。双脚踩实，臀部贴凳。'],
    ],
    checks: [
      '侧面看：最低点时前臂是否大致竖直。',
      '看手腕：哑铃是否压在掌根，而不是把手腕往后掰。',
      '做完感觉主要在上胸，而不是肩膀前侧。',
    ],
    breath: '下放时吸气，推起时呼气。',
    alts: ['smith-bench-press', 'push-up', 'incline-db-fly'],
    tips: [
      '哑铃走的是一条小弧线：底部在手肘和胸口之间的上方，推起时往肩膀正上方收拢。',
      '放到底时胸口或肩膀前侧有一点拉伸感，就可以往上推了。',
      '想多练胸，下放时手肘可以稍微往外打开；手肘贴着身体，肱三头肌会出力更多。',
      '坐上去腰容易拱的话，可以把脚踩在矮台上，背更容易贴住凳面。',
      '两边力量不一样时，让较弱的一侧来定节奏和次数。',
    ],
    sources: [
      SL('dumbbell-incline-press', 'Incline Dumbbell Press'),
      ACE('25/incline-chest-press', 'Incline Chest Press'),
      { name: 'ExRx：Dumbbell Incline Bench Press', url: 'https://exrx.net/WeightExercises/PectoralClavicular/DBInclineBenchPress' },
    ],
    notes: '凳子角度来源不一致：StrengthLog 给的是 30–45 度，并说没有严格标准、越陡肩膀负担越大；ACE 给的是 45–60 度。这里按 StrengthLog 的下限取约 30 度，更偏向练上胸。',
    tipsNotes: '弧线路径、拉伸感来自 ExRx；手肘开合的取舍、脚踩矮台来自 ACE（ExRx 也提到垫高双脚来减少腰拱）；弱侧定节奏来自 StrengthLog。',
  },

  'incline-db-fly': {
    sets: '3 组 × 12–15 次',
    start: '凳子调到约 30 度上斜，双脚踩实。躺好后把哑铃推到胸口正上方，掌心相对，手肘微屈。肩胛骨往后、往下收，贴住凳面。',
    steps: [
      ['固定手肘', '手肘保持微屈，整组角度不变，动作只发生在肩关节'],
      ['打开', '像抱一棵大树，哑铃沿弧线向两侧慢慢往下放'],
      ['到底', '放到胸部有明显拉伸感、哑铃大致和胸同高就停'],
      ['合拢', '用胸部的力把哑铃沿原来的弧线抱回胸口上方'],
    ],
    errors: [
      ['手肘越弯越多，变成卧推', '屈肘一变就不是飞鸟了。换轻一点的哑铃，手肘角度从头到尾固定。'],
      ['重量太大', '飞鸟越往下越重，动作很容易散。先从很轻的重量开始。'],
      ['放得太低', '为了拉伸压过头，肩膀前面受力。放到和胸同高、有拉伸感就够了。'],
      ['手臂完全伸直', '肘关节受力大。始终保持一点弯曲。'],
    ],
    checks: [
      '侧面拍：整组手肘弯的程度是否一样。',
      '看最低点：哑铃是否大致在胸的高度，没有掉到凳面以下很多。',
      '发力感应该在胸部，而不是二头肌或肩膀前侧。',
    ],
    breath: '打开时吸气，合拢时呼气。',
    alts: ['pec-deck', 'incline-db-press', 'push-up'],
    tips: [
      '把手肘尖转向两侧，下放到底时肘尖朝向地面，整组保持这个转向。',
      '上斜时肩膀能打开的幅度比平板飞鸟小，胸口或肩前一有拉伸感就往回收。',
      '两只哑铃整个过程保持互相平行，手腕也和手肘一样固定不动。',
      '合拢到两只哑铃快碰到就停，不用碰在一起。',
    ],
    sources: [
      SL('dumbbell-chest-fly', 'Dumbbell Chest Fly'),
      ACE('21/lying-chest-fly', 'Lying Chest Fly'),
      { name: 'ExRx：Dumbbell Incline Fly', url: 'https://exrx.net/WeightExercises/PectoralClavicular/DBInclineFly' },
    ],
    notes: '两份来源写的都是平板飞鸟，没有找到上斜飞鸟的权威页面。手肘微屈、动作来自肩关节、从轻重量开始这些要点直接沿用；凳子角度按上斜卧推取约 30 度。下放深度：ACE 写到哑铃与肩或胸同高，StrengthLog 写“尽量深”，这里取 ACE 较保守的做法。',
    tipsNotes: '找到了上斜飞鸟的专门页面：ExRx 的 Dumbbell Incline Fly。它写明手肘微屈并固定、肘尖到底朝下到顶朝外、下放到胸或肩有拉伸感就停，并指出上斜时肩关节下放幅度会比平板小，这和 content.js 采用的 ACE 保守下放深度一致。ExRx 没给凳子角度，约 30 度仍沿用上斜卧推的取值。ExRx 用“肩内旋”描述肘尖朝外，ACE 平板飞鸟用“外旋”描述同一个“肘尖朝外、掌心相对”的姿势，只是术语参照不同。哑铃保持平行来自 ACE，手腕固定来自 StrengthLog。',
  },

  'pec-deck': {
    sets: '3 组 × 12–15 次',
    start: '调整座椅高度，让把手（或护垫）与胸口大致同高。坐好，背贴靠背，双脚踩实。双手握住把手或前臂贴住护垫，手肘微屈，挺胸，收紧腹部。',
    steps: [
      ['调座椅', '把手和胸口同高，手臂打开时大臂接近水平'],
      ['夹胸', '用胸部的力把把手往前、往中间合拢，直到在胸前碰到'],
      ['停顿', '合拢后稍停，感觉胸部收紧'],
      ['还原', '控制速度让把手回到两侧，有拉伸感就停，背始终贴住靠背'],
    ],
    errors: [
      ['座椅高度不对', '把手太高或太低，力会跑到肩膀。先调座椅，让把手和胸口平齐。'],
      ['背离开靠背，身体往前冲', '在用身体的冲劲推把手。整组背贴靠背，挺胸。'],
      ['手肘伸直或角度变来变去', '肘关节受力，或者变成了推。手肘保持同样的微屈。'],
      ['还原太快，配重片相撞', '重量砸回去再弹出来，少了一半训练。回去时放慢。'],
    ],
    checks: [
      '对着镜子：两只手是否同时、对称地合拢。',
      '侧面看：后背是否一直贴着靠背。',
      '还原时配重片是否轻轻落下，没有撞击声。',
    ],
    breath: '夹胸时呼气，还原时吸气。',
    alts: ['incline-db-fly', 'push-up', 'smith-bench-press'],
    tips: [
      '用前臂护垫的机器，靠手肘和前臂内侧去推护垫，手只是轻轻扶着。',
      '用把手的机器，把肘尖转向两侧，整组保持这个方向，不要让手肘往下掉。',
      '有脚踏杆的机器，先踩脚踏把护垫送到身前，摆好手臂再松开脚踏。',
    ],
    sources: [
      SL('pec-deck', 'Pec Deck'),
      SL('machine-chest-fly', 'Machine Chest Fly'),
      { name: 'ExRx：Lever Pec Deck Fly', url: 'https://exrx.net/WeightExercises/PectoralSternal/LVPecDeckFly' },
      { name: 'ExRx：Lever Seated Fly', url: 'https://exrx.net/WeightExercises/PectoralSternal/LVSeatedFly' },
    ],
    notes: 'StrengthLog 两页都没写呼吸方法，这里按常见做法：用力时呼气。StrengthLog 提到这个动作不适合做大重量低次数，所以次数给得偏高。',
    tipsNotes: 'ExRx 的 Pec Deck Fly 页面“Comments”一栏写的是 None，只有基本步骤（脚踏杆、前臂贴护垫、大臂大致水平）。把手版本的肘尖方向来自 ExRx 的 Lever Seated Fly。用手肘推护垫也对应 StrengthLog Pec Deck 页面“把手肘靠在护垫上”的写法。没有找到 NASM 或 ACE 的蝴蝶机页面。',
  },

  'smith-shoulder-press': {
    sets: '3 组 × 8–12 次',
    start: '把可调凳放在史密斯架下，靠背调到竖直或接近竖直。坐下，背和臀部贴住靠背，双脚踩实。握距比肩略宽，手肘在杠下方、略微朝前。解锁后让杠停在下巴前、锁骨上方。收紧腹部，腰不要离开靠背拱起来。',
    steps: [
      ['坐稳', '后背和臀部贴住靠背，收紧腹部'],
      ['推起', '把杠往上推，头不动，杠从脸前经过'],
      ['到顶', '推到手臂伸直，手肘不锁死，稍停'],
      ['下放', '用背部的力把杠控制着拉回锁骨前方，不要让它自己掉下来'],
    ],
    errors: [
      ['腰拱起，背离开靠背', '在用腰往上顶，下背受力大。收紧腹部，臀部和后背贴住靠背。'],
      ['只推半程', '杠只在头顶附近上下动。每次都放回锁骨前方，再推到手臂伸直。'],
      ['下放靠重力掉下来', '手举过头时肩关节不太稳。下放时想着用背把杠拉下来，放慢。'],
      ['手腕往后折', '手腕受力大。让杠压在掌根，手腕立直。'],
    ],
    checks: [
      '侧面拍：后腰和靠背之间的空隙是否越来越大。',
      '看最低点：杠是否回到下巴到锁骨附近。',
      '看手腕：是否立直，杠压在掌根上。',
    ],
    breath: '推起时呼气，下放时吸气。',
    alts: ['lateral-raise', 'front-raise', 'push-up'],
    tips: [
      '如果史密斯轨道是斜的（常见 7–12 度），要背对倾斜方向坐，让杠从身前出发、推到头顶正上方。',
      '推之前先把肩胛往下、往后放好，推到顶也保持住，不让肩膀跟着耸上去。',
      '腰保持自然弧度就行，不用刻意把下背压平、压死在靠背上。',
      '握距别太宽，太宽了每次能推的幅度会变短。',
    ],
    sources: [
      SL('seated-smith-machine-shoulder-press', 'Seated Smith Machine Shoulder Press'),
      ACE('45/seated-overhead-press', 'Seated Overhead Press'),
      ACE('187/seated-machine-close-grip-shoulder-press', 'Seated Machine Close-grip Shoulder Press'),
      { name: 'ExRx：Smith Shoulder Press', url: 'https://exrx.net/WeightExercises/DeltoidAnterior/SMShoulderPress' },
    ],
    notes: 'StrengthLog 只给了基本步骤和呼吸。贴住靠背、收腹不拱腰、手肘略朝前、下放时主动用背部控制、手腕立直这几点来自 ACE 的哑铃坐姿推举和器械推肩页面，原理相同。',
    tipsNotes: '斜轨方向和握距来自 ExRx；肩胛下沉后收并保持来自 ACE 的坐姿哑铃推举和器械推肩页面；不压平下背来自 ACE 器械推肩页面（都是 content.js 已有的 ACE 来源）。ExRx 还建议杠经过脸前时头稍微往后收，避免碰到头，这和 content.js 步骤里的“头不动”有出入，没写进要点，可以考虑在步骤里统一。',
  },

  'lateral-raise': {
    sets: '3 组 × 12–15 次',
    start: '站直，双脚与髋同宽或稍宽。双手各拿一只哑铃，垂在身体两侧，掌心朝内，手肘微屈。收紧腹部，肩膀往下沉、往后放，头和身体一条线。',
    steps: [
      ['沉肩', '肩膀放低，远离耳朵，整组保持'],
      ['侧举', '手肘带着哑铃往两侧抬，手肘和手腕一起上升，手肘略领先'],
      ['到肩高', '抬到大臂和地面平行（与肩同高）就停，不要更高'],
      ['下放', '慢慢放回身体两侧，不要甩下来'],
    ],
    errors: [
      ['重量太重，身体甩', '靠身体晃动把哑铃甩上去，肩膀中间那块（三角肌中束）反而用得少。换轻哑铃，身体不动。'],
      ['耸肩', '斜方肌抢活，肩膀越抬越高。先沉肩，想着把哑铃往远处送出去，而不是往上提。'],
      ['手肘锁死', '手臂完全伸直，肘关节受力大。保持一点弯曲。'],
      ['举过肩', '超过肩高收益不大，还容易耸肩。到和肩同高就停。'],
    ],
    checks: [
      '对着镜子：最高点时大臂是否大致与地面平行。',
      '对着镜子：肩膀和耳朵的距离在整组中是否不变。',
      '侧面看：身体有没有前后晃。',
    ],
    breath: '举起时呼气，下放时吸气。',
    alts: ['front-raise', 'smith-shoulder-press', 'rear-delt-fly'],
    tips: [
      '上身可以稍微前倾一点，侧举时中束更容易吃上力。',
      '手肘始终不要低于手腕，手肘一掉下来，力就跑到前束去了。',
      '到顶时看手肘：它应该在肩膀正侧方，哑铃略靠前没关系，但手肘不要跑到肩膀后面。',
    ],
    sources: [
      SL('dumbbell-lateral-raise', 'Dumbbell Lateral Raise'),
      ACE('26/lateral-raise', 'Lateral Raise'),
      { name: 'ExRx：Dumbbell Lateral Raise', url: 'https://exrx.net/WeightExercises/DeltoidLateral/DBLateralRaise' },
      { name: 'ExRx：Exercise Errors（Lateral / Rear Lateral Raise）', url: 'https://exrx.net/Kinesiology/Errors' },
    ],
    notes: 'ACE 还建议手臂接近肩高时稍微外旋（哑铃前端略朝上），认为这样可能减少肩部挤压；新手先做到不耸肩、不甩，再加这个细节。StrengthLog 给的增肌次数是每组约 6–15 次。',
    tipsNotes: '三条都来自 ExRx 的动作页和常见错误页。ExRx 强调哑铃要靠肩外展抬起来，而不是靠手臂外旋（往上翻）抬高；ACE 则建议接近肩高时稍微外旋一点。两者说的幅度不同（ExRx 反对的是用外旋代替外展），content.js 的 notes 已提到 ACE 的做法，这里没有再写成要点。',
  },

  'rear-delt-fly': {
    sets: '3 组 × 12–15 次',
    start: '双脚与髋同宽，膝盖微屈。屁股往后推，从髋部往前俯身，背部挺直，收紧腹部。双手拿哑铃，自然垂在胸口下方，掌心相对，手肘微屈。',
    steps: [
      ['俯身', '从髋部折叠，背保持平直，不要弓背'],
      ['打开', '手肘角度固定，把哑铃往两侧抬起，同时把肩胛骨往中间收'],
      ['到顶', '抬到手臂和身体大致平齐就停，不要往后甩过头'],
      ['下放', '慢慢放回起点，上身角度不变'],
    ],
    errors: [
      ['重量太重，上身起伏借力', '上身一抬一落，力跑到下背。换轻哑铃，上身固定不动。'],
      ['耸肩', '斜方肌上部抢活。肩膀放低，远离耳朵。'],
      ['弓背', '腰背受力。屁股往后推，从髋部前倾，背挺直。'],
      ['手肘角度变来变去', '容易变成划船。手肘始终微屈，角度不变。'],
    ],
    checks: [
      '侧面拍：上身角度在整组中是否不变，背是否平直。',
      '看最高点：哑铃是否与身体大致平齐，没有越过身体往后甩。',
      '后肩应该酸胀；如果主要是后腰酸，检查俯身姿势。',
    ],
    breath: '打开时呼气，放下时吸气。',
    alts: ['seated-cable-row', 'one-arm-db-row', 'lateral-raise'],
    tips: [
      '上身要俯到接近和地面平行；只俯身 45 度左右，练到的更多是中束而不是后束。',
      '抬起时想着小拇指那一侧先往上，手肘始终比手腕高。',
      '大臂往身体正侧方打开，到顶时哑铃大约在耳朵旁边或稍前；往屁股方向划，就变成背阔肌在干活。',
      '手肘只要微屈 10–30 度，弯太多力臂变短，后束反而练得少。',
      '大腿后侧太紧、背开始弓的话，就把膝盖再弯多一点。',
    ],
    sources: [
      SL('reverse-dumbbell-flyes', 'Reverse Dumbbell Flyes'),
      SL('reverse-dumbbell-flyes-on-incline-bench', 'Reverse Dumbbell Flyes on Incline Bench'),
      { name: 'ExRx：Dumbbell Rear Lateral Raise', url: 'https://exrx.net/WeightExercises/DeltoidPosterior/DBRearLateralRaise' },
      { name: 'ExRx：Exercise Errors（Lateral / Rear Lateral Raise）', url: 'https://exrx.net/Kinesiology/Errors' },
      { name: 'ACE Exercise Library：Incline Reverse Fly', url: 'https://www.acefitness.org/resources/everyone/exercise-library/34/incline-reverse-fly/' },
    ],
    notes: 'StrengthLog 没写呼吸，这里按用力时呼气的通用做法。如果站着俯身腰背容易累，可以趴在上斜凳上做（StrengthLog 的上斜凳版本），上身更稳。',
    tipsNotes: '“哑铃在耳朵旁或稍前，往后过头就变成练背阔肌”来自 ACE 的上斜凳反向飞鸟页面，原文是趴凳版本，原理相同；其余来自 ExRx。ExRx 认为上身俯到 45 度不够，content.js 起始姿势没写具体角度，可以考虑补上“接近水平”。',
  },

  'front-raise': {
    sets: '3 组 × 12–15 次',
    start: '站直，双脚与髋同宽或稍宽。哑铃放在大腿前面，掌心朝向大腿，手肘伸直或微屈。收紧腹部，肩膀往下沉、往后放，头和身体一条线。',
    steps: [
      ['站稳', '收紧腹部，身体不前后晃'],
      ['前举', '手臂保持微屈，把哑铃往前、往上抬'],
      ['到肩高', '抬到与肩同高、手臂大致平行地面就停'],
      ['下放', '慢慢放回大腿前面'],
    ],
    errors: [
      ['身体后仰借力', '腰往后弯，把哑铃甩起来。换轻哑铃，躯干直立。'],
      ['举得太高', '超过肩高收益不大，还容易耸肩。到肩高就停。'],
      ['耸肩', '肩膀往耳朵方向抬。先沉肩再举。'],
      ['放下太快', '让重力把手臂拉下来，少了一半训练。下放和举起一样慢。'],
    ],
    checks: [
      '侧面拍：最高点时手臂是否与地面大致平行。',
      '侧面看：身体有没有后仰。',
      '对着镜子：肩膀和耳朵的距离是否保持不变。',
    ],
    breath: '举起时呼气，下放时吸气。',
    alts: ['lateral-raise', 'smith-shoulder-press', 'incline-db-press'],
    tips: [
      '想着用手肘带着哑铃往前上方走，手肘和大臂比哑铃稍微领先一点。',
      '接近肩高时，可以把哑铃靠拇指那一侧稍微往上转一点，放下时再转回来。',
      '怕身体后仰的话，可以一脚前一脚后分腿站，更容易稳住。',
    ],
    sources: [
      SL('dumbbell-front-raise', 'Dumbbell Front Raise'),
      ACE('54/front-raise', 'Front Raise'),
      { name: 'ExRx：Dumbbell Front Raise', url: 'https://exrx.net/WeightExercises/DeltoidAnterior/DBFrontRaise' },
    ],
    notes: 'StrengthLog 只给了基本步骤和“宁轻勿重”；起始姿势、沉肩、呼吸来自 ACE。',
    tipsNotes: '三条都来自 ACE 的 Front Raise 页面（content.js 已有）。举多高有分歧：ExRx 写的是举到略高于水平，或举到肩膀开始发紧之前；content.js 按 StrengthLog 和 ACE 写的是到肩高就停，这里没改。',
  },

  'assisted-pull-up': {
    sets: '3 组 × 8–12 次',
    start: '先选好辅助重量：一般配重越大，机器帮你的力越多。双膝跪在护膝垫上，双手正握横杠（掌心朝前），握距比肩略宽。让身体沉下去，直到手臂伸直。挺胸，眼睛看杠，收紧腹部。',
    steps: [
      ['沉肩', '开始拉之前，先把肩膀往下沉，远离耳朵'],
      ['上拉', '手肘往下、往身体两侧拉，把身体拉上去'],
      ['到顶', '下巴过杠，或上胸接近横杠，稍停'],
      ['下放', '控制速度放下，直到手臂伸直'],
    ],
    errors: [
      ['耸肩，用手臂硬拉', '背部用不上力。先沉肩，想着用手肘往下拉。'],
      ['身体前后晃', '在借惯性。膝盖稳稳跪在垫上，躯干保持竖直。'],
      ['只拉半程', '下不到手臂伸直，或拉不到下巴过杠。加一点辅助重量，做满幅度。'],
      ['下放直接掉下来', '下放这一段是离心（肌肉边拉长边发力），同样有训练效果。慢慢放。'],
    ],
    checks: [
      '侧面拍：最高点下巴是否过杠，最低点手臂是否伸直。',
      '对着镜子：起拉前肩膀是否先往下沉。',
      '整组身体是否基本竖直，不前后摆。',
    ],
    breath: '上拉时呼气，下放时吸气。',
    alts: ['lat-pulldown', 'straight-arm-pulldown', 'seated-cable-row'],
    tips: [
      '手肘往下拉时，让它们落在躯干两侧，像钟面上的 3 点和 9 点。',
      '找不到背发力的感觉，可以先挂在杠上练“肩胛下拉”：手臂不弯，只把肩膀往下拉，离开耳朵。',
      '下放时背部别完全放松，一直带着张力回到手臂伸直。',
      '握距别太宽，太宽了能拉的幅度会变小。',
      '能稳定做满次数后，就一点点减少辅助配重。',
    ],
    sources: [
      SL('assisted-pull-up', 'Assisted Pull-Up'),
      ACE('191/pull-ups', 'Pull-ups'),
      { name: 'NASM Exercise Library：Pull-Up', url: 'https://www.nasm.org/resource-center/exercise-library/pull-up' },
      { name: 'StrengthLog：Pull-Ups（长文指南）', url: 'https://www.strengthlog.com/pull-ups/' },
      { name: 'ExRx：Assisted Pull-up（Kneeling）', url: 'https://exrx.net/WeightExercises/LatissimusDorsi/AsPullupOpenKneeling' },
    ],
    notes: '呼吸两份来源相反：StrengthLog 写上拉时吸气、下放时呼气；ACE 写上拉时呼气。这里和高位下拉保持一致，用力时呼气；两种都可以，关键是不要整组憋气。辅助重量的设置因机器而异，以器械上的说明为准。',
    tipsNotes: '肘的方向来自 ACE（content.js 已有）；肩胛下拉练习来自 StrengthLog 引体向上长文；下放保持背部张力、逐步减少辅助来自 NASM；握距来自 ExRx。StrengthLog 长文认为肩胛可以随手臂自然上下移动，也有人主张全程保持下沉后收，两种都可以。',
  },

  'lat-pulldown': {
    sets: '3 组 × 8–12 次',
    start: '调整护膝垫压住大腿，双脚踩实地面。正握横杠（掌心朝前），握距比肩略宽。手臂伸直，挺胸，上身可以微微后仰，但整组都要保持稳定。',
    steps: [
      ['沉肩', '拉之前先把肩胛骨往下压，肩膀远离耳朵'],
      ['下拉', '用手肘带动，往下、往肋骨两侧拉，把杠拉到上胸或下巴以下'],
      ['收紧', '到底部把肩胛骨往下、往中间收紧，可以稍作停顿'],
      ['还原', '控制速度让杠回到头顶，不要让它自己弹上去；手臂伸直，但不耸肩'],
    ],
    errors: [
      ['身体前后晃动借力', '靠身体后仰的冲劲把杠拉下来，背部反而用得少。上身角度固定，减一点重量。'],
      ['耸肩，用手臂拉', '肩膀一直耸着，手臂抢了背的活。先沉肩，想着用手肘往下拉，手只当钩子。'],
      ['还原时让杠弹回去，幅度不完整', '少了离心（肌肉边拉长边发力）这一半训练。回去时放慢，手臂伸直再拉下一次。'],
      ['累了以后头往前探', '脖子前伸，姿势散了。眼睛看杠，头和身体一条线；开始探头，说明这一组到量了。'],
      ['把杠拉到脖子后面', '肩和脖子的位置更别扭，也没有额外好处。拉到胸前就好。'],
    ],
    checks: [
      '侧面拍：上身后仰的角度在整组中是否基本不变。',
      '对着镜子：每次下拉前肩膀是否先往下沉，离耳朵远。',
      '看最低点：杠是否到了下巴以下或上胸。',
    ],
    breath: '下拉时呼气，还原时吸气。',
    alts: ['assisted-pull-up', 'straight-arm-pulldown', 'seated-cable-row'],
    tips: [
      '后仰别超过大约 30 度，用腿顶住护膝垫来撑住身体。',
      '拉到手肘不再往下、开始往后走时就到底了，不用硬把杠拉得更低。',
      '到底时想象把肩胛骨塞进后裤兜。',
      '回到顶部、手臂伸直后，可以让肩胛跟着稍微往上走一点，下一次再先把它拉下来。',
      '宽握和窄握练到的背差不多，选一个你最能感觉到背在用力的握法。',
    ],
    sources: [
      { name: 'NASM：The Biomechanics of the Lat Pulldown', url: 'https://www.nasm.org/resource-center/blog/training/the-biomechanics-of-the-lat-pulldown-muscles-grip-and-form' },
      SL('lat-pulldown-with-pronated-grip', 'Lat Pulldown with Pronated Grip'),
      { name: 'ACE Exercise Library：Seated Lat Pulldown', url: 'https://www.acefitness.org/resources/everyone/exercise-library/158/seated-lat-pulldown/' },
      { name: 'ExRx：Cable Front Pulldown', url: 'https://exrx.net/WeightExercises/LatissimusDorsi/CBFrontPulldown' },
    ],
    notes: 'NASM 要求拉之前先沉肩，StrengthLog 强调到底部再收紧肩胛；两点都保留。',
    tipsNotes: '后仰角度、到底的判断、顶部肩胛稍微上移来自 ACE；塞进后裤兜、握距选择来自 StrengthLog（content.js 已有）。ExRx 只补充了握距过宽会缩短幅度。顶部“让肩胛稍微上去一点”和 content.js 还原步骤里的“不耸肩”不矛盾：前者是手臂伸直后肩胛自然上移一点，后者是不要整组耸着肩，写进页面时可以把措辞对齐。',
  },

  'seated-cable-row': {
    sets: '3 组 × 8–12 次',
    start: '装上 V 形把手（窄握，掌心相对）。坐下，双脚踩住脚踏板，膝盖微屈。抓住把手后坐直，手臂伸直，挺胸，收紧腹部，眼睛看前方。',
    steps: [
      ['坐直', '上身直立，背挺直，腹部收紧'],
      ['拉', '手肘贴着身体往后拉，把把手拉到肚子前面'],
      ['收紧', '肩胛骨往后、往中间夹紧，稍停'],
      ['还原', '控制速度把手臂伸直，让肩胛骨自然往前滑，上身不跟着弯腰'],
    ],
    errors: [
      ['身体大幅前后摆', '在用腰和惯性拉重量，下背受力。上身基本保持直立。'],
      ['还原时弓背', '跟着把手弯腰弓背。背始终挺直，靠肩胛骨前后滑动完成幅度。'],
      ['手肘向两侧打开', '手肘贴着身体往后，背阔肌才练得到。'],
      ['幅度不完整', '手臂没伸直，或肩胛骨没夹紧。减重量，做满每一次。'],
    ],
    checks: [
      '侧面拍：上身前后晃动的幅度是否很小，背是否一直挺直。',
      '拉到底时，手肘是否已经过了身体两侧。',
      '对着镜子：肩膀有没有耸起来。',
    ],
    breath: '往后拉时呼气，还原时吸气。',
    alts: ['one-arm-db-row', 'lat-pulldown', 'rear-delt-fly'],
    tips: [
      '先坐靠前一点抓到把手，再把屁股往后挪，挪到膝盖只剩一点弯。',
      '拉到底时肩膀往后、胸口往前送，像挺起胸去迎把手。',
      '还原到前面只到轻微拉伸，不要在最前面停住或弹一下。',
      '想让背更有感觉可以换宽握把手；窄握时大多数人二头肌感觉更明显。',
      '整组头尽量不跟着前后点。',
    ],
    sources: [
      SL('cable-close-grip-seated-row', 'Close-Grip Seated Cable Row'),
      ACE('48/seated-row', 'Seated Row（绳索）'),
      ACE('168/seated-row', 'Seated Row（器械）'),
      { name: 'ExRx：Cable Seated Row', url: 'https://exrx.net/WeightExercises/BackGeneral/CBSeatedRow' },
    ],
    notes: '上身动不动：StrengthLog 允许起点稍微前倾、终点稍微后仰；ACE 建议避免后仰，以减少下背压力。新手先按 ACE 的保守做法，上身基本直立。呼吸两家相反（StrengthLog 拉时吸气，ACE 拉时呼气），这里统一为用力时呼气。',
    tipsNotes: '上车方式、挺胸迎把手、前端不停不弹来自 ExRx；握法差异来自 StrengthLog；头不动来自 ACE 器械划船页面（content.js 已有）。ExRx 这个版本允许下背在还原时跟着前屈、拉时再伸直，和 content.js“背始终挺直”的保守做法不同，这里没采用。',
  },

  'straight-arm-pulldown': {
    sets: '3 组 × 12–15 次',
    start: '把滑轮调到最高，装上直杆。面对器械站立，双脚与髋同宽，膝盖微屈。双手正握直杆，握距比肩略宽。屁股稍往后推，上身略微前倾，背挺直。手臂伸直、肘部微屈，杆在头部前上方。',
    steps: [
      ['站稳', '上身略前倾，背挺直，收紧腹部，整组姿势不变'],
      ['沉肩', '先把肩膀往下沉，不耸肩'],
      ['下压', '手臂保持伸直，用背部两侧的力把杆往下、往大腿方向压'],
      ['到底', '杆接近大腿前侧，稍停，感觉腋下到后背两侧收紧'],
      ['还原', '慢慢让杆回到头前上方，手臂始终伸直'],
    ],
    errors: [
      ['弯肘往下推', '变成了练肱三头肌的下压。手肘角度从头到尾固定。'],
      ['身体上下起伏借力', '靠弯腰把杆压下去。上身角度固定，只有手臂在动。'],
      ['耸肩', '肩膀抬起来，背阔肌用不上。先沉肩再下压。'],
      ['还原太快', '杆被拉回去，失去控制。还原和下压一样慢。'],
    ],
    checks: [
      '侧面拍：整组手肘弯曲程度是否不变。',
      '侧面拍：上身前倾角度是否不变。',
      '腋下到后背两侧（背阔肌）应该有明显的发力感。',
    ],
    breath: '下压时呼气，还原时吸气。',
    alts: ['lat-pulldown', 'assisted-pull-up', 'seated-cable-row'],
    tips: [
      '一只脚稍微往后站一点，俯身时更稳。',
      '起点让大臂靠在头两侧，感觉腋下到背两侧被拉长了，再开始往下压。',
      '手肘微屈大约 30 度就够，整组不变。',
      '发力时想着是腋下两侧（背阔肌）在把杆往下压，而不是手在推。',
    ],
    sources: [
      SL('straight-arm-lat-pulldown', 'Straight Arm Lat Pulldown'),
      ACE('334/straight-arm-pressdown', 'Straight-arm Pressdown'),
      { name: 'ExRx：Cable Bent-over Pullover（Straight Arm Pulldown）', url: 'https://exrx.net/WeightExercises/LatissimusDorsi/CBBentoverPullover' },
    ],
    notes: 'StrengthLog 建议上身稍前倾、膝盖微屈来加大幅度；ACE 写的是髋部伸直、背挺直、膝盖微屈站立。两者差别在前倾多少，这里取“稍微前倾”。两份来源都没写呼吸，按用力时呼气的通用做法。',
    tipsNotes: 'ExRx 把这个动作叫 Cable Bent-over Pullover，并注明也叫 Straight Arm Pulldown；前三条来自它。第四条对应 StrengthLog“靠收缩背阔肌把杆往下压”的写法（content.js 已有）。ExRx 页面没写呼吸。',
  },

  'one-arm-db-row': {
    sets: '3 组 × 每侧 8–12 次',
    start: '左膝和左手撑在平板凳上，手在肩膀正下方，膝盖在髋部正下方。右脚踩地，膝盖微屈。背部平直，接近和地面平行，眼睛看下方地面。右手握哑铃，手臂自然垂直向下。',
    steps: [
      ['摆正', '背平、髋平，收紧腹部，身体不扭转'],
      ['上拉', '手肘贴着身体往天花板方向拉，把哑铃拉向髋部'],
      ['到顶', '拉到不转身就拉不上去为止，肩胛骨往后收紧'],
      ['下放', '慢慢放下到手臂伸直，让肩胛骨自然往前滑'],
      ['换边', '一侧做完再换另一侧，次数相同'],
    ],
    errors: [
      ['转身借力', '身体一扭把哑铃甩上去。身体正对地面，拉到不转身的最高点就停。'],
      ['手肘向外打开', '手肘贴着身体往后，背阔肌才练得到。'],
      ['幅度不完整', '底部没伸直，顶部没收紧肩胛。减重量，做满幅度。'],
      ['抬头看镜子', '脖子往后折。看身体下方的地面，头和背一条线。'],
    ],
    checks: [
      '在身体侧面放镜子或拍视频：上拉时躯干是否保持不转。',
      '背部是否一直平直，没有弓起或塌下。',
      '最高点时手肘是否贴着身体、指向天花板。',
    ],
    breath: '上拉时呼气，下放时吸气。',
    alts: ['seated-cable-row', 'lat-pulldown', 'rear-delt-fly'],
    tips: [
      '撑凳的手和膝盖可以往前或往后挪一点，把背调到接近水平。',
      '拉到哑铃碰到肋骨附近、大臂刚过身体就够了。',
      '放到底时让肩膀往地面方向沉一点，感觉背被拉长了再拉下一次。',
      '握力先撑不住时可以用助力带，让背先练到位。',
    ],
    sources: [
      SL('dumbbell-row', 'Dumbbell Row'),
      ACE('126/single-arm-row', 'Single-arm Row'),
      { name: 'ExRx：Dumbbell Bent-over Row（单臂撑凳）', url: 'https://exrx.net/WeightExercises/BackGeneral/DBBentOverRow' },
    ],
    notes: '呼吸：StrengthLog 写上拉时吸气，ACE 写上拉时呼气，这里统一为用力时呼气。StrengthLog 提到拉向髋部更偏练背，拉向肩膀会让手臂分担更多。',
    tipsNotes: '前三条来自 ExRx；助力带来自 StrengthLog Dumbbell Row 页面（content.js 已有）。',
  },

  plank: {
    sets: '3 组 × 20–30 秒',
    start: '俯卧，前臂撑地，手肘在肩膀正下方。脚尖着地，双脚与髋同宽。收紧腹部和臀部，把身体撑起来，从头到脚跟成一条直线。',
    steps: [
      ['摆手肘', '手肘放在肩膀正下方，前臂平放'],
      ['撑起', '像准备挨一拳那样收紧腹部，把身体整体撑起'],
      ['保持一条线', '头、背、臀、脚跟一条线，臀部不塌也不翘'],
      ['推地', '前臂用力把地面推开，肩膀不往下塌'],
      ['正常呼吸', '保持均匀呼吸；姿势一变形就结束这一组'],
    ],
    errors: [
      ['塌腰', '腹部没收住，腰承受压力。收紧腹部和臀部，或者缩短时间。'],
      ['屁股翘太高', '看起来轻松，但腹部用得少。把臀部降到和身体一条线。'],
      ['肩膀塌下去', '肩关节受力，身体不稳。前臂推地，让上背撑起来。'],
      ['憋气', '憋气反而让身体更不稳。持续均匀地呼吸。'],
    ],
    checks: [
      '侧面拍照：耳朵、肩、髋、脚踝是否在一条线上。',
      '最后几秒是否开始塌腰；开始塌就结束这一组。',
      '手肘是否在肩膀正下方。',
    ],
    breath: '全程均匀呼吸，不要憋气。',
    alts: ['ab-wheel', 'crunch', 'push-up'],
    tips: [
      '肩胛骨既不往中间夹，也不往两边撑散，稳在中间。',
      '收腹时把肚脐微微往里收，但背不要跟着拱起来。',
      '大腿前侧也绷紧，脚尖往小腿方向勾，让腿和躯干一起变硬。',
      '眼睛看手前方一点的地面，脖子和背保持一条线。',
    ],
    sources: [
      SL('plank', 'Plank'),
      { name: 'NASM Exercise Library：Plank', url: 'https://www.nasm.org/resource-center/exercise-library/plank' },
      ACE('32/front-plank', 'Front Plank'),
    ],
    notes: 'NASM 建议新手从每次 20–30 秒开始，逐步加到 60 秒或更长，并强调质量比时长重要；StrengthLog 认为能稳定保持约 1 到 1.5 分钟后，可以换更难的变式。',
    tipsNotes: '肩胛位置、肚脐内收、视线来自 StrengthLog Plank 页面；肚脐往脊柱收也见于 NASM；绷大腿、勾脚尖来自 ACE。都是 content.js 已有的来源。',
  },

  crunch: {
    sets: '3 组 × 12–15 次',
    start: '仰卧在垫子上，屈膝，双脚平放。双手交叉放在胸前，或轻放在头两侧。下背贴住垫子。',
    steps: [
      ['收下巴', '下巴微微往胸口收，脖子放松'],
      ['卷起', '用腹部把肋骨往骨盆方向卷，让上背离开垫子'],
      ['停顿', '上背离地后稍停，腹部收紧'],
      ['还原', '慢慢放回垫子，下背始终贴地'],
    ],
    errors: [
      ['双手抱头往前拽', '脖子受力，腹部用得少。手只是轻扶头侧，或者干脆放在胸前。'],
      ['做成仰卧起坐', '起得太高，大腿根前侧的肌肉（髋屈肌）接手，下背压力变大。上背离地就够了。'],
      ['动作太快', '借惯性弹起来。卷起和放下都放慢。'],
      ['下背离开垫子', '腰拱起来了。全程让下背和尾骨贴着垫子。'],
    ],
    checks: [
      '侧面拍：最高点是否只是上背离地，下背仍然贴地。',
      '下巴和胸口之间是否留有空隙，没有用力往前顶脖子。',
      '可以先单手放在肚子上试一次：卷起时腹部是否明显变硬。',
    ],
    breath: '卷起时呼气，还原时吸气。',
    alts: ['lying-leg-raise', 'plank', 'hanging-knee-raise'],
    tips: [
      '脚跟放在离尾骨大约 30–45 厘米的位置。',
      '手的位置决定难度：放身体两侧最容易，抱在胸前中等，放头后更难。',
      '动的应该是上背往前卷，不是脖子在点头。',
      '徒手做得轻松了，可以在胸前抱一个重量片加负荷。',
    ],
    sources: [
      SL('crunch', 'Crunch'),
      ACE('52/crunch', 'Crunch'),
      { name: 'ExRx：Crunch', url: 'https://exrx.net/WeightExercises/RectusAbdominis/BWCrunch' },
      { name: 'ExRx：Weight Training Tips（Arm Position During Waist Exercises）', url: 'https://exrx.net/WeightTraining/Tips' },
    ],
    notes: '手的位置两份来源不同：StrengthLog 写手放在胸前，ACE 写手放在头后、手肘向后打开。新手手放胸前更不容易拽脖子；放头侧时只是轻扶，不要用力拉。ACE 特别提到动作太快会让髋屈肌参与、增加下背压力。',
    tipsNotes: '脚跟距离来自 ACE（原文 12–18 英寸）；手的位置和难度、别把点头当卷腹来自 ExRx；胸前抱重量来自 StrengthLog。',
  },

  'lying-leg-raise': {
    sets: '3 组 × 10–15 次',
    start: '仰卧在垫子上，双腿伸直并拢，双手放在身体两侧，掌心朝下。收紧腹部，让下背贴住垫子。',
    steps: [
      ['贴地', '收紧腹部，下背贴住垫子'],
      ['抬腿', '双腿伸直，一起往上抬，直到和地面垂直'],
      ['停顿', '腿到垂直位置稍停'],
      ['下放', '慢慢放下；下背快要离地时就停，再抬下一次'],
    ],
    errors: [
      ['下放时腰拱起来', '腹部控制不住，下背离开垫子受力。只放到下背还能贴地的高度，或者先屈膝做。'],
      ['甩腿借力', '靠惯性把腿甩上去。抬和放都放慢。'],
      ['双手用力按地', '靠手臂撑住身体，腹部用得少。手只是轻放，帮助平衡。'],
    ],
    checks: [
      '侧面拍：下放过程中下背是否一直贴着垫子。',
      '可以把一只手垫在下背下面试一次：感觉腰往上拱、离开手，就是放得太低了。',
      '看最高点：腿是否大致和地面垂直。',
    ],
    breath: '全程保持呼吸，不要憋气。常见做法是抬腿时呼气、下放时吸气；也有资料建议反过来，选自己做起来稳的一种。',
    alts: ['crunch', 'hanging-knee-raise', 'plank'],
    tips: [
      '双腿从大腿内侧到脚踝一起夹紧，脚可以放松。',
      '收腹时想象把肚脐往脊柱方向压，帮下背贴住地面。',
      '太吃力时可以把双手垫在臀部下面，更容易稳住骨盆、让下背贴地。',
      '抬腿主要靠髋屈肌，腹肌的工作是把骨盆和腰稳住，小腹那种酸不全是腹肌在卷动。',
      '在下背还能贴地的前提下，脚放到离地几厘米悬住就起，不要落地休息。',
    ],
    sources: [
      SL('lying-leg-raise', 'Lying Leg Raise'),
      { name: 'Cleveland Clinic：How To Do Leg Lifts Properly', url: 'https://health.clevelandclinic.org/how-to-do-leg-lifts' },
      { name: 'ExRx：Lying Straight Leg Raise', url: 'https://exrx.net/WeightExercises/HipFlexors/BWStraightLegRaise' },
      { name: 'ExRx：Fat Loss & Weight Training Myths（Lower Abdominal Myth）', url: 'https://exrx.net/WeightTraining/Myths' },
      { name: 'Healthline：Hanging Knee Raises（NASM-CPT 审核，含仰卧直腿抬起）', url: 'https://www.healthline.com/health/fitness/hanging-knee-raises' },
    ],
    notes: 'StrengthLog 只给了基本步骤和降阶方法（膝盖稍弯会更容易）。“下背贴地、放到腰开始拱起之前就停”和呼吸方法是常见教学要点，但没有在 StrengthLog、NASM、ACE 找到对应页面，待核对。',
    tipsNotes: '待核对的部分查到了：Cleveland Clinic（运动生理师讲解）要求整个背面贴地、不能拱腰，Healthline 的仰卧直腿抬起也写了“不拱背”、两次之间脚不落地，可以支持 content.js 里“下背贴地、腰开始拱就停”的写法。呼吸有冲突：Cleveland Clinic 写的是抬腿时吸气、下放时呼气，和 content.js 的“抬腿时呼气”相反；Healthline 和 ExRx 都没写呼吸。建议呼吸改成“不要憋气”，或注明两种都有。手垫臀下：ExRx 的标准做法就是双手垫在臀部下方，Cleveland Clinic 说这样更容易、也更能让背贴地；content.js 起始姿势是手放两侧，这里作为降低难度的选项。',
  },

  'ab-wheel': {
    sets: '3 组 × 6–10 次',
    start: '双膝跪在软垫上，与髋同宽。双手握住腹肌轮把手，放在肩膀正下方的地面上。收紧腹部和臀部，背部挺直，髋部往前推，不要撅屁股。',
    steps: [
      ['收紧', '腹部和臀部收紧，背挺直，整组保持'],
      ['推出', '腹肌轮慢慢往前滚，身体跟着展开，髋部和肩膀一起往前走'],
      ['到最远', '滚到还能保持背部平直的最远处停住'],
      ['拉回', '用腹部的力把轮子拉回膝盖前方，控制速度'],
    ],
    errors: [
      ['塌腰', '腹部撑不住，下背往下塌，腰承受压力。缩短推出距离，只到背还能保持平直的位置。'],
      ['撅屁股', '髋部一直往后坐，只是手臂在推，腹部用得少。髋部往前推，让身体整体展开。'],
      ['推得太远', '超过自己能控制的距离，回不来或者塌腰。先做小幅度，慢慢加远。'],
      ['回程太快', '让轮子把人弹回来。拉回时同样放慢。'],
    ],
    checks: [
      '侧面拍：最远点时从膝盖到肩膀是否接近一条直线，腰没有往下塌。',
      '回程是否靠腹部发力，而不是先撅屁股往后坐。',
      '做完腰不应该比腹部更酸；腰酸说明推得太远。',
    ],
    breath: '推出时吸气，拉回时呼气。',
    alts: ['plank', 'crunch', 'hanging-knee-raise'],
    tips: [
      '出发前先用力收腹，把身体收成微微卷起的“空心”姿势，推出和拉回都保持住。',
      '回程想着先把肚子往里卷，再带着髋部往回折。',
      '回程时伸直的手臂往下压着轮子往回带，腋下两侧会跟着用力。',
      '进阶时可以先放慢速度，或在最远处停一两秒。',
    ],
    sources: [
      SL('kneeling-ab-wheel-roll-out', 'Kneeling Ab Wheel Roll-Out'),
      ACE('309/roll-out', 'Roll-out'),
      { name: 'Catalyst Athletics Exercise Library：Ab Rollout', url: 'https://catalystathletics.com/exercise/135/Ab-Rollout/' },
    ],
    notes: 'ACE 的页面用杠铃代替腹肌轮，动作相同：跪姿，髋部往前推，背挺直。两份来源都没写组数次数和呼吸，这里按入门做法给出；能保持背部平直的次数才算数。',
    tipsNotes: '“空心”姿势、卷腹带动回程、放慢和顶端停顿来自 Catalyst Athletics（Greg Everett 的举重教练网站）；手臂下压往回带来自 ACE Roll-out（content.js 已有）。ExRx 的跪姿腹肌轮页面是付费内容，打不开。仍没找到写呼吸的权威来源，content.js 的“推出吸气、拉回呼气”待核对。Catalyst 给的是每组 10–30 次以上，比 content.js 的 6–10 次多，入门保守取值可以不改。',
  },

  'hanging-knee-raise': {
    sets: '3 组 × 10–15 次',
    start: '跳起来正握单杠，握距约与肩同宽，双腿自然垂下，身体悬空。收紧腹部，先让身体停稳，再开始。',
    steps: [
      ['停稳', '先挂稳，等身体不再摆动再开始'],
      ['收腹', '轻轻收紧腹部，骨盆往肋骨方向卷一点'],
      ['抬膝', '屈膝，把膝盖往胸口方向抬，尽量抬高'],
      ['下放', '慢慢把腿放下，身体不跟着前后摆'],
    ],
    errors: [
      ['身体前后摆', '用惯性把腿甩上去，腹部用得少。每次放下后等身体停稳，再做下一次。'],
      ['腰往后拱', '腹部和臀部没收住，力跑到大腿根和下背。抬腿时骨盆往上卷，轻轻夹臀。'],
      ['膝盖只抬到水平', '幅度太小，主要是髋屈肌在抬腿。膝盖尽量往胸口方向抬。'],
      ['还没练完就握不住', '握力限制了组数。先单独练悬挂，能挂稳了再做抬膝。'],
    ],
    checks: [
      '侧面拍：身体是否基本不前后摆。',
      '看最高点：膝盖是否高过髋部，接近胸口。',
      '腹部应该有明显的收紧感；如果主要是大腿根酸，注意卷骨盆。',
    ],
    breath: '抬膝时呼气，放下时吸气。',
    alts: ['lying-leg-raise', 'crunch', 'plank'],
    tips: [
      '要收紧的是髋部折痕正上方那块小腹，收住时前腹会微微凹进去。',
      '夹臀只要轻轻用力，夹太紧反而抬不起膝盖。',
      '节奏可以上快下慢：快速抬起，顶端停一下，再慢慢放下。',
      '膝盖过髋以后再把骨盆往上卷一点，腹肌才真正参与卷动，不只是在稳住。',
      '握力先撑不住时，可以借助悬挂腹肌带（ab straps）来做。',
    ],
    sources: [
      SL('hanging-knee-raise', 'Hanging Knee Raise'),
      { name: 'Healthline：Hanging Knee Raises（NASM-CPT 审核）', url: 'https://www.healthline.com/health/fitness/hanging-knee-raises' },
      { name: 'ExRx：Hanging Leg Raise（Hanging Knee Raise）', url: 'https://exrx.net/WeightExercises/HipFlexors/BWHangingLegRaise' },
    ],
    notes: 'StrengthLog 只给了基本步骤（不摆动、屈膝、尽量抬高、控制下放）。卷骨盆、夹臀、组数次数来自 Healthline，该页由 NASM 认证教练审核（2021 年）；它建议能悬挂约 30 秒、能做 15 次仰卧抬膝后再练这个动作。两份来源都没写呼吸，按用力时呼气的通用做法。',
    tipsNotes: '前三条来自 Healthline（content.js 已有，NASM-CPT 审核）；骨盆卷动和腹肌带来自 ExRx，ExRx 注明腹直肌只有在腰椎真正屈曲时才会动态收缩，否则只是在稳定骨盆。仍没找到写呼吸的权威来源。',
  },
  'goblet-squat': {
    sets: '3 组 × 10–15 次',
    start: '双手捧住一只竖直的哑铃上端，掌心托住铃片，贴在胸前，手肘朝下。双脚略宽于肩，脚尖微微朝外。站直，收紧腹部，眼睛看前方。',
    steps: [
      ['站稳', '整只脚踩实地面，收紧腹部，哑铃贴住胸口'],
      ['下蹲', '屈髋屈膝一起往下坐，膝盖朝脚尖的方向走，胸口保持朝前'],
      ['到底', '蹲到大腿至少和地面平行，脚跟不离地，背部不弓'],
      ['站起', '双脚用力蹬地，髋和胸口一起往上，回到站直'],
    ],
    errors: [
      [
        '膝盖往里扣',
        '下蹲或站起时膝盖向内夹，说明臀部没出力。膝盖始终对着脚尖的方向，必要时减轻重量。',
      ],
      [
        '脚跟抬起',
        '重心跑到了脚尖上。下蹲时想着坐到脚跟上，整只脚踩实；脚跟总是离地，就先蹲浅一点。',
      ],
      ['弯腰弓背，哑铃离开胸口', '上身往前趴，负荷跑到了腰上。胸口朝前，哑铃一直贴着胸口。'],
      [
        '只蹲一半',
        '蹲得太浅，腿部练不到位。宁可减轻重量，每次都蹲到大腿与地面平行。',
      ],
    ],
    checks: [
      '对着镜子：下蹲和站起时，膝盖是否一直对着脚尖。',
      '侧面拍视频：最低点大腿是否到了水平，脚跟是否一直踩着地。',
      '整组下来，哑铃是否一直贴在胸口，没有往前掉。',
    ],
    breath: '下蹲前吸气，收紧腹部；站起时呼气。',
    tips: [
      '下蹲时想象把地面往两边撕开，膝盖自然就会往外打开。',
      '手肘往下指，从两膝之间穿过去，能帮你把胸口挺住。',
      '哑铃只是被“托着”，手臂放松，力气留给腿。',
      '在最低点停一秒再起，能避免借反弹的劲。',
      '站起时想着整只脚往下踩，而不是只用脚尖或脚跟。',
    ],
    sources: [
      { name: 'StrengthLog：Goblet Squat', url: 'https://www.strengthlog.com/goblet-squat/' },
      { name: 'NASM Exercise Library：Goblet Squat', url: 'https://www.nasm.org/resource-center/exercise-library/goblet-squat' },
      { name: 'ACE Exercise Library：Goblet Squat', url: 'https://www.acefitness.org/resources/everyone/exercise-library/362/goblet-squat/' },
    ],
    notes: '站距三家不同：NASM 写与髋同宽，ACE 写约与肩同宽，StrengthLog 写与肩同宽或略宽、按自己舒适调整；这里按需求用略宽于肩。深度：ACE 要求髋低于膝，NASM 写大腿约与地面平行或更低，StrengthLog 主张在舒适范围内尽量深；这里取“至少平行”。NASM 提示重心在脚跟，ACE 自重深蹲页写前脚掌和脚跟均匀受力，这里写“整只脚踩实”。呼吸只有 StrengthLog 写了（下蹲吸气、站起呼气），NASM 和 ACE 的高脚杯深蹲页没写。组数次数取自 NASM（3 组 × 10–15 次）。',
  },

  'bodyweight-squat': {
    sets: '3 组 × 12–15 次',
    start: '站直，双脚略宽于髋，或与肩同宽，脚尖微微朝外。双臂向前平举，帮助保持平衡。肩膀往后、往下放，收紧腹部。',
    steps: [
      ['收紧', '收紧腹部，挺胸，眼睛看前方'],
      ['下蹲', '髋往后坐，同时屈膝往下，膝盖朝脚尖方向'],
      ['到底', '蹲到大腿与地面平行或略低，脚跟踩实，背部平直'],
      ['站起', '脚跟用力蹬地，髋和上身一起起来，回到站直'],
    ],
    errors: [
      [
        '膝盖往里扣',
        '膝盖要始终对着第二个脚趾。往里扣时放慢速度，想着把膝盖往外推。',
      ],
      [
        '脚跟抬起',
        '重心太靠前。髋往后坐多一点，整只脚踩实；脚跟还是离地，就先蹲浅一点。',
      ],
      ['弓背，低头', '背部变圆，负荷跑到腰上。挺胸、看前方，蹲到背开始弯之前就停。'],
      ['站起时屁股先起来', '髋先抬、上身还趴着，变成了弯腰。站起时髋和胸口一起往上。'],
    ],
    checks: ['侧面拍视频：最低点时小腿和上身的倾斜角度大致平行。', '对着镜子：膝盖是否一直对着脚尖。', '整组做完，脚跟是否一直贴着地面。'],
    breath: '下蹲时吸气，站起时呼气。',
    tips: [
      '下蹲时想象身后有一把椅子，用屁股去找它。',
      '双脚像“抓”住地面一样，足弓不要塌下去。',
      '双臂往前伸，有助于把上身保持得更直。',
      '下蹲用 2 秒、站起用 1 秒，节奏稳定比做得快更重要。',
    ],
    sources: [
      { name: 'ACE Exercise Library：Bodyweight Squat', url: 'https://www.acefitness.org/resources/everyone/exercise-library/135/bodyweight-squat/' },
      { name: 'StrengthLog：Air Squat', url: 'https://www.strengthlog.com/air-squat/' },
      { name: 'ExRx：Squat（自重）', url: 'https://exrx.net/WeightExercises/Quadriceps/BWSquat' },
    ],
    notes: '手臂：ACE 的起始姿势是双臂自然垂在身体两侧；ExRx 写双臂前伸，并说这样上身可以更直立；StrengthLog 说前伸手臂可以帮助平衡。动画按需求用前平举。站距：ACE 写略宽于髋、脚尖微外展，StrengthLog 写约与肩同宽。深度：ACE 写大腿平行或接近平行，ExRx 写略低于平行，StrengthLog 写尽量深。呼吸取自 ACE。三份来源都没有给组数次数，这里的 3 组 × 12–15 次是常用的入门安排，未核对。',
  },

  'split-squat': {
    sets: '3 组 × 每侧 8–12 次',
    start: '双手叉腰。一只脚向前迈一大步，另一只脚留在后面，两脚左右分开约与髋同宽，脚尖都朝前。后脚脚跟抬起，用前脚掌着地。上身站直，收紧腹部。',
    steps: [
      ['站稳', '前脚整只脚踩实，后脚前脚掌着地，上身直立'],
      ['下降', '身体垂直往下沉，前后两个膝盖一起弯'],
      ['到底', '后膝快碰到地面就停，前小腿大致竖直，前膝在脚踝上方'],
      ['站起', '前脚用力蹬地，回到起点，双脚位置不动'],
      ['换边', '一侧做完再换另一侧，次数相同'],
    ],
    errors: [
      [
        '步子太小',
        '前膝被挤到脚尖前很远，脚跟也容易抬起。把前脚再往前放一点，蹲到底时前小腿接近竖直。',
      ],
      [
        '前膝往里扣',
        '膝盖要和脚尖同一个方向。往里扣时放慢，想着把前膝往小脚趾方向推。',
      ],
      [
        '上身往前趴',
        '身体前倾太多，变成了弯腰。上身保持直立，像沿着一根竖杆往下滑。',
      ],
      ['后膝砸地', '下降失控，膝盖直接磕到地上。控制速度，后膝离地一两厘米就起。'],
    ],
    checks: [
      '侧面拍视频：最低点时前小腿是否大致竖直，后膝是否接近地面。',
      '对着镜子：前膝是否一直对着脚尖，没有往里扣。',
      '两侧次数和深度是否一样；一侧明显吃力，就从那一侧开始做。',
    ],
    breath: '下降时吸气，站起时呼气。',
    tips: [
      '重心大部分放在前脚，后脚主要用来保持平衡。',
      '想象身体在两脚之间的电梯里，只上下走，不前后晃。',
      '前脚的脚跟要一直踩实，用脚跟和脚掌一起把自己推起来。',
      '底部稍停一下再起，能更好地练到前腿的大腿和臀部。',
    ],
    sources: [
      { name: 'ExRx：Split Squat（自重）', url: 'https://exrx.net/WeightExercises/Quadriceps/BWSplitSquat' },
      { name: 'Hinge Health：How to do a split squat', url: 'https://www.hingehealth.com/gb/en/resources/articles/split-squat/' },
    ],
    notes: 'ExRx：双手叉腰，双脚前后大幅分开，后脚脚跟抬起，后膝下降到几乎触地，膝盖与脚尖同向，上身保持直立；脚分得越开越偏臀部、越少偏股四头肌。Hinge Health：前膝对准脚踝上方。两份来源都没有写呼吸和组数次数，这里的呼吸（下降吸气、站起呼气）和 3 组 × 每侧 8–12 次是常用安排，未核对。StrengthLog、NASM、ACE 都没有找到标准（后脚不垫高）分腿蹲的页面，没有引用。',
  },

  'glute-bridge': {
    sets: '3 组 × 12–20 次',
    start: '仰卧在垫子上，屈膝，双脚平踩地面，与髋同宽，脚尖朝前。双手放在身体两侧，掌心朝下。轻轻收紧腹部，让下背贴住垫子。',
    steps: [
      ['准备', '收紧腹部，脚跟踩实地面'],
      ['抬髋', '脚跟用力往下踩，用臀部把髋往上推'],
      ['顶端', '抬到肩、髋、膝成一条直线，夹紧臀部，稍停'],
      ['下放', '慢慢放下，臀部轻触垫子再起下一次'],
    ],
    errors: [
      [
        '抬得太高，腰往上拱',
        '髋顶过了直线，靠挺腰凑高度，臀部反而用得少。抬到肩、髋、膝一条线就停，腹部一直收着。',
      ],
      [
        '大腿前侧或腰先酸',
        '多半是脚离臀部太远或太近。调整到顶端时小腿大致竖直、膝盖约 90 度。',
      ],
      ['膝盖往两边倒或往里夹', '双膝保持与髋同宽，和脚尖同一个方向。'],
      ['放下时一下砸到底', '下放要控制，臀部别完全放松，触垫就起。'],
    ],
    checks: [
      '侧面拍：顶端时肩、髋、膝是否连成一条直线，而不是髋高出一截。',
      '把手放在腰下：顶端时腰不应往上拱得很明显。',
      '做完一组，臀部应该比腰和大腿前侧更有感觉。',
    ],
    breath: '抬髋时呼气，下放时吸气。',
    tips: [
      '抬髋前先把骨盆往后卷一点，像把尾骨往上翘，臀部更容易发力。',
      '用脚跟往下踩，脚趾可以放松，甚至轻轻抬起来。',
      '顶端想象用两边屁股夹住一张纸，停 1–2 秒。',
      '肋骨往下收，不要让肚子往上顶。',
    ],
    sources: [
      { name: 'NASM Exercise Library：Floor Bridge', url: 'https://www.nasm.org/resource-center/exercise-library/floor-bridge' },
      { name: 'ACE Exercise Library：Glute Bridge', url: 'https://www.acefitness.org/resources/everyone/exercise-library/49/glute-bridge/' },
      { name: 'StrengthLog：Glute Bridge', url: 'https://www.strengthlog.com/glute-bridge/' },
    ],
    notes: '顶端位置：NASM 写膝、髋、肩一条直线；StrengthLog 写从头到膝一条直线；ACE 提醒不要把髋推得太高，否则下背会过度后弯。三者一致，这里写肩、髋、膝一条直线。NASM 要求脚在膝盖正下方、手臂放在身体两侧掌心朝下；StrengthLog 和 ACE 都提到起前先收紧腹部或骨盆后倾。呼吸取自 ACE（抬起呼气、放下吸气），NASM 和 StrengthLog 没写。组数次数取自 NASM（3 组 × 12–20 次）。',
  },

  'db-romanian-deadlift': {
    sets: '3 组 × 8–12 次',
    start: '双脚与髋同宽，双手各握一只哑铃，掌心朝向身体，哑铃贴在大腿前侧。膝盖微微弯曲，整组都保持这个角度。挺胸，肩膀往后、往下收，收紧腹部。用杠铃做要领一样：正握，杠贴着大腿前侧。',
    steps: [
      ['准备', '膝盖微屈，肩膀往后下方收，腹部收紧，背部挺直'],
      [
        '屈髋下放',
        '臀部往后推，上身随之前倾；哑铃贴着大腿、小腿往下滑，膝盖角度不变',
      ],
      [
        '到底',
        '大腿后侧有明显拉伸感就停，通常在膝盖下方到小腿中部，背部始终平直',
      ],
      [
        '站起',
        '臀部往前送，用臀部和大腿后侧把身体拉回站直，哑铃沿原路贴腿上来',
      ],
    ],
    errors: [
      [
        '弓背、塌肩',
        '为了放得更低把背弯了，负荷跑到了腰上。下放的深度以背不弯为准，背一弯就停；重量太重就减。',
      ],
      [
        '膝盖越弯越多，变成深蹲',
        '臀部往下坐而不是往后推，大腿后侧就练不到。膝盖角度从头到尾不变，想着用臀部去碰身后的墙。',
      ],
      ['哑铃离开腿，往前荡', '哑铃离身体越远，腰越吃力。手臂伸直，把哑铃一直贴着腿上下滑。'],
      [
        '抬头看镜子',
        '脖子往后折，背也跟着散。眼睛看身体前下方的地面，头和背保持一条线。',
      ],
      [
        '站起时往后仰',
        '顶端把腰往后挺，不是在用臀部发力。站直就停，臀部夹紧即可，不要再往后仰。',
      ],
    ],
    checks: [
      '侧面拍视频：从头到臀部是否一直是一条直线，背没有在最低点变圆。',
      '看膝盖：下放和站起时膝盖角度是否基本不变。',
      '看哑铃：是否一直贴着腿走，而不是在身体前方画弧。',
    ],
    breath: '下放前吸气并收紧腹部，站起时呼气；每次站直后再吸一口气。',
    tips: [
      '下放时想着“屁股往后推”，而不是“上身往下弯”。',
      '感觉重心在整只脚的中后部，脚趾放松，不要往前倒。',
      '腋下夹紧，像要把哑铃往大腿上压，背会更稳。',
      '下放慢一点（约 2–3 秒），大腿后侧被拉长的感觉要清楚。',
      '站起时用臀部发力把髋往前送，手臂只负责拿住哑铃。',
    ],
    sources: [
      { name: 'NASM Exercise Library：Dumbbell Romanian Deadlift', url: 'https://www.nasm.org/resource-center/exercise-library/dumbbell-romanian-deadlift' },
      {
        name: 'ACE：Technique Series – Romanian Deadlift',
        url: 'https://www.acefitness.org/continuing-education/prosource/january-2016/5767/ace-technique-series-romanian-deadlift/',
      },
      { name: 'StrengthLog：Dumbbell Romanian Deadlift', url: 'https://www.strengthlog.com/dumbbell-romanian-deadlift/' },
    ],
    notes: '握法有分歧：NASM 写哑铃垂在身体两侧、对握（掌心相对）；ACE 的杠铃版是正握、杠贴着大腿前侧下滑，并说哑铃版同样适用；这里按 ACE 写正握、贴大腿前侧。深度：NASM 写一般到小腿中部或略高，ACE 写通常到膝盖高度、柔韧性好可到小腿中部，StrengthLog 写背不弯的前提下尽量往前倾；动画里哑铃停在膝盖下方、小腿中上段（这个人体模型手臂偏短，再低就得多屈膝）。膝盖：NASM、ACE 都要求整组保持微屈，StrengthLog 写“几乎伸直”。呼吸只有 StrengthLog 写了。组数次数（3 × 8–12）没有在这三个页面核对到，是常用的力量/增肌区间。',
  },

  'leg-press': {
    sets: '3 组 × 8–12 次',
    start: '坐进 45° 倒蹬机，背部和头靠紧靠背，臀部坐实。双脚与髋同宽踩在踏板中间，脚尖微微朝外。双手握住座椅两侧的把手。蹬直双腿、打开安全锁，膝盖保持微屈，不要锁死。',
    steps: [
      ['准备', '背和臀部贴紧靠背，双手握把手，收紧腹部，腿伸直但膝盖不锁死'],
      ['屈膝下放', '控制速度弯曲膝盖，让踏板慢慢下来，膝盖朝脚尖的方向'],
      ['到底', '膝盖弯到约 90°；下背和臀部仍然贴着靠背，不卷起来'],
      ['蹬起', '整只脚用力把踏板蹬回去，回到腿伸直但膝盖不锁死'],
    ],
    errors: [
      [
        '臀部离开座垫、下背卷起',
        '放得太深，骨盆被带着往上翻，下背跟着弯。下到下背快要离开靠背之前就停，深度以此为准。',
      ],
      [
        '顶端把膝盖锁死',
        '腿完全蹬直，负荷压到关节上，肌肉反而歇了。蹬到快直就停，膝盖留一点弯。',
      ],
      ['膝盖往里扣', '蹬起时膝盖向内夹。膝盖始终对着脚尖的方向，必要时减重量。'],
      [
        '为了加重只做半程',
        '重量越加越大，幅度越来越小，腿练不到位。先保证每次都下到约 90°，再考虑加重。',
      ],
      [
        '脚跟离开踏板',
        '只用前脚掌蹬，膝盖压力变大。整只脚踩实踏板，用脚跟和前脚掌一起发力。',
      ],
    ],
    checks: [
      '侧面拍：最低点时膝盖是否到了约 90°，臀部是否还贴着座垫。',
      '最高点：膝盖是否留了一点弯，而不是完全锁死。',
      '看双脚：脚跟是否一直踩在踏板上，膝盖是否对着脚尖。',
    ],
    breath: '下放时吸气，蹬起时呼气。',
    tips: [
      '下放时想着“把踏板慢慢接住”，用 2–3 秒放下来。',
      '双手轻轻往下拉把手，能帮你把臀部压在座垫上。',
      '蹬起时想着用脚跟发力，大腿前侧和臀部一起用力。',
      '最低点不要停太久，也不要弹，稳住了就往上蹬。',
      '每组开始前先把背贴好靠背，整组不调整姿势。',
    ],
    sources: [
      { name: 'NASM Exercise Library：Leg Press', url: 'https://www.nasm.org/resource-center/exercise-library/leg-press' },
      { name: 'StrengthLog：Leg Press', url: 'https://www.strengthlog.com/leg-press/' },
    ],
    notes: '站距有分歧：NASM 写与髋同宽、脚尖微朝外；StrengthLog 写约与肩同宽、脚放在踏板中间，蹲不深时可再放宽一点；这里按需求用与髋同宽。深度：NASM 写下到膝盖约 90°，不要明显超过；StrengthLog 主张在下背保持中立的前提下尽量深，背一卷就停；这里取约 90°，并写明以下背不离开靠背为准。两家都要求顶端不锁膝。呼吸只有 StrengthLog 写了。组数次数取自 NASM 页面的 FAQ（3 × 8–12，耐力可做 12–15）。动画里的踏板面比“垂直于滑轨”更立一点，是为了让最低点的踝关节角度更自然，不同品牌的倒蹬机踏板角度不一样。',
  },

  'superman': {
    sets: '2–3 组 × 8–12 次，每次顶端停 2 秒',
    start: '俯卧在垫子上，双腿伸直、脚背贴垫。双臂向头前方伸直，掌心相对。额头轻贴垫子，头和脊柱成一条线，全身放松。',
    steps: [
      ['准备', '俯卧，手臂向前伸直，腿伸直，收紧腹部和臀部'],
      [
        '抬起',
        '呼气，同时把手臂、胸口和双腿抬离地面几厘米，手臂和腿都保持伸直',
      ],
      ['保持', '在顶端停 1–2 秒，感觉后背和臀部在用力；眼睛看着地面'],
      ['放下', '吸气，慢慢把手臂、胸口和双腿放回垫子上'],
    ],
    errors: [
      [
        '抬头往前看',
        '脖子往后折，颈部受力。眼睛一直看地面，头跟着背一起抬，不单独抬头。',
      ],
      [
        '抬得太高，腰往后折',
        '抬得越高腰越吃力，并不会练得更好。抬离地面几厘米就够了，重点是控制。',
      ],
      ['屈膝、屈肘', '手臂和腿弯了，等于少练了一截。手臂和腿都伸直，像被拉长一样。'],
      ['甩上去、掉下来', '靠惯性完成，肌肉没在控制。慢慢抬起、停住、再慢慢放下。'],
    ],
    checks: [
      '侧面拍：顶端时手、胸口、脚是否都离开了垫子，头是否和背在一条线上。',
      '看腹部和骨盆：是否一直压在垫子上，没有跟着抬起来。',
      '整组下来，抬起的高度是否保持一致。',
    ],
    breath: '抬起时呼气，放下时吸气；顶端停住时不要憋气。',
    tips: [
      '把它想成“身体往两头拉长”，手往前够、脚往后够，而不是往上翘。',
      '抬之前先轻轻夹紧臀部，腿会抬得更稳。',
      '下巴微微收，像夹着一个小橘子，脖子就不会往后折。',
      '耻骨和肚子压住垫子，用后背和臀部的力把四肢带起来。',
    ],
    sources: [
      { name: 'ACE Exercise Library：Supermans', url: 'https://www.acefitness.org/resources/everyone/exercise-library/9/supermans/' },
      { name: 'Hinge Health：How to Do a Superman', url: 'https://www.hingehealth.com/resources/articles/superman-exercise/' },
    ],
    notes: '抬哪里有分歧：ACE 写只抬手臂和腿，头和躯干留在原位、不弓背；Hinge Health 写手臂、胸口和腿一起抬起，抬到舒适的高度；这里按需求同时抬胸口，但只抬几厘米。高度：ACE 写离地几英寸。头：两家都要求头和脊柱一条线（Hinge Health：眼睛看地面）。掌心相对、脚背绷直取自 ACE。呼吸（抬起呼气、放下吸气）取自 ACE，Hinge Health 没写。组数次数和顶端停的秒数两家都没给，这里写的是常用做法，未核对。NASM、ExRx 的超人式页面没能打开（ExRx 返回 403），没有参考。',
  },

  'db-shoulder-press': {
    sets: '3 组 × 8–12 次',
    start: '把可调凳的靠背调到接近竖直。坐下，头、后背和臀部贴住靠背，双脚踩实地面。双手各握一只哑铃，举到肩膀两侧、略高于肩，掌心朝前，前臂大致竖直，手肘在哑铃下方、略微朝前。收紧腹部。',
    steps: [
      ['坐稳', '背和臀部贴住靠背，收紧腹部，肩膀往下沉'],
      ['推起', '把两只哑铃往头顶上方推，头不动，腰不离开靠背'],
      [
        '到顶',
        '推到手臂接近伸直，手肘不锁死；两只哑铃在头顶上方，不用碰在一起',
      ],
      ['下放', '控制速度把哑铃放回肩膀两侧，不要让它自己掉下来'],
    ],
    errors: [
      [
        '腰拱起，背离开靠背',
        '在用腰往上顶，下背受力大。收紧腹部，臀部和后背贴住靠背；做不到就换轻一点的哑铃。',
      ],
      [
        '身体一弹借力',
        '靠身体的冲劲把哑铃顶上去，肩膀反而用得少。上身固定，每次从肩旁稳稳推起。',
      ],
      [
        '只推半程',
        '哑铃只在头顶附近上下动。每次都放回肩膀两侧，再推到手臂接近伸直。',
      ],
      ['手腕往后折', '手腕受力大，也推不稳。手腕立直，哑铃压在前臂正上方。'],
      [
        '哑铃在头顶互相撞',
        '为了碰在一起，手臂往中间夹，节奏也被打乱。推到头顶上方各自停住就好。',
      ],
    ],
    checks: [
      '侧面拍：后腰和靠背之间的空隙在整组中是否基本不变。',
      '对着镜子：最低点哑铃是否回到肩膀两侧，最高点手臂是否接近伸直。',
      '看手腕：是否立直，前臂在哑铃正下方。',
    ],
    breath: '推之前吸气、收紧腹部，推起时呼气，下放时吸气。',
    tips: [
      '推之前先把腹部绷紧，像要被人轻轻戳一下肚子，整组都不松。',
      '想着把哑铃往天花板推远，而不是往中间合拢。',
      '下放时想象用背把手肘往下拉回来，放慢，大约 2 秒。',
      '哑铃的重量压在掌根，握得稳但不用死攥，手腕才立得直。',
    ],
    sources: [
      { name: 'StrengthLog：Seated Dumbbell Shoulder Press', url: 'https://www.strengthlog.com/seated-dumbbell-shoulder-press/' },
      { name: 'ACE Exercise Library：Seated Overhead Press', url: 'https://www.acefitness.org/resources/everyone/exercise-library/45/seated-overhead-press/' },
    ],
    notes: 'ACE 写的是推到手肘完全伸直，StrengthLog 写的是伸直但不锁死，这里取后者。手肘略朝前、头背臀贴住靠背、下放时主动用背把哑铃拉下来，来自 ACE；不要拱腰、不要借身体弹力，两边都提到。ACE 还要求整组肩胛保持往后、往下收，这里只保留“肩膀往下沉”，因为手臂举过头时肩胛会自然往上转，动画也是这样做的。ACE 把这个动作标为中级，StrengthLog 建议新手或平衡不好的人可以先用器械推肩。',
  },

  'single-arm-lateral-raise': {
    sets: '3 组 × 每侧 12–15 次',
    start: '站在立柱旁边，立柱在身体右侧，双脚并拢、靠近立柱底部。右手抓住立柱，手臂伸直，让身体向左（远离立柱、朝持铃一侧）倾斜约 10–15 度，从脚到头大致一条斜线。左手拿哑铃，自然垂下，在身体前侧略偏下，掌心朝内，手肘微屈。收紧腹部，左肩往下沉。',
    steps: [
      ['侧倾站稳', '右手抓牢立柱，身体向左倾斜，整组角度不变'],
      ['侧举', '手肘带着哑铃往侧面抬，手肘略领先于手'],
      ['到肩高', '抬到大臂和地面平行（与肩同高）就停，稍停'],
      ['下放', '慢慢放回身体前侧略偏下的位置，不要甩下来'],
      ['换边', '一侧做完再换另一侧，次数相同'],
    ],
    errors: [
      [
        '身体跟着一起晃',
        '抬的时候身体往回摆，倾斜角度变了，是在借力。右手抓牢立柱，只让左臂动。',
      ],
      [
        '倾斜太多',
        '一开始就斜得太厉害，站不稳，也更容易耸肩。先从 10 度左右开始，熟练了再加。',
      ],
      [
        '耸肩',
        '斜方肌抢活，肩膀越抬越高。先沉肩，想着把哑铃往远处送，而不是往上提。',
      ],
      [
        '手肘锁死或弯太多',
        '手肘锁死，肘关节受力大；弯太多又变成了别的动作。手肘保持一点弯曲，整组不变。',
      ],
      ['举过肩', '超过肩高收益不大，还容易耸肩。到和肩同高就停。'],
    ],
    checks: [
      '对着镜子：身体倾斜的角度在整组中是否不变。',
      '对着镜子：最高点时大臂是否大致与地面平行。',
      '持铃一侧的肩膀和耳朵的距离是否不变；左右两侧次数是否一样。',
    ],
    breath: '举起时呼气，下放时吸气。',
    tips: [
      '身体斜出去以后，哑铃在最低点也有阻力，所以起始位置就要开始用力，别从下面甩起来。',
      '想着用手肘往远处、往侧面画一个大弧，哑铃只是挂在手上。',
      '抓立柱的手负责把身体挂住，抬哑铃时不要用它拉一下借力。',
      '抬起约 1 秒，到顶停 1–2 秒，放下 2–3 秒。',
      '酸胀应该在肩膀外侧中间；如果脖子侧面先酸，说明在耸肩，换轻一点。',
    ],
    sources: [
      { name: 'ACE Exercise Library：Lateral Raise', url: 'https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/' },
      { name: 'StrengthLog：Dumbbell Lateral Raise', url: 'https://www.strengthlog.com/dumbbell-lateral-raise/' },
      { name: 'weighttraining.guide：Leaning Dumbbell Lateral Raise', url: 'https://weighttraining.guide/exercises/leaning-dumbbell-lateral-raise/' },
    ],
    notes: '侧倾的做法（双脚靠近立柱、抓住立柱、身体往持铃一侧倾斜，让底部也有阻力；到顶停两拍；身体不动只动手臂）来自 weighttraining.guide。它没给倾斜角度和抬起高度，这里的 10–15 度和“与肩同高”是常见做法，高度与 ACE、StrengthLog 的双手侧平举一致。手肘微屈、不耸肩、不甩这些要点也来自 ACE 和 StrengthLog。ExRx 和 FitWill 的单侧侧平举页面打不开（403），没有核对。ACE 还建议抬到 60–70 度后把哑铃前端略微朝上转，新手先做到不耸肩、不甩。动画里身体约 12 度的倾斜，一部分来自骨盆、一部分来自上身侧倾，双脚并拢踩地。',
  },

  'reverse-pec-deck': {
    sets: '3 组 × 12–15 次',
    start: '把把手调到身体前方、两边平行，座椅调到握住把手时手臂和地面平行（与肩同高）。面朝器械坐下，胸口贴住胸垫，双脚踩实。双手握住把手，掌心相对（或朝下），手肘微屈，肩膀往下沉。',
    steps: [
      ['调座椅', '握住把手时手臂与肩同高，胸口贴住胸垫'],
      ['打开', '手肘角度固定，手臂往两侧、往后打开'],
      ['到位', '打开到手臂和身体在同一平面，肩胛骨轻轻往中间收，稍停'],
      ['还原', '控制速度回到身体前方，胸口始终贴着垫子'],
    ],
    errors: [
      [
        '一开始就猛夹肩胛',
        '变成了背部中间在发力，后束用得少。先用手臂往外打开，快到位时肩胛再轻轻收。',
      ],
      ['耸肩', '斜方肌上部抢活。肩膀放低，远离耳朵。'],
      ['胸口离开垫子，身体往后仰', '在用身体的冲劲拉。重量减轻，整组胸口贴垫。'],
      ['手肘越弯越多', '变成了划船。手肘保持同样的微屈，用手臂带动。'],
      ['座椅太低', '手臂往上抬着拉，力会跑偏。调座椅，让手臂和地面平行。'],
    ],
    checks: [
      '侧面看：胸口是否一直贴着垫子。',
      '对着镜子：肩膀和耳朵的距离在整组中是否不变。',
      '后肩应该酸胀；如果主要是两块肩胛骨中间酸，减轻重量、少夹一点。',
    ],
    breath: '打开时呼气，还原时吸气。',
    tips: [
      '想象用手臂往两侧把空气分开，手臂先动，肩胛最后才跟着收一点。',
      '手只是钩住把手，不用使劲攥；想着用手肘外侧往后推。',
      '打开约 1 秒，到位停 1 秒，还原 2–3 秒，配重片轻轻落下不撞。',
      '对握（掌心相对）比正握更容易找到后肩发力的感觉。',
    ],
    sources: [
      { name: 'StrengthLog：Reverse Machine Fly', url: 'https://www.strengthlog.com/reverse-machine-fly/' },
      { name: 'BarBend：Reverse Pec Deck', url: 'https://barbend.com/reverse-pec-deck/' },
    ],
    notes: 'StrengthLog 只给了基本步骤（握把与肩同高、手臂微屈、往两侧打开），没写呼吸，这里按用力时呼气的通用做法。座椅高度、对握更偏后束、不要一开始就夹肩胛、重量太重时斜方肌会抢活，来自 BarBend（作者为 NASM 认证教练）。BarBend 给的增肌次数是每组 12–15 次、3–4 组。ExRx 页面打不开（403），没有核对。',
  },

  'side-lying-external-rotation': {
    sets: '2–3 组 × 每侧 12–15 次（1–3 kg）',
    start: '右侧卧在垫子上，右臂伸过头顶，头枕在右上臂上；双腿屈髋屈膝叠放，身体不前后倒。左手握一只轻哑铃，左上臂贴住身体侧面，在手肘和腰之间夹一条卷起的小毛巾，手肘弯成 90°，前臂横在肚子前面。',
    steps: [
      ['摆好上臂', '上臂贴住身体，毛巾夹稳，手肘保持 90°'],
      ['向上转', '以上臂为轴，把前臂往上、往外转，哑铃画一段弧线'],
      ['到顶', '转到前臂接近竖直、或转不动为止，稍停一下'],
      ['慢慢转回', '用两三秒把前臂放回肚子前面，再做下一次'],
    ],
    errors: [
      [
        '手肘离开身体往上抬',
        '变成了侧平举，三角肌抢活，外旋练不到。毛巾夹住别掉，上臂只当转轴。',
      ],
      [
        '重量太大',
        '只能靠身体后翻或甩一下才转得上去。换 1–3 kg 的哑铃，能慢慢转满再说。',
      ],
      ['身体往后翻', '看起来幅度变大，其实是躯干在转。双腿屈膝叠稳，胸口始终朝前。'],
      ['手腕折、用手腕勾', '手腕代替肩膀在动。手腕和前臂保持一条直线，从肩膀转。'],
    ],
    checks: [
      '做完把毛巾拿开看看：如果一组下来毛巾掉了，说明手肘离开了身体。',
      '对着镜子或拍视频：上臂在整组里是否基本不动，只有前臂在转。',
      '感觉应该在肩膀后侧、肩胛骨上；如果主要是肩膀上方或脖子累，说明在耸肩或重量太大。',
    ],
    breath: '向上转时呼气，转回时吸气。动作慢，别憋气。',
    tips: [
      '重量要很轻，1–3 kg 就够；这块肌肉小，重了大肌肉会马上接手。',
      '想象手肘是门轴，前臂是门，只开门、不挪门轴。',
      '转回的那一半放慢到两三秒，比往上转更要控制。',
      '感觉在肩膀后面、肩胛骨上那一块发酸，就是练对了地方。',
      '可以放在上肢训练开头当热身，或放在最后做。',
    ],
    sources: [
      { name: 'StrengthLog：Lying Dumbbell External Shoulder Rotation', url: 'https://www.strengthlog.com/lying-dumbbell-external-shoulder-rotation/' },
      { name: 'StrengthLog：10 Best Dumbbell Shoulder Exercises（侧卧外旋、Cuban press 两节）', url: 'https://www.strengthlog.com/dumbbell-shoulder-exercises/' },
      {
        name: 'ACE Certified News：A Commonsense Approach to Addressing Shoulder Instability（毛巾卷）',
        url: 'https://www.acefitness.org/certifiednewsarticle/2660/a-commonsense-approach-to-addressing-shoulder-instability/',
      },
      {
        name: 'ACE Exercise Library：Rotator Cuff External Rotation',
        url: 'https://www.acefitness.org/resources/everyone/exercise-library/352/rotator-cuff-external-rotation/',
      },
    ],
    notes: '步骤（上臂贴身、肘 90°、向上外旋到转不动、毛巾夹在肘和肋骨之间）来自 StrengthLog；毛巾增加外旋肌的力学优势来自 ACE 的文章。StrengthLog 只说“别追求大重量”，没给具体公斤数，1–3 kg 是按任务要求和常见做法写的。ACE 资料库里找到的是站姿绳索版本（顶端停 1 秒、慢慢放回），没有侧卧哑铃版；“转回放慢”的节奏取自它和 ACE 文章对离心阶段的强调。组数次数和呼吸两份来源都没写，按轻重量小肌群的通用做法。ExRx 的 Dumbbell Lying External Rotation 页面打不开（403），未核对。',
  },

  'cuban-rotation': {
    sets: '2–3 组 × 10–12 次（每手 1–3 kg）',
    start: '站直，双脚与肩同宽，膝盖放松。双手各握一只轻哑铃。上臂向两侧抬到与肩同高、略在身体前方一点，手肘弯成 90°，前臂指向正前方、与地面平行，掌心朝下。肩膀往下沉，不耸肩。',
    steps: [
      ['摆好上臂', '上臂与肩同高，手肘 90°，前臂朝前、掌心朝下'],
      ['向上转', '上臂不动，以上臂为轴把前臂往上转，像招财猫举手'],
      ['到顶', '前臂转到竖直，掌心朝前，稍停'],
      ['慢慢转回', '控制速度把前臂转回朝前、与地面平行'],
    ],
    errors: [
      [
        '手肘往下掉',
        '上臂一低，转的就不再是这个角度，负荷也跑掉了。整组手肘都和肩膀一样高；撑不住就换更轻的。',
      ],
      ['耸肩', '斜方肌上部抢活，脖子发紧。先把肩膀往下沉，再开始转。'],
      ['身体后仰借力', '腰往后一挺把哑铃甩上去。收紧腹部，上身不动，只有前臂在转。'],
      ['转得太快、一甩到顶', '没有控制，练不到小肌肉。上下都放慢，尤其转回那一半。'],
    ],
    checks: [
      '对着镜子：手肘在整组里是否始终和肩膀一样高。',
      '侧面拍：顶端前臂是否竖直，身体有没有往后仰。',
      '感觉应在肩膀后侧和肩胛骨周围；脖子先酸，说明耸肩或太重。',
    ],
    breath: '向上转时呼气，转回时吸气。',
    tips: [
      '重量一定要轻，每手 1–3 kg；没做过的人通常会惊讶要用多轻。',
      '想象上臂架在一根看不见的横杆上，只有前臂绕着它转。',
      '肩膀先往下沉、往后放一点，再开始转，整组保持。',
      '转回那一半数两三秒，比往上转更重要。',
    ],
    sources: [
      { name: 'StrengthLog：10 Best Dumbbell Shoulder Exercises（Cuban press 一节）', url: 'https://www.strengthlog.com/dumbbell-shoulder-exercises/' },
      { name: 'StrengthLog：Band External Shoulder Rotation', url: 'https://www.strengthlog.com/band-external-shoulder-rotation/' },
    ],
    notes: 'StrengthLog 的 Cuban press 是三段：先直立划船把手肘抬到与肩同高，再外旋到掌心朝前，最后推过头顶。这里只练中间的外旋部分，上臂提前摆在与肩同高的位置；“手肘与肩齐平”“掌心转到朝前”“用比想象中更轻的重量、不能控制就是太重”都来自该页。上臂略在身体前方（肩胛骨平面）是动画的处理，来源里没写。组数次数、呼吸来源未提，按通用做法。ExRx 的 Dumbbell Upright External Rotation 页面打不开（403），未核对。',
  },

  'band-assisted-pull-up': {
    sets: '3–5 组 × 5–10 次',
    start: '把一根环形弹力带套在单杠上，拉下来，一只脚踩进弹力带下端（也可以屈膝把膝盖放进去）。双手正握单杠（掌心朝前），握距比肩略宽，手臂伸直悬挂。收紧腹部，双腿稳住，不要晃。',
    steps: [
      ['沉肩', '拉之前先把肩胛骨往下压，肩膀远离耳朵'],
      ['拉起', '手肘往下、往身体两侧拉，把身体往上带'],
      ['到顶', '拉到下巴过杠，胸口迎向单杠，稍停'],
      ['慢慢下放', '控制速度回到手臂伸直，弹力带不要把你弹上弹下'],
    ],
    errors: [
      [
        '靠弹力带往上弹',
        '在底部一沉一弹，借了带子的反弹力，背部用得少。到底停一下再拉。',
      ],
      ['下放时直接掉下去', '少了离心这一半训练，还容易拉伤。下放数两三秒。'],
      [
        '只拉半程',
        '底部手臂没伸直，或下巴没过杠。宁可换粗一点的带子，也做满全程。',
      ],
      ['身体前后晃、蹬腿借力', '靠身体摆动把自己甩上去。收紧腹部，双腿稳住。'],
      ['一直用同一根带子', '带子太粗，力量就长不上去。能轻松做满次数，就换细一点的带子。'],
    ],
    checks: [
      '侧面拍：顶端下巴是否过杠，底部手臂是否伸直。',
      '看身体：整组是否基本不前后摆。',
      '记下用的带子粗细和次数，每隔一两周看看能不能换细一档。',
    ],
    breath: '拉起时呼气，下放时吸气。',
    tips: [
      '起拉前先沉肩，想着把肩膀放进后裤兜，再开始屈肘。',
      '把手当成钩子，想着用手肘往下、往后口袋方向拉。',
      '弹力带在底部帮得最多、顶部最少，所以最难的是最后那几厘米，别放弃。',
      '下放时慢一点，让背部一直有拉着的感觉，到底手臂伸直但肩膀不松掉。',
    ],
    sources: [
      { name: 'NASM Exercise Library：Band Assisted Pull-Up', url: 'https://www.nasm.org/resource-center/exercise-library/band-assisted-pull-up' },
      {
        name: 'ACE：4 Moves to Help You Master the Pull-up',
        url: 'https://www.acefitness.org/resources/pros/expert-articles/5565/4-moves-to-help-you-master-the-pull-up/',
      },
    ],
    notes: '握距比肩略宽、先收紧腹部并沉肩、手肘往下拉、控制下放、3–5 组 × 5–10 次、带子从粗换细，都来自 NASM。ACE 说脚或膝盖放进带子都可以，看带子长度和松紧；动画演示的是脚踩。两份来源都没写呼吸，这里和高位下拉保持一致，用力时呼气。“带子在底部帮得多、顶部帮得少”是弹力带拉长越多拉力越大的常识，来源没写。ExRx 的 Band-assisted Pull-up 页面打不开（403），未核对。',
  },

  'db-floor-press': {
    sets: '3 组 × 8–12 次',
    start: '坐在垫子上，哑铃放在身边。拿起哑铃放在大腿根，躺下的同时把哑铃带到胸口两侧。屈膝，双脚踩实地面。上臂贴地，和身体大约成 45°，前臂竖直，掌心朝脚的方向。',
    steps: [
      ['躺稳', '屈膝踩地，下背贴住垫子，肩胛骨往后、往下收'],
      ['推起', '把哑铃往胸口正上方推，手臂接近伸直，手肘不锁死'],
      ['到顶', '两只哑铃在胸口上方，不用碰在一起'],
      ['慢慢下放', '控制速度放下，直到上臂轻轻碰到地面，停一下再推'],
    ],
    errors: [
      ['手肘砸地', '下放太快，手肘撞在地上，也借了反弹。放慢，上臂轻碰地面就停。'],
      ['手肘向两侧完全打开', '上臂和身体成一条线，肩膀受力大。让上臂和身体保持约 45°。'],
      ['腰拱起来', '为了推更重借了腰的力。下背贴住垫子，脚踩实，收紧腹部。'],
      ['手腕往后折', '手腕受力大，也推不稳。手腕立直，哑铃压在前臂正上方。'],
      [
        '做完直接把哑铃往两边扔',
        '容易伤到肩膀和手肘。做完把哑铃收回胸口，再侧身放下，或轻轻放到身体两侧。',
      ],
    ],
    checks: [
      '看最低点：上臂是否轻轻碰地，而不是砸下去。',
      '从上方拍：上臂和身体的夹角是否在 45° 左右，没有张成一条线。',
      '整组下来胸口和手臂后侧有感觉；如果主要是肩膀前侧酸，检查手肘是不是张得太开。',
    ],
    breath: '推起时呼气，下放时吸气。',
    tips: [
      '上臂碰地时停一拍，让胸口重新发力，不借地面的反弹。',
      '推的时候想着用胸口把两只哑铃往中间、往上推，而不只是伸直手臂。',
      '地板限制了下放深度，所以通常能比平板卧推用稍重一点的哑铃。',
      '下放用两秒左右，到底时肩胛骨还是收紧贴地的。',
    ],
    sources: [
      { name: 'StrengthLog：Dumbbell Floor Press', url: 'https://www.strengthlog.com/dumbbell-floor-press/' },
      { name: 'NASM Exercise Library：Single-Arm Dumbbell Chest Press', url: 'https://www.nasm.org/resource-center/exercise-library/single-arm-dumbbell-chest-press' },
    ],
    notes: '上地、起身的方法和“下放到上臂碰地再推”来自 StrengthLog；StrengthLog 主要肌群写的是胸和三角肌前束，次要是肱三头肌，meta 里三角肌前束放在 aux。上臂与身体约 45° 来自 NASM 的哑铃卧推页面（平凳版），用在地板卧推上；StrengthLog 没给手肘角度。“掌心朝脚的方向”按任务要求，两份来源都没写。组数次数、呼吸来源未提，按通用卧推做法。',
  },

  'incline-push-up': {
    sets: '3 组 × 8–15 次',
    start: '双手撑在平凳（或稳固的台面）靠近自己的一侧边缘，比肩略宽，手臂伸直。双脚往后退，脚尖着地。收紧腹部和臀部，从头到脚跟成一条直线。',
    steps: [
      ['绷直身体', '腹部和臀部收紧，头、背、臀、腿一条直线，整组不变形'],
      ['下放', '屈肘，身体整体往凳子边缘降；手肘斜向后，和身体大约 45°'],
      ['到底', '胸口接近凳子边缘就停，不要压在凳子上休息'],
      ['推起', '手掌推凳面，把身体推回手臂伸直，手肘不锁死'],
    ],
    errors: [
      [
        '塌腰，屁股往下掉',
        '腹部没收住，腰在代偿。收紧腹部和臀部；还是塌，就换更高的台面。',
      ],
      ['手肘向两侧打开太大', '肩膀受力过多。让手肘斜向后，大臂和身体之间留一个夹角。'],
      ['只做半程', '只弯一点手肘，胸部练不到位。每次都下到胸口接近凳子边缘。'],
      [
        '低头或伸脖子去够凳子',
        '头先到了，胸还没到。眼睛看凳子前方，头和身体保持一线，用胸口去接近凳子。',
      ],
      ['凳子不稳', '凳子滑动或翻倒很危险。用固定的平凳、台面或靠墙放稳的凳子。'],
    ],
    checks: [
      '侧面拍：耳朵、肩、髋、脚踝是否连成一条直线。',
      '看最低点：胸口是否接近凳子边缘，而不是只弯了一点手肘。',
      '能标准地连续做 12–15 次，就可以换低一点的台面，或者开始练地面俯卧撑。',
    ],
    breath: '下放时吸气，推起时呼气。',
    tips: [
      '想象把凳子往前推开，用手掌根发力，胸部会更有感觉。',
      '下放时肩胛骨往中间靠，推到顶时再自然打开。',
      '整组像做平板支撑一样收着腹部，不要只在下放时才想起来收。',
      '下放约 2 秒，推起约 1 秒，底部不弹。',
    ],
    sources: [
      { name: 'StrengthLog：Incline Push-Up', url: 'https://www.strengthlog.com/incline-push-up/' },
      { name: 'NASM Exercise Library：Incline Push-Up', url: 'https://www.nasm.org/resource-center/exercise-library/incline-push-up' },
    ],
    notes: '手距两份来源都写比肩略宽；NASM 给出手肘约 45°、胸口接近凳子、3 组 8–15 次，并建议能标准做 12–15 次后逐步降低台面、过渡到地面俯卧撑。呼吸来自 StrengthLog（下放吸气、推起呼气），NASM 没写呼吸。StrengthLog 提到手越窄越偏肱三头肌，这里按常规比肩略宽。',
  },

  'db-bench-press': {
    sets: '3 组 × 8–12 次',
    start: '双手各握一只哑铃，坐在平凳一端，把哑铃放在大腿上，再顺势躺下，把哑铃带到胸口两侧。头、上背、臀部贴住凳面，双脚踩实地面。肩胛骨往后、往下收紧。掌心朝脚的方向，把哑铃推到胸口正上方，手臂伸直。',
    steps: [
      ['躺稳', '头、上背、臀部贴凳，双脚踩实；肩胛骨后收下沉，整组保持'],
      [
        '下放',
        '控制速度把哑铃放到胸口两侧，前臂保持竖直，手肘和身体大约 45°',
      ],
      ['到底', '哑铃到胸口高度、胸部有拉伸感就停，不要放得太深'],
      [
        '推起',
        '把哑铃推回胸口正上方，手臂伸直，手肘不锁死；两只哑铃不用碰在一起',
      ],
    ],
    errors: [
      ['手肘向两侧打开成一条线', '肩膀前侧受力大。让手肘斜向下方，和身体保持大约 45°。'],
      ['手腕往后折', '手腕受力大，哑铃也晃。手腕立直，哑铃压在前臂正上方。'],
      ['屁股离开凳面，腰拱太高', '借了腰的力。双脚踩实，臀部始终贴凳。'],
      ['两只哑铃在顶部用力相撞', '节奏被打乱，胸部也会松掉。推到胸口正上方各自停住就好。'],
      ['做完直接把哑铃往两侧扔下', '肩膀容易被拉到。先把哑铃收回胸口，再顺势坐起，放回大腿上。'],
    ],
    checks: [
      '对着镜子或拍视频：最低点前臂是否竖直，手肘是否在哑铃正下方。',
      '侧面看：臀部是否一直贴着凳子。',
      '两只哑铃是否同时到底、同时到顶；一边总是慢，说明这边力量弱，先用较轻的重量练稳。',
    ],
    breath: '下放时吸气，推起时呼气。',
    tips: [
      '推起时想着把两只哑铃往中间“挤”过去，而不是直直往上顶，胸部会更有感觉。',
      '肩胛骨始终往后裤兜方向收，推到顶也不要让肩膀离开凳面。',
      '握紧手柄，让重量落在掌根，手腕才立得直。',
      '下放约 2 秒，到底稍停，再推起。',
    ],
    sources: [
      { name: 'StrengthLog：Dumbbell Chest Press', url: 'https://www.strengthlog.com/dumbbell-chest-press/' },
      { name: 'ACE Exercise Library：Chest Press（哑铃）', url: 'https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/' },
    ],
    notes: 'ACE 写的是正握（掌心朝前，即仰卧时朝脚的方向），下放到胸口中部、略向腋下方向，并说手肘贴近身体偏肱三头肌、打开偏胸部；这里取手肘约 45° 的折中。ACE 写的顶端位置是“与眼睛同高或略低”，本站动画按任务要求放在胸口正上方，两者差别不大。StrengthLog 只写了推起呼气、下放吸气，没写握法和角度。上下哑铃的方法（放大腿上再躺下）是常规做法，两份来源都没写细节。',
  },

  'barbell-bench-press': {
    sets: '3 组 × 6–10 次',
    start: '在卧推架下躺平，调整位置，让眼睛大致在杠的正下方。双脚踩实地面，握距比肩略宽，拇指扣住杠。先把肩胛骨往后、往下收紧，贴住凳面，再把杠推离挂钩，移到肩膀正上方，手臂伸直。',
    steps: [
      ['收肩胛', '出杠前把肩胛骨往后、往下收，整组保持，胸口自然挺起'],
      ['下放', '控制速度把杠放到下胸，手肘斜向下方，和身体大约 45°'],
      ['触胸', '杠轻触或接近胸口，不要砸在胸上再弹起来'],
      [
        '推起',
        '把杠推回肩膀正上方，轨迹略向头的方向回收；手臂伸直，手肘不锁死',
      ],
    ],
    errors: [
      [
        '肩胛没收紧，肩膀往前顶',
        '肩膀前侧受力大，胸部反而用不上。躺下先夹紧肩胛，想象把它们塞进后裤兜。',
      ],
      ['杠砸胸、借反弹', '既不安全，也少了胸部发力。下放放慢，轻触就推。'],
      ['屁股离开凳面', '为了推更重借了腰的力。双脚踩实，臀部始终贴凳。'],
      ['手肘向两侧打开成一条线', '肩膀负担大。手肘斜向下，杠落在下胸而不是锁骨附近。'],
      [
        '没有保护就练大重量',
        '推不起来时杠会压在胸口或脖子上。有人保护，或者在深蹲架里调好安全杠再练。',
      ],
    ],
    checks: [
      '躺下后先看一眼：杠是否大致在眼睛正上方，出杠时不会撞到挂钩。',
      '侧面拍：杠是否每次落在下胸同一位置，推起时是否回到肩膀正上方。',
      '做完一组，胸部应该比肩膀前侧更有感觉；如果主要是肩前酸，检查肩胛有没有收住。',
    ],
    breath: '出杠前吸一口气、收紧腹部，下放时憋住稳住身体，推起时呼气，到顶再换气。',
    tips: [
      '握杠时手腕略向后倾，让杠压在掌根上，前臂在杠正下方。',
      '双脚像要把身体往头的方向推，帮助上背压稳凳面，但臀部不离凳。',
      '下放时想象把杠“拉”向下胸，用背部控制，而不是让它自己落下来。',
      '推起时想着把自己推离杠铃、压进凳子里。',
    ],
    sources: [
      { name: 'StrengthLog：How to Bench Press with Proper Form', url: 'https://www.strengthlog.com/bench-press/' },
      { name: 'NASM Exercise Library：Barbell Bench Press', url: 'https://www.nasm.org/resource-center/exercise-library/barbell-bench-press' },
      { name: 'ACE Exercise Library：Chest Press（杠铃）', url: 'https://www.acefitness.org/resources/everyone/exercise-library/5/chest-press/' },
    ],
    notes: '落点：StrengthLog 写触胸（胸骨附近）但不弹，NASM 写停在胸口上方一点保持张力，ACE 写下放到手肘略低于凳面；这里取“轻触或接近下胸”。StrengthLog 说杠的轨迹不是直上直下，而是从胸口向头的方向斜回肩膀上方，动画按此做了一点回收。眼睛在杠下方、肩胛后收下沉、手肘约 45°、出杠前吸气、推起呼气都来自 StrengthLog。组数次数：NASM 写增肌 3–4 组 8–12 次、力量 3–4 组 5–8 次，这里取中间值 6–10 次。脚往头的方向蹬（腿部驱动）来自 StrengthLog。',
  },

  'barbell-overhead-press': {
    sets: '3 组 × 5–8 次',
    start: '杠铃放在深蹲架上，高度大约在胸口。双手正握，握距比肩略宽（刚好在肩膀外侧），钻到杠下，让杠落在锁骨前方、肩膀前侧上，前臂竖直，手肘在杠下方略靠前。出杠后后退一两步，双脚与髋同宽，收紧腹部和臀部。',
    steps: [
      ['站稳收紧', '腹部、臀部收紧，膝盖伸直，身体从头到脚一条直线'],
      ['推起', '把杠沿竖直线往上推，头稍向后让，让杠贴着脸前经过'],
      [
        '过头锁定',
        '杠过了额头，头和上身往前回到杠下面；手臂伸直，杠在头顶、脚掌中部正上方，肩膀往上耸一点撑稳',
      ],
      ['下放', '控制速度把杠放回锁骨前，头再稍向后让'],
    ],
    errors: [
      [
        '腰往后仰，推成“半个上斜卧推”',
        '下背受力大，也是在借力。收紧腹部和臀部；推不动时宁可放下，不要靠后仰顶上去。',
      ],
      ['杠绕着脸画弧线', '杠离身体越远越难推。头往后让，杠贴着脸直上直下。'],
      [
        '到顶时头一直后仰',
        '杠停在头前方，肩膀撑不稳。杠过额头就把头往前送，让杠在头顶正上方。',
      ],
      ['屈膝往上弹', '那是借腿的“借力推”，不是推肩。膝盖全程伸直。'],
      ['握距太宽', '手肘会往外打开，前臂不再竖直。握在刚好肩膀外侧。'],
    ],
    checks: [
      '侧面拍：杠的轨迹是否接近一条竖直线，最高点杠是否在脚掌中部正上方。',
      '看最低点：前臂是否竖直，杠是否落在锁骨前方。',
      '整组中腰的弧度是否基本不变；后几次开始后仰，说明这一组到量了。',
    ],
    breath: '出杠后在底部吸一口气、收紧腹部，推起时可以憋住或慢慢呼出，到顶或回到肩膀上再换气。',
    tips: [
      '推之前先把臀部夹紧，像有人要轻轻推你的屁股，骨盆就不会往前顶、腰也不容易后仰。',
      '杠压在掌根、靠近手腕，手腕不要往后折太多。',
      '推起的第一下想着把杠往天花板“甩”出去，脸稍微往后让。',
      '到顶后想着把头从两臂之间“钻”过去，再轻轻耸肩把杠撑住。',
    ],
    sources: [
      { name: 'StrengthLog：Overhead Press', url: 'https://www.strengthlog.com/overhead-press/' },
      { name: 'ACE Exercise Library：Standing Shoulder Press', url: 'https://www.acefitness.org/resources/everyone/exercise-library/71/standing-shoulder-press/' },
      { name: 'StrongLifts：How to Overhead Press with Proper Form', url: 'https://stronglifts.com/overhead-press/' },
      { name: 'TrainHeroic：Strict Press: A How-To Guide', url: 'https://www.trainheroic.com/blog/strict-press/' },
    ],
    notes: '握距：StrengthLog 写比肩略宽，StrongLifts 写刚好在肩外侧、前臂竖直，ACE 写与肩同宽；这里取“刚好在肩外侧”。杠在脚掌中部正上方、到顶耸肩、臀部和腹部收紧来自 StrongLifts；头先向后让、杠过额头后头再回正来自 TrainHeroic（作者是 CrossFit L1 教练，权威性一般，但和 StrongLifts 的“杠过头后上身往前回到杠下”一致）。后仰：StrengthLog 说可以有一点后倾，StrongLifts 说只能从髋部轻微后倾、不能靠下背后仰；这里写“不后仰”，动画只在起始时整个人有约 1–2° 的轻微后倾。呼吸：StrengthLog 写推起呼气，StrongLifts 写整次憋气、回到肩上再换气；这里两种都允许。ACE 写起始时“掌心朝上、手肘朝前”，更接近前架；动画按任务要求前臂竖直。组数次数为常规力量训练取值，来源没有给出。',
  },

  'reverse-grip-lat-pulldown': {
    sets: '3 组 × 8–12 次',
    start: '和高位下拉用同一台器械、同一根杠。调整护膝垫压住大腿，双脚踩实地面。反手握杠（掌心朝向自己），握距与肩同宽。手臂伸直，挺胸，眼睛看杠，上身可以微微后仰。',
    steps: [
      ['沉肩', '拉之前先把肩膀往下沉，远离耳朵'],
      ['下拉', '手肘朝下、贴着身体两侧往后拉，杠从脸前经过'],
      ['到底', '杠拉到下巴以下或碰到上胸，手肘落在身体两侧，稍停'],
      ['还原', '控制速度让杠回到头顶，直到手臂完全伸直'],
    ],
    errors: [
      [
        '身体前后晃动借力',
        '靠后仰的冲劲把杠拉下来，背反而用得少。上身角度固定，减一点重量。',
      ],
      [
        '只用手臂拉',
        '反手时手臂特别容易抢活。先沉肩，想着用手肘往下、往后拉，手只当钩子。',
      ],
      [
        '手肘向两侧打开',
        '反手握时手肘应该朝下、靠近身体两侧，打开了就变成别扭的宽握路线。',
      ],
      ['还原时让杠弹回去', '少了慢慢放回这一半训练。回去时放慢，手臂伸直再拉下一次。'],
      ['手腕往后折', '手腕受力大，也握不稳。手腕立直，杠压在掌心靠近手指根的位置。'],
    ],
    checks: [
      '侧面拍：上身后仰的角度在整组中是否基本不变。',
      '从前面看：拉到底时手肘是否在身体两侧，而不是向外张开。',
      '看最低点：杠是否到了下巴以下或上胸。',
    ],
    breath: '下拉时呼气，还原时吸气。',
    tips: [
      '和正手宽握相比，反手窄握让肱二头肌帮更多忙，通常能拉更重；正手宽握更集中在背阔肌、手臂出力更少。',
      '想更多练背，就把注意力放在手肘往口袋方向走，而不是用手把杠往下拽。',
      '整组眼睛看着杠，胸口往上迎着杠，不要低头含胸去够它。',
      '想练出引体向上，这个握法和引体向上的反手版本最接近，是很好的过渡练习。',
    ],
    sources: [
      { name: 'StrengthLog：Lat Pulldown With Supinated Grip', url: 'https://www.strengthlog.com/lat-pulldown-with-supinated-grip/' },
      { name: 'ExRx：Cable Underhand Pulldown', url: 'https://exrx.net/WeightExercises/LatissimusDorsi/CBUnderhandPulldown' },
      {
        name: 'NASM：The Biomechanics of the Lat Pulldown',
        url: 'https://www.nasm.org/resource-center/blog/training/the-biomechanics-of-the-lat-pulldown-muscles-grip-and-form',
      },
    ],
    notes: '握距与肩同宽、拉到下巴以下或碰到上胸来自 StrengthLog；ExRx 写的是拉到上胸、手肘到身体两侧。和普通高位下拉的区别来自 NASM：反手增加肱二头肌参与、通常能拉更重、适合为反手引体向上做准备；正手宽握更强调背阔肌、减少肱二头肌帮忙。NASM 没给具体数据。呼吸 StrengthLog 写的是拉时吸气、还原时呼气，这里和高位下拉统一为用力时呼气。“手肘往口袋方向走”“手腕立直”是常见提示，没有在上面三个来源里核对到。',
  },

  'wide-grip-cable-row': {
    sets: '3 组 × 10–12 次',
    start: '在坐姿划船器上换一根长直杆。坐下，双脚踩住踏板，膝盖微屈。正握（掌心朝下），握距比肩宽。坐直，手臂伸直，挺胸，收紧腹部，肩膀可以被杆微微带向前。',
    steps: [
      ['坐直', '上身直立，背挺直，腹部收紧'],
      ['拉', '手肘向两侧外展往后拉，把杆拉到下胸或上腹前面'],
      ['夹背', '肩胛骨往后、往中间夹紧，稍停'],
      ['还原', '控制速度把手臂伸直，让肩胛骨自然往前滑，上身不跟着弯腰'],
    ],
    errors: [
      ['身体大幅前后摆', '在用腰和惯性拉重量，下背受力。上身基本保持直立。'],
      ['还原时弓背', '跟着杆弯腰弓背。背始终挺直，只让肩胛骨前后滑动。'],
      [
        '手肘抬到和肩一样高',
        '手肘外展太多，肩膀前侧会挤着。上臂和身体大约 60–75 度就够。',
      ],
      ['耸肩', '肩膀往耳朵方向缩，斜方肌上部抢活。先沉肩，再往后拉。'],
      ['幅度不完整', '手臂没伸直，或肩胛骨没夹紧。减重量，做满每一次。'],
    ],
    checks: [
      '从后面拍：拉到底时两侧肩胛骨是否明显往中间靠。',
      '从前面看：手肘是否在身体两侧外展，而不是贴着身体，也没有抬过肩。',
      '侧面拍：上身前后晃动的幅度是否很小。',
    ],
    breath: '往后拉时呼气，还原时吸气。',
    tips: [
      '和窄握（V 形把手、手肘贴身）相比，宽握手肘外展，更多用到上背中间和三角肌后束；窄握更多用到背阔肌，手臂也更容易出力。',
      '想象把杆拉向胸骨下端，而不是拉向肚脐，手肘才自然外展。',
      '每次先让肩胛骨往中间收，手臂再跟着弯，手只当钩子。',
      '杆拉到身前就停，手肘不必过度往后，肩膀前侧不往前顶。',
    ],
    sources: [
      { name: 'StrengthLog：Cable Wide Grip Seated Row', url: 'https://www.strengthlog.com/cable-wide-grip-seated-row/' },
      { name: 'ExRx：Cable Wide Grip Straight Back Seated Row', url: 'https://exrx.net/WeightExercises/BackGeneral/CBWideGripStrBackSeatedRow' },
      { name: 'ExRx：Cable Wide Grip Seated Row', url: 'https://exrx.net/WeightExercises/BackGeneral/CBWideGripSeatedRow' },
    ],
    notes: 'StrengthLog 说多数人用窄握更容易感到肱二头肌发力，用宽握更容易感到背部发力；它把背阔肌、斜方肌、三角肌后束都列为主要肌群。ExRx 两个版本的协同肌都包括斜方肌中下部、菱形肌、背阔肌、三角肌后束。“手肘外展更偏上背和三角肌后束、手肘贴身更偏背阔肌”是常见说法，这几个页面没有直接写，没有核对到研究数据。上身动不动：StrengthLog 和 ExRx 的普通宽握版本允许起点前倾、终点后仰；ExRx 另有直背版本（上身直立），这里按直背版本做。上臂 60–75 度是本站取的范围，来源没给角度。StrengthLog 写拉到腹部、ExRx 写拉到腰部，这里取下胸到上腹。呼吸 StrengthLog 写拉时吸气，这里和坐姿划船统一为用力时呼气。',
  },

  'triceps-pushdown': {
    sets: '3 组 × 10–15 次',
    start: '站在绳索塔前，滑轮调到最高，挂一根短直杆。双脚与髋或肩同宽，离器械近一点。正握（掌心朝下），握距约与肩同宽，拇指绕过杆。上臂贴在身体两侧，肩膀往后、往下放，收紧腹部，身体可以微微前倾。',
    steps: [
      ['夹住上臂', '上臂贴紧身体两侧，整组不动'],
      ['下压', '只动手肘，把杆往下压'],
      ['到底', '压到大腿前方，手臂伸直，稍停'],
      ['还原', '控制速度让前臂回到约与地面平行，上臂不跟着往前跑'],
    ],
    errors: [
      [
        '手肘往前跑',
        '上臂跟着动，背和肩膀开始帮忙，肱三头肌练得少。上臂夹住，只让前臂动。',
      ],
      [
        '弯腰压身体',
        '用体重往下压杆，下背也受力。身体保持稳定，前倾只来自髋部一点点。',
      ],
      ['手腕往下折', '手腕受力大。手腕立直，和前臂成一直线。'],
      ['还原太快让杆弹上去', '少了慢慢放回这一半训练。回去时放慢。'],
      ['重量太大只做半程', '压不到手臂伸直。减重量，每次都压到底。'],
    ],
    checks: [
      '侧面拍：整组上臂是否基本不动，手肘一直在身体两侧。',
      '看最低点：手臂是否伸直、杆到了大腿前方。',
      '看身体：有没有随着下压一起点头弯腰。',
    ],
    breath: '下压时呼气，还原时吸气。',
    tips: [
      '站得离器械近一点，绳索接近竖直，动作一开始就有阻力。',
      '压到底时想着把手臂后侧绷紧，稍停一下再还原。',
      '肘关节压重了不舒服，就换轻一点、多做几次。',
      '直杆换成绳索，可以握得更自然、动作幅度更大，对肱三头肌的刺激差不多。',
    ],
    sources: [
      { name: 'StrengthLog：Tricep Pushdown With Bar', url: 'https://www.strengthlog.com/tricep-pushdown-with-bar/' },
      { name: 'ACE Exercise Library：Triceps Pushdowns', url: 'https://www.acefitness.org/resources/everyone/exercise-library/185/triceps-pushdowns/' },
      { name: 'ExRx：Cable Pushdown', url: 'https://exrx.net/WeightExercises/Triceps/CBPushdown' },
    ],
    notes: '压到底伸直的程度有分歧：StrengthLog 说压到手臂完全伸直，ACE 说接近伸直、不要锁死。这里写“伸直”，但动画保留一点点弯曲。身体：ACE 要求上身直立，StrengthLog 允许从髋部稍微前倾，这里取微微前倾。还原到哪：ACE 说回到手肘略往前、约上胸高度，ExRx 说回到前臂接近上臂、手肘在最高点可以略微上移；这里按前臂约与地面平行或稍高，上臂不动。站近器械来自 ExRx；手肘往前跑会让背阔肌帮忙来自 ACE；绳索版刺激差不多、肘不舒服就减重多做来自 StrengthLog。握距 ExRx 写窄握，这里按约与肩同宽。',
  },

  'hack-squat': {
    sets: '3 组 × 8–12 次',
    start: '背和臀部贴紧斜靠背，肩垫压在肩膀上，双手握住肩垫两侧的把手。双脚与肩同宽，踩在踏板中部。蹬直双腿、膝盖不锁死，再打开保险。',
    steps: [
      ['贴紧', '背、臀部贴住靠背，肩膀顶住肩垫，轻轻收紧腹部'],
      ['下蹲', '吸气，屈膝屈髋往下蹲，膝盖朝脚尖方向，整只脚踩实'],
      ['到底', '蹲到大腿至少和踏板平行，臀部仍然贴着靠背'],
      ['蹬起', '整只脚用力蹬踏板，呼气站起来，膝盖不锁死'],
    ],
    errors: [
      [
        '臀部离开靠背',
        '蹲到底时屁股往前滑、腰离开靠背，负荷跑到了腰上。只蹲到臀部还能贴住靠背的深度，必要时减重。',
      ],
      ['脚跟抬起', '重心跑到了脚尖。脚往踏板上方挪一点，下蹲时整只脚踩实。'],
      [
        '膝盖往里扣',
        '蹬起时膝盖向内夹。膝盖始终对着脚尖的方向，扣得厉害就减轻重量。',
      ],
      [
        '站起时膝盖锁死',
        '顶端把腿完全绷直，腿部肌肉卸了力。站起到膝盖还微微弯着就开始下一次。',
      ],
      ['只蹲一小段', '重量太重，只能屈一点膝。宁可减重，每次都蹲到大腿和踏板平行。'],
    ],
    checks: [
      '侧面拍视频：最低点大腿是否和踏板平行，臀部是否还贴着靠背。',
      '看脚：整组做完，脚跟是否一直踩着踏板。',
      '从正面看：下蹲和站起时，膝盖是否一直对着脚尖。',
    ],
    breath: '下蹲时吸气，收紧腹部；蹬起时呼气。',
    tips: [
      '脚踩得靠上，臀部参与更多；踩得靠下，更多练到大腿前侧。',
      '脚宽和脚尖角度差别不大，按自己舒服的来。',
      '先调好肩垫高度再上重量，站进去时肩膀刚好顶住肩垫。',
      '这台机器很难借力，第一次先用轻重量找感觉，再慢慢加。',
      '下蹲时控制速度，别让滑台自己掉下去。',
    ],
    sources: [
      { name: 'StrengthLog：Hack Squat', url: 'https://www.strengthlog.com/hack-squat/' },
    ],
    notes: '动作步骤、呼吸（下蹲吸气、蹬起呼气）、脚的位置（高放更多练臀、低放更多练股四头肌，宽度和脚尖角度差别不大）都来自 StrengthLog。StrengthLog 只写“在动作标准的前提下尽量蹲深”，没给角度；“大腿至少与踏板平行”和“背、臀部始终贴住靠背”按本站的动作要求写。组数次数是常见建议，StrengthLog 这页没给。ExRx 的哈克深蹲页打不开（403），NASM、ACE 的动作库里没找到哈克深蹲，都没有核对到。',
  },

  'hip-abduction-machine': {
    sets: '3 组 × 12 次',
    start: '调好起始幅度，坐上座椅，背贴靠背。双手握住座椅两侧的把手，双脚踩在脚踏上，双膝外侧贴住腿垫，双腿并拢。',
    steps: [
      ['坐稳', '背和臀部贴住靠背和座垫，双手握紧把手'],
      ['向外打开', '用臀部外侧发力，膝盖把腿垫向两侧推开'],
      ['停住', '打开到最大幅度，停一下，上身不动'],
      ['慢慢并拢', '控制速度让腿垫回到并拢，不要被重量拉回去'],
    ],
    errors: [
      ['上身前后晃', '靠身体前倾后仰的冲劲打开腿。背贴住靠背，打不开就减重。'],
      ['回程太快，配重片撞响', '少了慢慢回去这一半训练。并拢时放慢，配重片别落到底。'],
      [
        '只打开一点',
        '重量太重，幅度很小。宁可减重，每次都打开到自己能到的最大幅度。',
      ],
      ['屁股离开座垫', '为了推开腿垫，臀部抬起或往前滑。整组臀部压稳在座垫上。'],
    ],
    checks: [
      '对着镜子：打开和并拢时，上身是否一直贴着靠背。',
      '听声音：每次回程，配重片是否没有撞到底。',
      '看幅度：最后几次是否还能打开到前几次的位置。',
    ],
    breath: '向外打开时呼气，慢慢并拢时吸气。',
    tips: [
      '它主要练臀部外侧的臀中肌，也练到一部分臀大肌。',
      '用膝盖外侧去推腿垫，脚只是跟着走，不要用脚去蹬。',
      '这是很孤立的动作，适合放在深蹲、分腿蹲之后补练。',
      '能稳定做满 12 次后，再一点点加重量。',
    ],
    sources: [
      { name: 'StrengthLog：Hip Abduction Machine', url: 'https://www.strengthlog.com/hip-abduction-machine/' },
      { name: 'StrengthLog：How to Train Your Hip Abductor Muscles', url: 'https://www.strengthlog.com/hip-abductor-muscles-exercises-workout/' },
    ],
    notes: '动作步骤（调好机器、坐下握把手、尽量向外打开、控制速度回到起点）、主要练臀中肌和部分臀大肌，来自 StrengthLog 的髋外展机页面；3 组 × 12 次和“放在分腿蹲等动作之后、动作标准再加重”来自 StrengthLog 的髋外展肌训练文章。StrengthLog 没写呼吸、背贴靠背和常见错误，这些按一般器械训练的做法写，没有核对到来源。ExRx 的页面打不开（403），ACE 动作库里没找到这台机器。',
  },

  'hip-adduction-machine': {
    sets: '3 组 × 12 次',
    start: '调好起始幅度，坐上座椅，背贴靠背。双手握住座椅两侧的把手，双脚踩在脚踏上，双膝内侧贴住腿垫，双腿向两侧张开。',
    steps: [
      ['坐稳', '背和臀部贴住靠背和座垫，双手握紧把手'],
      ['向内夹', '用大腿内侧发力，膝盖把腿垫往中间夹'],
      ['夹紧', '两块腿垫碰到一起，停一下，上身不动'],
      ['慢慢打开', '控制速度让腿回到起始位置，不要被重量拉开'],
    ],
    errors: [
      [
        '起始幅度调得太大',
        '腿张得太开，大腿内侧被拉得很紧。起始位调到有拉伸感、但不难受的位置。',
      ],
      ['上身前后晃', '靠身体的冲劲把腿夹拢。背贴住靠背，夹不动就减重。'],
      ['打开太快', '回程让重量把腿猛地拉开。打开时放慢，配重片别撞到底。'],
      ['只夹一半', '重量太重，腿垫碰不到一起。宁可减重，每次都夹到腿垫相碰。'],
    ],
    checks: [
      '看最后一次：两块腿垫是否还能碰到一起。',
      '对着镜子：夹拢和打开时，上身是否一直贴着靠背。',
      '听声音：每次打开，配重片是否没有撞到底。',
    ],
    breath: '向内夹拢时呼气，慢慢打开时吸气。',
    tips: [
      '用膝盖内侧去夹腿垫，脚只是跟着走。',
      '靠背角度不同，练到的内收肌部位会略有不同。',
      '想把内收肌练全，可以再配一个站姿的内收动作，比如弹力带内收。',
      '能稳定做满 12 次后，再一点点加重量。',
    ],
    sources: [
      { name: 'StrengthLog：Hip Adduction Machine', url: 'https://www.strengthlog.com/hip-adduction-machine/' },
      { name: 'StrengthLog：How to Train Your Hip Adductor Muscles', url: 'https://www.strengthlog.com/hip-adductor-muscles-exercises-workout/' },
    ],
    notes: '动作步骤（坐下、腿放在腿垫外侧、握把手、把腿垫往中间夹、控制速度回到起点）来自 StrengthLog 的髋内收机页面；3 组 × 12 次、“髋屈曲角度不同练到的部位不同”、“配合站姿内收练得更全”来自 StrengthLog 的髋内收肌训练文章。StrengthLog 没写呼吸、起始幅度怎么调和常见错误，这些按一般器械训练的做法写，没有核对到来源。ExRx 的页面打不开（403），ACE 动作库里没找到这台机器。',
  },

  'barbell-hip-thrust': {
    sets: '3 组 × 8–12 次',
    start: '坐在地上，背靠一张平凳的长边，凳子边缘顶在肩胛骨下缘。把杠铃滚到髋部折痕处，中间垫上杠铃垫或折好的毛巾。屈膝，双脚平踩地面，与髋同宽，双手扶住杠铃两侧。',
    steps: [
      ['收紧', '收紧腹部，肋骨往下收，下巴微收，眼睛看前方'],
      ['推髋', '脚跟踩地，用臀部把髋往上推，上背以凳边为支点'],
      ['顶端', '推到躯干和地面平行、小腿大致竖直，夹紧臀部停一下'],
      ['下放', '控制速度放下，臀部接近地面但不坐实，再推下一次'],
    ],
    errors: [
      [
        '到顶端挺腰，肋骨外翻',
        '看起来推得更高，其实是腰在代偿，臀部反而没用上。顶端想着肋骨往下收、骨盆微微往后卷，推到躯干水平就停。',
      ],
      [
        '脚离臀部太近',
        '膝盖弯得太多，髋伸不完全，膝盖也更吃力。调整双脚，让顶端时小腿大致竖直、膝盖约成直角。',
      ],
      [
        '为了加重量只做半程',
        '少了最后那段臀部发力最强的范围。宁可减重，每次都推到躯干水平，再放到臀部接近地面。',
      ],
      [
        '仰头看天花板',
        '头往后仰，腰更容易跟着挺。下巴微收，视线随着躯干一起，始终看前方。',
      ],
    ],
    checks: [
      '侧面拍：顶端时肩、髋、膝是否大致在一条直线上，小腿是否接近竖直。',
      '摸一下顶端感觉最酸的位置：应该是臀部，而不是腰或大腿后侧。',
      '看凳子：上背始终靠在凳边，不往上滑也不往下溜。',
    ],
    breath: '推起前吸气、收紧腹部，推到顶端时呼气；放下时吸气。',
    tips: [
      '杠铃垫要厚一点，压在髋骨上不疼，才能专心用臀部发力。',
      '把躯干当成一根硬杠杆，只有髋在动，腰背始终保持平直。',
      '大腿后侧先酸，多半是脚放得太远；大腿前侧先酸，多半是脚太近。',
      '顶端停一秒、主动夹臀，比快速连续推更能练到臀部。',
      '双手只负责扶稳杠铃，不要用手往上推。',
    ],
    sources: [
      { name: 'StrengthLog：Hip Thrust', url: 'https://www.strengthlog.com/hip-thrust/' },
      { name: 'Human Kinetics：Barbell glute hip thrust（Lower Body Training 节选）', url: 'https://us.humankinetics.com/blogs/excerpt/barbell-glute-hip-thrust' },
      {
        name: 'ACE：Understanding the Barbell Hip Thrust',
        url: 'https://www.acefitness.org/continuing-education/certified/november-2019/7403/understanding-the-barbell-hip-thrust/',
      },
      { name: 'BarBend：Hip Thrusts', url: 'https://barbend.com/hip-thrusts/' },
    ],
    notes: '凳子接触位置说法不一：Human Kinetics 写中背完整靠在凳上，BarBend 写上背靠在凳子边缘，StrengthLog 只说背靠凳子；这里按需求用肩胛骨下缘。脚距 StrengthLog 写约与肩同宽，Human Kinetics 写与髋同宽，这里用与髋同宽。底部 Human Kinetics 写臀部离地 2.5–5 厘米，ACE 写尾骨接近地面。顶端“躯干与地面平行、下巴微收”来自 Human Kinetics，“肩到膝一条线、肋骨不外翻”来自 BarBend，“膝约 90°”来自 StrengthLog；四个来源都没有直接写“小腿竖直”，是按膝约 90° 推出来的。组数次数：Human Kinetics 写 4–5 组 × 8–10 次，并说作者更常用 8–12 次，这里取 3 组 × 8–12 次。四个来源都没写呼吸，breath 一栏是常规做法，未核对。“脚跟发力”来自 Human Kinetics，“躯干当杠杆、只动髋”来自 BarBend；用大腿前后侧哪里先酸来判断脚距是常见教学提示，来源中没有，未核对。ExRx 的臀推页面无法打开（403），NASM 动作库没有臀推条目。',
  },

  'bulgarian-split-squat': {
    sets: '每侧 3 组 × 8–12 次',
    start: '背对一张约膝盖高的平凳站好，一只脚的脚背搭在凳面上，另一只脚往前迈一大步，整只脚踩实，两脚左右与髋同宽。双手叉腰，收紧腹部，站直。',
    steps: [
      ['站稳', '重心放在前脚，后脚只是搭着帮你保持平衡'],
      ['下蹲', '身体垂直往下降，前膝朝脚尖方向，上身可以微微前倾'],
      ['到底', '蹲到前大腿约与地面平行，后膝接近地面但不碰地'],
      ['站起', '前脚整只脚往下踩，把身体推回站高'],
      ['换边', '一侧做完再换另一侧，次数相同'],
    ],
    errors: [
      [
        '前膝往里扣',
        '膝盖向内倒，力量跑偏，膝盖也不舒服。下蹲和站起时膝盖始终对着第二、三个脚趾的方向。',
      ],
      ['上身趴得太低', '前倾太多，腰会吃力，腿反而练得少。胸口朝前，只允许微微前倾。'],
      [
        '用后腿蹬',
        '后脚用力往下压，把负担分给了后腿。后脚只是搭着，主要用前腿发力。',
      ],
      [
        '前脚离凳子太近或太远',
        '太近脚跟会抬起、膝盖顶得很前，太远站不稳、也蹲不深。先空手试几次，找到能蹲到底、前脚踩实的距离。',
      ],
    ],
    checks: [
      '侧面拍：最低点前大腿是否接近水平，前脚跟是否一直踩着地。',
      '对着镜子：前膝是否一直对着脚尖，没有往里倒。',
      '两条腿分别做完，比较次数和感觉，差太多就从弱的一侧先做。',
    ],
    breath: '下蹲时吸气，站起时呼气。',
    tips: [
      '先找脚距：坐在凳边，往前伸直一条腿，脚跟落下的位置大约就是前脚的位置，再按感觉微调。',
      '后脚脚背放平贴住凳面，脚尖不要勾着凳子边，踝会舒服很多。',
      '想着“往下坐”而不是“往前冲”，身体走的是一条竖直线。',
      '刚开始容易晃，可以一只手扶墙或扶架子，先把动作做稳。',
    ],
    sources: [
      { name: 'StrengthLog：Bulgarian Split Squat', url: 'https://www.strengthlog.com/bulgarian-split-squat/' },
      { name: 'NASM Exercise Library：Bulgarian Split Squat', url: 'https://www.nasm.org/resource-center/exercise-library/bulgarian-split-squat' },
      { name: 'ACE Exercise Library：Bulgarian Split Squat', url: 'https://www.acefitness.org/resources/everyone/exercise-library/366/bulgarian-split-squat/' },
    ],
    notes: '深度：NASM 写前大腿约与地面平行，StrengthLog 和 ACE 写下到后膝快碰地；这里按需求取前大腿约平行、后膝接近地面。后脚的作用有分歧：ACE 提示站起时脚背往凳子上压，StrengthLog 说后腿只负责平衡、不要蹬；这里采用 StrengthLog。凳子高度 StrengthLog 和 ACE 都写约膝盖高，NASM 没写；动画里用略低于膝盖的凳子。前脚距离 StrengthLog 只说约一大步、因人而异，“坐在凳边伸腿找脚距”是常见教学方法，来源中没有，未核对。三家都要求上身直立、警告前倾过多伤腰，没有来源主张为了练臀刻意前倾，这里写“微微前倾”。组数次数取自 StrengthLog（新手每侧 2–3 组 × 8–12 次，向 3 组靠）。呼吸只有 StrengthLog 写了。',
  },

  'pallof-press': {
    sets: '每侧 2–3 组 × 10–12 次',
    start: '把滑轮调到胸口高度，装上单手柄。侧对绳索塔站好，双手握住手柄贴在胸口正前方，往外跨一步，让钢索有张力。双脚与肩同宽，膝盖微屈，收紧腹部和臀部。',
    steps: [
      ['收紧', '肋骨对着骨盆，收紧腹部，身体正对前方'],
      ['推出', '双臂向正前方慢慢推直，手柄始终在胸口正前方'],
      ['停住', '手臂伸直后停 1–2 秒，绳索想把你往侧面拉，你不让它拉动'],
      ['收回', '控制速度把手柄收回胸前，身体依旧不转'],
      ['换边', '一侧做完，转身换另一侧，次数相同'],
    ],
    errors: [
      [
        '身体被拉着转向绳索',
        '躯干转了，就变成了在“跟着转”，练不到抗旋转。减轻重量，或站得离绳索塔近一点。',
      ],
      [
        '手柄往绳索那边偏',
        '推出去的手没对准正前方，等于提前放弃了抵抗。推出时眼睛看着手柄，保持在胸口正中。',
      ],
      [
        '挺腰、耸肩',
        '腰往前顶或肩膀上提，用的是代偿。肋骨往下收，肩膀放松远离耳朵。',
      ],
      ['推得太快', '快推快收，抗旋转的时间太短。推出、停住、收回都放慢。'],
    ],
    checks: [
      '对着镜子正面站：推出和收回时，肚脐和胸口是否一直朝正前方。',
      '看手柄轨迹：是否沿一条直线前后移动，没有往绳索那边偏。',
      '做完一侧，腰两侧和腹部应该有明显发酸，而不是肩膀先累。',
    ],
    breath: '推出时呼气，收回时吸气；停住时保持腹部收紧，不要憋气。',
    tips: [
      '离绳索塔越远，阻力越大；先用轻重量，站到刚好能稳住的位置。',
      '臀部也要夹紧，骨盆稳住了，上身更不容易被拉转。',
      '感觉太轻时，先延长手臂伸直后的停顿时间，再考虑加重量。',
      '双脚并拢或改成前后分腿站，支撑面变小，难度会更高。',
    ],
    sources: [
      { name: 'StrengthLog：Pallof Press', url: 'https://www.strengthlog.com/pallof-press/' },
      {
        name: 'ACE：Improve Your Posture with These Isometric Exercises',
        url: 'https://www.acefitness.org/resources/everyone/blog/7258/improve-your-posture-with-these-isometric-exercises/',
      },
      { name: 'NASM：Best Abs Exercises', url: 'https://www.nasm.org/resource-center/blog/training/best-abs-exercises' },
    ],
    notes: '滑轮高度 StrengthLog 写胸口高度，ACE 写肩高；这里按需求用胸口高度。站姿 StrengthLog 写双脚与髋同宽、微屈膝，ACE 演示的是半跪姿；这里按需求写与肩同宽。停顿 StrengthLog 只写“短暂停顿”，NASM 把延长停顿当作进阶；这里写 1–2 秒，具体秒数未核对。呼吸只有 ACE 写了（推出时呼气）。组数次数取自 NASM 的核心训练示例（每侧 2–3 组 × 10–12 次），ACE 写每侧 10–15 次。“离绳索塔越远阻力越大”“并脚或分腿站更难”是常见做法，NASM 提到分腿站作为进阶，其余未核对。NASM 动作库没有 Pallof 推的单独条目。',
  },

  'cable-woodchop': {
    sets: '每侧 2–3 组 × 10–12 次',
    start: '把滑轮调到最高，装上单手柄。侧对绳索塔站好，双手合握手柄，往外跨开到钢索有张力。双脚比肩略宽，膝盖微屈，手臂基本伸直，手柄在靠近绳索一侧的肩膀上方。',
    steps: [
      ['收紧', '收紧腹部，手臂保持基本伸直，肩膀下沉'],
      [
        '转体下拉',
        '髋和肩一起转，重心从靠近绳索的脚移到另一只脚，把手柄斜向拉过身体',
      ],
      ['到底', '手柄到对侧髋部外侧下方，后脚跟抬起、以前脚掌为轴转过来，稍停'],
      ['还原', '沿原路慢慢转回去，让手柄回到肩膀上方，不要被钢索拽回去'],
      ['换边', '一侧做完，转身换另一侧，次数相同'],
    ],
    errors: [
      [
        '只用手臂拉',
        '躯干没转，靠手臂把手柄拽下来，练的是肩和手臂。手臂当作连杆，力量从躯干转动来。',
      ],
      [
        '脚钉死不动',
        '下半身不跟着转，扭的全是腰。后脚跟抬起，脚和膝盖一起转向拉的方向。',
      ],
      [
        '还原太快',
        '让钢索把手臂拽回去，少了一半训练，也容易失控。回去时放慢，全程控制。',
      ],
      [
        '重量太大',
        '为了拉动只能弯腰、耸肩、借冲劲。先用轻重量，把转体的路线做顺。',
      ],
    ],
    checks: [
      '对着镜子：拉到底时胸口和肚脐是否都转向了对侧，而不是只有手过去了。',
      '看后脚：是否跟着转、脚跟抬起，膝盖没有往里别着。',
      '还原是否比下拉慢，手柄每次都回到同一个起点。',
    ],
    breath: '下拉时呼气，还原时吸气。',
    tips: [
      '想象手臂只是“拿着”手柄，真正发力的是腰两侧和髋的转动。',
      '眼睛跟着手柄走，头和胸口一起转，脖子不要单独扭。',
      '拉到底时肚子收紧、稍微含胸，可以更好地收紧腰两侧。',
      '重量宁轻勿重，动作做顺比拉得重更重要。',
    ],
    sources: [
      { name: 'StrengthLog：Cable Machine Wood Chop (High to Low)', url: 'https://www.strengthlog.com/cable-machine-wood-chop-high-to-low/' },
      { name: 'ACE Exercise Library：Kneeling Wood Chop', url: 'https://www.acefitness.org/resources/everyone/exercise-library/340/kneeling-wood-chop/' },
      { name: 'ACE Exercise Library：Lateral Lunge Wood Chop', url: 'https://www.acefitness.org/resources/everyone/exercise-library/347/lateral-lunge-wood-chop/' },
      { name: 'Sweat：Cable Woodchop', url: 'https://sweat.com/exercises/cable-woodchop' },
    ],
    notes: '“髋和肩一起转、后脚以前脚掌为轴转动”和呼吸方法只在 Sweat（健身 App 网站，权威性较低）找到；ACE 的跪姿伐木反而要求上身保持不动、主要靠手臂把绳子从胸前往下推，是另一种练法。这里按需求用站姿、髋肩一起转的版本。滑轮高度 StrengthLog、ACE 跪姿版和 Sweat 都写最高位，ACE 侧弓步版写肩高。手臂 StrengthLog 写“几乎伸直”，Sweat 写伸直但不锁死。各来源都强调慢慢还原，ACE 跪姿版写底部停 1 秒。StrengthLog 提到这个动作结合了躯干旋转和屈曲，所以底部写“稍微含胸”。没有来源给出伐木的组数次数，这里参考 NASM 核心训练文章的一般建议（2–3 组 × 8–15 次），未核对。NASM 动作库没有伐木条目，StrengthLog 的 /cable-wood-chop/ 地址无效。',
  },

};

export const NARRATION = {
  'push-up': [
    { text: '俯卧撑。双手比肩略宽，脚尖着地，从头到脚跟成一条直线。', mode: 'prep' },
    { text: '屈肘，身体整体往下降，手肘斜向后。', mode: 'con' },
    { text: '胸口接近地面，不要弹。', mode: 'hold' },
    { text: '手掌推地，把身体推回手臂伸直。', mode: 'ecc' },
    { text: '注意，整组腰不要塌，屁股也不要撅起来。', mode: 'loop' },
  ],
  'smith-bench-press': [
    { text: '史密斯卧推。躺平，双脚踩实，握距比肩略宽。先把肩胛骨往后、往下夹紧，再解锁。', mode: 'prep' },
    { text: '控制速度，把杠放到下胸。', mode: 'con' },
    { text: '轻触胸口，不要砸下去再弹。', mode: 'hold' },
    { text: '把杠推回起点，手臂伸直，手肘不锁死。', mode: 'ecc' },
    { text: '注意，臀部始终贴着凳子，肩膀不要往前顶。', mode: 'loop' },
  ],
  'incline-db-press': [
    { text: '哑铃上斜卧推。凳子调到大约三十度，头、背、臀贴住凳面，哑铃推到上胸正上方。', mode: 'prep' },
    { text: '慢慢把哑铃放到上胸两侧，前臂保持竖直。', mode: 'con' },
    { text: '到上胸高度，稍停。', mode: 'hold' },
    { text: '再把哑铃推回上方，手臂伸直。', mode: 'ecc' },
    { text: '注意，手腕立直，不要往后折；腰不要拱起来。', mode: 'loop' },
  ],
  'incline-db-fly': [
    { text: '上斜哑铃飞鸟。凳子调到大约三十度，哑铃在胸口正上方，掌心相对，手肘微屈。', mode: 'prep' },
    { text: '像抱大树一样，沿弧线把哑铃向两侧慢慢打开。', mode: 'con' },
    { text: '到和胸差不多高，感觉胸部拉开，稍停。', mode: 'hold' },
    { text: '用胸部的力，沿原路把哑铃抱回来。', mode: 'ecc' },
    { text: '注意，手肘角度整组不变，重量宁轻勿重。', mode: 'loop' },
  ],
  'pec-deck': [
    { text: '蝴蝶机夹胸。调好座椅，让把手和胸口同高。背贴靠背，手肘微屈。', mode: 'prep' },
    { text: '用胸部的力，把把手往中间合拢。', mode: 'con' },
    { text: '在胸前碰到，稍停，收紧胸部。', mode: 'hold' },
    { text: '慢慢打开，回到两侧。', mode: 'ecc' },
    { text: '注意，背不要离开靠背，配重片不要砸在一起。', mode: 'loop' },
  ],
  'smith-shoulder-press': [
    { text: '史密斯推肩。靠背调直，背和臀部贴紧，杠停在下巴前、锁骨上方。', mode: 'prep' },
    { text: '收紧腹部，把杠往上推，头不动。', mode: 'con' },
    { text: '推到手臂伸直，手肘不锁死，稍停。', mode: 'hold' },
    { text: '用背部的力，把杠慢慢拉回锁骨前。', mode: 'ecc' },
    { text: '注意，腰不要离开靠背拱起来。', mode: 'loop' },
  ],
  'lateral-raise': [
    { text: '哑铃侧平举。站直，哑铃垂在身体两侧，手肘微屈，肩膀往下沉。', mode: 'prep' },
    { text: '手肘带着哑铃，往两侧抬起。', mode: 'con' },
    { text: '到和肩同高，稍停。', mode: 'hold' },
    { text: '慢慢放回身体两侧。', mode: 'ecc' },
    { text: '注意，不耸肩，身体不晃。甩起来了，就换轻一点的哑铃。', mode: 'loop' },
  ],
  'rear-delt-fly': [
    { text: '俯身哑铃飞鸟。膝盖微屈，屁股往后推，上身前倾，背挺直。哑铃垂在胸口下方。', mode: 'prep' },
    { text: '手肘微屈，把哑铃往两侧打开，肩胛骨往中间收。', mode: 'con' },
    { text: '抬到和身体差不多平，稍停。', mode: 'hold' },
    { text: '慢慢放回起点。', mode: 'ecc' },
    { text: '注意，上身角度不变，不要靠身体起伏借力。', mode: 'loop' },
  ],
  'front-raise': [
    { text: '哑铃前平举。站直，哑铃放在大腿前面，肩膀往下沉，收紧腹部。', mode: 'prep' },
    { text: '手臂微屈，把哑铃往前抬起。', mode: 'con' },
    { text: '到和肩同高，稍停。', mode: 'hold' },
    { text: '慢慢放回大腿前。', mode: 'ecc' },
    { text: '注意，身体不要后仰，也不要举过肩。', mode: 'loop' },
  ],
  'assisted-pull-up': [
    { text: '辅助引体向上。双膝跪在护膝垫上，双手正握横杠，比肩略宽，手臂伸直。', mode: 'prep' },
    { text: '先沉肩，让肩膀远离耳朵。', mode: 'scap' },
    { text: '手肘往下、往身体两侧拉，把身体拉上去。', mode: 'con' },
    { text: '下巴过杠，稍停。', mode: 'hold' },
    { text: '再慢慢放下，直到手臂伸直。', mode: 'ecc' },
    { text: '注意，身体不要前后晃。拉不到顶，就加一点辅助重量。', mode: 'loop' },
  ],
  'lat-pulldown': [
    { text: '高位下拉。调整护膝垫压住大腿，双脚踩实。双手比肩略宽，正握横杠。', mode: 'prep' },
    { text: '先沉肩，让肩膀远离耳朵。', mode: 'scap' },
    { text: '肘往下、往肋骨两侧拉，把杠拉到上胸。', mode: 'con' },
    { text: '到底部，把肩胛骨往下、往中间收紧。', mode: 'hold' },
    { text: '再控制速度，慢慢还原。手臂伸直，不耸肩。', mode: 'ecc' },
    { text: '注意，身体不要前后晃动借力，也不要把杠拉到脖子后面。', mode: 'loop' },
  ],
  'seated-cable-row': [
    { text: '坐姿绳索划船。双脚踩住踏板，膝盖微屈。握住把手，坐直，手臂伸直。', mode: 'prep' },
    { text: '先挺胸，肩膀往后、往下放。', mode: 'scap' },
    { text: '手肘贴着身体往后拉，把把手拉到肚子前。', mode: 'con' },
    { text: '肩胛骨夹紧，稍停。', mode: 'hold' },
    { text: '慢慢伸直手臂还原，背保持挺直。', mode: 'ecc' },
    { text: '注意，上身不要大幅前后摆，还原时不要弓背。', mode: 'loop' },
  ],
  'straight-arm-pulldown': [
    { text: '直臂下压。滑轮调到最高，正握直杆。膝盖微屈，上身略前倾，背挺直。', mode: 'prep' },
    { text: '先沉肩，不耸肩。', mode: 'scap' },
    { text: '手臂保持伸直，把杆往下压到大腿前。', mode: 'con' },
    { text: '稍停，感觉背部两侧收紧。', mode: 'hold' },
    { text: '慢慢让杆回到头前上方。', mode: 'ecc' },
    { text: '注意，手肘不要弯，上身不要跟着起伏。', mode: 'loop' },
  ],
  'one-arm-db-row': [
    { text: '单臂哑铃划船。一侧膝盖和手撑在凳子上，背部放平。另一只手握哑铃，自然下垂。', mode: 'prep' },
    { text: '手肘贴着身体，往天花板方向拉，把哑铃拉向髋部。', mode: 'con' },
    { text: '到顶，肩胛骨往后收紧，稍停。', mode: 'hold' },
    { text: '慢慢放下，直到手臂伸直。', mode: 'ecc' },
    { text: '注意，身体不要扭转借力。一侧做完再换另一侧。', mode: 'loop' },
  ],
  plank: [
    { text: '平板支撑。前臂撑地，手肘在肩膀正下方，脚尖着地。', mode: 'prep' },
    { text: '收紧腹部和臀部，把身体撑起来。', mode: 'con' },
    { text: '从头到脚跟保持一条直线，正常呼吸，不要憋气。', mode: 'hold' },
    { text: '时间到了，膝盖先落地，再放松。', mode: 'ecc' },
    { text: '注意，腰不要塌，屁股也不要翘高。姿势一变形，就结束这一组。', mode: 'loop' },
  ],
  crunch: [
    { text: '卷腹。仰卧，屈膝，双脚踩地，双手放在胸前。', mode: 'prep' },
    { text: '下巴微收，用腹部把上背卷离垫子。', mode: 'con' },
    { text: '稍停，收紧腹部。', mode: 'hold' },
    { text: '慢慢放回垫子。', mode: 'ecc' },
    { text: '注意，下背始终贴地，动作放慢，不要用手拽脖子。', mode: 'loop' },
  ],
  'lying-leg-raise': [
    { text: '仰卧抬腿。平躺，双腿伸直并拢，双手放在身体两侧。', mode: 'prep' },
    { text: '收紧腹部，把双腿抬到和地面垂直。', mode: 'con' },
    { text: '稍停。', mode: 'hold' },
    { text: '慢慢放下，下背快要离地就停。', mode: 'ecc' },
    { text: '注意，腰不要拱起来。太难的话，先把膝盖弯一点。', mode: 'loop' },
  ],
  'ab-wheel': [
    { text: '跪姿腹肌轮。双膝跪在软垫上，轮子在肩膀正下方。收紧腹部和臀部，背挺直。', mode: 'prep' },
    { text: '慢慢把轮子往前推，身体跟着展开。', mode: 'con' },
    { text: '到背还能保持平直的最远处，停住。', mode: 'hold' },
    { text: '用腹部的力，把轮子拉回来。', mode: 'ecc' },
    { text: '注意，腰一塌就说明推远了，下次缩短距离。', mode: 'loop' },
  ],
  'hanging-knee-raise': [
    { text: '悬垂举腿。正握单杠挂好，双腿自然垂下，先让身体停稳。', mode: 'prep' },
    { text: '收紧腹部，屈膝，把膝盖往胸口抬。', mode: 'con' },
    { text: '抬到最高，稍停。', mode: 'hold' },
    { text: '慢慢把腿放下。', mode: 'ecc' },
    { text: '注意，不要前后摆着借力。每次放下，等身体停稳再做下一次。', mode: 'loop' },
  ],
  'goblet-squat': [
    { text: '高脚杯深蹲。双手捧住哑铃上端，贴在胸前。双脚略宽于肩，脚尖微微朝外。', mode: 'prep' },
    { text: '吸气，收紧腹部，屈髋屈膝往下蹲，膝盖朝脚尖方向。', mode: 'con' },
    { text: '蹲到大腿和地面平行，脚跟踩实，胸口朝前。', mode: 'hold' },
    { text: '双脚蹬地，呼气站起来。', mode: 'ecc' },
    { text: '注意，膝盖不要往里扣，哑铃一直贴着胸口。', mode: 'loop' },
  ],
  'bodyweight-squat': [
    { text: '自重深蹲。双脚略宽于肩，脚尖微微朝外，双臂向前平举。', mode: 'prep' },
    { text: '吸气，髋往后坐，屈膝往下蹲。', mode: 'con' },
    { text: '蹲到大腿和地面平行，脚跟不离地，背挺直。', mode: 'hold' },
    { text: '脚跟蹬地，呼气站起来。', mode: 'ecc' },
    { text: '注意，膝盖对着脚尖，站起时髋和胸口一起往上。', mode: 'loop' },
  ],
  'split-squat': [
    { text: '分腿蹲。双手叉腰，一脚在前，一脚在后，后脚脚跟抬起。', mode: 'prep' },
    { text: '上身直立，身体垂直往下沉。', mode: 'con' },
    { text: '后膝快碰到地面，前小腿大致竖直，稍停。', mode: 'hold' },
    { text: '前脚蹬地，站回起点。', mode: 'ecc' },
    { text: '注意，前膝不要往里扣。做完一侧再换另一侧。', mode: 'loop' },
  ],
  'glute-bridge': [
    { text: '臀桥。仰卧，屈膝，双脚踩地与髋同宽，双手放在身体两侧。', mode: 'prep' },
    { text: '收紧腹部，脚跟踩地，用臀部把髋抬起来。', mode: 'con' },
    { text: '抬到肩、髋、膝一条直线，夹紧臀部，稍停。', mode: 'hold' },
    { text: '慢慢放下，臀部轻触垫子。', mode: 'ecc' },
    { text: '注意，不要抬得太高把腰拱起来。', mode: 'loop' },
  ],
  'db-romanian-deadlift': [
    { text: '哑铃罗马尼亚硬拉。双脚与髋同宽，哑铃贴在大腿前侧，膝盖微屈，肩膀往后下方收。', mode: 'prep' },
    { text: '吸气，臀部往后推，哑铃贴着腿慢慢往下滑，背保持平直。', mode: 'con' },
    { text: '大腿后侧有拉伸感就停，背不要弯。', mode: 'hold' },
    { text: '呼气，臀部往前送，把身体拉回站直。', mode: 'ecc' },
    { text: '注意，膝盖角度不变，哑铃不要离开腿。', mode: 'loop' },
  ],
  'leg-press': [
    { text: '腿举。背和臀部贴紧靠背，双手握住把手，双脚与髋同宽踩在踏板中间。', mode: 'prep' },
    { text: '吸气，慢慢屈膝，让踏板降下来。', mode: 'con' },
    { text: '膝盖到九十度左右，下背仍然贴着靠背。', mode: 'hold' },
    { text: '呼气，整只脚用力，把踏板蹬回去。', mode: 'ecc' },
    { text: '注意，顶端膝盖不要锁死，臀部不要离开座垫。', mode: 'loop' },
  ],
  'superman': [
    { text: '超人式。俯卧在垫子上，双臂向前伸直，腿伸直，额头轻贴垫子。', mode: 'prep' },
    { text: '呼气，同时把手臂、胸口和双腿抬离地面几厘米。', mode: 'con' },
    { text: '停一下，眼睛看地面，感受后背和臀部发力。', mode: 'hold' },
    { text: '吸气，慢慢放回垫子上。', mode: 'ecc' },
    { text: '注意，不要抬头，也不要抬得太高。', mode: 'loop' },
  ],
  'db-shoulder-press': [
    { text: '坐姿哑铃推肩。靠背调到接近竖直，背贴紧，双脚踩实。哑铃举到肩膀两侧，掌心朝前。', mode: 'prep' },
    { text: '收紧腹部，把哑铃往头顶上方推。', mode: 'con' },
    { text: '推到手臂接近伸直，手肘不锁死，稍停。', mode: 'hold' },
    { text: '慢慢放回肩膀两侧，像用背把手肘拉下来。', mode: 'ecc' },
    { text: '注意，腰不要离开靠背拱起来，哑铃也不用在头顶碰在一起。', mode: 'loop' },
  ],
  'single-arm-lateral-raise': [
    { text: '单侧哑铃侧平举，侧倾版。双脚靠近立柱，右手抓住立柱，身体向左倾斜。左手拿哑铃，垂在身体前侧，肩膀往下沉。', mode: 'prep' },
    { text: '身体不动，手肘带着哑铃往侧面抬起。', mode: 'con' },
    { text: '抬到和肩同高，稍停。', mode: 'hold' },
    { text: '慢慢放回身体前侧。', mode: 'ecc' },
    { text: '注意，倾斜角度保持不变，不耸肩。做完一侧再换另一侧。', mode: 'loop' },
  ],
  'reverse-pec-deck': [
    { text: '反向蝴蝶机。面朝器械坐，胸口贴住胸垫。双手握住把手，手臂和肩同高，手肘微屈。', mode: 'prep' },
    { text: '用手臂带动，往两侧、往后打开。', mode: 'con' },
    { text: '打开到和身体在一条线上，肩胛骨轻轻往中间收，稍停。', mode: 'hold' },
    { text: '慢慢还原到身体前方。', mode: 'ecc' },
    { text: '注意，胸口不要离开垫子，不耸肩，也不要使劲夹肩胛骨。', mode: 'loop' },
  ],
  'side-lying-external-rotation': [
    { text: '侧卧哑铃外旋。侧躺，头枕在下面的手臂上，双腿屈膝叠稳。上面的手拿一只很轻的哑铃，上臂贴住身体，手肘和腰之间夹一条小毛巾。', mode: 'prep' },
    { text: '上臂不动，把前臂往上转，像开一扇门。', mode: 'con' },
    { text: '转到接近竖直，稍停。', mode: 'hold' },
    { text: '再慢慢转回肚子前面。', mode: 'ecc' },
    { text: '注意，手肘始终贴住身体，重量宁轻勿重。做完一侧再换另一侧。', mode: 'loop' },
  ],
  'cuban-rotation': [
    { text: '招财猫。双手各拿一只轻哑铃，上臂抬到和肩一样高，手肘弯成九十度，前臂朝前。', mode: 'prep' },
    { text: '上臂不动，把前臂往上转，像招财猫举手。', mode: 'con' },
    { text: '转到前臂竖直，掌心朝前，稍停。', mode: 'hold' },
    { text: '再慢慢转回朝前。', mode: 'ecc' },
    { text: '注意，手肘不要往下掉，也不要耸肩。', mode: 'loop' },
  ],
  'band-assisted-pull-up': [
    { text: '弹力带辅助引体向上。弹力带套在杠上，一只脚踩进带子下端。双手正握，比肩略宽，手臂伸直悬挂。', mode: 'prep' },
    { text: '先沉肩，再用手肘往下拉，把身体拉上去。', mode: 'con' },
    { text: '下巴过杠，稍停。', mode: 'hold' },
    { text: '慢慢下放，回到手臂伸直。', mode: 'ecc' },
    { text: '注意，不要借带子的反弹，身体也不要晃。', mode: 'loop' },
  ],
  'db-floor-press': [
    { text: '哑铃地板卧推。躺在垫子上，屈膝踩地。上臂贴地，和身体大约四十五度，前臂竖直，掌心朝脚。', mode: 'prep' },
    { text: '把哑铃推到胸口正上方，手臂接近伸直。', mode: 'con' },
    { text: '在上面稍停，手肘不锁死。', mode: 'hold' },
    { text: '慢慢下放，上臂轻轻碰地就停。', mode: 'ecc' },
    { text: '注意，手肘不要砸地，腰不要拱起来。', mode: 'loop' },
  ],
  'incline-push-up': [
    { text: '上斜俯卧撑。双手撑在凳子边缘，比肩略宽，脚尖着地，从头到脚跟成一条直线。', mode: 'prep' },
    { text: '屈肘，身体整体往凳子边缘降，手肘斜向后。', mode: 'con' },
    { text: '胸口接近凳子边缘，稍停。', mode: 'hold' },
    { text: '手掌推凳面，把身体推回手臂伸直。', mode: 'ecc' },
    { text: '注意，整组腰不要塌，屁股也不要撅起来。', mode: 'loop' },
  ],
  'db-bench-press': [
    { text: '平板哑铃卧推。躺平，双脚踩实，肩胛骨往后、往下收紧。哑铃在胸口正上方，掌心朝脚的方向。', mode: 'prep' },
    { text: '控制速度，把哑铃放到胸口两侧，前臂保持竖直。', mode: 'con' },
    { text: '到胸口高度，稍停。', mode: 'hold' },
    { text: '把哑铃推回胸口正上方，手臂伸直，手肘不锁死。', mode: 'ecc' },
    { text: '注意，手腕立直，臀部始终贴着凳子。', mode: 'loop' },
  ],
  'barbell-bench-press': [
    { text: '杠铃卧推。躺下让眼睛在杠的正下方，双脚踩实，握距比肩略宽。先夹紧肩胛骨，再出杠，移到肩膀正上方。', mode: 'prep' },
    { text: '控制速度，把杠放到下胸，手肘斜向下。', mode: 'con' },
    { text: '轻触胸口，不要砸下去再弹。', mode: 'hold' },
    { text: '把杠推回肩膀正上方，手臂伸直，手肘不锁死。', mode: 'ecc' },
    { text: '注意，臀部始终贴着凳子；重量大时一定要有人保护。', mode: 'loop' },
  ],
  'barbell-overhead-press': [
    { text: '站姿杠铃推肩。双脚与髋同宽，握距比肩略宽，杠在锁骨前方，前臂竖直。收紧腹部和臀部。', mode: 'prep' },
    { text: '头稍向后让，把杠沿直线往上推；杠过了额头，头回到正中。', mode: 'con' },
    { text: '推到头顶正上方，手臂伸直，稍停。', mode: 'hold' },
    { text: '控制速度，把杠放回锁骨前。', mode: 'ecc' },
    { text: '注意，腰不要往后仰，膝盖也不要弯。', mode: 'loop' },
  ],
  'reverse-grip-lat-pulldown': [
    { text: '反手高位下拉。护膝垫压住大腿，双脚踩实。掌心朝向自己，握距与肩同宽。', mode: 'prep' },
    { text: '先沉肩，手肘朝下、贴着身体两侧往后拉，把杠拉到上胸。', mode: 'con' },
    { text: '到底，肩胛骨往下收紧，稍停。', mode: 'hold' },
    { text: '控制速度慢慢还原，手臂伸直。', mode: 'ecc' },
    { text: '注意，身体不要前后晃，手肘别向两侧张开。', mode: 'loop' },
  ],
  'wide-grip-cable-row': [
    { text: '宽握坐姿划船。换长直杆，正握，握距比肩宽。坐直，手臂伸直，挺胸。', mode: 'prep' },
    { text: '手肘向两侧打开往后拉，把杆拉到下胸。', mode: 'con' },
    { text: '肩胛骨往中间夹紧，稍停。', mode: 'hold' },
    { text: '慢慢伸直手臂还原，背保持挺直。', mode: 'ecc' },
    { text: '注意，上身不要前后摆，手肘也别抬过肩。', mode: 'loop' },
  ],
  'triceps-pushdown': [
    { text: '绳索直杆下压。站在高位滑轮前，正握短杆，握距与肩同宽。上臂贴紧身体两侧。', mode: 'prep' },
    { text: '上臂不动，只动手肘，把杆压到大腿前。', mode: 'con' },
    { text: '手臂伸直，稍停，感觉手臂后侧绷紧。', mode: 'hold' },
    { text: '慢慢让前臂回到约与地面平行。', mode: 'ecc' },
    { text: '注意，手肘不要往前跑，身体也别跟着往下压。', mode: 'loop' },
  ],
  'hack-squat': [
    { text: '哈克深蹲。背和臀部贴紧靠背，肩膀顶住肩垫，双手握住把手。双脚与肩同宽，踩在踏板中部。', mode: 'prep' },
    { text: '吸气，收紧腹部，屈膝往下蹲，膝盖朝脚尖方向。', mode: 'con' },
    { text: '蹲到大腿和踏板平行，臀部还贴着靠背。', mode: 'hold' },
    { text: '整只脚蹬踏板，呼气站起来。', mode: 'ecc' },
    { text: '注意，脚跟不要抬起，站直时膝盖不要锁死。', mode: 'loop' },
  ],
  'hip-abduction-machine': [
    { text: '坐姿髋外展。背贴靠背，双手握住把手，双膝外侧贴住腿垫，双腿并拢。', mode: 'prep' },
    { text: '呼气，用臀部外侧发力，把腿垫向两侧推开。', mode: 'con' },
    { text: '打开到最大，停一下，上身不动。', mode: 'hold' },
    { text: '吸气，控制速度，慢慢并拢。', mode: 'ecc' },
    { text: '注意，上身不要前后晃，回程别让配重片撞响。', mode: 'loop' },
  ],
  'hip-adduction-machine': [
    { text: '坐姿髋内收。背贴靠背，双手握住把手，双膝内侧贴住腿垫，双腿张开。', mode: 'prep' },
    { text: '呼气，用大腿内侧发力，把腿垫往中间夹。', mode: 'con' },
    { text: '夹到两块腿垫碰在一起，停一下。', mode: 'hold' },
    { text: '吸气，控制速度，慢慢打开。', mode: 'ecc' },
    { text: '注意，上身不要晃，起始幅度别调得太大。', mode: 'loop' },
  ],
  'barbell-hip-thrust': [
    { text: '杠铃臀推。背靠凳子，凳边顶在肩胛骨下缘。杠铃垫好放在髋部，双脚踩实，与髋同宽。', mode: 'prep' },
    { text: '脚跟踩地，用臀部把髋往上推。', mode: 'con' },
    { text: '推到身体和地面平行，夹紧臀部，下巴微收。', mode: 'hold' },
    { text: '慢慢放下，臀部接近地面就再推。', mode: 'ecc' },
    { text: '注意，顶端不要挺腰，肋骨往下收。', mode: 'loop' },
  ],
  'bulgarian-split-squat': [
    { text: '保加利亚分腿蹲。背对凳子，后脚脚背搭在凳面上，前脚往前一大步，整只脚踩实。', mode: 'prep' },
    { text: '吸气，身体垂直往下降，前膝朝脚尖方向。', mode: 'con' },
    { text: '蹲到前大腿和地面差不多平行，后膝不碰地。', mode: 'hold' },
    { text: '前脚往下踩，呼气站起来。', mode: 'ecc' },
    { text: '注意，主要用前腿发力，前膝不要往里扣。做完一侧再换另一侧。', mode: 'loop' },
  ],
  'pallof-press': [
    { text: 'Pallof 推。滑轮调到胸口高度，侧对绳索站好，双手握住手柄贴在胸前。双脚与肩同宽，膝盖微屈。', mode: 'prep' },
    { text: '呼气，双臂向正前方慢慢推直。', mode: 'con' },
    { text: '停住，绳索在拉你，身体不要转。', mode: 'hold' },
    { text: '吸气，慢慢把手柄收回胸前。', mode: 'ecc' },
    { text: '注意，胸口和肚脐一直朝正前方。做完一侧再换另一侧。', mode: 'loop' },
  ],
  'cable-woodchop': [
    { text: '绳索伐木。滑轮调到最高，侧对绳索站好，双手合握手柄，手臂基本伸直，手柄在肩膀上方。', mode: 'prep' },
    { text: '呼气，髋和肩一起转，把手柄斜着拉到对侧髋部外侧。', mode: 'con' },
    { text: '后脚跟抬起，跟着转过来，稍停。', mode: 'hold' },
    { text: '吸气，沿原路慢慢转回去。', mode: 'ecc' },
    { text: '注意，用躯干转动带手柄，不要只用手臂拉。做完一侧再换另一侧。', mode: 'loop' },
  ],
};
