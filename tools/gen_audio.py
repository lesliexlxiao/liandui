"""根据 assets/js/data/content.js 里的 NARRATION 生成讲解音频（macOS）。

依赖：node、edge-tts 命令行（pip install edge-tts）、macOS 自带的 afconvert。
用法：python3 tools/gen_audio.py [--edge-tts /path/to/edge-tts] [--voice zh-CN-XiaoxiaoNeural] [id ...]
输出：assets/audio/<id>.m4a 和 <id>.json（每句的起止时间）。文字没变的动作会跳过。
注意：Edge 语音仅用于演示；正式上线请换成有商用授权的语音服务。
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("--edge-tts", default="edge-tts")
ap.add_argument("--voice", default="zh-CN-XiaoxiaoNeural")
ap.add_argument("--rate", default="-5%")
ap.add_argument("--force", action="store_true")
ap.add_argument("ids", nargs="*")
args = ap.parse_args()

js = "import('file://" + os.path.join(ROOT, "assets/js/data/content.js") + "').then(m=>console.log(JSON.stringify(m.NARRATION)))"
narr = json.loads(subprocess.check_output(["node", "-e", js]))
out_dir = os.path.join(ROOT, "assets/audio"); os.makedirs(out_dir, exist_ok=True)
R, GAP = 24000, 0.35

for ex_id, lines in narr.items():
    if args.ids and ex_id not in args.ids:
        continue
    texts = [l["text"] for l in lines]
    digest = hashlib.sha1((args.voice + args.rate + "\n".join(texts)).encode()).hexdigest()[:12]
    meta_path = os.path.join(out_dir, ex_id + ".json")
    if not args.force and os.path.exists(meta_path) and json.load(open(meta_path)).get("hash") == digest:
        print("跳过", ex_id); continue
    with tempfile.TemporaryDirectory() as tmp:
        frames, segs, t = b"", [], 0.0
        for i, text in enumerate(texts):
            mp3, wav = f"{tmp}/{i}.mp3", f"{tmp}/{i}.wav"
            subprocess.run([args.edge_tts, "--voice", args.voice, f"--rate={args.rate}", "--text", text, "--write-media", mp3], check=True, capture_output=True)
            subprocess.run(["afconvert", "-f", "WAVE", "-d", f"LEI16@{R}", "-c", "1", mp3, wav], check=True)
            w = wave.open(wav); n = w.getnframes(); frames += w.readframes(n) + b"\x00\x00" * int(R * GAP); dur = n / R
            segs.append({"start": round(t, 3), "end": round(t + dur, 3)}); t += dur + GAP
        o = wave.open(f"{tmp}/all.wav", "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(R); o.writeframes(frames); o.close()
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", f"{tmp}/all.wav", os.path.join(out_dir, ex_id + ".m4a")], check=True)
    json.dump({"duration": round(t, 3), "segments": segs, "voice": args.voice, "hash": digest}, open(meta_path, "w"), ensure_ascii=False)
    print("生成", ex_id, f"{t:.1f}s")
