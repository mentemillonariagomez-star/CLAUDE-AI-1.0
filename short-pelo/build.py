#!/usr/bin/env python3
"""Builds the timed parts of the short from the narration timings.

Reads assets/vo/lines.json (one entry per narration line with word timings),
lays the 17 shots back to back, and writes:
  - assets/timeline.json        shot starts/durations, read by compositions/world.html
  - index.html                  root: 3D world host, captions host, voice, sfx, music
  - compositions/captions.html  every caption group, 1-2 words each

Run again after changing a line or a shot's padding.
"""
import html
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
lines = json.loads((HERE / "assets/vo/lines.json").read_text())

W, H, FPS = 1080, 1920, 30
LEAD = 0.15         # silence at the head of each shot before the narrator speaks
TAIL = 0.45         # breath after each line before the cut
EXTRA = {1: 0.3, 2: 0.2, 4: 0.7, 5: 0.3, 6: 0.4, 9: 0.3, 11: 0.8, 13: 0.3,
         15: 1.0, 16: 0.4, 17: 1.0}
END_CARD = 2.6

# Words drawn in colour. Keys are upper-case words without punctuation.
ACCENT = {
    "PELO": "#ff3df2", "AMOR": "#ff3df2", "BRILLA": "#ffd23d", "BLANCO": "#e8eef5",
    "CERO": "#e8eef5", "MAX": "#ffb000", "ESPEJO": "#7fd8ff", "NUEVA": "#ff6fb5",
    "ROSA": "#ff3df2", "NADIE": "#ff3b3b", "TINTE": "#ff6fb5", "AHORA": "#ff3df2",
    "MUNDO": "#7fd8ff", "LLUVIA": "#7fd8ff",
}

shots, t = [], 0.0
for i, ln in enumerate(lines, 1):
    dur = round(LEAD + ln["end"] + TAIL + EXTRA.get(i, 0.0), 2)
    shots.append({"n": i, "start": round(t, 2), "dur": dur, "text": ln["text"]})
    t += dur
end_card_start = round(t, 2)
total = round(t + END_CARD, 2)
(HERE / "assets/timeline.json").write_text(json.dumps(
    {"shots": shots, "endCard": {"start": end_card_start, "dur": END_CARD}, "total": total}, indent=1))

# ---------- sound plan: (id, file, start, volume, duration or None) ----------
S = {s["n"]: s["start"] for s in shots}
D = {s["n"]: s["dur"] for s in shots}
sfx = [
    ("sfx-hallway", "hallway", 0.0, 0.35),
    ("sfx-boom1", "boom", S[4] + 0.05, 0.7),
    ("sfx-laugh", "laugh", S[5] + 0.1, 0.55),
    ("sfx-cloth", "cloth", S[6] + 0.5, 0.8),
    ("sfx-birds", "birds", S[7], 0.35),
    ("sfx-sparkle1", "gasp", S[10] + 0.3, 0.6),
    ("sfx-sparkle2", "sparkle", S[11] + 0.15, 0.75),
    ("sfx-tension", "tension", S[12], 0.6),
    ("sfx-boom2", "boom", S[13] + 0.1, 0.75),
    ("sfx-drain", "drain", S[14] + 0.2, 0.75),
    ("sfx-crowdgasp", "crowdgasp", S[15] + 0.1, 0.65),
    ("sfx-rain", "rain", S[16], 0.4),
    ("sfx-heart", "heart", S[17] + 2.4, 0.7),
]
whooshes = [s["start"] - 0.12 for s in shots[1:]] + [end_card_start - 0.12]
# (id, file, start, volume, slot, media offset)
music = [
    ("mus-a", "music_a", 0.0, 0.30, S[7] - 0.0, 0.0),
    ("mus-c", "music_c", S[7], 0.32, min(16.0, S[12] - S[7]), 0.0),
    ("mus-b", "music_b", S[12], 0.36, S[16] - S[12], 0.0),
    ("mus-a2", "music_a", S[16], 0.30, total - S[16], 4.0),
]

