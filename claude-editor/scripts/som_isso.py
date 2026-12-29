"""python3 scripts/som_isso.py   Monta o anúncio "isso" a partir da gravação da voz:
pergunta no escuro -> PAM! com a foto (4 vezes) -> silêncio -> música animada.
Entrada: GERAL/isso-trailer.mp3 e .json ([palavra, início, fim]) e GERAL/musica-disco.mp3,
GERAL/susto.mp3 e GERAL/carinhas/ (Noto Emoji, licença aberta).
Gera voz, legendas, trilha, storyboards/isso.json e storyboards/isso.camera.json (tomadas do tamanho das falas)."""
import json, os, subprocess, sys, wave
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SR = 48000
VOZ = "GERAL/isso-trailer"
SUSPENSE, VENDA = 1.2, 1.42  # velocidade da voz em cada parte


def le(f, canais, *antes, filtro="anull"):
    x = subprocess.run(["ffmpeg", "-v", "error", *antes, "-i", f, "-af", filtro, "-ac", str(canais), "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(x, "<f4").reshape(-1, canais)


def grava(f, x):
    with wave.open(f, "wb") as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


pal = json.load(open(VOZ + ".json"))
som = {v: le(VOZ + ".mp3", 1, filtro=f"rubberband=tempo={v}:pitchq=quality") for v in (SUSPENSE, VENDA)}
voz, legendas, i = np.zeros((60 * SR, 1), "f4"), [], 0


def fala(n, em, vel, legenda=True):
    """Coloca as próximas n palavras no tempo "em"; devolve quando a fala termina."""
    global i
    ini, fim = pal[i][1], (pal[i + n][1] if i + n < len(pal) else pal[-1][2])
    x = som[vel][int(max(0, ini - .07) / vel * SR):int((fim - .05) / vel * SR)]
    alto = np.flatnonzero(np.abs(x[:, 0]) > .012)
    x = x[:min(len(x), alto[-1] + int(.06 * SR))].copy()  # corta o silêncio do fim
    m = int(.015 * SR)
    x[:m] *= np.linspace(0, 1, m)[:, None]; x[-m:] *= np.linspace(1, 0, m)[:, None]
    a = int(em * SR); voz[a:a + len(x)] += x
    fim = em + len(x) / SR
    if legenda:
        for p, b, c in pal[i:i + n]:
            legendas.append({"word": p, "start": round(em + (b - ini + .07) / vel, 3), "end": round(min(fim, em + (c - ini + .07) / vel), 3)})
    i += n
    return fim


cenas, titulos, pam, tomadas, caras = [], [], [], [], []
# Carinha assustada de cada foto: arquivo, x, y, tamanho, giro. Longe do defeito
CARAS = [("1f632", 245, 330, 320, -10), ("1f628", 830, 330, 340, 9), ("1f627", 830, 360, 340, -8), ("1f631", 770, 960, 470, 7)]
PRETO = "final/ruim/preto.png"
r = lambda x: round(x, 2)


def cena(midia, de, ate, **k):
    cenas.append(dict(midia=midia, de=r(de), ate=r(ate), brilho=k.pop("brilho", 1.0), **k))


def tomada(nome, de, ate, foto, fuga, c0, z0, c1, z1, k=0, **extra):
    tomadas.append({"nome": nome, "dur": r(ate - de + .15), "foto": f"final/depois/{foto}.jpg", "fuga": fuga,
                    "de": {"centro": c0, "zoom": z0, "k": 0}, "para": {"centro": c1, "zoom": z1, "k": k}})
    cena(f"camera/{nome}.mp4", de, ate, **extra)


# 1. Entrando na casa, no escuro
t = fala(10, .3, SUSPENSE)
legendas[-1]["end"] = r(t - .45)
cena("final/antes/corredor.jpg", 0, t + .15, brilho=.42, cor="saturate(.35) contrast(1.15)", zoom=[1.05, 1.45], foco=[48, 48])
t += .15
# 2. Pergunta -> PAM!
FOTOS = [(4, ["YOU PAID", "FOR THIS?"], [62, 56], [1.15, 1.4], 1.3), (2, ["FOR THIS?"], [52, 62], [1.15, 1.4], 1.3),
         (1, ["THIS?!"], [47, 64], [1.3, 1.6], 1.3), (2, ["AND THIS?!"], [42, 52], [1.15, 1.5], 1.85)]
for n, (qtd, texto, foco, zoom, dur) in enumerate(FOTOS, 1):
    p = fala(qtd, t + .15, SUSPENSE, legenda=False) + .04
    cena(PRETO, t, p); titulos.append(dict(tipo="limpo", linhas=texto, de=r(t + .13), ate=r(p), ritmo=.8))
    pam.append(r(p)); cena(f"final/ruim/r{n}.jpg", p, p + dur, transicao="zoom", foco=foco, zoom=zoom)
    arq, x, y, tam, gira = CARAS[n - 1]
    caras.append(dict(arquivo=f"carinhas/{arq}.svg", x=x, y=y, tam=tam, gira=gira, de=r(p + .2), ate=r(p + dur)))
    t = p + dur
virada = r(t)
# 3. Silêncio, equipe e logo
f = fala(10, t + .35, SUSPENSE); legendas[-1]["end"] = r(f - .45)
disco = f + .2
cena(PRETO, t, disco - 2.65); cena("camera/f-equipe.mp4", disco - 2.65, disco)
# 4. Venda
a = disco
b = fala(8, a + .15, VENDA); c = fala(6, b + .12, VENDA)
tomada("g-sala", a, b + .06, "sala", [650, 1200], [680, 1250], 1.12, [680, 1230], 1.0, transicao="zoom")
tomada("g-armario", b + .06, c + .06, "armario", [850, 1240], [850, 1240], 1.15, [850, 1240], 1.02)
d = fala(2, c + .12, VENDA); e = fala(2, d + .12, VENDA); g = fala(3, e + .12, VENDA)
tomada("g-rodape", c + .06, d + .06, "armario", [300, 1750], [440, 1700], 1.75, [520, 1700], 1.75, .02)
tomada("g-batente", d + .06, e + .06, "corredor", [760, 900], [760, 860], 1.7, [760, 900], 1.85, .03)
tomada("g-portas", e + .06, g + .08, "armario", [1050, 1280], [1020, 1240], 1.45, [1030, 1250], 1.62, .03)
h = fala(5, g + .2, VENDA)
tomada("g-corredor", g + .08, h + .1, "corredor", [730, 1300], [730, 1300], 1.0, [730, 1300], 1.14, .02, transicao="zoom")
titulos.append(dict(tipo="oferta", linhas=["FREE ESTIMATE"], faixa="DOORS & BASEBOARDS", de=r(g + .08), ate=r(h + .05)))
logo = r(h + .1)
j = fala(2, h + .2, VENDA); l = fala(4, j + .1, VENDA); u = fala(3, l + .1, VENDA)
FIM = r(u + 1.1)
cena("camera/f-sala3.mp4", logo, FIM, transicao="zoom")

voz = voz[:int(FIM * SR)]
grava("GERAL/isso-voz.wav", voz * .89 / np.abs(voz).max())
json.dump({"segments": [{"words": legendas}]}, open("GERAL/isso-voz.json", "w"))
json.dump({"tomadas": tomadas}, open("storyboards/isso.camera.json", "w"), indent=1)
json.dump(dict(formato="Anuncio", telefone="(239) 324-1224", narracao="isso-voz.wav", legendas="isso-voz.json", musica="trilha-isso.wav",
               volumeMusica=1, logoFinal=logo, titulos=titulos, figurinhas=caras, rotulos=[dict(texto="FINISHED LOOK", de=r(disco), ate=logo, destaque=True)],
               semLogo=[[0, r(disco)]], contatos=dict(de=r(j - .1), instagram="@zeferinosprecisionfinish", site="zeferinosusa.com",
                                                     chamada="GET YOUR FREE ESTIMATE"), cenas=cenas),
          open("storyboards/isso.json", "w"), indent=1, ensure_ascii=False)

subprocess.run([sys.executable, "scripts/terror.py", "/tmp/terror-isso.wav", str(virada), *map(str, pam)], check=True)
mix = np.zeros((int((FIM + 1) * SR), 2), "f4")
x = le("/tmp/terror-isso.wav", 2); mix[:len(x)] += .8 * x
# Susto logo depois de cada pancada, em tons diferentes para não parecer repetido
for em, tom, ganho in zip(pam, (1, .8, 1.12, .92), (.5, .5, .5, .65)):
    x = le("GERAL/susto.mp3", 2, filtro=f"rubberband=pitch={tom}")
    x = x * ganho / np.abs(x).max(); a = int((em + .22) * SR); mix[a:a + len(x)] += x
x = le("GERAL/musica-disco.mp3", 2, "-ss", "12.17", "-t", str(FIM - disco))
x = x * .031 / np.sqrt((x ** 2).mean())
x[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))[:, None]
a = int(disco * SR); mix[a:a + len(x)] += x
grava("GERAL/trilha-isso.wav", mix)
print("pam", pam, "virada", virada, "disco", r(disco), "logo", logo, "fim", FIM, "palavras", i, len(pal))
