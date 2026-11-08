"""把 MakeHuman CC0 基础网格 + 女性体型 target 合成为与 Codex 示例相同格式的蒙皮模型 JSON。
用法：python3 -I build_female.py <下载目录> <codex model.json> <输出 json>
"""
import base64, json, sys
from array import array

src, codex_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

# ---- 网格 ----
verts, faces, group = [], [], None
with open(f"{src}/base.obj", encoding="utf-8") as fh:
    for line in fh:
        if line.startswith("v "):
            verts.append([float(x) for x in line.split()[1:4]])
        elif line.startswith("g "):
            group = line.split()[1]
        elif line.startswith("f ") and group == "body":
            faces.append([int(t.split("/")[0]) - 1 for t in line.split()[1:]])

# ---- 体型 ----
TARGETS = [
    ("african-female-young.target", 1 / 3),
    ("asian-female-young.target", 1 / 3),
    ("caucasian-female-young.target", 1 / 3),
    ("universal-female-young-maxmuscle-averageweight.target", 0.45),  # 偏紧致、有线条
]
for name, w in TARGETS:
    with open(f"{src}/{name}", encoding="utf-8") as fh:
        for line in fh:
            if not line.strip() or line.startswith("#"):
                continue
            i, dx, dy, dz = line.split()
            v = verts[int(i)]
            v[0] += float(dx) * w; v[1] += float(dy) * w; v[2] += float(dz) * w

S = 0.1  # MakeHuman 单位是分米
body_idx = sorted({i for f in faces for i in f})
assert body_idx == list(range(len(body_idx))), "body 顶点不是连续的前段"
N = len(body_idx)
tris = []
for f in faces:
    for k in range(1, len(f) - 1):
        tris.append((f[0], f[k], f[k + 1]))

# ---- 骨骼 ----
sk = json.load(open(f"{src}/default.mhskel"))
joints = sk["joints"]
def jpos(name):
    ids = joints[name]
    return [sum(verts[i][a] for i in ids) / len(ids) * S for a in range(3)]
bones_raw = sk["bones"]
children = {}
roots = []
for n, b in bones_raw.items():
    (children.setdefault(b["parent"], []).append(n)) if b["parent"] else roots.append(n)
order = []
def dfs(n):
    order.append(n)
    for c in children.get(n, []):
        dfs(c)
for r in roots:
    dfs(r)
index = {n: i for i, n in enumerate(order)}
bones = [{"name": n, "parent": index[bones_raw[n]["parent"]] if bones_raw[n]["parent"] else -1,
          "head": [round(x, 6) for x in jpos(bones_raw[n]["head"])],
          "tail": [round(x, 6) for x in jpos(bones_raw[n]["tail"])]} for n in order]

# ---- 权重：每个顶点取最大的 4 个 ----
W = json.load(open(f"{src}/default_weights.mhw"))["weights"]
per = [[] for _ in range(N)]
for bn, lst in W.items():
    bi = index[bn]
    for vi, w in lst:
        if vi < N:
            per[vi].append((w, bi))
si, sw = array("B"), array("B")
for vi in range(N):
    top = sorted(per[vi], reverse=True)[:4] or [(1.0, index["root"])]
    tot = sum(w for w, _ in top)
    q = [round(w / tot * 255) for w, _ in top]
    q[0] += 255 - sum(q)
    for k in range(4):
        si.append(top[k][1] if k < len(top) else 0)
        sw.append(q[k] if k < len(top) else 0)

pos = array("h", (round(verts[i][a] * S / 1e-4) for i in range(N) for a in range(3)))
idx = array("H", (i for t in tris for i in t))
b64 = lambda a: base64.b64encode(a.tobytes()).decode()

codex = json.load(open(codex_path))
out = {
    "version": 1,
    "source": "MakeHuman official young female (race-averaged) + 0.45 muscle target applied to CC0 base mesh",
    "license": "CC0-1.0",
    "sourceUrls": ["https://github.com/makehumancommunity/makehuman"],
    "coordinates": codex["coordinates"],
    "vertexCount": N, "triangleCount": len(tris), "positionScale": 1e-4,
    "positionsI16": b64(pos), "indicesU16": b64(idx), "skinIndexU8": b64(si), "skinWeightU8": b64(sw),
    "bones": bones,
    "morphs": [{"file": n, "weight": w} for n, w in TARGETS],
}
json.dump(out, open(out_path, "w"), separators=(",", ":"))

# 自检：和 Codex 男性模型对比
cb = {b["name"]: b for b in codex["bones"]}
for n in ["root", "upperleg01.L", "shoulder01.L", "head", "foot.L", "wrist.L"]:
    print(f"{n:14s} female {bones[index[n]]['head']}  male {cb[n]['head']}")
ys = [verts[i][1] * S for i in range(N)]
print("verts", N, "tris", len(tris), "height", round(max(ys) - min(ys), 3), "minY", round(min(ys), 3))
print("same bone order as codex:", [b["name"] for b in bones] == [b["name"] for b in codex["bones"]])