import subprocess
def media_len(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(HERE / path)],
                         capture_output=True, text=True).stdout.strip()
    return float(out)

def lanes(items, first_lane):
    """Give each clip the lowest lane where it overlaps nothing already placed."""
    ends, out = [], []
    for it in sorted(items, key=lambda x: x[1]):
        for li, e in enumerate(ends):
            if e <= it[1]:
                ends[li] = it[2]; out.append((it, first_lane + li)); break
        else:
            ends.append(it[2]); out.append((it, first_lane + len(ends) - 1))
    return out

audio_tags = []
for i, s in enumerate(shots, 1):
    src = f"assets/vo/l{i:02d}.mp3"
    du = int(min(media_len(src), s["dur"] - LEAD) * 100) / 100
    audio_tags.append(
        f'<audio id="vo-{i:02d}" class="clip" src="{src}" data-start="{s["start"] + LEAD:.2f}" '
        f'data-duration="{du:.2f}" data-track-index="3" data-volume="1"></audio>')
fx = [(f"sfx-whoosh-{i:02d}", "whoosh", max(w, 0), 0.35) for i, w in enumerate(whooshes)] + sfx
fx_items = []
for aid, f, st, vol in fx:
    du = min(media_len(f"assets/sfx/{f}.mp3"), total - st)
    fx_items.append((aid, st, st + du, f, vol, du))
for (aid, st, en, f, vol, du), lane in lanes(fx_items, 4):
    audio_tags.append(
        f'<audio id="{aid}" class="clip" src="assets/sfx/{f}.mp3" data-start="{st:.2f}" '
        f'data-duration="{du:.2f}" data-track-index="{lane}" data-volume="{vol}"></audio>')
for aid, f, st, vol, du, off in music:
    du = min(du, media_len(f"assets/music/{f}.mp3") - off)
    audio_tags.append(
        f'<audio id="{aid}" class="clip" src="assets/music/{f}.mp3" data-start="{st:.2f}" '
        f'data-duration="{du:.2f}" data-media-start="{off}" data-track-index="9" data-volume="{vol}" '
        f'data-fade-in="0.5" data-fade-out="1.0"></audio>')

