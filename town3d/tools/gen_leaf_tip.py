# 普通の形の葉1枚の絵(色は白っぽく、町で葉の色を乗せる)。突風で緑の木から飛ぶ葉に使う
#   python3 tools/gen_leaf_tip.py  →  assets/garden/leaf_tip.webp
import math
from PIL import Image, ImageDraw
S = 512; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
pts = []
for i in range(181):   # 根元(下)から先(上)へ。いちばん幅が広いのは根元寄り、先はとがる
    u = i / 180; w = 0.34 * math.sin(math.pi * u) ** 0.75 * (1 - u) ** 0.4 * 1.05
    pts.append((S / 2 + w * S, S * 0.92 - u * S * 0.86))
pts += [(S - x, y) for x, y in reversed(pts)]
d.polygon(pts, fill=(246, 246, 246, 255))
d.line([(S / 2, S * 0.95), (S / 2, S * 0.08)], fill=(205, 205, 205, 255), width=12)   # 葉脈(まんなか)
for k in range(1, 6):   # 葉脈(横)。葉のふちの内側まで
    u = k * 0.15; y = S * 0.92 - u * S * 0.86; w = 0.34 * math.sin(math.pi * (u + 0.1)) ** 0.75 * (1 - u - 0.1) ** 0.4 * 1.05 * 0.75
    for sgn in (-1, 1): d.line([(S / 2, y), (S / 2 + sgn * w * S, y - S * 0.08)], fill=(214, 214, 214, 255), width=7)
d.line([(S / 2, S * 0.94), (S / 2, S)], fill=(190, 190, 190, 255), width=14)   # 柄
im.resize((128, 128), Image.LANCZOS).save('assets/garden/leaf_tip.webp', lossless=True)
print('ok')
