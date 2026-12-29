"""Movimento de câmera em 3D a partir de foto, de graça e sem inventar nada: só desloca os pixels da foto
conforme a profundidade (modelo MiDaS). Tempos em segundos, posições em pixels da foto.

.venv/bin/python scripts/camera.py storyboards/NOME.camera.json [--vertical] [tomada ...]
Sai em GERAL/camera/TOMADA.mp4, 1080x1350, 30 qps. Com --vertical: GERAL/camera-vertical/, 1080x1920.
Enquadramento por "largura" (pixels da foto) ou "zoom" (1 = o maior quadro que cabe, serve aos dois formatos)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
import onnxruntime

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GERAL = os.path.join(AQUI, "GERAL")
VERTICAL = "--vertical" in sys.argv
L, A, FPS = 1080, 1920 if VERTICAL else 1350, 30
PASTA = os.path.join(GERAL, "camera-vertical" if VERTICAL else "camera")
cv2.setNumThreads(1)


def suave(x):
    x = np.clip(x, 0, 1)
    return x * x * x * (x * (x * 6 - 15) + 10)


def foto(nome):
    """Imagem e proximidade (0 longe, 1 perto)."""
    img = cv2.imread(os.path.join(GERAL, nome))
    op = onnxruntime.SessionOptions()
    op.intra_op_num_threads = 1
    rede = onnxruntime.InferenceSession(os.path.join(AQUI, "modelos/midas-small.onnx"), op)
    x = cv2.resize(img[..., ::-1] / 255.0, (256, 256), interpolation=cv2.INTER_AREA)
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = rede.run(None, {rede.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    a, b = np.percentile(d, [2, 98])
    d = cv2.resize(np.clip((d - a) / (b - a), 0, 1), img.shape[1::-1], interpolation=cv2.INTER_CUBIC)
    # Borda suave: evita rasgo no contorno dos objetos
    return img, cv2.GaussianBlur(d, (0, 0), 14).astype(np.float32)


def cantos(centro, largura):
    cx, cy = centro
    w, h = largura / 2, largura / 2 * A / L
    return np.float32([[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]])


Y, X = np.mgrid[0:A, 0:L].astype(np.float32)
TELA = np.float32([[0, 0], [L, 0], [L, A], [0, A]])


def quadro(cena, quad, fuga, k, lado=(0, 0)):
    """quad: cantos do quadro na foto. fuga: para onde a câmera anda. k: quanto ela entra. lado: deslize."""
    img, d = cena
    fuga, lado, k = [float(v) for v in fuga], [float(v) for v in lado], float(k)  # mantém tudo em float32
    m = cv2.getPerspectiveTransform(TELA, np.float32(quad))
    w = m[2, 0] * X + m[2, 1] * Y + m[2, 2]
    bx = ((m[0, 0] * X + m[0, 1] * Y + m[0, 2]) / w).astype(np.float32)
    by = ((m[1, 0] * X + m[1, 1] * Y + m[1, 2]) / w).astype(np.float32)
    sx, sy = bx, by
    for _ in range(5):
        p = cv2.remap(d, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        z = 1 + k * p
        sx, sy = fuga[0] + (bx - fuga[0] - lado[0] * p) / z, fuga[1] + (by - fuga[1] - lado[1] * p) / z
    fora = max(-sx.min(), -sy.min(), sx.max() - img.shape[1] + 1, sy.max() - img.shape[0] + 1)
    return cv2.remap(img, sx, sy, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT_101).astype(np.float32), fora


def simples(t):
    cena = foto(t["foto"])
    a, b = t["de"], t["para"]
    mix = lambda c, p: np.array(a.get(c, [0, 0])) * (1 - p) + np.array(b.get(c, [0, 0])) * p

    def enquadra(p):
        if "zoom" not in a:
            return cantos(mix("centro", p), mix("largura", p))
        H, W = cena[0].shape[:2]
        w = min(W, H * L / A) / float(mix("zoom", p))
        h = w * A / L
        cx, cy = mix("centro", p)
        return cantos((np.clip(cx, w / 2, W - w / 2), np.clip(cy, h / 2, H - h / 2)), w)

    def f(s):
        # Meio linear, meio suave: a câmera nunca chega a parar
        u = s / t["dur"]
        p = 0.6 * u + 0.4 * suave(u)
        return quadro(cena, enquadra(p), t["fuga"], float(mix("k", p)), mix("lado", p))
    return f


def luz(a, b, s, ini, fim):
    """Uma luz sobe pelo quadro e troca a imagem a pela b."""
    frente = A + 200 - (A + 400) * (s - ini) / (fim - ini) + 18 * np.sin(X / 140)
    m = suave((Y - frente) / 90 + 0.5)[..., None]
    brilho = (np.exp(-((Y - frente) / 60) ** 2) + 0.35 * np.exp(-((Y - frente) / 190) ** 2))[..., None]
    base = a * (1 - m) + b * m
    return base + brilho * (np.array([70, 150, 215]) * 0.4 + base * 0.3)


def etapas(t):
    """Fotos da mesma obra em sequência, trocadas pela luz. "luz": [[início, fim], ...], uma por troca."""
    tr = t["luz"]
    ini = [0] + [x[0] for x in tr]
    fim = [x[1] for x in tr] + [t["dur"]]
    cenas = [simples({**e, "dur": fim[i] - ini[i]}) for i, e in enumerate(t["etapas"])]

    def f(s):
        i = max(k for k in range(len(cenas)) if s >= ini[k])
        im, fora = cenas[i](s - ini[i])
        if i and s < fim[i - 1]:
            antes, fora2 = cenas[i - 1](s - ini[i - 1])
            return luz(antes, im, s, ini[i], fim[i - 1]), max(fora, fora2)
        return im, fora
    return f


def transforma(t):
    """Antes vira depois numa tomada só: uma luz sobe e troca uma foto pela outra, alinhadas por 4 pontos."""
    antes, depois = foto(t["antes"]), foto(t["depois"])
    h = cv2.getPerspectiveTransform(np.float32(t["pontosAntes"]), np.float32(t["pontosDepois"]))
    ini, fim = t["luz"]
    fuga2 = cv2.perspectiveTransform(np.float32([[t["fuga"]]]), h)[0, 0]

    def f(s):
        q = suave(s / fim) if s < fim else 1
        quad = cantos(np.array(t["de"]["centro"]) * (1 - q) + np.array(t["meio"]["centro"]) * q,
                      t["de"]["largura"] * (1 - q) + t["meio"]["largura"] * q)
        fora = 0
        if s < fim:
            a, fora = quadro(antes, quad, t["fuga"], -t["k"] * (1 - suave(s / ini)))
        if s > ini:
            r = suave((s - fim) / (t["dur"] - fim)) if s > fim else 0
            alvo = cantos(t["para"]["centro"], t["para"]["largura"])
            qd = cv2.perspectiveTransform(quad[None], h)[0] * (1 - r) + alvo * r
            b, fora2 = quadro(depois, qd, fuga2, t["k"] * r)
            fora = max(fora, fora2)
        if s <= ini:
            return a, fora
        if s >= fim:
            return b, fora
        return luz(a, b, s, ini, fim), fora
    return f


def filma(t):
    f = etapas(t) if "etapas" in t else transforma(t) if "antes" in t else simples(t)
    saida = os.path.join(PASTA, t["nome"] + ".mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{L}x{A}", "-r", str(FPS),
                          "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "15", "-preset", "fast",
                          "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                          "-threads", "1", "-movflags", "+faststart", saida], stdin=subprocess.PIPE)
    pior = 0
    for i in range(round(t["dur"] * FPS)):
        im, fora = f(i / FPS)
        pior = max(pior, fora)
        p.stdin.write(np.clip(im, 0, 255).astype(np.uint8).tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit("ffmpeg falhou")
    print(f"{t['nome']}: {saida}" + (f"  AVISO: {pior:.0f}px fora da foto" if pior > 1 else ""))


if __name__ == "__main__":
    nomes = [a for a in sys.argv[2:] if a != "--vertical"]
    tomadas = [t for t in json.load(open(sys.argv[1]))["tomadas"] if not nomes or t["nome"] in nomes]
    os.makedirs(PASTA, exist_ok=True)
    if len(tomadas) == 1:
        filma(tomadas[0])
    else:
        # Uma tomada por processador, para não travar o computador
        extra = ["--vertical"] if VERTICAL else []
        with ThreadPoolExecutor(os.cpu_count()) as ex:
            if any(ex.map(lambda t: subprocess.call([sys.executable, __file__, sys.argv[1], *extra, t["nome"]]), tomadas)):
                raise SystemExit(1)
