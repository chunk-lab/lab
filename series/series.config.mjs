/* どのアプリに、どのゲームを入れるか（売るアプリの一覧）と、ゲームごとに公開するファイル。
   新しく単体アプリを売るときは APPS に1つ足すだけ。 */
export const PREBUILD = [   // 組み立ての前に動かす道具
  'tools/build_dict.py',   // 共通の辞書
];
export const GAMES = {
  chunkrace: [
    { bundle: '../town3d/src/apps/gamebox/chunkrace/entry.js', out: 'g/chunkrace/race.js' },
    ['../town3d/assets/chunkrace', 'g/chunkrace']
  ],   // ゲーム → 公開するファイル [元, 公開先]（フォルダは中身ごと）
  piano: [['../town3d/assets/piano', 'g/piano'], ['../town3d/assets/bgm/theme_short.mp3', 'g/bgm/theme_short.mp3']],
  punichunk: [],   // 全部 app.js / app.css に入る
  cards: [['games/chunkchunk/assets/img/chara', 'g/chunkchunk/img/chara']],   // 案内の2人の顔（ほかのゲームと同じ場所に置く）
  stream: [['games/stream/data', 'g/stream'], ['games/stream/assets', 'g/stream']],
  chunkchunk: [{ bundle: 'games/chunkchunk/src/lesson.js', out: 'g/chunkchunk/lesson.js' }, ['games/chunkchunk/assets', 'g/chunkchunk']],   // 本体は app.js / app.css に入る。レッスン(文章が多い)と2人の絵は、開いたときに読む別ファイル
  library: [],
  listen: [],     // ランダムチャンク（聞き取り。ストミンの長文データを使う）   // 図書館（本の一覧。ストミンの長文データ g/stream を使う）
  eigonou: [{ bundle: 'games/eigonou/src/main.js', out: 'g/eigonou/eigo.js' }, ['games/chunkchunk/assets/img/chara', 'g/chunkchunk/img/chara']],   // 大きいので、開いたときに読み込む別ファイル（eigo.js / eigo.css）
};
export const APPS = {
  chunkrace: { shell: 'solo', theme: 'chic', title: 'チャンクレース', games: ['chunkrace'], grants: ['game:chunkrace'] },
  town: { shell: 'town', title: 'かまってチャンクTOWN', theme: 'cute', games: ['stream', 'cards', 'chunkchunk', 'eigonou', 'library', 'listen'], grants: ['sub:all'], backButton: true, backLabel: '🏠 街へ', assets: [['apps/town/img', 'img']], town3d: true },   // town3d：3Dの町（../town3d を組み立てて g/town3d/town.js に置く）
  piano: { shell: 'solo', theme: 'chic', title: 'ストリートピアノ', games: ['piano'], grants: ['game:piano'] },
  stream: { shell: 'solo', theme: 'chic', title: 'Storyミング！', games: ['stream'], grants: ['game:stream'] },
  cards: { shell: 'solo', theme: 'chic', title: 'チャンク・カード', games: ['cards'], grants: ['game:cards'] },
  eigonou: { shell: 'solo', theme: 'chic', title: '英文組み立てラボ', games: ['eigonou'], grants: ['game:eigonou'] },
  chunkchunk: { shell: 'solo', theme: 'chic', title: '今スラ！', games: ['chunkchunk'], grants: ['game:chunkchunk'], opts: { face: 'all' } },   // 単体：学校・図書館・ゲームセンターを下のタブで切りかえる
};