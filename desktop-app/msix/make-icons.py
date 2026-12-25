#!/usr/bin/env python3
"""MSIX icons (desktop-app/msix/Assets) සහ Store logo — icon-512x512.png වෙතින් සාදයි.
ධාවනය:  python3 desktop-app/msix/make-icons.py      (අවශ්‍ය: pip install pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SRC = Image.open(HERE.parents[1] / 'icon-512x512.png').convert('RGBA')
OUT, STORE = HERE / 'Assets', HERE / 'store'
OUT.mkdir(exist_ok=True); STORE.mkdir(exist_ok=True)
for f in OUT.glob('*.png'):
    f.unlink()

# රන් රාමුව දිගේ (වටකුරු මුළු) කපා පිටත අළු පසුබිම විනිවිද පෙනෙන ලෙස සකසයි
X0, Y0, X1, Y1, RAD = 40, 34, 474, 480, 84
SS = 8


def rounded(im, box, rad):
    mask = Image.new('L', (im.width * SS, im.height * SS), 0)
    ImageDraw.Draw(mask).rounded_rectangle([v * SS for v in box], rad * SS, fill=255)
    im = im.copy()
    im.putalpha(mask.resize(im.size, Image.LANCZOS))
    return im.crop(box)


FULL = rounded(SRC, (X0, Y0, X1, Y1), RAD)
# කුඩා ප්‍රමාණ (≤ 48px): අකුරු කියවිය නොහැකි නිසා පොත පමණක් විශාල කර පෙන්වයි
BOOK = rounded(SRC, (74, 48, 434, 384), 60)


def fit(im, d):
    k = d / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def tile(w, h, share):
    """w×h විනිවිද පෙනෙන පසුබිමක් මැද, උසින් share කොටසක් ගන්නා ලාංඡනය"""
    d = max(1, round(min(w, h) * share))
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    logo = fit(BOOK if d <= 48 else FULL, d)
    im.alpha_composite(logo, ((w - logo.width) // 2, (h - logo.height) // 2))
    return im


def px(n, scale):
    return int(n * scale / 100 + 0.5)


# (නම, පළල, උස, ලාංඡනයේ කොටස, scale) — Square310 මුල් රූපය 512px නිසා scale-200 දක්වා පමණි
for name, w, h, share, scales in [
    ('Square44x44Logo', 44, 44, 1.0, (100, 125, 150, 200, 400)),
    ('Square71x71Logo', 71, 71, 0.80, (100, 125, 150, 200, 400)),
    ('Square150x150Logo', 150, 150, 0.72, (100, 125, 150, 200, 400)),
    ('Wide310x150Logo', 310, 150, 0.72, (100, 125, 150, 200, 400)),
    ('Square310x310Logo', 310, 310, 0.72, (100, 125, 150, 200)),
    ('StoreLogo', 50, 50, 1.0, (100, 125, 150, 200, 400)),
]:
    for s in scales:
        tile(px(w, s), px(h, s), share).save(OUT / f'{name}.scale-{s}.png', optimize=True)

# Taskbar / Start / Explorer: unplated = අයිකනය පිටුපස වර්ණ කොටුවක් නැත (අඳුරු සහ ලා තේමා)
for n in (16, 20, 24, 30, 32, 36, 40, 48, 60, 64, 72, 80, 96, 256):
    im = tile(n, n, 1.0)
    for alt in ('', '_altform-unplated', '_altform-lightunplated'):
        im.save(OUT / f'Square44x44Logo.targetsize-{n}{alt}.png', optimize=True)

# Partner Center → Store listing → 1:1 App tile icon
SRC.convert('RGB').resize((300, 300), Image.LANCZOS).save(STORE / 'app-tile-icon-300x300.png', optimize=True)
print(len(list(OUT.glob('*.png'))), 'icons')
