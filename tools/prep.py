"""Prepara as imagens do site da Rapha Carvalho a partir de _ref/.
Rodar: python -X utf8 site/tools/prep.py  (da pasta Rapha Carvalho)
"""
import json, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(RAIZ, "_ref")
SITE = os.path.join(RAIZ, "site")
sys.path.insert(0, REF)
from obras import OBRAS  # noqa
from sel import fpath  # noqa

ESR = os.path.expanduser("~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan")
TMP = os.path.join(REF, "tmp")
os.makedirs(TMP, exist_ok=True)
SO = sys.argv[1:]  # partes a rodar (vazio = tudo)


def quer(p):
    return not SO or p in SO


def out(p):
    p = os.path.join(SITE, p)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def x4(src, nome):
    o = os.path.join(TMP, nome + "-x4.png")
    if not os.path.exists(o):
        i = os.path.join(TMP, nome + ".png")
        src.convert("RGB").save(i)
        subprocess.run([os.path.join(ESR, "realesrgan-ncnn-vulkan.exe"), "-i", i, "-o", o, "-n", "realesrgan-x4plus",
                        "-m", os.path.join(ESR, "models")], capture_output=True)
    return Image.open(o)


def corta(im, ratio, cx=0.5, cy=0.5):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio)
        x = int(min(max(cx * w - nw / 2, 0), w - nw))
        return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio)
    y = int(min(max(cy * h - nh / 2, 0), h - nh))
    return im.crop((0, y, w, y + nh))


def salva(im, path, w, q=82):
    im = im.convert("RGB")
    if im.width != w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=q, method=6)
    return im


def garante(im, nome, minw):
    return x4(im, nome) if im.width < minw else im


# ---------- portfólio ----------
if quer("obras"):
    dados = []
    for k, f, t, cx, cy in OBRAS:
        slug = k.replace("/", "_")
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, cx, cy)
        im = garante(im, "p" + slug, 1000)
        salva(im, out(f"img/p/{slug}.webp"), 720, 80)
        salva(im, out(f"img/g/{slug}.webp"), 1280, 84)
        dados.append({"c": slug, "f": f, "t": t})
    with open(out("js/obras.js"), "w", encoding="utf8") as fh:
        fh.write("window.OBRAS=" + json.dumps(dados, ensure_ascii=False) + ";\n")
    print("obras", len(dados))

# ---------- hero: 8 peças em 1200x1500 ----------
HERO = {"leao": ("013/1", .45, .45), "kratos": ("025/1", .5, .4), "fenix": ("068/1", .55, .45),
        "jorge": ("042/1", .6, .5), "polvo": ("045/1", .55, .4), "beijaflor": ("041/2", .5, .5),
        "leaobw": ("043/1", .5, .45), "caveira": ("067/2", .5, .45)}
if quer("hero"):
    for nome, (k, cx, cy) in HERO.items():
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, cx, cy)
        im = garante(im, "h" + nome, 1200)
        salva(im, out(f"img/h/{nome}.webp"), 1200, 86)
    print("hero ok")

# ---------- cicatrizadas (destaque, sem o texto do story): (arquivo, x0, y0, x1, y1) em fração ----------
CIC = {"fenix": ("06", 0, 0, 1, .74), "flor": ("07", 0, 0, 1, .66), "borboleta": ("10", 0, .33, 1, 1),
       "escorpiao": ("16", .08, .33, .94, 1), "caveira": ("14", 0, .04, 1, .82), "lagarto": ("18", 0, .3, 1, 1)}
if quer("cic"):
    for n, (f, x0, y0, x1, y1) in CIC.items():
        im = Image.open(os.path.join(REF, "ig", "destaques", "cicatrizados", f + ".jpg")).convert("RGB")
        w, h = im.size
        im = im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1)))
        im = corta(im, 4 / 5, .5, .5)
        im = garante(im, "cic" + n, 900)
        salva(im, out(f"img/cic/{n}.webp"), 900, 82)
    print("cic ok")

# ---------- do decalque à pele ----------
PARES = {"peonia": [("037/1", (.36, 0, 1, .7), .5, .45), ("037/2", None, .5, .45)],
         "pets": [("061/1", None, .5, .45), ("061/2", None, .5, .45)],
         "beijaflor": [("041/1", None, .5, .5), ("041/2", None, .5, .5)]}
