#!/usr/bin/env python3
"""Genera y renderiza varios videos del replicador sin supervisión.

Uso:  python3 scripts/replica/render_lote.py slug1 slug2 ...

Para cada slug: generar.py (voz + datos) -> render 1080x1920 (1 worker, CPU) -> -14 LUFS ->
verificación fotograma a fotograma (presentador presente, sin parpadeos) -> versión <10 MB.
Si un fotograma sale mal, vuelve a renderizar (hasta 2 intentos). Resumen en out/lote.log.
"""
import glob, json, os, subprocess, sys, time
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LOG = os.path.join(RAIZ, "out", "lote.log")


def log(msg):
    linea = time.strftime("%H:%M:%S ") + msg
    print(linea, flush=True)
    open(LOG, "a").write(linea + "\n")


def sh(cmd, **kw):
    return subprocess.run(cmd, cwd=RAIZ, check=True, capture_output=True, **kw)


def verificar(mp4):
    raw = sh(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "scale=108:192", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]).stdout
    d = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108, 3).astype(int)
    pres = d[:, 150:, 60:]
    am = ((pres[..., 0] > 200) & (pres[..., 1] > 150) & (pres[..., 2] < 90)).sum((1, 2))
    g = d.mean(-1)
    dif = np.abs(np.diff(g, axis=0)).mean((1, 2))
    th = np.median(dif) * 6 + 3
    malos = [i for i in range(len(am)) if am[i] < 0.5 * np.median(am)]
    malos += [i for i in range(1, len(dif)) if dif[i - 1] > th and dif[i] > th and np.abs(g[i + 1] - g[i - 1]).mean() < th / 3]
    return len(d), sorted(set(malos))


def main():
    os.makedirs(os.path.join(RAIZ, "out", "web"), exist_ok=True)
    chrome = os.environ.get("REPLICA_CHROME") or next(iter(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome")), None)
    for slug in sys.argv[1:]:
        t0 = time.time()
        try:
            sh(["python3", "scripts/replica/generar.py", f"scripts/replica/{slug}/guion.json"])
            datos = json.load(open(os.path.join(RAIZ, "src", "Replica", "datos", f"{slug}.json")))
            final = f"out/{slug}.mp4"
            for intento in (1, 2, 3):
                cmd = ["npx", "remotion", "render", f"Replica-{slug}", final, "--crf=18", "--concurrency=1"]
                if chrome:
                    cmd.append(f"--browser-executable={chrome}")
                sh(cmd)
                n, malos = verificar(final)
                if not malos:
                    break
                log(f"{slug}: intento {intento} con fotogramas dudosos {malos[:10]}… vuelvo a renderizar")
            sh(["ffmpeg", "-v", "error", "-y", "-i", final, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "out/.n.mp4"])
            os.replace(os.path.join(RAIZ, "out/.n.mp4"), os.path.join(RAIZ, final))
            dur = datos["total"] / 30
            vb = int((9.3 * 8 * 1024 * 1024 / dur - 128000) / 1000)
            web = f"out/web/{slug}.mp4"
            sh(["ffmpeg", "-v", "error", "-y", "-i", final, "-c:v", "libx264", "-preset", "slow", "-b:v", f"{vb}k",
                "-pass", "1", "-passlogfile", f"out/.{slug}", "-an", "-f", "null", "/dev/null"])
            sh(["ffmpeg", "-v", "error", "-y", "-i", final, "-c:v", "libx264", "-preset", "slow", "-b:v", f"{vb}k",
                "-pass", "2", "-passlogfile", f"out/.{slug}", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "128k", web])
            for f in glob.glob(os.path.join(RAIZ, f"out/.{slug}*")):
                os.remove(f)
            estado = "OK" if not malos else f"REVISAR fotogramas {malos[:10]}"
            log(f"{slug}: {estado} · {n} fotogramas · {dur:.1f} s · {os.path.getsize(os.path.join(RAIZ, web)) / 1048576:.1f} MB web · {time.time() - t0:.0f} s")
        except subprocess.CalledProcessError as e:
            log(f"{slug}: ERROR {' '.join(e.cmd[:4])}… {e.stderr.decode(errors='ignore')[-400:]}")


if __name__ == "__main__":
    main()
