"""Uso: python3 scripts/terror.py SAIDA.wav VIRADA PANCADA [PANCADA ...]   (tempos em segundos)

Trilha assombrada original: grave tenso, cordas dissonantes, coração batendo e um "PAM!"
em cada PANCADA (uma por foto). Na VIRADA a música é sugada e para.
"""
import sys
import wave

import numpy as np

SR = 48000
saida, virada, pancadas = sys.argv[1], float(sys.argv[2]), [float(x) for x in sys.argv[3:]]
n = int((virada + 0.6) * SR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)


def corda(f, tt, harmonicos=12, brilho=1.3):
    """Som de corda: soma de harmônicos; f pode variar no tempo."""
    fase = 2 * np.pi * np.cumsum(np.broadcast_to(f, tt.shape)) / SR
    return sum(np.sin(k * fase + k) / k ** brilho for k in range(1, harmonicos + 1))


def eco(x, dur, ganho):
    """Reverberação de salão, com lados diferentes para esquerda e direita."""
    m = int(dur * SR)
    lados = []
    for _ in range(2):
        r = rng.normal(size=m) * np.exp(-5 * np.arange(m) / m)
        r = np.convolve(r, np.ones(9) / 9, "same")
        r /= np.sqrt((r ** 2).sum())
        tam = len(x) + m
        lados.append(np.fft.irfft(np.fft.rfft(x, tam) * np.fft.rfft(r, tam), tam)[: len(x)])
    return x[:, None] + ganho * np.stack(lados, 1)


sobe = np.clip(t / virada, 0, 1)
# Cama grave (notas baixas que se chocam) e cordas agudas tremidas que sobem aos poucos
cama = sum(corda(f, t, 8, 1.1) for f in (55, 55.4, 58.27, 82.4)) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * t))
tremor = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)
agudas = sum(corda(f * 2 ** (sobe * 3 / 12), t, 6, 1.6) for f in (587.3, 622.3, 830.6)) * tremor
base = 0.02 * cama * np.minimum(1, t / 0.8) + 0.022 * agudas * (0.15 + sobe ** 1.5)


def somar(em, som, ganho):
    i = int(em * SR)
    if i < n:
        m = min(len(som), n - i)
        base[i:i + m] += ganho * som[:m]


# Coração, cada vez mais rápido
c = np.arange(int(0.25 * SR)) / SR
batida = np.sin(2 * np.pi * (48 * c + 3 * (1 - np.exp(-c * 30)))) * np.exp(-c * 16)
q = 0.3
while q < virada - 0.4:
    somar(q, batida, 0.4)
    somar(q + 0.22, batida, 0.27)
    q += 1.25 - 0.5 * q / virada
# Caixinha de música desafinada
s = np.arange(int(1.6 * SR)) / SR
for i, f in enumerate((1318.5, 1244.5, 1318.5, 932.3, 1244.5, 880, 932.3, 830.6)):
    if (em := 0.5 + i * 0.5) < pancadas[0] - 0.2:
        g = f * (1 + rng.uniform(-0.006, 0.006))
        somar(em, (np.sin(2 * np.pi * g * s) + 0.35 * np.sin(2 * np.pi * 2.76 * g * s)) * np.exp(-s * 4), 0.11)
# PAM!: bumbo grave, ataque de metais dissonantes e estalo
p = np.arange(int(1.8 * SR)) / SR
bumbo = np.sin(2 * np.pi * (36 * p + 5 * (1 - np.exp(-p * 18)))) * np.exp(-p * 3.2)
estalo = rng.normal(size=len(p)) * np.exp(-p * 45)
for i, em in enumerate(pancadas):
    # O fundo abaixa um instante antes, para a pancada assustar mais
    j = int(em * SR)
    base[max(0, j - SR // 6):j] *= 0.15
    tom = 2 ** (i / 12)
    metais = sum(corda(f * tom, p, 14, 1.0) for f in (110, 116.5, 164.8, 233.1, 311.1))
    metais *= np.minimum(1, p / 0.006) * np.exp(-p * 4.5)
    somar(em, 0.8 * bumbo + 0.2 * metais + 0.4 * estalo, 0.85 + 0.06 * i)

som = eco(base, 2.2, 0.45)
# Virada: o som desacelera como um disco parando
v, d = int(virada * SR), int(0.45 * SR)
k = np.arange(d) / d
ini = v - d
pos = np.clip(ini + np.cumsum(1 - k) - 1, 0, n - 1)
for l in range(2):
    som[ini:v, l] = np.interp(pos, np.arange(n), som[:, l]) * (1 - k ** 3)
som[v:] = 0
som = np.tanh(1.5 * som / np.abs(som).max() * 1.2)
som *= 0.84 / np.abs(som).max()
with wave.open(saida, "w") as w:
    w.setparams((2, 2, SR, 0, "NONE", ""))
    w.writeframes((som * 32767).astype("<i2").tobytes())
