# 突風で飛ぶ葉・花びらの「飛び方」の表を作る(町では、この表の位置を当てるだけ)
#   python3 tools/gen_gustpaths.py  →  src/world/gustpaths.json
# 1本 = 60コマ/秒 × 8秒。1コマ = [風下へ進んだ距離, 高さの変化, 横(風と直角)のずれ](m)。始めの位置からの差
import json, math, random
random.seed(7)
FPS, SEC, K = 60, 8, 6
paths = []
for k in range(K):
    vmax = 4.6 + random.uniform(-0.6, 0.8)         # 風に乗ったときの横の速さ(m/秒)
    lift = 1.2 + random.uniform(0, 0.9)             # 最初に舞い上がる高さ
    fall = 1.0 + random.uniform(-0.1, 0.12)        # 紙のようにゆっくり落ちる速さ
    p1, p2 = random.uniform(0, 6), random.uniform(0, 6)
    a = y = s = 0.0; out = []; vy = lift * 2.4
    for i in range(FPS * SEC):
        t = i / FPS
        ramp = min(1, t / 0.6) ** 2                  # 0.6秒で風に乗る
        tail = 1 - 0.45 * max(0, min(1, (t - 5.5) / 2.5))   # 終わりごろ少し弱まる
        va = vmax * ramp * tail * (0.85 + 0.15 * math.sin(t * 3.1 + p1))   # 風のむら
        vy += (-fall - vy) * min(1, 1.6 / FPS)       # 舞い上がり → ゆっくり落ちる
        vy2 = vy + 0.35 * math.sin(t * 4.3 + p2)     # ひらひら上下
        vs = 0.9 * math.sin(t * 1.7 + p1) * ramp     # 横にゆれる
        a += va / FPS; y += vy2 / FPS; s += vs / FPS
        out.extend([round(a, 3), round(y, 3), round(s, 3)])
    paths.append(out)
json.dump({'fps': FPS, 'n': FPS * SEC, 'p': paths}, open('src/world/gustpaths.json', 'w'), separators=(',', ':'))
print('ok', K, 'paths')
