#!/usr/bin/env python3
"""Assemble scene 1 of the hair-color short.

Usage: python3 assemble_scene1.py <clip.mp4> [out.mp4]

Takes the OpenArt clip, scales it to 1080x1920, lays the Spanish voiceover
and sound effects over the clip's own ambience, and burns in big bold
captions one or two words at a time, timed to the narration.
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
clip = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2] if len(sys.argv) > 2 else HERE / "scene1_draft.mp4").resolve()

VO_DELAY = 0.3  # seconds of hallway sound before the narrator starts
HIGHLIGHT = {"PELO": "&H00FF3DFF&", "QUIEREN": "&H00FF3DFF&"}  # hot pink (BGR)

words = json.loads((HERE / "words_scene1.json").read_text())


def chunks(ws):
    """One or two words per caption: pair short words, keep long or key words alone."""
    i = 0
    while i < len(ws):
        w = ws[i]
        clean = w[0].strip(".,").upper()
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        if nxt and len(clean) <= 4 and clean not in HIGHLIGHT and not w[0].endswith("..."):
            yield [w, nxt]
            i += 2
        else:
            yield [w]
            i += 1


def ts(t):
    h, rem = divmod(max(t, 0), 3600)
    m, s = divmod(rem, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


groups = list(chunks(words))
events = []
for n, g in enumerate(groups):
    start = g[0][1] + VO_DELAY
    end = (groups[n + 1][0][1] if n + 1 < len(groups) else g[-1][2] + 0.5) + VO_DELAY
    parts = []
    for w in g:
        txt = w[0].strip(".").upper()
        color = HIGHLIGHT.get(txt.strip(","))
        parts.append(f"{{\\c{color}}}{txt}{{\\c&H00FFFFFF&}}" if color else txt)
    # quick pop-in: start at 70% and grow to 100% in 120 ms
    pop = r"{\fscx70\fscy70\t(0,120,\fscx100\fscy100)}"
    events.append(f"Dialogue: 0,{ts(start)},{ts(end)},Cap,,0,0,0,,{pop}{' '.join(parts)}")

ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DejaVu Sans,118,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,9,4,2,60,60,620,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" + "\n".join(events) + "\n"
ass_path = HERE / "captions_scene1.ass"
ass_path.write_text(ass, encoding="utf-8")

has_audio = subprocess.run(
    ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(clip)],
    capture_output=True, text=True).stdout.strip() != ""

ms = int(VO_DELAY * 1000)
inputs = ["-i", str(clip), "-i", str(HERE / "vo_scene1.mp3"), "-i", str(HERE / "sfx_hit.mp3")]
audio = f"[1]adelay={ms}|{ms},volume=1.6[vo];[2]volume=0.8[hit];"
if has_audio:
    audio += "[0:a]volume=0.35[amb];[vo][amb][hit]amix=inputs=3:duration=first:normalize=0[a]"
else:
    inputs += ["-i", str(HERE / "sfx_scene1.mp3")]
    audio += "[3]volume=0.35[amb];[vo][amb][hit]amix=inputs=3:duration=first:normalize=0[a]"

video = ("[0:v]tpad=stop_mode=clone:stop_duration=0.5,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
         f"subtitles='{ass_path}':fontsdir=/usr/share/fonts/truetype/dejavu[v]")

subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs,
                "-filter_complex", video + ";" + audio,
                "-map", "[v]", "-map", "[a]", "-t", "5.3",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)], check=True)
print(out)
