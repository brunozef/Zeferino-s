"""Som da entrada: três batidas na madeira, trinco, porta abrindo, impacto e voz. Uso: som.py voz.mp3 saida.wav duracao"""
import subprocess, sys, wave
import numpy as np
SR = 48000; dur = float(sys.argv[3]); N = int(dur * SR); a = np.zeros(N); rng = np.random.default_rng(3)
def somar(t, s, g):
    i = int(t * SR); n = min(len(s), N - i); a[i:i + n] += s[:n] * g
def faixa(n, f0, larg):
    f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.irfft(np.fft.rfft(rng.standard_normal(n)) * np.exp(-(((f - f0) / larg) ** 2)), n); return s / np.abs(s).max()
def batida(v):
    n = int(.5 * SR); t = np.arange(n) / SR
    s = sum(g * np.sin(2 * np.pi * f * v * t) * np.exp(-t * d) for f, g, d in ((78, 1, 13), (128, .8, 19), (214, .55, 28), (365, .35, 42), (610, .2, 60)))
    s += faixa(n, 1500, 1100) * np.exp(-t * 170) * .7 + .1 * np.sin(2 * np.pi * 2650 * t) * np.exp(-t * 38)
    return s / np.abs(s).max()
for t, v, g in ((.13, 1, .8), (.48, .97, .86), (.83, .92, .95)): somar(t, batida(v), g)
n = int(.05 * SR); somar(1.1, faixa(n, 3200, 1500) * np.exp(-np.arange(n) / SR * 90), .4)  # trinco
n = int(.75 * SR); x = np.linspace(0, 1, n); somar(1.14, (faixa(n, 450, 350) * (1 - x) + faixa(n, 2400, 1500) * x * .6) * np.sin(np.pi * x ** .7) ** 2, .42)
t = np.arange(int(1.9 * SR)) / SR; somar(1.3, np.sin(2 * np.pi * (44 * t + 5 * (1 - np.exp(-t * 12)))) * np.exp(-t * 2.6), .55)
somar(1.36, sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (2.2 + i * .3)) for i, f in enumerate((587, 880, 1175, 1760, 2349))) / 5 * np.minimum(1, t / .03), .16)
at = int(.031 * SR)  # sala pequena
for k, g in ((1, .22), (2, .13), (4, .07)): a[at * k:] += a[:-at * k] * g
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, '<f4').astype(float)
somar(1.42, v / np.sqrt((v ** 2).mean()) * .15, 1)
a = np.tanh(a * .95) * .85
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype('<i2').tobytes())
