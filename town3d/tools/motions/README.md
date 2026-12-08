# 動きの元データ(Mixamo・30個)
- animation.7z … ユーザーが Mixamo からダウンロードした動き一式(FBX 30個)。2026-11 に「チャンクタウン3Dキャラ作成」のチャットで受け取り、2026-12-08 にここへ保存。
- 中身(例): Breathing Idle / Falling To Roll(倒れて前転=よける)/ Female Laying Pose / Female Walk / Frisbee Throw / Golf Drive / Golf Putt / HandRaiseGreeting / Idle / Jump / Laying Hand Gesture / MaleSittingTalking / ManLaying Pose (1) / ManSitting Idle / ManTalking / OneHandWaving / Picking Up / Quick Formal Bow / Running / Seating / Stand Up / Standard Run / Standard Walk / Throw In / Throw Object / Waving / WomanRunning / WomanSitting Idle / WomanSitting Talking / WomanTalking
- 生のデータの再配布は Mixamo の規約で禁止。ゲームの中に組み込んで使うのはよい(このフォルダはビルドに入れない)。

## 道具
- un7z.py: `python3 un7z.py animation.7z 出力先` で7zを開く(7zのソフトがなくても動く)
- fbx.py / fbx2clip.py: `python3 fbx2clip.py "Falling To Roll.fbx" out.json` で、FBXの動きを seat_anims.json の形(clip と rest)にする
- 足したら tools/gen_clips の seatanim.js・entry.js に名前を足して `node tools/gen_clips/run.mjs`(src/world/motion_clips.json を作り直す)
- 使っているもの: roll(よける)= Falling To Roll(腰の前後左右は止めて、その場で転がる)
- 主人公の「ぜんぶの動き」(キャラを見る): tools/gen_clips/all30.json(30個を変換したもの)→ `node tools/gen_clips/run_all.mjs` → assets/models/motions_all.json(主人公4体ぶん・15コマ/秒)。キャラを見るで主人公を選んだときだけ読む。足元は立ち姿と同じ決まった値(その場で測らない)
