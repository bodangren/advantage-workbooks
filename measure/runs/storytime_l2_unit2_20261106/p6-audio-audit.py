"""Phase 6 audio audit (Task 6.2): a recognizer pass over the clips of weeks 9 to 15 of unit 2.

Usage: python -I p6-audio-audit.py <repo> <out.json> [parts]

parts: any of words, sentences, books (default all). The recognizer is the local faster-whisper
"small" model, the same model and options as scripts/storytime/word-times.py. The book part cuts
each sentence of the shipped book mp3 by the times in the week file, so the check reads the audio
that ships, not the clip cache. A clip matches when the lower-case letters and digits of the heard
words equal those of the text (number words as digits), or, for a word clip, when the heard form
is a variant that the bank accepts (WORD_CLIP_HEARD_VARIANTS in lib/storytime/word-clips.ts).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]
VARIANTS = {
    "a": ["uh", "ah"], "i": ["eye", "aye"], "in": ["inn"], "no": ["know"], "oh": ["o", "owe"],
    "see": ["sea"], "t-shirt": ["t shirt", "tshirt"], "your": ["you're", "yore"],
}


def squash(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^\W\d_]+", lambda m: str(NUMBERS.index(m.group(0))) if m.group(0) in NUMBERS else m.group(0), text)
    return re.sub(r"[\W_]", "", text)


def load(path: str, start: float = 0.0, end: float | None = None) -> np.ndarray:
    cmd = ["ffmpeg", "-loglevel", "error"]
    if start:
        cmd += ["-ss", f"{start:.3f}"]
    if end is not None:
        cmd += ["-t", f"{end - start:.3f}"]
    cmd += ["-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def hear(model: WhisperModel, pcm: np.ndarray) -> str:
    segments, _ = model.transcribe(
        pcm, language="en", word_timestamps=True, condition_on_previous_text=False, vad_filter=False, beam_size=5, temperature=0.0
    )
    return " ".join(w.word.strip() for s in segments for w in s.words if w.word.strip())


def main() -> int:
    repo = Path(sys.argv[1])
    out = Path(sys.argv[2])
    parts = sys.argv[3:] or ["words", "sentences", "books"]
    model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)
    content = repo / "content" / "storytime"
    result = {"words": [], "sentences": [], "books": []}

    if "words" in parts:
        bank = json.loads((content / "words" / "manifest.json").read_text())["items"]
        for row in bank[152:]:
            heard = hear(model, load(str(content / "words" / row["mp3"])))
            key = row["word"]
            text = row.get("text") or key
            ok = squash(heard) == squash(key) or squash(heard) == squash(text) or heard.lower().strip(" .!?,") in VARIANTS.get(key, [])
            result["words"].append({"id": row["id"], "word": key, "text": text, "heard": heard, "ok": ok})

    for week in range(9, 16):
        wk = f"w{week:02d}"
        if "sentences" in parts:
            man = json.loads((content / "l2" / "media" / wk / "sentences" / "manifest.json").read_text())["items"]
            for it in man:
                heard = hear(model, load(str(content / it["file"])))
                result["sentences"].append({"week": week, "file": it["file"], "text": it["text"], "heard": heard, "ok": squash(heard) == squash(it["text"])})
        if "books" in parts:
            data = json.loads((content / "l2" / f"{wk}.json").read_text())
            for bi, book in enumerate(data["books"]):
                audio = book["audio"]
                for speed, fkey, skey in (("normal", "file", "sentences"), ("slow", "slowFile", "slowSentences")):
                    mp3 = str(content / audio[fkey])
                    for si, s in enumerate(audio[skey]):
                        pad = 0.05
                        a = max(0.0, s["startTime"] - pad)
                        heard = hear(model, load(mp3, a, s["endTime"] + pad))
                        result["books"].append({
                            "week": week, "book": bi, "speed": speed, "n": si + 1, "file": audio[fkey],
                            "text": s["sentence"], "heard": heard, "ok": squash(heard) == squash(s["sentence"]),
                        })
        print(f"week {week} done", flush=True)

    out.write_text(json.dumps(result, indent=1, ensure_ascii=False) + "\n")
    for part in ("words", "sentences", "books"):
        rows = result[part]
        bad = [r for r in rows if not r["ok"]]
        print(f"{part}: {len(rows)} clips, {len(bad)} mismatches")
        for r in bad:
            where = r.get("file") or r["id"]
            print(f"  MISMATCH {part} {where} {r.get('speed', '')} n={r.get('n', '')} text={r['text']!r} heard={r['heard']!r}")
    return 0


sys.exit(main())
