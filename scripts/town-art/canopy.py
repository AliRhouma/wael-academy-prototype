"""
Bake the forest that surrounds the flat town (`shape="flat"`) into ONE seamless
texture, so the map shows « many trees » all the way to the edge of the world
without thousands of SVG images.

  python -I scripts/town-art/canopy.py <town assets dir> <out.webp>

The texture is 512 x 256 world px (8 x 8 map tiles), rendered at 2x. Its trees
stand on the tile centres of the isometric grid (world x = 32·(gx − gy),
y = 16·(gx + gy + 1)), so laid with its origin on the world origin it lines up
with the map's own trees. Each tree is the town's delivered prop art
(`prop_tree_01/02`, `prop_pine_01`, on the guide's 1024 template, anchor
512, 832), drawn at the map's 1/16 and a little jitter and scale, with a soft
shadow — composited back to front over a 3 x 3 field and cropped, so the
copies across the edges make it tile seamlessly.
"""
import random
import sys
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
TW, TH = 512, 256  # world px
K = 2  # render scale
FLOOR = (0x79, 0xC4, 0x6A)  # palette.ts C.forest — the forest tiles' colour

rng = random.Random(7)
art = {name: Image.open(f"{SRC}/prop_{name}.png").convert("RGBA") for name in ("tree_01", "tree_02", "pine_01")}

# the 128 tile centres of one texture tile: a = gx − gy (x = 32a), c = gx + gy + 1 (y = 16c), a ≢ c (mod 2)
trees = []
for a in range(16):
    for c in range(16):
        if (a - c) % 2 == 0:
            continue
        r = rng.random()
        name = "pine_01" if r < 0.22 else "tree_02" if r < 0.4 else "tree_01"
        jx, jy = (rng.random() - 0.5) * 0.4, (rng.random() - 0.5) * 0.4  # grid units, like the map's forest
        x = 32 * a + (jx - jy) * 32
        y = 16 * c + (jx + jy) * 16
        trees.append((y, x, name, 0.95 + rng.random() * 0.35))

W, H = TW * K * 3, TH * K * 3
field = Image.new("RGBA", (W, H), FLOOR + (255,))
shadows = Image.new("L", (W, H), 0)
sd = ImageDraw.Draw(shadows)
placed = []
for oy in (-1, 0, 1):
    for ox in (-1, 0, 1):
        for y, x, name, s in trees:
            placed.append((y + oy * TH, x + ox * TW, name, s))
placed.sort()

for y, x, name, s in placed:
    cx, cy = (x + TW) * K, (y + TH) * K
    rx = 13 * s * K
    sd.ellipse([cx - rx * 0.65, cy - rx * 0.5 + 2, cx + rx * 1.35, cy + rx * 0.5 + 2], fill=70)
shadow_layer = Image.new("RGBA", (W, H), (21, 58, 45, 0))
shadow_layer.putalpha(shadows.filter(ImageFilter.GaussianBlur(3 * K)))
field = Image.alpha_composite(field, shadow_layer)

for y, x, name, s in placed:
    size = round(64 * s * K)
    img = art[name].resize((size, size), Image.LANCZOS)
    left = round((x + TW) * K - 32 * s * K)
    top = round((y + TH) * K - 52 * s * K)
    field.alpha_composite(img, (left, top)) if left >= 0 and top >= 0 else field.paste(img, (left, top), img)

tile = field.crop((TW * K, TH * K, TW * K * 2, TH * K * 2)).convert("RGB")
tile.save(OUT, "WEBP", quality=88)
print(OUT, tile.size)
