#!/usr/bin/env bash
# 用 Codex 的 image_gen 生成攀岩卡通插画：内容 + 统一画风（不套技术信息图规范）
# 用法: gen-illu.sh <内容.md> <输出.png> [参考图.png] [layout|copy] [样张.png]
#   第四个参数写 layout：参考图也用来对齐墙和岩点的构图（✗/✓ 对比组用）；写 copy：照参考图的姿势和构图重画（只限本地自用，不发布）
set -euo pipefail
dir=$(cd "$(dirname "$0")" && pwd)
content=$(cd "$(dirname "$1")" && pwd)/$(basename "$1"); out=$2; ref=${3:-}; mode=${4:-style}; sample=${5:-}
mkdir -p "$(dirname "$out")"; out=$(cd "$(dirname "$out")" && pwd)/$(basename "$out")
prompt=$(cat "$content"; printf '\n\n'; cat "$dir/style.md")
ref_line="不要传 referenced_image_paths。"
refabs=""; [ -n "$ref" ] && refabs="$(cd "$(dirname "$ref")" && pwd)/$(basename "$ref")"
[ -n "$ref" ] && ref_line="调用时把 referenced_image_paths 设为 [\"$refabs\"]。参考图只用来统一画风、人物形象和配色，不要照搬它的姿势和构图。"
[ -n "$ref" ] && [ "$mode" = copy ] && ref_line="调用时把 referenced_image_paths 设为 [\"$refabs\"]。按参考图重画：人物的姿势、四肢角度、手脚位置、身体离墙的距离、岩点位置、箭头的位置和方向都尽量和参考图一致；只把画风换成下面的统一画风。图里不要出现任何文字、叉号或圆圈。"
if [ -n "$ref" ] && [ "$mode" = copy ] && [ -n "$sample" ]; then
  sampleabs="$(cd "$(dirname "$sample")" && pwd)/$(basename "$sample")"
  ref_line="调用时把 referenced_image_paths 设为 [\"$refabs\", \"$sampleabs\"]。第一张参考图决定人物姿势、四肢角度、手脚和岩点位置、岩壁面板的形状、箭头的位置和方向；第二张参考图是样张，决定画风、人物形象、线条粗细、所有颜色和箭头的粗细样式，新图要和样张看起来是同一套插图。图里不要出现任何文字、叉号或圆圈。"
fi
[ -n "$ref" ] && [ "$mode" = layout ] && ref_line="调用时把 referenced_image_paths 设为 [\"$refabs\"]。新图要和参考图使用完全相同的视角、同一面墙（位置、大小、边框）和同样的岩点位置，只按下面的描述改变人物姿势和岩点颜色。"
printf '%s\n' "$prompt" > "${out%.*}.prompt.md"
log=$(mktemp)
codex exec --skip-git-repo-check --json -C "$(dirname "$out")" -c model_reasoning_effort='"low"' "请调用一次内置的 image_gen.imagegen 工具生成一张新图片，不要写代码、不要调用 Python 脚本或 API、不要改写需求。
把下面「===」之间的全部文字原样作为 prompt 参数传入。${ref_line}
生成完成后只回复「完成」。
===
${prompt}
===" </dev/null >"$log" 2>&1 || { echo "codex 失败，日志 $log" >&2; tail -20 "$log" >&2; exit 1; }
thread=$(grep -o '"thread_id":"[^"]*"' "$log" | head -1 | cut -d'"' -f4)
img=$(ls -t "$HOME/.codex/generated_images/$thread"/*.png 2>/dev/null | head -1 || true)
[ -n "$img" ] || { echo "没找到生成的图片，日志 $log" >&2; tail -20 "$log" >&2; exit 1; }
cp "$img" "$out"; rm -f "$log"; echo "$out"
