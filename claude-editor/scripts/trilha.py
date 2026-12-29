"""Uso: python3 scripts/trilha.py storyboards/NOME.json GERAL/trilha.wav

Música com um "whoosh" em cada transição e um impacto quando o logo da abertura acende.
Com "trilha": {"arquivo": "x.mp3", "inicio": 12.0} no storyboard usa essa música de GERAL/,
a partir do segundo indicado; sem isso, gera uma original (content-machine/make_reel.py).
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "..", "content-machine"))
from make_reel import music  # noqa: E402

SR = 48000
sb = json.load(open(sys.argv[1]))
ent = sb["entrada"]["dur"] if sb.get("entrada") else 0
# Abertura com som próprio: a música só começa quando ela termina
espera = max(0, ent - 0.15) if ent and sb["entrada"].get("som") else 0
total = ent + sb["cenas"][-1]["ate"] + 1
faixa = sb.get("trilha")
if faixa:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(faixa.get("inicio", 0)), "-t", str(total - espera),
         "-i", os.path.join(AQUI, "..", "GERAL", faixa["arquivo"]),
         "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d={0.05 if espera else 0.3},afade=t=out:st={total - espera - 3}:d=2,adelay={round(espera * 1000)}:all=1",
         "-ar", str(SR), "-ac", "2", sys.argv[2]], check=True)
else:
    music(sys.argv[2], total, sb.get("semente", 6))
with wave.open(sys.argv[2]) as w:
    a = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32768
fx = np.zeros(len(a))
rng = np.random.default_rng(1)


def somar(t, som, ganho):
    i = max(0, int(t * SR))
    n = min(len(som), len(fx) - i)
    fx[i:i + n] += som[:n] * ganho


def whoosh(d=0.55):
    n = int(d * SR)
    x = np.linspace(0, 1, n)
    ruido = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    grave = np.fft.irfft(ruido * np.exp(-(((f - 500) / 500) ** 2)), n)
    agudo = np.fft.irfft(ruido * np.exp(-(((f - 2600) / 1500) ** 2)), n)
    s = (grave / np.abs(grave).max() * (1 - x) + agudo / np.abs(agudo).max() * x) * np.sin(np.pi * x) ** 2
    return s / np.abs(s).max()


def impacto(d=1.6):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (42 * t + 6 * (1 - np.exp(-t * 14)))) * np.exp(-t * 3)


for c in sb["cenas"]:
    if c.get("transicao"):
        somar(ent + c["de"] - 0.3, whoosh(), 0.55)
    if c.get("som"):  # [início, duração] de um efeito dentro da cena
        somar(ent + c["de"] + c["som"][0], whoosh(c["som"][1]), 0.6)
for t in sb.get("titulos", []):
    somar(ent + t["de"] - 0.1, whoosh(0.35), 0.25)
if ent and not espera:
    somar(sb["entrada"].get("impacto", ent - 2.5), impacto(), 0.8)
a = np.clip(a * 0.8 + fx[:, None], -1, 1)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((a * 32767).astype("<i2").tobytes())