index = f"""<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="lib/gsap.min.js"></script>
    <script src="lib/three-bundle.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #0d0b14; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{total}"
         data-width="{W}" data-height="{H}">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html"
           data-start="0" data-duration="{total}" data-track-index="1" data-track-kind="graphics"
           data-width="{W}" data-height="{H}"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html"
           data-start="0" data-duration="{total}" data-track-index="2" data-track-kind="captions"
           data-width="{W}" data-height="{H}"></div>
      {chr(10).join('      ' + a for a in audio_tags).lstrip()}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
(HERE / "index.html").write_text(index)

# ---------- captions: 1-2 words per group ----------
def groups_for(words):
    out, i = [], 0
    while i < len(words):
        w = words[i]
        key = w[0].strip(".,¡!¿?").upper()
        nxt = words[i + 1] if i + 1 < len(words) else None
        pause_after = nxt and nxt[1] - w[2] > 0.15
        short = len(key) <= 4 and key not in ACCENT and not w[0].endswith(("...", ".", ",", "!"))
        if nxt and short and not pause_after and nxt[0].strip(".,¡!¿?").upper() not in ACCENT:
            out.append([w, nxt]); i += 2
        else:
            out.append([w]); i += 1
    return out

cap_html, cap_js, gid = [], [], 0
for s, ln in zip(shots, lines):
    base = s["start"] + LEAD
    gs = groups_for(ln["words"])
    shot_end = s["start"] + s["dur"]
    for k, g in enumerate(gs):
        start = base + g[0][1] - 0.04
        end = base + gs[k + 1][0][1] - 0.04 if k + 1 < len(gs) else min(base + g[-1][2] + 0.35, shot_end - 0.02)
        spans = []
        for w in g:
            word = w[0].strip(".").replace("...", "").upper()
            word = word.strip(",") if not word.endswith("!") else word
            key = word.strip(",¡!¿?")
            col = ACCENT.get(key)
            style = f' style="color:{col}"' if col else ""
            spans.append(f'<span class="w"{style}>{html.escape(word)}</span>')
        cid = f"cap-{gid:03d}"
        chars = sum(len(w[0].strip(".").replace("...", "")) for w in g) + len(g) - 1
        fs = int(min(104, 600 / (1.05 * max(chars, 1))))
        cap_html.append(
            f'    <div id="{cid}" class="cap clip" data-start="{start:.2f}" '
            f'data-duration="{end - start:.2f}" data-track-index="0"><div class="pop" style="font-size:{fs}px">{" ".join(spans)}</div></div>')
        cap_js.append(f'  pop("#{cid} .pop", {start:.2f}, {end:.2f});')
        gid += 1

ec = end_card_start
captions = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 0; right: 0; top: 1010px; height: 230px; overflow: visible;
           display: flex; align-items: center; justify-content: center; text-align: center; }}
    .pop {{ display: block; font-family: "Archivo Black", sans-serif; font-size: 104px; line-height: 1;
           color: #ffffff; letter-spacing: 0.01em; -webkit-text-stroke: 14px #000; paint-order: stroke fill;
           text-shadow: 0 10px 0 rgba(0,0,0,0.55); }}
    .pop .w {{ display: inline-block; }}
    #endcard {{ position: absolute; left: 0; right: 0; top: 520px; height: 620px; display: flex;
               flex-direction: column; align-items: center; justify-content: center; text-align: center; }}
    #endcard .l1, #endcard .l2 {{ display: block; font-family: "Archivo Black", sans-serif; line-height: 1.05;
               -webkit-text-stroke: 16px #000; paint-order: stroke fill; text-shadow: 0 12px 0 rgba(0,0,0,.55); }}
    #endcard .l1 {{ font-size: 120px; color: #fff; }}
    #endcard .l2 {{ font-size: 150px; color: #ffd23d; margin-top: 30px; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
{chr(10).join(cap_html)}
    <div id="endcard" class="clip" data-start="{ec + 0.2:.2f}" data-duration="{END_CARD - 0.2:.2f}" data-track-index="1">
      <div class="l1" id="endcard-l1">¿Y MAX...?</div>
      <div class="l2" id="endcard-l2">PARTE 2</div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    function pop(sel, start, end) {{
      const inD = Math.min(0.14, (end - start) * 0.45);
      tl.fromTo(sel, {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: inD, ease: "back.out(2.6)" }}, start);
      tl.to(sel, {{ opacity: 0, duration: 0.05, ease: "power2.in" }}, Math.max(start + inD, end - 0.05));
    }}
{chr(10).join(cap_js)}
    tl.fromTo("#endcard-l1", {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: "power3.out" }}, {ec + 0.25:.2f});
    tl.fromTo("#endcard-l2", {{ scale: 0.3, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2.2)" }}, {ec + 0.75:.2f});
    window.__timelines["captions"] = tl;
  </script>
</template>
"""
(HERE / "compositions").mkdir(exist_ok=True)
(HERE / "compositions/captions.html").write_text(captions)

for s in shots:
    print(f'{s["n"]:2d} {s["start"]:6.2f} {s["dur"]:5.2f}  {s["text"]}')
print("end card", end_card_start, "total", total, "caption groups", gid)

# ---------- inject the shot table into the 3D world ----------
import re
wp = HERE / "compositions/world.html"
src = wp.read_text()
tl_json = json.dumps({"shots": shots, "endCard": {"start": end_card_start, "dur": END_CARD}, "total": total})
src = re.sub(r"/\*TL\*/.*?/\*TL\*/", lambda m: "/*TL*/" + tl_json + "/*TL*/", src, flags=re.S)
src = re.sub(r'(data-composition-id="world"[^>]*?data-duration=")[^"]*"', lambda m: m.group(1) + f'{total}"', src)
wp.write_text(src)
