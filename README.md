# 练对

先练对，再练重。健身跟练工具：选一套计划包，边看 3D 动作讲解边记组数。

计划包和训练记录只存在用户自己手机浏览器的 localStorage 里（key：`liandui.v1`），没有账号和服务器；在“记录”页可以导出、导入备份。

纯静态站点，无需构建，可直接部署到 GitHub Pages。

## 本地预览

```bash
python3 -m http.server 8765
# 打开 http://127.0.0.1:8765/
```
（ES 模块不能直接双击 index.html 打开，需要本地服务器。）

## 目录

| 路径 | 内容 |
|---|---|
| `index.html` | 入口，hash 路由：`#/`（训练首页）、`#/climbing`（攀岩前后）、`#/pack/<id>`、`#/go`（跟练）、`#/records`、`#/library`、`#/exercise/<id>`、`#/learn/<文章>` |
| `assets/js/train.js` | 训练：计划包、跟练记组、组间休息、替代动作、导入、记录和备份 |
| `assets/js/app.js` | 页面与路由 |
| `assets/js/engine.js` | 3D 引擎：MakeHuman 女性人体、骨骼控制、IK、器械零件、肌肉着色 |
| `assets/js/player.js` | 详情页播放器：循环动画、视角、语音讲解同步 |
| `assets/js/moves/<id>.js` | 每个动作的器械与姿势（写法见 `dev/MOVES_GUIDE.md`） |
| `assets/js/data/` | 动作基础信息 `meta.js`（67 个动作，含攀岩前热身、攀岩后拉伸；`uni` 表示单侧动作）、讲解内容与语音文稿 `content.js`（含教练要点 `tips`）、推荐计划包 `workouts.js`（按场地分）、替代动作 `alts.js`、文章 |
| `sw.js`、`manifest.webmanifest` | 离线缓存（只在线上启用，本地加 `?sw=1` 才启用）和添加到主屏幕 |
| `tools/log_to_backup.py` | 把旧的训练记录 JSON 转成备份文件，在“记录 → 导入备份”导入 |
| `assets/models/female.json` | 人体模型（由 `tools/build_female.py` 从 MakeHuman 数据生成） |
| `assets/audio/` | 讲解音频（由 `tools/gen_audio.py` 生成） |
| `dev/move.html` | 单个动作调试页：`dev/move.html?id=lat-pulldown&a=0.5&view=side` |

## 讲解音频

```bash
pip install edge-tts
python3 tools/gen_audio.py            # 只重新生成文字有变化的动作
python3 tools/gen_audio.py --force lat-pulldown
```
当前用微软 Edge 语音“晓晓”，仅用于演示；正式上线前请换成有商用授权的语音。

## 部署到 GitHub Pages

1. 新建仓库并推送本目录。
2. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`。
3. 几分钟后访问 `https://<用户名>.github.io/<仓库名>/`。

## 版权

- 人体：MakeHuman 基础网格与体型数据，CC0。
- three.js：MIT。
- 动作讲解每条都标注了参考来源。
