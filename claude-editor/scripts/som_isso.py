"""python3 scripts/som_isso.py   Monta voz, legendas e trilha do anúncio "isso":
pergunta no escuro -> PAM! com a foto (4 vezes) -> silêncio -> música animada.
Usa GERAL/isso-a.mp3 e GERAL/isso-b.mp3 (narração) e GERAL/musica-disco.mp3."""
import json, os, subprocess, sys, wave
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SR = 48000
PAM, VIRADA, DISCO, FIM = [5.05, 7.3, 9.4, 11.75], 13.6, 16.65, 31.3


def le(f, canais, *antes):
    x = subprocess.run(["ffmpeg", "-v", "error", *antes, "-i", f, "-ac", str(canais), "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(x, "<f4").reshape(-1, canais)


def grava(f, x):
    with wave.open(f, "wb") as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


# (gravação, início, fim, onde entra no vídeo)
P = [("a", 0, 3.45, .3), ("a", 4.05, 5.2, 3.95), ("a", 6.3, 7.2, 6.45), ("a", 8.28, 9.12, 8.65),
     ("a", 10.18, 11.2, 10.75), ("a", 12.58, 15.32, 13.9), ("b", 0, 13.56, 16.9)]
A = {k: le(f"GERAL/isso-{k}.mp3", 1) for k in "ab"}
voz = np.zeros((int(FIM * SR), 1), "f4")
for k, a, b, em in P:
    x = A[k][int(a * SR):int(b * SR)].copy(); n = int(.02 * SR)
    x[:n] *= np.linspace(0, 1, n)[:, None]; x[-n:] *= np.linspace(1, 0, n)[:, None]
    i = int(em * SR); voz[i:i + len(x)] += x
grava("GERAL/isso-voz.wav", voz * .89 / np.abs(voz).max())

# Legendas: as perguntas aparecem grandes na tela, então ficam fora daqui
W = {("a", .3): "Imagine 0 .488 hiring .534 .882 a .94 .964 company, 1.022 1.509 and 1.533 1.649 walking 1.718 2.067 into 2.113 2.276 your 2.334 2.45 new 2.508 2.635 home. 2.694 2.8",
     ("a", 13.9 - 12.58): "You 12.655 12.806 deserve 12.875 13.166 a 13.189 13.224 company 13.282 13.63 that 13.677 13.793 treats 13.827 14.095 you 14.129 14.199 with 14.245 14.362 more 14.396 14.524 respect. 14.571 14.65",
     ("b", 16.9): "At 0 .163 Zeferino's, .209 .975 we 1.022 1.149 take 1.207 1.405 pride 1.451 1.73 in 1.765 1.811 our 1.869 1.974 work, 2.032 2.345 and 2.368 2.485 we 2.543 2.635 look 2.705 2.879 after 2.937 3.251 every 3.367 3.692 detail. 3.75 4.342 Tight 4.458 4.702 corners. 4.737 5.259 Straight 5.329 5.631 lines. 5.666 6.107 A 6.13 6.211 clean 6.269 6.502 finish. 6.56 7.059 Get 7.338 7.488 your 7.523 7.628 free 7.686 7.906 estimate 7.964 8.394 today! 8.417 8.893 Call 9.067 9.311 us, 9.404 9.636 follow 9.706 10.008 us 10.066 10.147 on 10.205 10.298 Instagram, 10.344 10.948 or 10.995 11.122 visit 11.192 11.459 zeferinosusa.com. 11.505 13.1"}
ws = []
for (_, d), s in W.items():
    s = s.split()
    ws += [{"word": s[i], "start": round(float(s[i + 1]) + d, 3), "end": round(float(s[i + 2]) + d, 3)} for i in range(0, len(s), 3)]
json.dump({"segments": [{"words": ws}]}, open("GERAL/isso-voz.json", "w"))

subprocess.run([sys.executable, "scripts/terror.py", "/tmp/terror-isso.wav", str(VIRADA), *map(str, PAM)], check=True)
mix = np.zeros((int((FIM + 1) * SR), 2), "f4")
t = le("/tmp/terror-isso.wav", 2); mix[:len(t)] += .8 * t
d = le("GERAL/musica-disco.mp3", 2, "-ss", "12.17", "-t", str(FIM - DISCO))
d = d * .11 / np.sqrt((d ** 2).mean()) * .28
d[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None]
i = int(DISCO * SR); mix[i:i + len(d)] += d
grava("GERAL/trilha-isso.wav", mix)