if quer("pares"):
    for n, lados in PARES.items():
        for j, (k, box, cx, cy) in enumerate(lados):
            im = Image.open(fpath(k)).convert("RGB")
            if box:
                w, h = im.size
                im = im.crop((int(w * box[0]), int(h * box[1]), int(w * box[2]), int(h * box[3])))
            im = corta(im, 4 / 5, cx, cy)
            im = garante(im, f"par{n}{j}", 900)
            salva(im, out(f"img/par/{n}-{'d' if j == 0 else 'p'}.webp"), 900, 82)
    print("pares ok")

# ---------- grafite sobre papel ----------
DES = {"figura": ("064/1", .5, .5), "killmonger": ("094", .5, .45), "tumnus": ("092", .5, .45), "caveira": ("095", .5, .5)}
if quer("des"):
    for n, (k, cx, cy) in DES.items():
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, cx, cy)
        im = garante(im, "des" + n, 900)
        salva(im, out(f"img/des/{n}.webp"), 900, 82)
    print("des ok")

# ---------- disponíveis: tira as etiquetas verdes do story, papel cor osso ----------
PAPEL = np.array([236, 229, 216], np.float32)
FLASH = {"copo": "01", "rosa": "02", "polvo": "03", "pocoes": "04", "borboleta": "05", "broto": "06",
         "orbita": "07", "navio": "08"}


def limpa(arq):
    bgr = cv2.imread(arq)
    b, g, r = [bgr[..., i].astype(int) for i in range(3)]
    menta = (g > 215) & (g - r > 18) & (g - b > 4)
    verde = (g - r > 18) & (g < 140) & (g > b)
    m = ((menta | verde) * 255).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 400:
            continue
        cv2.rectangle(bgr, (x - 8, y - 8), (x + w + 8, y + h + 8), (255, 255, 255), -1)
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)


if quer("flash"):
    for n, f in FLASH.items():
        rgb = limpa(os.path.join(REF, "ig", "destaques", "disponivel", f + ".jpg"))
        if n == "polvo":
            rgb = rgb[:int(rgb.shape[0] * .74)]
        cinza = rgb.mean(axis=2)
        ys, xs = np.where(cinza < 200)
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        im = Image.fromarray(rgb).crop((x0, y0, x1 + 1, y1 + 1))
        # cabe num 4:5 com margem
        W, H = 900, 1125
        esc = min((W * .8) / im.width, (H * .84) / im.height)
        im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
        tela = Image.new("RGB", (W, H), (255, 255, 255))
        tela.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
        a = np.asarray(tela).astype(np.float32) / 255.0
        a = a * PAPEL  # multiplica: o branco vira papel
        Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(out(f"img/flash/{n}.webp"), "WEBP", quality=86, method=6)
    print("flash ok")

# ---------- retrato ----------
if quer("sobre"):
    im = Image.open(fpath("001")).convert("RGB")
    im = corta(im, 4 / 5, .5, .4)
    salva(im, out("img/sobre.webp"), 900, 84)
    print("sobre ok")

# ---------- favicon e og ----------
if quer("marca"):
    fonte = os.path.join(REF, "YoungSerif.ttf")
    for s, nome in ((32, "favicon-32.png"), (180, "apple-touch.png"), (192, "icon-192.png")):
        im = Image.new("RGB", (s * 4, s * 4), (15, 13, 12))
        d = ImageDraw.Draw(im)
        ft = ImageFont.truetype(fonte, int(s * 4 * .5))
        d.text((s * 2, s * 2.05), "RC", font=ft, fill=(200, 168, 108), anchor="mm")
        im.resize((s, s), Image.LANCZOS).save(out("img/" + nome))
    im = Image.open(os.path.join(SITE, "img", "h", "leao.webp")).convert("RGB")
    og = Image.new("RGB", (1200, 630), (15, 13, 12))
    q = corta(im, 4 / 5, .5, .5).resize((448, 560), Image.LANCZOS)
    og.paste(q, (376, 35))
    d = ImageDraw.Draw(og)
    ft = ImageFont.truetype(fonte, 62)
    d.text((345, 315), "Rapha", font=ft, fill=(238, 231, 218), anchor="rm")
    d.text((855, 315), "Carvalho", font=ft, fill=(238, 231, 218), anchor="lm")
    og.save(out("img/og.jpg"), quality=86)
    print("marca ok")
