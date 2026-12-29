"""Monta GERAL/pronto-voz.wav com frases já gravadas (mesma voz), sem gerar fala nova.
python3 scripts/voz_pronto.py   Usa entradas/porta/voz.mp3 e GERAL/portas-voz-final.mp3."""
import json, os, subprocess, wave
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SR = 48000
def le(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4")
# (arquivo, início, fim, pausa depois)
P = [("hey", 0, 1.95, .05), ("p", 5.10, 10.55, .05), ("p", 18.20, 25.05, 0), ("p", 26.88, 28.36, .05), ("p", 28.43, 30.50, .05), ("p", 37.32, 44.60, 0)]
A = {"hey": le("entradas/porta/voz.mp3"), "p": le("GERAL/portas-voz-final.mp3")}
rms = lambda x: np.sqrt((x[np.abs(x) > .02] ** 2).mean())
A["hey"] = A["hey"] * rms(A["p"]) / rms(A["hey"])
o = np.zeros(int(27 * SR)); t = .1
for a, b, c, g in P:
    x = A[a][int(b * SR):int(c * SR)].copy(); n = int(.03 * SR)
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    i = int(t * SR); o[i:i + len(x)] += x; print(a, b, "->", round(t, 2)); t += c - b + g
o *= .89 / max(.89, np.abs(o).max())
with wave.open("GERAL/pronto-voz.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o[:int((t + .3) * SR)] * 32767).astype("<i2").tobytes())
