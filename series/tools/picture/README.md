# 英ラボの絵を追加・修整するとき

街と単独版は同じ games/eigonou/src/picture を通る。例文ごとの動画や検査用 JSON は配布しない。

- 動詞単独の絵は core/verbcore_data.js、活用は core/verbForms.js。文への適用条件は verbSlot.js。専用の場面や物主語を上書きしない。単語カードと例文の両方で見る。
- 体の動作は motionCatalog.js の対応と rig.js の solveGesture を一緒に更新する。表情は expressions と similar。関節は人物のローカル座標。人物や物の絵は再生時に選び、共有の座標配列は変更しない。
- 2人の接触、指差し、跳躍は kinship.js、jump.js と tools/poses.mjs の actionData を対応させる。停止する時点や位相をずらす範囲も確認。物は propsCatalog.js と rig.js の oe を一緒に更新する。
- 同じ節・同じ条件で繰り返す配置は layout.js で共有。表示条件を増やしたらキーにも加える。時刻や語順で動く値は固定しない。
- 配布ビルドは出力にないファイル、動詞・活用や寸法の不整合、指定した計算や再生処理の記述数の増加を検出する。別名・同数の置換や意味の誤りは検出できない。tools/pictureGuard.mjs の出力を丸ごと上書きせず、生成時だけの計算などを確認して必要な行だけ pictureBudget.json に反映する。

## 検査

series で実行。ブラウザ比較には開発用の Playwright と Chromium が必要。任意の実行ファイルは CHROME_BIN で指定できる。前後でブラウザとフォントを揃える。

```sh
# 修整前
node tools/pictureAudit.mjs /tmp/old.json
# 修整後
node --test tests/picture-motion.mjs
node build.mjs town eigonou
node tools/pictureAudit.mjs /tmp/new.json /tmp/old.json
# 対象を絞る場合
node tools/pictureAudit.mjs /tmp/part.json /tmp/old.json jump hug book
```

changes は変更が及んだ見出しと節。rows の uses で共通の動きを使う別の文も探す。swaps は教材の単語を組み直した文。review は確認候補。署名は大小各3時点の Canvas と動詞 SVG の構造・位置を比較する。CSS アニメの各瞬間や意味の正しさは判定しない。差が出た文は語順再生と一括再生で、主語・目的語・時制を替えて接触、方向、位置、節の切り替えを確認する。
