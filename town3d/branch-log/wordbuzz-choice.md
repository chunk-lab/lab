# wordbuzz-choice

- 土台は polish の c1909d6d4473ebef88ee34bf8781349dc4ab68b4。最終更新 2027-01-01 15:38 JST。
- 出場時と結果時に lv・best・pts をまとめて保存。従来の opt:wordbuzz を維持し、4択は opt:wordbuzz:choice に記録する。
- 入門〜上級で早押し後に4択を選べる。入力式と同じ15秒・3秒休み・勝ち抜き戦。辞書更新時は node build.mjs で4択用の辞書も作り直される。
- 状態は確認用。town3d で node tests/wordbuzz.mjs と node tests/wordbuzz-play.mjs が成功。スマホ幅の画面を確認（住人モデル・音は代替）。town.js はビルド済み。手元では phrasal/slim/assets がなく全体のパッケージ作成は未完了。
- check_calc.mjs の指摘は土台と同じ7か所。今回の追加なし。
